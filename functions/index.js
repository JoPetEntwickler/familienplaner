// Der Helfer der 4Peters-App: verschickt Benachrichtigungen.
// Läuft bei Google (Firebase Cloud Functions) in Europa.
'use strict';
process.env.TZ = 'Europe/Berlin';

const { setGlobalOptions } = require('firebase-functions/v2');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { onDocumentCreated, onDocumentWritten } = require('firebase-functions/v2/firestore');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const L = require('./lib');

setGlobalOptions({ region: 'europe-west1', memory: '256MiB', maxInstances: 3 });
initializeApp();
const db = getFirestore();

const APP = 'https://jopetentwickler.github.io/familienplaner/';
const ICON = APP + 'icon-4p-192.png';

const all = async c => (await db.collection(c).get()).docs.map(d => d.data());
async function family() {
  const s = await db.doc('config/family').get();
  const d = s.data() || {};
  return [...new Set([d.owner, ...(d.emails || [])].filter(Boolean).map(x => x.toLowerCase()))];
}

// Nachricht an alle Handys dieser E-Mail-Adressen schicken
async function notify(emails, { title, body, link = '', tag = '' }) {
  emails = [...new Set(emails.filter(Boolean).map(x => x.toLowerCase()))];
  if (!emails.length) return 0;
  const devs = [];
  for (let i = 0; i < emails.length; i += 30) {
    const q = await db.collection('devices').where('email', 'in', emails.slice(i, i + 30)).get();
    q.docs.forEach(d => devs.push(d));
  }
  if (!devs.length) return 0;
  const res = await getMessaging().sendEachForMulticast({
    tokens: devs.map(d => d.data().token),
    notification: { title, body },
    webpush: {
      notification: { icon: ICON, badge: ICON, ...(tag ? { tag } : {}) },
      fcmOptions: { link: APP + link },
    },
  });
  // Handys, die die App gelöscht oder Benachrichtigungen abgeschaltet haben, austragen
  await Promise.all(res.responses.map((r, i) => {
    const c = r.error?.code || '';
    if (c.includes('registration-token-not-registered') || c.includes('invalid-registration-token') || c.includes('invalid-argument')) return devs[i].ref.delete();
    if (r.error) logger.warn('Senden fehlgeschlagen', c);
    return null;
  }));
  return res.successCount;
}

// ---------- Termin-Erinnerungen vorbereiten ----------
async function planEvent(e, now = new Date()) {
  const old = await db.collection('reminders').where('eventId', '==', e.id).get();
  const want = L.remindersFor(e, now), keep = new Set(want.map(r => r.id));
  const batch = db.batch();
  old.docs.forEach(d => { if (!keep.has(d.id)) batch.delete(d.ref); });
  want.forEach(r => batch.set(db.doc('reminders/' + r.id), r));
  await batch.commit();
}
async function planAll(now = new Date()) {
  const evs = (await db.collection('events').where('rem', '>=', 0).get()).docs.map(d => d.data());
  for (const e of evs) await planEvent(e, now);
  logger.info('Erinnerungen geplant für', evs.length, 'Termine');
}

exports.terminGeaendert = onDocumentWritten('events/{id}', async ev => {
  const after = ev.data?.after?.exists ? ev.data.after.data() : null;
  const before = ev.data?.before?.exists ? ev.data.before.data() : null;
  if (!L.hasRem(after || {}) && !L.hasRem(before || {})) return;
  if (after) await planEvent({ ...after, id: ev.params.id });
  else {
    const old = await db.collection('reminders').where('eventId', '==', ev.params.id).get();
    await Promise.all(old.docs.map(d => d.ref.delete()));
  }
});

