// Kabelwege um die Geräte herum, für 3D-Tisch und Schaltplan. Keine Darstellung, läuft auch in Node (siehe test/).
(function (root) {
'use strict';

// ---------- 3D ----------
// Anordnung für den Versuch Kennlinie
const seite = b => [[-b, 0.42, 0], [b, 0.42, 0]], vorn = [[-0.5, 0.3, 0.95], [0.5, 0.3, 0.95]];
// x, z: Ort auf dem Tisch; b: Buchsen relativ dazu; f: Standfläche [x0, x1, z0, z1]; vorn: Kabel gehen nach vorn weg, sonst zur Seite
const ORT = {
  netz:     { typ: 'netz', x: 0,    z: -3.2, b: [[-0.8, 0.42, 1.15], [0.8, 0.42, 1.15]], f: [-1.7, 1.7, -0.75, 1.35], vorn: true },
  ampere:   { typ: 'messgeraet', x: -4.1, z: -0.4, b: vorn, f: [-1.15, 1.15, -0.35, 1.2], vorn: true },
  volt:     { typ: 'messgeraet', x: 4.0,  z: 1.9,  b: vorn, f: [-1.15, 1.15, -0.35, 1.2], vorn: true },
  halter:   { typ: 'halter', x: 0,    z: 1.9,  b: seite(1.25), f: [-1.65, 1.65, -0.55, 0.55] },
  schalter: { typ: 'schalter', x: 4.1,  z: -1.5, b: seite(0.8), f: [-1.3, 1.3, -0.55, 0.55] },
  zusatz:   { typ: 'zusatz', x: 0,    z: -0.5, b: seite(1.0), f: [-1.3, 1.3, -0.55, 0.55] },
};
// Drahtversuch: Der Messdraht ist lang und liegt vorn, die Messgeräte stehen dahinter.
const ORT_DRAHT = {
  netz:     { ...ORT.netz, z: -3.4 },
  ampere:   { ...ORT.ampere, x: -4.2, z: -0.7 },
  volt:     { ...ORT.volt, x: 0, z: 0.7 },
  halter:   { typ: 'draht', x: 0, z: 3.5, b: seite(4.95), f: [-5.3, 5.3, -0.6, 0.6] },
  schalter: { ...ORT.schalter, x: 4.2, z: -0.9 },
};
const RAND = 0.2, STECKER = 0.3, BODEN = 0.07;

// Schneidet die Strecke p–q das Innere des Rechtecks?
function schneidet([x1, y1], [x2, y2], [a, b, c, d]) {
  let t0 = 0, t1 = 1;
  for (const [p, dp, lo, hi] of [[x1, x2 - x1, a, b], [y1, y2 - y1, c, d]]) {
    if (Math.abs(dp) < 1e-9) { if (p <= lo + 1e-6 || p >= hi - 1e-6) return false; continue; }
    const u = (lo - p) / dp, v = (hi - p) / dp;
    t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
  }
  return t1 - t0 > 1e-6;
}
// Kürzester Weg am Boden über die Ecken der vergrößerten Standflächen
function bodenweg(a, b, rechtecke) {
  const gross = rechtecke.map(([p, q, r, s]) => [p - RAND, q + RAND, r - RAND, s + RAND]);
  const k = [a, b, ...gross.flatMap(([p, q, r, s]) => [[p, r], [q, r], [p, s], [q, s]])];
  const dist = k.map(() => Infinity), vor = [], fertig = [];
  dist[0] = 0;
  for (;;) {
    let i = -1;
    k.forEach((_, j) => { if (!fertig[j] && dist[j] < (i < 0 ? Infinity : dist[i])) i = j; });
    if (i < 0) return [a, b];
    if (i === 1) break;
    fertig[i] = true;
    k.forEach((q, j) => {
      const d = dist[i] + Math.hypot(q[0] - k[i][0], q[1] - k[i][1]) + 0.05;
      if (!fertig[j] && d < dist[j] && !gross.some(g => schneidet(k[i], q, g))) { dist[j] = d; vor[j] = i; }
    });
  }
  const w = []; for (let i = 1; i !== undefined; i = vor[i]) w.unshift(k[i]);
  return w;
}
const mische = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
function runde(w) { // Ecken abrunden und gleichmäßig abtasten
  const aus = [];
  const linie = (p, q) => { const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.12)); for (let i = 0; i < n; i++) aus.push(mische(p, q, i / n)); };
  let von = w[0];
  for (let i = 1; i < w.length - 1; i++) {
    const c = w[i], l = q => Math.hypot(q[0] - c[0], q[1] - c[1]), r = Math.min(0.35, l(w[i - 1]) / 2, l(w[i + 1]) / 2);
    const p = mische(c, w[i - 1], r / l(w[i - 1])), q = mische(c, w[i + 1], r / l(w[i + 1]));
    linie(von, p);
    for (let t = 0; t < 1; t += 0.2) aus.push(mische(mische(p, c, t), mische(c, q, t), t));
    von = q;
  }
  linie(von, w[w.length - 1]); aus.push(w[w.length - 1]);
  return aus;
}
// Liefert je Kabel { punkte: [[x,y,z]…], stecker: [[x,y,z],[x,y,z]] }
function rechne3d({ TEILE, ORT }, teile, kabel) {
  const buchse = id => { for (const t in ORT) { const i = TEILE[t].buchsen.indexOf(id); if (i >= 0) return { o: ORT[t], b: ORT[t].b[i] }; } };
  const flaechen = teile => teile.map(t => { const o = ORT[t]; return [o.x + o.f[0], o.x + o.f[1], o.z + o.f[2], o.z + o.f[3]]; });
  const rechtecke = flaechen(teile), belegt = {}, boden = [];
  const enden = kabel.map(paar => paar.map(id => {
      const { o, b } = buchse(id), n = belegt[id] = (belegt[id] ?? -1) + 1, s = Math.sign(b[0]);
      const fuss = [o.x + b[0], b[1] + 0.15 + n * STECKER, o.z + b[2]];
      const ab = o.vorn ? [fuss[0] + s * 0.28 * n, o.z + o.f[3] + 0.35] : [o.x + (s > 0 ? o.f[1] + 0.35 : o.f[0] - 0.35), fuss[2] + (b[2] < 0 ? -0.28 : 0.28) * n];
      return { id, fuss, ab };
    }));
  return enden.map(ende => {
    // Auch die Stellen meiden, an denen Kabel anderer Buchsen auf den Tisch kommen
    const fremd = enden.flat().filter(e => !ende.some(m => m.id === e.id)).map(({ fuss, ab }) => [Math.min(fuss[0], ab[0]) - 0.08, Math.max(fuss[0], ab[0]) + 0.08, Math.min(fuss[2], ab[1]) - 0.08, Math.max(fuss[2], ab[1]) + 0.08]);
    // Liegt schon ein Kabel im Weg, geht dieses darüber hinweg
    const lauf = runde(bodenweg(ende[0].ab, ende[1].ab, rechtecke.concat(fremd))).map(([x, z]) => {
      let y = BODEN;
      for (const [u, v, w] of boden) { const d = Math.hypot(x - u, z - w); if (d < 0.6) y = Math.max(y, BODEN + (v + 0.18 - BODEN) * Math.min(1, (0.6 - d) / 0.34)); }
      return [x, y, z];
    });
    const bogen = ({ fuss, ab }, y) => {
      const p = [fuss[0], fuss[1] + 0.34, fuss[2]], c = [p[0], p[1] + 0.3, p[2]], e = [ab[0], y, ab[1]], d = [e[0], y + 0.55, e[2]], l = [];
      for (let k = 0; k < 14; k++) { const t = k / 14, a = mische(p, c, t), b = mische(c, d, t), f = mische(d, e, t); l.push(mische(mische(a, b, t), mische(b, f, t), t)); }
      return l;
    };
    let punkte = [...bogen(ende[0], lauf[0][1]), ...lauf, ...bogen(ende[1], lauf[lauf.length - 1][1]).reverse()];
    for (let r = 0; r < 2; r++) punkte = punkte.map((p, i, l) => i && i < l.length - 1 ? p.map((v, k) => (l[i - 1][k] + 2 * v + l[i + 1][k]) / 4) : p);
    boden.push(...lauf);
    return { punkte, stecker: ende.map(e => e.fuss) };
  });
}

