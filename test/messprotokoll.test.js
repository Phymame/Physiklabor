const test = require('node:test'), assert = require('node:assert');
globalThis.window = globalThis; // der Kern hängt sich im Browser an window
const laden = async () => ({ ...await import('../src/lib/protokoll/messstand.js'), ...await import('../src/lib/protokoll/messpruefstand.js'), sim: await import('../src/lib/kennlinie/stand.js'), kern: await import('../src/core/index.js') });
const VORGABE = { niveau: 1, einfach: false }, ZIELE = { R: [0, 2, 4, 6, 8, 10, 12], L: [0, 0.5, 1, 2, 4, 6, 8, 10, 12] }, ID = { R: 'kennlinie-widerstand', L: 'kennlinie-lampe' };

test('Saubere Messreihen aller simulierten Bauteile sind unauffällig, ein grober Ausreißer wird gefunden', async () => {
  const { auffaelligeWerte, kern } = await laden();
  for (let c = 0; c < 200; c++) for (const teil of ['R', 'L']) {
    const b = kern.Physik.bauteile('C' + c), I = U => (teil === 'R' ? 1000 * U / b.R : 1000 * kern.Physik.lampenstrom(U, b.lampe)), fehler = i => 1 + 0.02 * Math.sin(i * 7 + c);
    const werte = ZIELE[teil].map((U, i) => ({ U, I: +(I(U) * fehler(i)).toFixed(1) }));
    assert.deepEqual(auffaelligeWerte(teil, werte), [], `C${c} ${teil}`);
    for (const i of werte.map((w, k) => k).filter(k => werte[k].U >= 1)) for (const f of [0.6, 1.5]) {
      const falsch = werte.map((w, k) => (k === i ? { U: w.U, I: w.I * f } : w));
      assert.deepEqual(auffaelligeWerte(teil, falsch).map(w => w.U), [werte[i].U], `C${c} ${teil} ${werte[i].U} V mal ${f}`);
    }
  }
});
test('In Ampere abgelesene Werte fallen immer auf', async () => {
  const { auffaelligeWerte } = await laden();
  assert.equal(auffaelligeWerte('R', [0, 2, 4, 6, 8, 10, 12].map(U => ({ U, I: U / 100 }))).length, 6);
});
test('Messreihe: 7 Werte bis zur Höchstspannung, der Vorschlag führt dorthin', async () => {
  const { messstandFuer, erstelleMesspruefstand } = await laden();
  for (const teil of ['R', 'L']) for (const umax of [4, 6, 12]) {
    const S = messstandFuer(ID[teil], VORGABE).neu(); S.umax = umax; const P = erstelleMesspruefstand(S, teil, []);
    assert.equal(P.messreihe().ok, false);
    for (let n = 0; P.naechsteSpannung() !== undefined; n++) { assert.ok(n < 10); S.werte[teil].push({ U: P.naechsteSpannung(), I: 1, ok: true }); }
    assert.ok(P.messreihe().ok, `${teil} bis ${umax} V`);
  }
});
test('Unmögliche Werte werden nicht eingetragen', async () => {
  const { messstandFuer, erstelleMesspruefstand } = await laden(), S = messstandFuer(ID.R, VORGABE).neu(), P = erstelleMesspruefstand(S, 'R', []);
  assert.deepEqual([[NaN, 1], [-1, 5], [12.6, 5], [5, 151], [12.4, 124], [0, 0]].map(([U, I]) => P.unmoeglich({ U, I })), ['zahl', 'negativ', 'spannung', 'strom', '', '']);
  S.umax = 5; assert.equal(P.unmoeglich({ U: 6, I: 60 }), 'spannung');
});
test('Messstände von Simulation und echtem Versuch werden nie verwechselt, geladene Werte geprüft', async () => {
  const { messstandFuer, sim } = await laden();
  for (const [teil, id] of Object.entries(ID)) {
    const echt = messstandFuer(id, VORGABE), virtuell = sim.standFuer(id);
    assert.equal(echt.lies(virtuell.neu()), null); assert.equal(virtuell.lies(echt.neu()), null);
    assert.deepEqual(echt.lies(JSON.parse(JSON.stringify(echt.lies(echt.neu())))), echt.lies(echt.neu()));
    const n = echt.lies({ versuch: id + '-real', umax: 99, vergleich: {}, werte: { [teil]: [{ U: 4, I: 40 }, { U: '<b>', I: 1 }, { U: 500, I: 1 }, null] }, gesehen: 'ja' });
    assert.deepEqual([n.umax, n.vergleich, n.werte[teil], n.gesehen], [12, '', [{ U: 4, I: 40, ok: true }], false]);
    assert.equal(echt.lies({ versuch: id + '-real', niveau: 2, vermutung: 'alt', beob: {} }).niveau, 2, 'Stand von vor dem Protokoll');
  }
});
