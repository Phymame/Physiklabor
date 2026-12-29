const test = require('node:test'), assert = require('node:assert');
const S = require('../src/core/stromkreis-physik.js');
const laden = async () => ({ ...await import('../src/lib/unterlagen/texte.js') });

test('Material passt zu den Schaltungen der Simulation', async () => {
  const { UNTERLAGEN } = await laden();
  assert.equal(Object.keys(UNTERLAGEN).length, 8);
  const anzahl = (u, id) => u.material.find(m => m.id === id)?.anzahl || 0;
  for (const [id, u] of Object.entries(UNTERLAGEN)) {
    if (/^(kennlinie|draht)/.test(id)) { assert.equal(anzahl(u, 'kabel'), 5); continue; }
    const aufgaben = u.aufbauten.map(a => S.AUFGABEN[a.aufgabe]), max = f => Math.max(...aufgaben.map(f));
    const zahl = art => max(a => a.teile.filter(t => t.startsWith(art)).length);
    assert.equal(anzahl(u, 'kabel'), max(a => a.muster.length), id + ': Kabel');
    for (const art of ['batterie', 'schalter', 'wechsel', 'lampe']) assert.equal(anzahl(u, art), zahl(art), `${id}: ${art}`);
  }
  for (const [stoff, { kiste, ab }] of Object.entries(S.STOFFE)) if (!kiste) assert.equal(UNTERLAGEN.leiter.material.find(m => m.id === stoff).ab || 1, ab, stoff);
});
test('Alle Texte für Gruppen gibt es in beiden Sprachen', async () => {
  const { UNTERLAGEN } = await laden();
  for (const [id, u] of Object.entries(UNTERLAGEN)) {
    const paare = [...u.sicherheit.map(s => s.text || s), ...u.aufbauten.flatMap(a => a.schritte), ...u.durchfuehrung, ...u.fehler.flat(), ...u.blatt.tabellen.flatMap(x => x.kopf)];
    for (const p of paare) assert.ok(p.length === 2 && p.every(x => typeof x === 'string' && x), `${id}: ${p}`);
  }
});
test('Höchstspannungen folgen aus der Belastbarkeit', async () => {
  const { UNTERLAGEN } = await laden();
  for (const [r, klein, gross] of UNTERLAGEN['kennlinie-widerstand'].lehrkraft.tabelle.zeilen) {
    const zahl = x => parseFloat(x.replace(',', '.')), R = zahl(r);
    assert.ok(zahl(klein) <= Math.sqrt(0.25 * R) + 0.05 && zahl(gross) <= Math.sqrt(2 * R) + 0.05, r);
  }
});
