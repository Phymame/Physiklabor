// Klasse 7: einfache Stromkreise. Geräte, Aufgaben, Schaltungsberechnung, Prüfregeln. Keine Darstellung.
(function (root) {
'use strict';
const P = root.Physik || require('./physik.js'), K = root.Kabelweg || require('./kabelweg.js');

const TEILE = {
  batterie:  { name: 'Batterie',   buchsen: ['bat+', 'bat-'] },
  schalter1: { name: 'Schalter 1', buchsen: ['s1a', 's1b'] },
  schalter2: { name: 'Schalter 2', buchsen: ['s2a', 's2b'] },
  lampe1:    { name: 'Lampe 1',    buchsen: ['l1a', 'l1b'] },
  lampe2:    { name: 'Lampe 2',    buchsen: ['l2a', 'l2b'] },
  probe:     { name: 'Probenhalter', buchsen: ['pa', 'pb'] },
  wechsel1:  { name: 'Wechselschalter 1', buchsen: ['w1m', 'w1a', 'w1b'] },
  wechsel2:  { name: 'Wechselschalter 2', buchsen: ['w2m', 'w2a', 'w2b'] },
};
// r: Widerstand der Probe in Ohm, null = Isolator; ab: ab welchem Niveau
const STOFFE = {
  kupfer:   { r: 0.05, ab: 1 }, eisen: { r: 0.1, ab: 1 }, alu: { r: 0.05, ab: 1 },
  holz:     { r: null, ab: 1 }, kunststoff: { r: null, ab: 1 }, glas: { r: null, ab: 2 }, graphit: { r: 9, ab: 2 },
  kisteA:   { kiste: true, ab: 1 }, kisteB: { kiste: true, ab: 1 },
};
// Was in den verschlossenen Kisten steckt, hängt vom Startcode ab.
const INHALT = { schluessel: 0.1, muenze: 0.1, radiergummi: null, korken: null };
function inhalt(kiste, code) { // in Kiste B steckt immer etwas anderes als in Kiste A
  const da = Object.keys(INHALT), a = da.splice(Math.floor(P.hash(code + 'kisteA') * 4), 1)[0];
  return kiste === 'kisteA' ? a : da[Math.floor(P.hash(code + 'kisteB') * 3)];
}
const widerstand = (stoff, code) => STOFFE[stoff].kiste ? INHALT[inhalt(stoff, code)] : STOFFE[stoff].r;
const leitet = (stoff, code) => widerstand(stoff, code) !== null;

const R_LAMPE = 15, U0 = 4.5, R_INNEN = 0.5, I_KURZ = 1.5, P_NORM = (U0 / (R_LAMPE + R_INNEN)) ** 2 * R_LAMPE;
// z: { teile, kabel, schalter: {name: zu?}, entfernt: {lampe: true}, stoff, code }
function loese(z) {
  const eltern = {}, find = x => eltern[x] === x ? x : (eltern[x] = find(eltern[x]));
  for (const t of z.teile) for (const b of TEILE[t].buchsen) eltern[b] = b;
  for (const [a, b] of z.kabel) if (a in eltern && b in eltern) eltern[find(a)] = find(b);
  const idx = {}; let n = 0; for (const b in eltern) { const w = find(b); if (!(w in idx)) idx[w] = n++; }
  const k = b => idx[find(b)], zweige = [], hat = t => z.teile.includes(t);
  for (const t of z.teile) {
    const b = TEILE[t].buchsen;
    if (t.startsWith('lampe') && !z.entfernt?.[t]) zweige.push([b[0], b[1], R_LAMPE, t]);
    if (t.startsWith('schalter') && z.schalter?.[t]) zweige.push([b[0], b[1], 0.01]);
    if (t.startsWith('wechsel')) zweige.push([b[0], b[z.schalter?.[t] ? 2 : 1], 0.01]);
    if (t === 'probe' && z.stoff && widerstand(z.stoff, z.code) !== null) zweige.push([b[0], b[1], widerstand(z.stoff, z.code)]);
  }
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1e-9 : 0)), c = Array(n).fill(0);
  const leit = (p, q, g) => { A[p][p] += g; A[q][q] += g; A[p][q] -= g; A[q][p] -= g; };
  for (const [a, b, r] of zweige) leit(k(a), k(b), 1 / r);
  if (hat('batterie')) { leit(k('bat+'), k('bat-'), 1 / R_INNEN); c[k('bat+')] += U0 / R_INNEN; c[k('bat-')] -= U0 / R_INNEN; }
  const v = n ? P.gauss(A, c) : [], hell = {}, strom = {};
  for (const [a, b, r, t] of zweige) if (t) { strom[t] = Math.abs(v[k(a)] - v[k(b)]) / r; hell[t] = Math.min(1, (strom[t] ** 2 * r / P_NORM) ** 0.7); }
  const gesamt = hat('batterie') ? (U0 - (v[k('bat+')] - v[k('bat-')])) / R_INNEN : 0;
  return { hell, strom, gesamt, kurz: gesamt > I_KURZ };
}

