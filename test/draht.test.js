const test = require('node:test'), assert = require('node:assert');
globalThis.window = globalThis; // der Kern hängt sich im Browser an window
const laden = async () => ({ ...await import('../src/lib/messarten.js'), ...await import('../src/lib/protokoll/messstand.js'), ...await import('../src/lib/protokoll/messpruefstand.js'), sim: await import('../src/lib/kennlinie/stand.js'), pruef: await import('../src/lib/kennlinie/pruefstand.js'), P: (await import('../src/core/index.js')).Physik });
const KABEL = [['netz+', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
const tisch = (x = {}) => ({ teile: ['netz', 'ampere', 'volt', 'halter'], kabel: KABEL, prueffling: 'D', regler: 50, schalterZu: true, code: 'TEST', laenge: 50, ...x });

test('Doppelte Länge, doppelter Widerstand, alles im Messbereich', async () => {
  const { P } = await laden();
  for (let c = 0; c < 300; c++) {
    const a = l => P.anzeige(tisch({ code: 'C' + c, laenge: l })), R = l => { const { U, I } = a(l); return 1000 * U / I; };
    for (const l of [20, 100]) { const { U, I, sicherung } = a(l); assert.ok(!sicherung && I > 15 && I < 150 && U > 1.4 && U < 1.6, `C${c} ${l} cm: ${U} V, ${I} mA`); }
    assert.ok(Math.abs(R(80) / R(40) - 2) < 0.09, `C${c}: ${R(80) / R(40)}`);
  }
});
test('Aufbau mit dem Draht wird am Verhalten geprüft', async () => {
  const { P } = await laden(), f = (kabel, x) => P.pruefeAufbau(tisch({ kabel, ...x })).fehler;
  for (const laenge of [20, 100]) for (const regler of [0, 100]) assert.ok(P.pruefeAufbau(tisch({ laenge, regler })).ok);
  assert.equal(f([...KABEL, ['netz+', 'netz-']]), 'kurzschluss'); assert.equal(f(KABEL.slice(1)), 'offen'); assert.equal(f(KABEL.slice(0, 4)), 'volt_ohne');
  assert.equal(f([['netz+', 'ampere+'], ['ampere-', 'netz-'], ['netz+', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']]), 'ampere_parallel');
  assert.equal(f([['netz+', 'ampere-'], ['ampere+', 'halter1'], ...KABEL.slice(2)]), 'ampere_pol'); assert.equal(f([['netz+', 'ampere+'], ['ampere-', 'volt+'], ['volt-', 'halter1'], ['halter2', 'netz-']]), 'volt_reihe');
});
test('Messreihe: fünf Längen, kurz bis lang, Spannung bleibt gleich', async () => {
  const { P, MESSARTEN } = await laden(), w = (l, U = 1.5) => ({ l, U, I: 10, ok: true }), r = (...x) => P.pruefeLaengen(x);
  assert.ok(r(w(20, 1.46), w(40), w(60), w(80), w(100, 1.52)).ok); assert.ok(!r(w(20), w(40), w(60), w(80)).ok); assert.ok(!r(w(20), w(21), w(22), w(60), w(100)).genug);
  assert.ok(!r(w(20), w(30), w(40), w(50), w(100)).luecken); assert.deepEqual([r(w(20), w(40), w(60), w(80), w(100, 2)).fair, r(w(20), w(40), w(60), w(80), w(100, 2)).ok], [false, false]);
  const werte = []; for (let l; (l = MESSARTEN.D.naechster(werte)) !== undefined;) werte.push(w(l)); assert.ok(P.pruefeLaengen(werte).ok, 'der Vorschlag führt zum Ziel');
});
test('Achse reicht immer über den größten Wert, ohne Platz zu verschwenden', async () => {
  const { achsenende } = await laden();
  for (let R = 1; R < 2000; R *= 1.013) { const e = achsenende(R); assert.ok(e >= R && e <= R * 2.1, `${R}: ${e}`); }
});
test('Stände: geprüft, verlustfrei, Simulation und echter Versuch getrennt', async () => {
  const { sim, messstandFuer } = await laden(), v = sim.standFuer('drahtlaenge'), e = messstandFuer('drahtlaenge', { niveau: 1, einfach: false }), wert = { l: 40, U: 1.5, I: 61 };
  assert.equal(v.lies(e.neu()), null); assert.equal(e.lies(v.neu()), null); assert.equal(sim.standFuer('kennlinie-lampe').lies(v.neu()), null);
  const a = { ...v.neu(2), laenge: 73, regler: 60, werte: { D: [{ ...wert, ok: true }] } }, b = JSON.parse(JSON.stringify(a)); assert.deepEqual([v.lies(b).laenge, v.lies(b).regler, v.lies(b).werte], [73, 60, a.werte]);
  assert.equal(v.lies({ ...b, niveau: 1 }).regler, 50, 'auf Niveau 1 ist die Spannung fest'); assert.equal(v.lies({ ...b, laenge: 9999 }).laenge, 100);
  const n = e.lies({ versuch: 'drahtlaenge-real', umax: 12, werte: { D: [wert, { U: 1.5, I: 61 }, { ...wert, l: 1 }, { ...wert, I: 0.06 }, { ...wert, I: 5000 }] } }); assert.deepEqual([n.umax, n.werte.D], [3, [{ ...wert, ok: true }, { ...wert, I: 0.06, ok: false }]]);
});
test('Echte Messwerte: Ausreißer fallen auf, saubere Reihen nicht', async () => {
  const { auffaelligeWerte, erstelleMesspruefstand, messstandFuer } = await laden();
  for (const jeMeter of [62, 16, 7]) {
    const werte = [100, 80, 60, 40, 20].map((l, i) => ({ l, U: 1.5, I: 1500 / (jeMeter * l / 100 + 0.1) * (1 + 0.03 * Math.sin(i * 5)) })); assert.deepEqual(auffaelligeWerte('D', werte), [], jeMeter + ' Ω/m');
    for (const i of [0, 1, 2, 3, 4]) for (const f of [0.6, 1.5, 0.001]) assert.deepEqual(auffaelligeWerte('D', werte.map((w, k) => (k === i ? { ...w, I: w.I * f } : w))).map(w => w.l), [werte[i].l], `${jeMeter} Ω/m, ${werte[i].l} cm mal ${f}`);
  }
  const P = erstelleMesspruefstand(messstandFuer('drahtlaenge', { niveau: 1 }).neu(), 'D', []), w = { l: 40, U: 1.5, I: 60 };
  assert.deepEqual([w, { ...w, l: NaN }, { ...w, l: 0.4 }, { ...w, U: 5 }, { ...w, I: 1500 }, { ...w, I: -3 }].map(P.unmoeglich), ['', 'zahl', 'laenge', 'spannung', 'strom', 'negativ']); assert.equal(P.naechsterWert(), 100);
});
test('Drahttexte in beiden Sprachen, richtige Antworten vorhanden', async () => {
  const { TEXTE } = (await laden()).MESSARTEN.D, paare = [];
  (function sammle(x) { if (Array.isArray(x) && x.length === 2 && x.every(y => typeof y === 'string' && y.length > 12)) paare.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(sammle); })(TEXTE);
  assert.ok(paare.length > 60); for (const f of TEXTE.deuten) { assert.ok(f.a.some(([k]) => k === f.r)); for (const [, p] of f.a) assert.equal(p.length, 2); }
});