// ---------- Schaltplan ----------
const P2 = { 'netz+': [250, 60], 'netz-': [350, 60], 'ampere+': [90, 135], 'ampere-': [90, 235], schalter1: [520, 135], schalter2: [520, 235], zusatz1: [240, 175], zusatz2: [360, 175], halter1: [230, 295], halter2: [370, 295], 'volt+': [230, 380], 'volt-': [370, 380] };
const SYMBOL = { netz: [252, 348, 18, 78], ampere: [60, 120, 137, 233], volt: [232, 368, 352, 408], halter: [232, 368, 250, 322], schalter: [492, 606, 137, 233], zusatz: [242, 358, 138, 190] };
const XS = [12, 25, 40, 90, 135, 150, 165, 180, 195, 210, 230, 240, 250, 300, 350, 360, 370, 390, 405, 420, 435, 450, 465, 480, 520, 612];
const YS = [8, 60, 90, 100, 110, 135, 175, 205, 220, 235, 265, 280, 295, 335, 380, 414];
// Rechtwinklige Wege: kurz, wenige Ecken, nicht durch Symbole oder fremde Buchsen, möglichst nicht aufeinander
function rechne2d({ TEILE, P2, SYMBOL, XS, YS, senkrecht }, teile, kabel) {
  const ecken = new Set();
  const belegt = new Map(), nx = XS.length, ny = YS.length, R = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const da = teile.flatMap(t => TEILE[t].buchsen);
  return kabel.map(([von, nach]) => {
    const sperre = [...teile.map(t => SYMBOL[t]), ...da.filter(b => b !== von && b !== nach).map(b => [P2[b][0] - 13, P2[b][0] + 13, P2[b][1] - 13, P2[b][1] + 13])];
    const nr = id => YS.indexOf(P2[id][1]) * nx + XS.indexOf(P2[id][0]), start = nr(von), ziel = nr(nach);
    const dist = new Array(nx * ny * 4).fill(Infinity), vor = [], offen = new Set();
    for (let r = 0; r < 4; r++) { dist[start * 4 + r] = 0; offen.add(start * 4 + r); }
    let ende = -1;
    while (offen.size) {
      let z = -1; for (const o of offen) if (z < 0 || dist[o] < dist[z]) z = o;
      offen.delete(z);
      const n = z >> 2, r = z & 3, x = n % nx, y = (n - x) / nx;
      if (n === ziel) { ende = z; break; }
      R.forEach(([dx, dy], q) => {
        const u = x + dx, v = y + dy;
        if (u < 0 || v < 0 || u >= nx || v >= ny || (q + 2) % 4 === r && n !== start) return;
        const a = [XS[x], YS[y]], b = [XS[u], YS[v]], m = v * nx + u;
        if (sperre.some(s => schneidet(a, b, s))) return;
        const l = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
        const d = dist[z] + l + (q !== r && n !== start ? 40 : 0) + (belegt.has(Math.min(n, m) + '-' + Math.max(n, m)) ? 500 + 5 * l : 0)
          + (q !== r && ecken.has(n) && n !== start ? 200 : 0) + (dy === 0 && (senkrecht(von) && n === start || senkrecht(nach) && m === ziel) ? 45 : 0);
        const k = m * 4 + q;
        if (d < dist[k]) { dist[k] = d; vor[k] = z; offen.add(k); }
      });
    }
    if (ende < 0) return [P2[von], P2[nach]];
    const w = [];
    for (let z = ende; z !== undefined; z = vor[z]) { const n = z >> 2; w.unshift([XS[n % nx], YS[Math.floor(n / nx)]]); if (vor[z] !== undefined) { const m = vor[z] >> 2; belegt.set(Math.min(n, m) + '-' + Math.max(n, m), 1); } }
    for (let z = ende; z !== undefined; z = vor[z]) ecken.add(z >> 2);
    return w;
  });
}

// plan: { TEILE, ORT, P2, SYMBOL, XS, YS, senkrecht(buchse) }
const mache = plan => ({ ...plan, wege3d: (t, k) => rechne3d(plan, t, k), wege2d: (t, k) => rechne2d(plan, t, k) });
const messplan = ORT => TEILE => mache({ TEILE, ORT, P2, SYMBOL, XS, YS, senkrecht: id => /^(ampere|schalter)/.test(id) });
root.Kabelweg = { mache, schneidet, kennlinie: messplan(ORT), draht: messplan(ORT_DRAHT) };
if (typeof module !== 'undefined') module.exports = root.Kabelweg;
})(typeof window !== 'undefined' ? window : globalThis);