// ---------- Aufgaben ----------
const b = (x, y) => ({ 'bat+': [x, y], 'bat-': [x + 100, y] });
const l = (n, x, y) => ({ [`l${n}a`]: [x, y], [`l${n}b`]: [x + 140, y] });
const s = (n, x) => ({ [`s${n}a`]: [x, 135], [`s${n}b`]: [x, 235] });
const w = (n, x) => ({ [`w${n}m`]: [x, 135], [`w${n}a`]: [x - 30, 235], [`w${n}b`]: [x + 30, 235] });
const AUFGABEN = {
  einfach:  { teile: ['batterie', 'schalter1', 'lampe1'], p: { ...b(250, 60), ...s(1, 90), ...l(1, 230, 295) }, muster: [['bat+', 's1a'], ['s1b', 'l1a'], ['l1b', 'bat-']] },
  probe:    { teile: ['batterie', 'probe', 'lampe1'], p: { ...b(250, 60), pa: [90, 135], pb: [90, 235], ...l(1, 230, 295) }, muster: [['bat+', 'pa'], ['pb', 'l1a'], ['l1b', 'bat-']] },
  reihe:    { teile: ['batterie', 'lampe1', 'lampe2'], p: { ...b(250, 60), ...l(1, 100, 295), ...l(2, 360, 295) }, muster: [['bat+', 'l1a'], ['l1b', 'l2a'], ['l2b', 'bat-']] },
  parallel: { teile: ['batterie', 'lampe1', 'lampe2'], p: { ...b(250, 60), ...l(1, 230, 200), ...l(2, 230, 320) }, muster: [['bat+', 'l1a'], ['l1b', 'bat-'], ['l1a', 'l2a'], ['l1b', 'l2b']] },
  und:      { teile: ['batterie', 'schalter1', 'schalter2', 'lampe1'], p: { ...b(250, 60), ...s(1, 90), ...s(2, 520), ...l(1, 230, 295) }, muster: [['bat+', 's1a'], ['s1b', 'l1a'], ['l1b', 's2b'], ['s2a', 'bat-']] },
  oder:     { teile: ['batterie', 'schalter1', 'schalter2', 'lampe1'], p: { ...b(300, 60), ...s(1, 90), ...s(2, 210), ...l(1, 310, 295) }, muster: [['bat+', 's2a'], ['s2a', 's1a'], ['s2b', 'l1a'], ['s1b', 's2b'], ['l1b', 'bat-']] },
  wechsel:  { teile: ['batterie', 'wechsel1', 'wechsel2', 'lampe1'], p: { ...b(170, 60), ...w(1, 90), ...w(2, 530), ...l(1, 350, 60) }, muster: [['bat+', 'w1m'], ['bat-', 'l1a'], ['l1b', 'w2m'], ['w1a', 'w2a'], ['w1b', 'w2b']] },
};
const HELL = 0.05;
const lampe = (z, x, name = 'lampe1') => { const e = loese({ ...z, ...x }); return { an: (e.hell[name] || 0) > HELL, kurz: e.kurz }; };
// Lampe an/aus für die vier Stellungen 00, 10, 01, 11
const tabelle = (id, z) => { const [a, c] = AUFGABEN[id].teile.filter(t => /^(schalter|wechsel)/.test(t)); return [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => lampe(z, { schalter: { [a]: !!x, [c]: !!y } })); };

