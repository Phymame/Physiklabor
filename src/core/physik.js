// Physik und Prüflogik. Keine Darstellung hier: läuft im Browser und in Node (siehe test/).
(function (root) {
'use strict';

// Buchsen je Gerät. Reihenfolge: erste Buchse = Plus bzw. Eingang.
const TEILE = {
  netz:   { name: 'Netzgerät',          buchsen: ['netz+', 'netz-'] },
  ampere: { name: 'Amperemeter',        buchsen: ['ampere+', 'ampere-'] },
  volt:   { name: 'Voltmeter',          buchsen: ['volt+', 'volt-'] },
  halter: { name: 'Bauteil im Halter',  buchsen: ['halter1', 'halter2'] },
  schalter: { name: 'Schalter',         buchsen: ['schalter1', 'schalter2'] },
  zusatz: { name: 'Zusatzwiderstand',   buchsen: ['zusatz1', 'zusatz2'] },
};
const U_MAX = 12.4, U_MAX_DRAHT = 3, I_SICHERUNG = 0.6; // beim dünnen Draht ist das Netzgerät auf 3 V begrenzt
const R_NETZ = 0.1, R_AMPERE = 0.1, R_VOLT = 1e7, R_ZUSATZ = 100;

// Aus dem Startcode entstehen feste Bauteilwerte und kleine Messabweichungen.
function hash(text) {
  let h = 2166136261;
  for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
function bauteile(code) {
  const r = [100, 120, 150, 180, 220][Math.floor(hash(code + 'R') * 5)];
  return {
    R: r * (0.98 + 0.04 * hash(code + 'Rt')),
    draht: 56 + 14 * hash(code + 'D'), // Ω je Meter: Konstantandraht, etwa 0,1 mm dick (im Mittel 62 Ω/m)
    lampe: { I12: 0.088 + 0.024 * hash(code + 'L'), n: 0.52 + 0.06 * hash(code + 'n') },
  };
}
// Glühlampe: Der Draht wird heiß, sein Widerstand steigt. Näherung I ~ U^n, bei kleiner Spannung ohmsch.
function lampenstrom(U, l) {
  const u = Math.abs(U), U0 = 0.4;
  const I = u >= U0 ? l.I12 * Math.pow(u / 12, l.n) : l.I12 * Math.pow(U0 / 12, l.n) * u / U0;
  return Math.sign(U) * I;
}

function gauss(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let k = i + 1; k < n; k++) {
      const f = A[k][i] / A[i][i];
      if (!f) continue;
      for (let j = i; j < n; j++) A[k][j] -= f * A[i][j];
      b[k] -= f * b[i];
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j < n; j++) b[i] -= A[i][j] * b[j];
    b[i] /= A[i][i];
  }
  return b;
}

// Knotenpotenzialverfahren für beliebige Verkabelungen.
// s: { teile:[…], kabel:[[a,b]…], prueffling:'R'|'L'|'D', regler:0..100, schalterZu:bool, code, laenge: cm, nur beim Draht }
function loese(s) {
  const bt = bauteile(s.code), eltern = {};
  const find = x => eltern[x] === x ? x : (eltern[x] = find(eltern[x]));
  for (const t of s.teile) for (const b of TEILE[t].buchsen) eltern[b] = b;
  for (const [a, b] of s.kabel) if (a in eltern && b in eltern) eltern[find(a)] = find(b);
  const idx = {}; let n = 0;
  for (const b in eltern) { const w = find(b); if (!(w in idx)) idx[w] = n++; }
  const k = b => idx[find(b)], hat = t => s.teile.includes(t);
  const E = (s.prueffling === 'D' ? U_MAX_DRAHT : U_MAX) * s.regler / 100;
  let rl = 60, v = [];
  const zweige = () => {
    const z = [];
    if (hat('ampere')) z.push(['ampere', R_AMPERE]);
    if (hat('volt')) z.push(['volt', R_VOLT]);
    if (hat('halter')) z.push(['halter', { R: bt.R, L: rl, D: bt.draht * s.laenge / 100 }[s.prueffling]]);
    if (hat('zusatz')) z.push(['zusatz', R_ZUSATZ]);
    if (hat('schalter') && s.schalterZu) z.push(['schalter', 0.01]);
    return z;
  };
  const strom = {}, spannung = {};
  if (!n) return { E, strom, spannung, sicherung: false, k };
  for (let lauf = 0; lauf < 80; lauf++) {
    const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1e-10 : 0));
    const b = Array(n).fill(0);
    const leit = (p, q, g) => { A[p][p] += g; A[q][q] += g; A[p][q] -= g; A[q][p] -= g; };
    for (const [t, r] of zweige()) leit(k(TEILE[t].buchsen[0]), k(TEILE[t].buchsen[1]), 1 / r);
    if (hat('netz')) {
      const p = k('netz+'), q = k('netz-');
      leit(p, q, 1 / R_NETZ); b[p] += E / R_NETZ; b[q] -= E / R_NETZ;
    }
    v = gauss(A, b);
    if (s.prueffling !== 'L' || !hat('halter')) break;
    const u = Math.abs(v[k('halter1')] - v[k('halter2')]);
    const neu = u < 1e-6 ? 0.4 / lampenstrom(0.4, bt.lampe) : u / lampenstrom(u, bt.lampe);
    if (Math.abs(neu - rl) < 1e-6 * rl) break;
    rl = (rl + neu) / 2;
  }
  for (const [t, r] of zweige()) {
    spannung[t] = v[k(TEILE[t].buchsen[0])] - v[k(TEILE[t].buchsen[1])];
    strom[t] = spannung[t] / r;
  }
  if (hat('netz')) strom.netz = (E - (v[k('netz+')] - v[k('netz-')])) / R_NETZ;
  return { E, strom, spannung, sicherung: Math.abs(strom.netz || 0) > I_SICHERUNG, k };
}