// ---------- Jede Minute: Morgenlage und fällige Erinnerungen ----------
exports.jedeMinute = onSchedule({ schedule: 'every 1 minutes', timeZone: 'Europe/Berlin', retryCount: 0 }, async () => {
  const now = new Date(), day = L.ymd(now), time = L.hm(now);
  let members = null;
  const getMembers = async () => members || (members = await all('members'));

  // 1) Peters Morgenlage
  const prefs = (await db.collection('prefs').where('morning', '==', time).get()).docs.map(d => d.data());
  if (prefs.length) {
    const [events, tasks, shopping] = await Promise.all([
      db.collection('events').where('last', '>=', day).get().then(q => q.docs.map(d => d.data())),
      db.collection('tasks').where('done', '==', false).get().then(q => q.docs.map(d => d.data())),
      db.collection('shopping').where('done', '==', false).get().then(q => q.docs.map(d => d.data())),
    ]);
    const ms = await getMembers();
    for (const p of prefs) {
      const msg = L.morningText({ day, events, tasks, shopping, members: ms, email: p.email });
      await notify([p.email], { ...msg, link: '#woche', tag: 'morgenlage' });
    }
  }

  // 2) Fällige Termin-Erinnerungen
  const due = await db.collection('reminders').where('at', '<=', now.getTime() + 30e3).get();
  if (!due.empty) {
    const [ms, fam] = await Promise.all([getMembers(), family()]);
    for (const r of due.docs) {
      const x = r.data();
      await r.ref.delete();
      if (x.at < now.getTime() - 15 * 6e4) continue; // zu alt, nicht mehr schicken
      const es = await db.doc('events/' + x.eventId).get();
      if (!es.exists) continue;
      const e = es.data();
      if (!L.hasRem(e) || !L.startsOn(e, L.parse(x.day))) continue;
      await notify(L.emailsForWhos(e.whos, ms, fam), { ...L.reminderText(e, x.day, ms), link: '#woche', tag: 'rem-' + r.id });
    }
  }

  // 3) Nachts einmal die Erinnerungen der nächsten zwei Tage neu planen (für Serientermine)
  if (time === '00:10') await planAll(now);
});

// ---------- Einkaufsliste ----------
exports.neuerEinkauf = onDocumentCreated('shopping/{id}', async ev => {
  const it = ev.data?.data(); if (!it) return;
  const [prefs, ms] = await Promise.all([
    db.collection('prefs').where('shop', '==', true).get().then(q => q.docs.map(d => d.data().email)),
    all('members'),
  ]);
  const by = (it.by || '').toLowerCase(), who = L.nameOf(by, ms);
  await notify(prefs.filter(e => e !== by), {
    title: '🛒 Neu auf der Einkaufsliste',
    body: it.name + (who ? ' (von ' + who + ')' : ''),
    link: '#einkauf', tag: 'einkauf',
  });
});

// ---------- Aufgaben ----------
exports.aufgabeGeaendert = onDocumentWritten('tasks/{id}', async ev => {
  const before = ev.data?.before?.exists ? ev.data.before.data() : null;
  const after = ev.data?.after?.exists ? ev.data.after.data() : null;
  if (!after) return;
  const [ms, fam] = await Promise.all([all('members'), family()]);
  const by = (after.by || '').toLowerCase();

  if (!before) { // neue Aufgabe → nur an die Person(en), die sie betrifft
    if (after.next) return; // automatisch angelegte nächste Runde einer wiederkehrenden Aufgabe
    const who = L.nameOf(by, ms);
    await notify(L.emailsForTask(after, ms, fam).filter(e => e !== by), {
      title: '✅ Neue Aufgabe für dich',
      body: after.title + (after.due ? ' · bis ' + new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' }).format(L.parse(after.due)) : '') + (who ? ' (von ' + who + ')' : ''),
      link: '#aufgaben', tag: 'task-' + ev.params.id,
    });
  } else if (!before.done && after.done) { // erledigt → betroffene Person(en) und wer sie eingetragen hat
    const doneBy = (after.doneBy || '').toLowerCase(), who = L.nameOf(doneBy, ms);
    await notify([...L.emailsForTask(after, ms, fam), by].filter(e => e && e !== doneBy), {
      title: '🎉 Aufgabe erledigt',
      body: after.title + (who ? ' (erledigt von ' + who + ')' : ''),
      link: '#aufgaben', tag: 'task-' + ev.params.id,
    });
  }
});

// ---------- Test-Nachricht (Knopf in der App) ----------
exports.testNachricht = onDocumentCreated('pings/{id}', async ev => {
  const p = ev.data?.data(); if (!p) return;
  await ev.data.ref.delete();
  await notify([p.email], { title: '4Peters', body: 'Test: So sehen eure Benachrichtigungen aus. 👍', link: '#familie' });
});
