const test = require('node:test'), assert = require('node:assert');
const S = require('../src/core/stromkreis-physik.js'), { schneidet } = require('../src/core/kabelweg.js');
const M = id => S.AUFGABEN[id].muster, f = (id, k) => S.pruefe(id, k).fehler;
const paare = id => { const b = S.AUFGABEN[id].teile.flatMap(t => S.TEILE[t].buchsen); return b.flatMap((x, i) => b.slice(i + 1).map(y => [x, y])); };
test('alle Vorlagen bestehen ihre Prüfung', () => { for (const id in S.AUFGABEN) assert.deepEqual(S.pruefe(id, M(id)), { ok: true }, id); });
test('typische Fehler werden benannt', () => {
  assert.equal(f('einfach', []), 'offen'); assert.equal(f('einfach', M('einfach').slice(1)), 'offen');
  assert.equal(f('einfach', [['bat+', 'l1a'], ['l1b', 'bat-']]), 'schalter_ohne');
  assert.equal(f('einfach', [['bat+', 's1a'], ['s1b', 'bat-'], ['bat+', 'l1a'], ['l1b', 'bat-']]), 'kurz');
  assert.equal(f('probe', [['bat+', 'l1a'], ['l1b', 'bat-']]), 'probe_ohne');
  assert.equal(f('reihe', [['bat+', 'l1a'], ['l1b', 'bat-'], ['l1a', 'l2a'], ['l1b', 'l2b']]), 'ist_parallel'); assert.equal(f('parallel', M('reihe')), 'ist_reihe');
  assert.equal(f('parallel', M('parallel').slice(0, 2)), 'nur_eine'); assert.equal(f('und', M('oder')), 'ist_oder'); assert.equal(f('oder', M('und')), 'ist_und');
  assert.equal(f('und', [['bat+', 's1a'], ['s1b', 'l1a'], ['l1b', 'bat-']]), 'nur_einer'); assert.equal(f('oder', [['bat+', 'l1a'], ['l1b', 'bat-']]), 'immer');
  assert.equal(f('wechsel', M('wechsel').slice(0, 4)), 'wechsel_falsch');
});
test('andere richtige Lösungen gelten auch', () => {
  assert.ok(S.pruefe('einfach', [['bat-', 's1b'], ['s1a', 'l1b'], ['l1a', 'bat+']]).ok); assert.ok(S.pruefe('und', [['bat+', 's1a'], ['s1b', 's2a'], ['s2b', 'l1a'], ['l1b', 'bat-']]).ok);
  assert.ok(S.pruefe('parallel', [['bat+', 'l1a'], ['l1b', 'bat-'], ['bat+', 'l2a'], ['l2b', 'bat-']]).ok); assert.ok(S.pruefe('wechsel', [['bat+', 'w1m'], ['bat-', 'l1a'], ['l1b', 'w2m'], ['w1a', 'w2b'], ['w1b', 'w2a']]).ok);
});
test('Physik: Helligkeit und Knotenregel', () => {
  const l = (id, x) => S.loese({ teile: S.AUFGABEN[id].teile, kabel: M(id), code: 'A', ...x }), e = l('einfach', { schalter: { schalter1: true } }), r = l('reihe'), p = l('parallel');
  assert.ok(e.hell.lampe1 > 0.99); assert.ok(r.hell.lampe1 < 0.5 && r.hell.lampe1 > 0.1); assert.ok(p.hell.lampe1 > 0.85);
  assert.ok(Math.abs(p.gesamt - p.strom.lampe1 - p.strom.lampe2) < 1e-6, 'Ströme addieren sich am Knoten'); assert.ok(Math.abs(r.gesamt - r.strom.lampe1) < 1e-6);
  for (const s in S.STOFFE) assert.equal((l('probe', { stoff: s }).hell.lampe1 || 0) > 0.05, S.leitet(s, 'A'), s);
  assert.equal(l('probe', { stoff: null }).hell.lampe1 > 0.05, false);
});
test('Kabel: nie durch Geräte (3D) oder Symbole (Schaltplan)', () => {
  const sockel = (b, t) => [-b, b, 0, 0.38, -t, t];
  const koerper = { batterie: [[-1.11, 1.11, 0, 1.6, -0.51, 0.31], [-1.1, 1.1, 0, 0.38, 0.3, 1.2]], lampe: [sockel(1.3, 0.55), [-0.42, 0.42, 0.38, 1.5, -0.42, 0.42]], schalter: [sockel(1.3, 0.55)], probe: [sockel(1.9, 0.55), [-1.0, 1.0, 0.38, 1.4, -0.35, 0.35]], wechsel: [sockel(1.3, 0.75)] };
  for (const id in S.AUFGABEN) {
    const A = S.anordnung(id), T = S.AUFGABEN[id].teile;
    for (const k of [...paare(id).map(p => [p]), M(id)]) {
      A.wege3d(T, k).forEach(({ punkte }, i) => { for (const [x, y, z] of punkte) { assert.ok(Math.abs(x) < 6.7 && Math.abs(z) < 4.8, k[i] + ' neben dem Tisch'); for (const t of T) for (const [a, b, c, d, e, g] of koerper[S.ORT[t].typ]) { const u = x - S.ORT[t].x, w = z - S.ORT[t].z; assert.ok(!(u > a - 0.055 && u < b + 0.055 && y > c && y < d + 0.055 && w > e - 0.055 && w < g + 0.055), `${id}: ${k[i]} durch ${t}`); } } });
      A.wege2d(T, k).forEach((w, i) => { for (let j = 1; j < w.length; j++) { assert.ok(w[j][0] === w[j - 1][0] || w[j][1] === w[j - 1][1], `${id}: ${k[i]} schräg`); for (const t of T) assert.ok(!schneidet(w[j - 1], w[j], A.SYMBOL[t]), `${id}: ${k[i]} durch ${t}`); } });
    }
  }
});
test('Kisten: Inhalt wechselt mit dem Startcode, alle vier kommen vor', () => {
  const da = new Set(); for (let i = 0; i < 60; i++) for (const k of ['kisteA', 'kisteB']) { const n = S.inhalt(k, 'C' + i); da.add(n); assert.notEqual(S.inhalt('kisteA', 'C' + i), S.inhalt('kisteB', 'C' + i)); assert.equal(S.leitet(k, 'C' + i), S.INHALT[n] !== null); }
  assert.equal(da.size, 4);
});
