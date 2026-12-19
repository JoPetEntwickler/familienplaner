// Tests der Rechenlogik: node test.js
process.env.TZ = 'Europe/Berlin';
const assert = require('node:assert');
const L = require('./lib');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('  ✓ ' + name); };
const at = s => new Date(s).getTime();

const members = [
  { id: 'm1', name: 'Andrea', email: 'andrea@x.de' },
  { id: 'm2', name: 'Johannes', email: 'jo@x.de' },
  { id: 'm3', name: 'Theresa' }, // nicht verbunden
];
const fam = ['andrea@x.de', 'jo@x.de', 'theresa@x.de'];

t('Erinnerung 15 Min vorher', () => {
  const r = L.remindersFor({ id: 'e', title: 'Zahnarzt', date: '2026-12-21', time: '09:00', rem: 15 }, new Date('2026-12-20T10:00:00'));
  assert.deepStrictEqual(r.map(x => [x.id, x.at]), [['e_2026-12-21', at('2026-12-21T08:45:00')]]);
});
t('Keine Erinnerung ohne rem', () => assert.strictEqual(L.remindersFor({ id: 'e', date: '2026-12-21', time: '09:00' }, new Date('2026-12-20')).length, 0));
t('Vergangene Erinnerung wird nicht geplant', () => assert.strictEqual(L.remindersFor({ id: 'e', date: '2026-12-20', time: '09:00', rem: 15 }, new Date('2026-12-20T10:00:00')).length, 0));
t('Ganztägig: 1 Tag vorher = Vortag 8 Uhr', () => {
  const r = L.remindersFor({ id: 'e', date: '2026-12-22', rem: 1440 }, new Date('2026-12-20T23:00:00'));
  assert.deepStrictEqual(r.map(x => x.at), [at('2026-12-21T08:00:00')]);
});
t('Wöchentliche Serie: nur passende Tage, innerhalb 50 h', () => {
  const r = L.remindersFor({ id: 'f', date: '2026-11-03', time: '17:00', repeat: 'weekly', days: [2, 4], rem: 30 }, new Date('2026-12-21T12:00:00')); // Mo
  assert.deepStrictEqual(r.map(x => x.day), ['2026-12-22']); // Di; Do 24. liegt außerhalb von 50 h? 24.12. 16:30 = 52,5 h → nein
});
t('Ausnahme (ex) wird übersprungen', () => {
  const r = L.remindersFor({ id: 'f', date: '2026-11-03', time: '17:00', repeat: 'weekly', days: [2], ex: ['2026-12-22'], rem: 30 }, new Date('2026-12-21T12:00:00'));
  assert.strictEqual(r.length, 0);
});
t('Mehrtägig: nur am ersten Tag', () => {
  const r = L.remindersFor({ id: 'u', date: '2026-12-21', end: '2026-12-25', rem: 0 }, new Date('2026-12-21T07:00:00'));
  assert.deepStrictEqual(r.map(x => x.day), ['2026-12-21']);
});
t('Sommerzeit: Uhrzeit bleibt 9:00 deutsche Zeit', () => {
  const r = L.remindersFor({ id: 'e', date: '2027-03-29', time: '09:00', rem: 0 }, new Date('2027-03-28T10:00:00'));
  assert.strictEqual(new Date(r[0].at).toISOString(), '2027-03-29T07:00:00.000Z');
});
t('Empfänger: gewählte Personen mit Adresse', () => assert.deepStrictEqual(L.emailsForWhos(['m1', 'm3'], members, fam), ['andrea@x.de']));
t('Empfänger: niemand gewählt = ganze Familie', () => assert.deepStrictEqual(L.emailsForWhos([], members, fam), fam));
t('Aufgabe für Andrea → nur Andrea', () => assert.deepStrictEqual(L.emailsForTask({ who: 'm1' }, members, fam), ['andrea@x.de']));
t('Aufgabe für Alle → Familie', () => assert.deepStrictEqual(L.emailsForTask({ who: 'all' }, members, fam), fam));
t('Aufgabe für Andrea und Johannes → beide', () => assert.deepStrictEqual(L.emailsForTask({ whos: ['m1', 'm2'] }, members, fam), ['andrea@x.de', 'jo@x.de']));
t('Aufgabe für niemand gewählt → Familie', () => assert.deepStrictEqual(L.emailsForTask({ whos: [] }, members, fam), fam));
t('Erinnerungstext', () => {
  const x = L.reminderText({ title: 'Zahnarzt', time: '09:00', rem: 15, location: 'Praxis', whos: ['m2'] }, '2026-12-21', members);
  assert.strictEqual(x.title, '⏰ Zahnarzt in 15 Minuten'); assert.strictEqual(x.body, '09:00 Uhr · Praxis · Für: Johannes');
});
t('Peters Morgenlage', () => {
  const m = L.morningText({
    day: '2026-12-21', email: 'jo@x.de', members,
    events: [
      { title: 'Spätdienst', date: '2026-12-21', time: '14:00', whos: ['m1'] },
      { title: 'Zahnarzt', date: '2026-12-21', time: '09:00', whos: ['m2'] },
      { title: 'Skiurlaub', date: '2026-12-19', end: '2026-12-23' },
      { title: 'Morgen', date: '2026-12-22', time: '10:00' },
    ],
    tasks: [{ title: 'Müll', who: 'm2', due: '2026-12-20' }, { title: 'Andreas Sache', who: 'm1' }, { title: 'Gemeinsam', whos: ['m1', 'm2'] }, { title: 'Für alle', who: 'all', due: '2026-12-21' }, { title: 'Bad putzen', who: 'm2', repeat: 'weekly', due: '2026-12-27' }],
    shopping: [{ name: 'Milch' }, { name: 'Brot', done: true }],
  });
  console.log(m.title + '\n' + m.body.replace(/^/gm, '      '));
  assert.strictEqual(m.title, 'Peters Morgenlage');
  assert.ok(m.body.startsWith('Guten Morgen, Johannes!'));
  assert.ok(m.body.indexOf('09:00 Zahnarzt') < m.body.indexOf('14:00 Spätdienst') && m.body.includes('ganztags Skiurlaub') && !m.body.includes('Morgen\n'));
  assert.ok(m.body.includes('• 09:00 Zahnarzt (Johannes)'));
  assert.ok(m.body.includes('Müll (überfällig)') && m.body.includes('Für alle (heute)') && !m.body.includes('Andreas Sache') && !m.body.includes('Bad putzen') && m.body.includes('Gemeinsam'));
  assert.ok(m.body.includes('🛒 1 Sache'));
});
console.log(n + ' Tests bestanden');