// Was die Zeiger anzeigen, mit kleiner, je Einstellung fester Messabweichung.
function anzeige(s) {
  const l = loese(s);
  if (l.sicherung) return { U: 0, I: 0, sicherung: true, P: 0 };
  const w = m => 1 + 0.02 * (hash(s.code + s.prueffling + (s.prueffling === 'D' ? s.laenge + '/' : '') + s.regler + m) - 0.5);
  return {
    U: (l.spannung.volt || 0) * w('U'), I: (l.strom.ampere || 0) * 1000 * w('I'), sicherung: false,
    P: Math.abs((l.spannung.halter || 0) * (l.strom.halter || 0)),
  };
}

// Prüft den Aufbau an seinem elektrischen Verhalten, nicht an einer Musterlösung.
// Rückgabe: { ok, fehler: Schlüssel }, Texte stehen in texte.js.
function pruefeAufbau(s) {
  for (const t of ['netz', 'halter', 'ampere', 'volt']) if (!s.teile.includes(t)) return { ok: false, fehler: 'fehlt_' + t };
  const l = loese({ ...s, regler: 50, schalterZu: true });
  const Ih = l.strom.halter, Ia = l.strom.ampere, Uh = l.spannung.halter, Uv = l.spannung.volt;
  if (l.sicherung) return { ok: false, fehler: Math.abs(Ia) > I_SICHERUNG ? 'ampere_parallel' : 'kurzschluss' };
  if (Math.abs(Ih) < 1e-4) {
    const ohne = loese({ ...s, regler: 50, schalterZu: true, kabel: s.kabel.concat([['volt+', 'volt-']]) });
    return { ok: false, fehler: Math.abs(ohne.strom.halter) > 1e-4 && Math.abs(Uv) > 1 ? 'volt_reihe' : 'offen' };
  }
  if (Math.abs(Ia) < 1e-4) return { ok: false, fehler: 'ampere_ohne' };
  if (Math.abs(Math.abs(Ia) - Math.abs(Ih)) > 0.01 * Math.abs(Ih)) return { ok: false, fehler: 'ampere_falsch' };
  if (Math.abs(Uv) < 0.05) return { ok: false, fehler: 'volt_ohne' };
  if (Math.abs(Math.abs(Uv) - Math.abs(Uh)) > 0.02 * Math.abs(Uh)) return { ok: false, fehler: 'volt_falsch' };
  if (Ia < 0) return { ok: false, fehler: 'ampere_pol' };
  if (Uv < 0) return { ok: false, fehler: 'volt_pol' };
  return { ok: true };
}

const TOL_U = 0.3, TOL_I = 3;
const richtigAbgelesen = (w, z, tolU = TOL_U, tolI = TOL_I) => ({ U: Math.abs(w.U - z.U) <= tolU, I: Math.abs(w.I - z.I) <= tolI });

// Messreihe: mindestens 6 gültige Werte, unten und oben gemessen, keine großen Lücken.
function pruefeReihe(werte) {
  const g = werte.filter(w => w.ok).map(w => w.U).sort((a, b) => a - b);
  const versch = g.filter((u, i) => !i || u - g[i - 1] > 0.4);
  let luecke = 0;
  versch.forEach((u, i) => { if (i) luecke = Math.max(luecke, u - versch[i - 1]); });
  return {
    anzahl: versch.length, genug: versch.length >= 6,
    unten: versch.length > 0 && versch[0] <= 2.5, oben: versch.length > 0 && versch[versch.length - 1] >= 10,
    luecken: versch.length > 1 && luecke <= 3.2, falsch: werte.length - g.length,
    get ok() { return this.genug && this.unten && this.oben && this.luecken; },
  };
}

// Messreihe am Draht: mindestens 5 Längen, kurz und lang, keine großen Lücken, immer (fast) dieselbe Spannung.
function pruefeLaengen(werte) {
  const g = werte.filter(w => w.ok), l = g.map(w => w.l).sort((a, b) => a - b), u = g.map(w => w.U).sort((a, b) => a - b);
  const versch = l.filter((x, i) => !i || x - l[i - 1] >= 3), bis = versch.at(-1) || 0;
  const luecke = Math.max(0, ...versch.slice(1).map((x, i) => x - versch[i]));
  return {
    anzahl: versch.length, bis, genug: versch.length >= 5, unten: versch.length > 0 && versch[0] <= 30, oben: bis >= 90,
    luecken: versch.length > 1 && luecke <= 30, fair: u.length > 1 && u.at(-1) - u[0] <= 0.1 * u[u.length >> 1] + 0.05,
    get ok() { return this.genug && this.unten && this.oben && this.luecken && this.fair; },
  };
}

// Vergleicht den berechneten Widerstand mit den eigenen Messwerten.
function pruefeR(eingabe, U, ImA) {
  const soll = U / (ImA / 1000);
  if (!(eingabe > 0) || !isFinite(soll)) return 'leer';
  const q = eingabe / soll;
  if (Math.abs(q - 1) <= 0.05) return 'ok';
  if (Math.abs(q * 1000 - 1) <= 0.05) return 'einheit';
  if (Math.abs(eingabe * soll - 1) <= 0.05 || Math.abs(eingabe / (ImA / U) - 1) <= 0.05) return 'kehrwert';
  return 'falsch';
}

root.Physik = { gauss, TEILE, U_MAX, hash, bauteile, lampenstrom, loese, anzeige, pruefeAufbau, richtigAbgelesen, pruefeReihe, pruefeLaengen, pruefeR };
if (typeof module !== 'undefined') module.exports = root.Physik;
})(typeof window !== 'undefined' ? window : globalThis);
