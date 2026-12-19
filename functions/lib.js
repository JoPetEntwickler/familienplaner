// Reine Rechenlogik des Helfers (ohne Google-Zugriff), damit sie sich testen lässt.
// Alle Datumsangaben gelten in deutscher Zeit (process.env.TZ = 'Europe/Berlin').
'use strict';
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dn = s => Math.round(Date.UTC(...s.split('-').map((v, i) => i === 1 ? v - 1 : +v)) / 864e5);
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const hm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
const endOf = e => e.end && e.end > e.date ? e.end : e.date;

// Gleiche Regel wie in der App (index.html → occurs)
function occurs(e, d) {
  const s = ymd(d); if (!e.date || s < e.date) return false;
  if (!e.repeat) return s <= endOf(e);
  if (e.until && s > e.until) return false;
  if (e.ex && e.ex.includes(s)) return false;
  const st = parse(e.date), iv = Math.max(1, +e.iv || 1);
  if (e.repeat === 'daily') return (dn(s) - dn(e.date)) % iv === 0;
  if (e.repeat === 'weekly') { const w = d.getDay(); if (e.days && e.days.length ? !e.days.includes(w) : w !== st.getDay()) return false; return Math.floor((dn(s) - dn(e.date) + (st.getDay() + 6) % 7) / 7) % iv === 0; }
  if (e.repeat === 'monthly') return d.getDate() === st.getDate() && ((d.getFullYear() - st.getFullYear()) * 12 + d.getMonth() - st.getMonth()) % iv === 0;
  if (e.repeat === 'yearly') return d.getDate() === st.getDate() && d.getMonth() === st.getMonth() && (d.getFullYear() - st.getFullYear()) % iv === 0;
  return false;
}
// Beginnt der Termin an diesem Tag? (mehrtägige nur am ersten Tag)
const startsOn = (e, d) => occurs(e, d) && (e.repeat || ymd(d) === e.date);

const ALLDAY_BASE = '08:00'; // ganztägige Termine: Erinnerung bezogen auf 8 Uhr
const hasRem = e => typeof e.rem === 'number' && e.rem >= 0;

// Erinnerungszeitpunkte zwischen jetzt und jetzt + horizonH Stunden
function remindersFor(e, now, horizonH = 50) {
  if (!hasRem(e)) return [];
  const out = [], until = now.getTime() + horizonH * 36e5, firstDay = ymd(now);
  const maxDays = Math.ceil((horizonH * 60 + e.rem) / 1440) + 1;
  for (let i = 0; i <= maxDays; i++) {
    const day = addDays(firstDay, i), d = parse(day);
    if (!startsOn(e, d)) continue;
    const [h, m] = (e.time || ALLDAY_BASE).split(':').map(Number);
    const start = new Date(d); start.setHours(h, m, 0, 0);
    const at = start.getTime() - e.rem * 6e4;
    if (at > now.getTime() && at <= until) out.push({ id: e.id + '_' + day, eventId: e.id, day, at });
  }
  return out;
}

const remLabel = m => m === 0 ? 'jetzt' : m < 60 ? 'in ' + m + ' Minuten' : m === 60 ? 'in einer Stunde' : m < 1440 ? 'in ' + m / 60 + ' Stunden' : m === 1440 ? 'morgen' : 'in ' + m / 1440 + ' Tagen';
const DE_DAY = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

function reminderText(e, day, members) {
  const names = (e.whos || []).map(id => members.find(m => m.id === id)?.name).filter(Boolean);
  const when = e.time ? (e.rem >= 1440 ? DE_DAY.format(parse(day)) + ', ' : '') + e.time + ' Uhr' : (e.rem >= 1440 ? DE_DAY.format(parse(day)) + ', ganztags' : 'heute, ganztags');
  return {
    title: '⏰ ' + e.title + (e.time ? ' ' + remLabel(e.rem) : ''),
    body: [when, e.location, names.length ? 'Für: ' + names.join(', ') : ''].filter(Boolean).join(' · '),
  };
}

// Wer ist von einem Termin betroffen? Keine Person gewählt = ganze Familie.
function emailsForWhos(whos, members, family) {
  if (!whos || !whos.length) return [...family];
  return whos.map(id => members.find(m => m.id === id)?.email).filter(Boolean);
}
// Für wen ist eine Aufgabe? Niemand gewählt (oder alt: 'all') = ganze Familie.
const taskWhos = t => Array.isArray(t.whos) ? t.whos : (t.who && t.who !== 'all' ? [t.who] : []);
function emailsForTask(t, members, family) {
  return emailsForWhos(taskWhos(t), members, family);
}
const memberOf = (email, members) => members.find(m => m.email && m.email === email);
const nameOf = (email, members) => memberOf(email, members)?.name || '';

// Peters Morgenlage für eine Person
function morningText({ day, events, tasks, shopping, members, email }) {
  const d = parse(day), me = memberOf(email, members);
  const todays = events.filter(e => occurs(e, d))
    .sort((a, b) => (a.time || '99').localeCompare(b.time || '99') || a.title.localeCompare(b.title));
  const lines = [];
  if (todays.length) {
    lines.push('📅 Heute ' + (todays.length === 1 ? '1 Termin' : todays.length + ' Termine') + ':');
    todays.slice(0, 8).forEach(e => {
      const who = (e.whos || []).map(id => members.find(m => m.id === id)?.name).filter(Boolean);
      const mine = me && (e.whos || []).includes(me.id);
      lines.push((mine ? '• ' : '· ') + (e.time || 'ganztags') + ' ' + e.title + (who.length ? ' (' + who.join(', ') + ')' : ''));
    });
    if (todays.length > 8) lines.push('· und ' + (todays.length - 8) + ' weitere');
  } else lines.push('📅 Heute keine Termine.');
  const mineT = tasks.filter(t => !t.done && !(t.repeat && t.due && t.due > day) && (!taskWhos(t).length || (me && taskWhos(t).includes(me.id))))
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  if (mineT.length) {
    lines.push('✅ Offene Aufgaben (' + mineT.length + '):');
    mineT.slice(0, 5).forEach(t => lines.push('· ' + t.title + (t.due ? (t.due < day ? ' (überfällig)' : t.due === day ? ' (heute)' : '') : '')));
    if (mineT.length > 5) lines.push('· und ' + (mineT.length - 5) + ' weitere');
  } else lines.push('✅ Keine offenen Aufgaben.');
  const sh = shopping.filter(s => !s.done).length;
  if (sh) lines.push('🛒 ' + sh + (sh === 1 ? ' Sache' : ' Sachen') + ' auf der Einkaufsliste');
  const greet = me ? 'Guten Morgen, ' + me.name + '!' : 'Guten Morgen!';
  return { title: 'Peters Morgenlage', body: greet + '\n' + lines.join('\n') };
}

module.exports = { taskWhos, pad, ymd, parse, addDays, hm, endOf, occurs, startsOn, hasRem, remindersFor, reminderText, emailsForWhos, emailsForTask, memberOf, nameOf, morningText, remLabel };
