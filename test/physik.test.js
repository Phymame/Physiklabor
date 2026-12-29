const test = require('node:test'), assert = require('node:assert');
const P = require('../src/core/physik.js');
const teile = ['netz', 'ampere', 'volt', 'halter'];
const GUT = [['netz+', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
const s = (kabel, x = {}) => ({ teile, kabel, prueffling: 'R', regler: 100, schalterZu: true, code: 'TEST', ...x });
const f = (kabel, x) => P.pruefeAufbau(s(kabel, x)).fehler;

test('richtiger Aufbau, beide Bauteile', () => { for (const p of ['R', 'L']) assert.ok(P.pruefeAufbau(s(GUT, { prueffling: p })).ok); });
test('Amperemeter auf der Minusseite ist auch richtig', () =>
  assert.ok(P.pruefeAufbau(s([['netz+', 'halter1'], ['halter2', 'ampere+'], ['ampere-', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']])).ok));
test('mit Schalter und Zusatzwiderstand in Reihe', () => {
  const k = [['netz+', 'schalter1'], ['schalter2', 'ampere+'], ['ampere-', 'zusatz1'], ['zusatz2', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
  const x = { teile: [...teile, 'schalter', 'zusatz'] };
  assert.ok(P.pruefeAufbau(s(k, x)).ok);
  assert.equal(P.anzeige(s(k, { ...x, schalterZu: false })).I.toFixed(1), '0.0');
});
test('typische Fehler werden benannt', () => {
  assert.equal(f([]), 'offen');
  assert.equal(f(GUT.slice(0, 2)), 'offen');
  assert.equal(f([['netz+', 'netz-']]), 'kurzschluss');
  assert.equal(f([['netz+', 'halter1'], ['halter2', 'netz-'], ['ampere+', 'halter1'], ['ampere-', 'halter2'], ['volt+', 'halter1'], ['volt-', 'halter2']]), 'ampere_parallel');
  assert.equal(f([['netz+', 'volt+'], ['volt-', 'halter1'], ['halter2', 'ampere+'], ['ampere-', 'netz-']]), 'volt_reihe');
  assert.equal(f([['netz+', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']]), 'ampere_ohne');
  assert.equal(f(GUT.slice(0, 3)), 'volt_ohne');
  assert.equal(f([['netz+', 'ampere-'], ['ampere+', 'halter1'], ...GUT.slice(2)]), 'ampere_pol');
  assert.equal(f([...GUT.slice(0, 3), ['volt-', 'halter1'], ['volt+', 'halter2']]), 'volt_pol');
  assert.equal(f(GUT, { teile: ['netz', 'halter'] }), 'fehlt_ampere');
});
test('Widerstand: Gerade; Lampe: R steigt', () => {
  for (const code of ['A', 'BUCHE', 'X7Q2', 'TEST', 'MOND']) {
    const i = (p, r) => { const l = P.loese(s(GUT, { prueffling: p, regler: r, code })); return l.spannung.halter / l.strom.halter; };
    assert.ok(Math.abs(i('R', 20) - i('R', 100)) < 0.01);
    assert.ok(i('L', 100) > 1.5 * i('L', 20));
    for (const p of ['R', 'L']) assert.ok(P.anzeige(s(GUT, { prueffling: p, code })).I < 150, 'passt auf die Skala');
  }
});
test('Kurzschluss löst Sicherung aus', () => assert.ok(P.anzeige(s([['netz+', 'netz-']])).sicherung));
test('Messreihe', () => {
  const w = us => us.map(U => ({ U, ok: true }));
  assert.ok(P.pruefeReihe(w([0, 2, 4, 6, 8, 10, 12])).ok);
  assert.ok(!P.pruefeReihe(w([1, 1.1, 1.2, 1.3, 1.4, 12])).ok);
  assert.ok(!P.pruefeReihe(w([0, 1, 2, 3, 4, 5])).oben);
});
test('Widerstand berechnen', () => {
  assert.equal(P.pruefeR(120, 12, 100), 'ok'); assert.equal(P.pruefeR(0.12, 12, 100), 'einheit');
  assert.equal(P.pruefeR(8.33, 12, 100), 'kehrwert'); assert.equal(P.pruefeR(50, 12, 100), 'falsch');
});