// Prüft am Verhalten der Schaltung, nicht an der Vorlage.
function pruefe(id, kabel) {
  const z = { teile: AUFGABEN[id].teile, kabel, schalter: {}, entfernt: {}, code: '' }, nein = fehler => ({ ok: false, fehler });
  if (id === 'einfach' || id === 'probe') {
    const auf = id === 'einfach' ? lampe(z, { schalter: {} }) : lampe(z, { stoff: 'holz' }), zu = id === 'einfach' ? lampe(z, { schalter: { schalter1: true } }) : lampe(z, { stoff: 'kupfer' });
    if (auf.kurz || zu.kurz) return nein('kurz');
    if (auf.an) return nein(id === 'einfach' ? 'schalter_ohne' : 'probe_ohne');
    return zu.an ? { ok: true } : nein('offen');
  }
  if (id === 'reihe' || id === 'parallel') {
    const e = loese(z), an = n => (e.hell[n] || 0) > HELL;
    if (e.kurz) return nein('kurz');
    if (!an('lampe1') && !an('lampe2')) return nein('offen');
    if (!an('lampe1') || !an('lampe2')) return nein('nur_eine');
    const rest = lampe(z, { entfernt: { lampe1: true } }, 'lampe2').an;
    return id === 'reihe' ? (rest ? nein('ist_parallel') : { ok: true }) : (rest ? { ok: true } : nein('ist_reihe'));
  }
  const t = tabelle(id, z), m = t.map(x => +x.an).join('');
  if (t.some(x => x.kurz)) return nein('kurz');
  if (id === 'wechsel') return m === '1001' || m === '0110' ? { ok: true } : nein(m === '0000' ? 'offen' : m === '1111' ? 'immer' : 'wechsel_falsch');
  const soll = { und: '0001', oder: '0111' };
  if (m === soll[id]) return { ok: true };
  return nein({ '0000': 'offen', '1111': 'immer', '0001': 'ist_und', '0111': 'ist_oder' }[m] || 'nur_einer');
}

// ---------- Anordnung ----------
const seite = [[-0.8, 0.42, 0], [0.8, 0.42, 0]], f = [-1.3, 1.3, -0.55, 0.55];
const wechsel = { typ: 'wechsel', b: [[-0.8, 0.42, 0], [0.8, 0.42, -0.36], [0.8, 0.42, 0.36]], f: [-1.3, 1.3, -0.75, 0.75] };
const ORT = {
  batterie: { typ: 'batterie', x: 0, z: -3.0, b: [[-0.7, 0.42, 0.85], [0.7, 0.42, 0.85]], f: [-1.1, 1.1, -0.5, 1.2], vorn: true },
  schalter1: { typ: 'schalter', x: -4.1, z: -0.8, b: seite, f }, schalter2: { typ: 'schalter', x: 4.1, z: -0.8, b: seite, f },
  probe: { typ: 'probe', x: -4.1, z: -0.8, b: [[-1.35, 0.42, 0], [1.35, 0.42, 0]], f: [-1.9, 1.9, -0.55, 0.55] }, wechsel1: { ...wechsel, x: -4.1, z: -0.8 }, wechsel2: { ...wechsel, x: 4.1, z: -0.8 },
  lampe1: { typ: 'lampe', x: -2.1, z: 2.1, b: seite, f }, lampe2: { typ: 'lampe', x: 2.1, z: 2.1, b: seite, f },
};
const sortiert = m => [...m].sort((x, y) => x - y);
function anordnung(id) {
  const { teile, p } = AUFGABEN[id], SYMBOL = {}, xs = new Set([12, 608]), ys = new Set([8, 412]);
  for (const t of teile) {
    const q = TEILE[t].buchsen.map(n => p[n]), x = q.map(v => v[0]), y = q.map(v => v[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y);
    SYMBOL[t] = y0 === y1 ? [x0 + 2, x1 - 2, y0 - 44, y0 + 26] : [x0 - 28, x1 + 38, y0 + 2, y1 - 2];
  }
  for (const [x, y] of teile.flatMap(t => TEILE[t].buchsen.map(n => p[n]))) { for (const d of [0, 20, -20, 45, -45, 70, -70]) { if (x + d > 12 && x + d < 608) xs.add(x + d); } for (const d of [0, 20, -20, 35, -35, 50, -50, 65]) if (y + d > 8 && y + d < 412) ys.add(y + d); }
  return K.mache({ TEILE, ORT, P2: p, SYMBOL, XS: sortiert(xs), YS: sortiert(ys), senkrecht: n => /^[swp]/.test(n) });
}
root.Stromkreis = { TEILE, STOFFE, AUFGABEN, ORT, loese, pruefe, tabelle, leitet, inhalt, INHALT, anordnung };
if (typeof module !== 'undefined') module.exports = root.Stromkreis;
})(typeof window !== 'undefined' ? window : globalThis);
