const test = require('node:test'), assert = require('node:assert');
globalThis.window = globalThis; // der Kern hängt sich im Browser an window
const laden = async () => ({ ...await import('../src/lib/protokoll/aufgaben.js'), ...await import('../src/lib/protokoll/stand.js'), ...await import('../src/lib/protokoll/pruefstand.js'), sim: await import('../src/lib/stromkreis/stand.js') });
const VORGABE = { niveau: 1, einfach: false };
const lampe = (S, id, werte) => werte.split('').forEach((w, i) => { S.beob[id]['z' + i].lampe = w === '1' ? 'an' : 'aus'; });

test('Schaltertabellen: Abweichungen fallen auf, beide Wechselschaltungen sind richtig', async () => {
  const { standFuer, erstellePruefstand, PROTOKOLL } = await laden();
  const zahl = (versuch, id, werte) => { const S = standFuer(versuch, [], VORGABE).neu(); lampe(S, id, werte); return erstellePruefstand(S, versuch, []).auffaellig(PROTOKOLL[versuch].tabellen.find(x => x.id === id)).length; };
  assert.equal(zahl('undoder', 'und', '0001'), 0); assert.equal(zahl('undoder', 'oder', '0111'), 0); assert.equal(zahl('undoder', 'und', '0111'), 2);
  assert.equal(zahl('wechselschaltung', 'wechsel', '1001'), 0); assert.equal(zahl('wechselschaltung', 'wechsel', '0110'), 0); assert.equal(zahl('wechselschaltung', 'wechsel', '1000'), 1);
});
test('Bleistiftmine darf leuchten oder nicht, Kisten müssen nur in sich stimmen', async () => {
  const { standFuer, erstellePruefstand, PROTOKOLL } = await laden(), S = standFuer('leiter', [], VORGABE).neu(3), P = erstellePruefstand(S, 'leiter', []);
  const [stoffe, kisten] = PROTOKOLL.leiter.tabellen;
  for (const [id, l] of Object.entries({ kupfer: 'an', eisen: 'an', alu: 'an', holz: 'aus', kunststoff: 'aus', glas: 'aus' })) S.beob.stoffe[id].lampe = l;
  for (const l of ['an', 'aus']) { S.beob.stoffe.graphit.lampe = l; assert.equal(P.auffaellig(stoffe).length, 0); }
  S.beob.stoffe.eisen.lampe = 'aus'; assert.equal(P.auffaelligeNamen(stoffe), 'Eisennagel');
  Object.assign(S.beob.kisten.kisteA, { lampe: 'an', schluss: 'ja' }); Object.assign(S.beob.kisten.kisteB, { lampe: 'an', schluss: 'nein' });
  assert.equal(P.auffaelligeNamen(kisten), 'Kiste B');
});
test('Stände von Simulation und echtem Versuch werden nie verwechselt', async () => {
  const { standFuer, PROTOKOLL, sim } = await laden();
  for (const v of Object.keys(PROTOKOLL)) {
    const echt = standFuer(v, [], VORGABE), virtuell = sim.standFuer(v);
    assert.equal(echt.lies(virtuell.neu()), null); assert.equal(virtuell.lies(echt.neu()), null);
    assert.deepEqual(echt.lies(JSON.parse(JSON.stringify(echt.lies(echt.neu())))), echt.lies(echt.neu()), v);
  }
  const n = standFuer('leiter', ['probe'], VORGABE).lies({ versuch: 'leiter-real', niveau: 9, gesehen: { probe: 'ja' }, beob: { stoffe: { holz: { lampe: '<b>' } } } });
  assert.deepEqual([n.niveau, n.gesehen.probe, n.beob.stoffe.holz.lampe], [3, false, '']);
});
test('Geladene Zeichnungen enthalten nur Zahlen innerhalb der Fläche', async () => {
  const { zeichnungAus } = await import('../src/lib/protokoll/zeichnung.js');
  assert.deepEqual(zeichnungAus([[0, 0, 9999, -5], [1, 2, 3], ['<b>', 1, 2, 3], 'x', null, [1.4, 2, 3, 4]]), [[0, 0, 560, 0], [1, 2, 3, 4]]);
  assert.deepEqual(zeichnungAus('nein'), []);
});
