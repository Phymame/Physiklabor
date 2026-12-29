const test = require('node:test'), assert = require('node:assert');
const P = require('../src/core/physik.js'), { kennlinie, draht, schneidet } = require('../src/core/kabelweg.js');
const K = { ...kennlinie(P.TEILE), schneidet }, KENN = K;
const alle = Object.keys(P.TEILE), grund = ['netz', 'ampere', 'volt', 'halter'];
const D3 = draht(P.TEILE), beimDraht = Object.keys(D3.ORT);
const paare = teile => { const b = teile.flatMap(t => P.TEILE[t].buchsen); return b.flatMap((x, i) => b.slice(i + 1).map(y => [x, y])); };
// Echte Gehäuse aus szene.js: [x0, x1, y0, y1, z0, z1] relativ zum Gerät
const mess = [[-1.15, 1.15, 0, 1.9, -0.35, 0.36], [-1.15, 1.15, 0, 0.3, 0.3, 1.2]], sockel = b => [-b, b, 0, 0.38, -0.55, 0.55];
const KOERPER = { netz: [[-1.7, 1.7, 0, 1.7, -0.75, 0.79], [-1.5, 1.5, 0, 0.4, 0.65, 1.35], [0.37, 1.13, 0.67, 1.43, 0.7, 1.01]], ampere: mess, volt: mess,
  halter: [sockel(1.65), [-0.6, 0.6, 0.38, 1.5, -0.42, 0.42]], schalter: [sockel(1.3)], zusatz: [sockel(1.3), [-0.55, 0.55, 0.38, 0.92, -0.2, 0.2]] };
const MUSTER = [['netz+', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
const KOERPER_KENN = KOERPER;
const D = 0.055;
const KOERPER_DRAHT = { ...KOERPER, halter: [sockel(5.3), [-4.9, 4.9, 0.38, 0.72, -0.45, 0.35]] };
function treffer(teile, kabel, K = KENN, KOERPER = KOERPER_KENN) {
  const f = [];
  K.wege3d(teile, kabel).forEach(({ punkte }, i) => {
    for (const [x, y, z] of punkte) for (const t of teile) for (const [a, b, c, d, e, g] of KOERPER[t]) {
      const u = x - K.ORT[t].x, w = z - K.ORT[t].z;
      if (u > a - D && u < b + D && y > c - D && y < d + D && w > e - D && w < g + D) f.push(kabel[i].join('–') + ' durch ' + t);
    }
    for (const [x, , z] of punkte) if (Math.abs(x) > 6.7 || Math.abs(z) > 4.8) f.push(kabel[i].join('–') + ' neben dem Tisch');
  });
  return [...new Set(f)];
}
test('3D: kein Buchsenpaar führt durch ein Gerät', () => { for (const t of [grund, alle]) assert.deepEqual(paare(t).flatMap(p => treffer(t, [p])), []); });
test('3D: vollständige Schaltungen, auch mit mehreren Kabeln je Buchse', () => {
  assert.deepEqual(treffer(grund, MUSTER), []);
  assert.deepEqual(treffer(alle, [['netz+', 'schalter1'], ['schalter2', 'ampere+'], ['ampere-', 'zusatz1'], ['zusatz2', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']]), []);
  for (const b of alle.flatMap(t => P.TEILE[t].buchsen)) assert.deepEqual(treffer(alle, paare(alle).filter(p => p.includes(b)).slice(0, 3)), [], b);
});
test('3D beim Drahtversuch: kein Kabel durch Geräte oder über den Messdraht', () => {
  const t = kabel => treffer(beimDraht, kabel, D3, KOERPER_DRAHT);
  assert.deepEqual(paare(beimDraht).flatMap(p => t([p])), []); assert.deepEqual(treffer(grund, MUSTER, D3, KOERPER_DRAHT), []);
  assert.deepEqual(t([['netz+', 'schalter1'], ['schalter2', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']]), []);
  for (const b of beimDraht.flatMap(x => P.TEILE[x].buchsen)) assert.deepEqual(t(paare(beimDraht).filter(p => p.includes(b)).slice(0, 3)), [], b);
});
test('3D: Kabel gehen übereinander statt durcheinander', () => {
  const w = K.wege3d(grund, MUSTER).map(k => k.punkte); let min = 9;
  w.forEach((a, i) => w.slice(i + 1).forEach(b => { for (const p of a.slice(8, -8)) for (const q of b.slice(8, -8)) min = Math.min(min, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); }));
  assert.ok(min > 0.1, 'kleinster Abstand ' + min);
});
test('Schaltplan: kein Weg durch Symbole', () => {
  for (const t of [grund, alle]) for (const p of [...paare(t).map(x => [x]), MUSTER]) for (const [i, w] of K.wege2d(t, p).entries()) {
    assert.ok(w.every((q, j) => !j || q[0] === w[j - 1][0] || q[1] === w[j - 1][1]), 'rechtwinklig ' + p[i]);
    for (const s of t) assert.ok(!w.some((q, j) => j && K.schneidet(w[j - 1], q, K.SYMBOL[s])), p[i] + ' durch ' + s);
  }
});
test('Schaltplan: Leitungen liegen nicht aufeinander', () => {
  const VOLL = [['netz+', 'schalter1'], ['schalter2', 'ampere+'], ['ampere-', 'zusatz1'], ['zusatz2', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
  for (const [t, k] of [[grund, MUSTER], [alle, VOLL]]) {
    const st = K.wege2d(t, k).map(w => w.slice(1).map((q, j) => [w[j], q]));
    st.forEach((a, i) => st.slice(i + 1).forEach((b, j) => { for (const [p, q] of a) for (const [u, v] of b) for (const c of [0, 1]) {
      if (p[c] !== q[c] || u[c] !== v[c] || p[c] !== u[c]) continue;
      const d = 1 - c, l = Math.min(Math.max(p[d], q[d]), Math.max(u[d], v[d])) - Math.max(Math.min(p[d], q[d]), Math.min(u[d], v[d]));
      assert.ok(l <= 0 || p[d] === q[d] || u[d] === v[d], k[i] + ' auf ' + k[i + 1 + j]);
    } }));
  }
});
