// Optische Geräte für die Versuche brechung, totalreflexion, brennweite, sammellinse und auge.
// 3D-Modelle mit dem Werkzeugkasten k und passende Teile für die 2D-Zeichnung. Teile stehen um den Ursprung, das Licht läuft nach +x.
import { kasten, linie, pfad } from '../../zeichnen.js';

export const zahl = (x, n = 0) => x.toFixed(n).replace('.', ',').replace('-', '−');
/** Fallen weglassen, die zu nah am richtigen Wert liegen */
export const nurFalsche = (wert, toleranz, fallen) => fallen.filter(([w]) => Math.abs(w - wert) > toleranz * 1.5);
/** Deckkraft eines Strahls: auch schwaches Licht (4 %) bleibt sichtbar */
export const deckkraft = anteil => (anteil <= 0 ? 0 : 0.1 + 0.9 * Math.min(1, anteil) ** 0.6);

const netz = (k, form, farbe, wohin, ort = [0, 0, 0]) => { const o = new k.T.Mesh(form, k.mat(farbe)); o.position.set(...ort); wohin.add(o); return o; };
export const klar = (k, farbe = 0xbfe3ee, deck = 0.45) => k.mat(farbe, { transparent: true, opacity: deck, roughness: 0.08, side: k.T.DoubleSide, depthWrite: false });
const kanten = (k, form, wohin, farbe = 0x3f6f86) => { const o = new k.T.LineSegments(new k.T.EdgesGeometry(form, 30), new k.T.LineBasicMaterial({ color: farbe })); wohin.add(o); return o; };

/** LED-Lichtbox mit Batterie. fenster: [[quer, Breite], …] leuchtende Öffnungen vorn */
export function lichtbox(k, g, { fenster = [[0, 0.8]], breite = 1.3, licht = 0xfff3c0 } = {}) {
  k.box(1.6, 0.74, breite, 0x2d3a52, [0, 0.45, 0], g);
  k.box(1.64, 0.07, breite + 0.05, 0x1b2436, [0, 0.85, 0], g);
  k.box(0.08, 0.66, breite - 0.12, 0x0d1118, [0.82, 0.45, 0], g);
  for (const z of [-1, 1]) for (const x of [-0.6, 0.6]) k.zylinder(0.1, 0.08, 0x111111, [x, 0.04, z * (breite / 2 - 0.15)], g);
  for (let i = 0; i < 5; i++) k.box(0.06, 0.02, breite * 0.55, 0x05070b, [0.1 + i * 0.14, 0.892, 0], g); // Lüftung
  k.box(0.42, 0.03, 0.42, 0xd9dee8, [-0.45, 0.895, 0], g); // Schalter
  k.box(0.2, 0.08, 0.3, 0xc01530, [-0.45, 0.93, 0], g);
  k.box(0.7, 0.36, 0.02, 0x46587a, [-0.25, 0.45, breite / 2 + 0.005], g); // Batteriefach
  k.box(0.12, 0.05, 0.03, 0x1b2436, [-0.25, 0.6, breite / 2 + 0.015], g);
  const m = new k.T.MeshBasicMaterial({ color: licht });
  for (const [z, b] of fenster) k.box(0.02, 0.5, b, m, [0.865, 0.4, z], g);
  return { an(ja) { m.color.setHex(ja ? licht : 0x59606e); } };
}

/** Blende: schwarze Platte mit einem senkrechten Spalt */
export function blende(k, g) {
  for (const s of [-1, 1]) { k.box(0.07, 0.95, 0.72, 0x23262d, [0, 0.5, s * 0.4], g); k.box(0.5, 0.08, 0.16, 0x3b4048, [0, 0.04, s * 0.62], g); }
  k.box(0.07, 0.2, 0.1, 0x23262d, [0, 0.875, 0], g);
}

/** Spiegel auf einem Fuß */
export function spiegel(k, g) {
  k.zylinder(0.4, 0.12, 0x3b4048, [0, 0.06, 0], g);
  k.box(0.08, 1.3, 1.2, 0x3b4048, [0.03, 0.76, 0], g);
  k.box(0.03, 1.18, 1.08, k.mat(0xcfe0ec, { metalness: 0.7, roughness: 0.08 }), [-0.03, 0.76, 0], g);
}

/** Körper aus einem halben Zylinder. Mittelpunkt der flachen Seite im Ursprung, Wölbung nach +x */
export function halbkoerper(k, g, { r = 1.5, h = 0.5 } = {}) {
  const f = new k.T.Shape();
  f.moveTo(0, -r); f.absarc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); f.lineTo(0, -r);
  const form = new k.T.ExtrudeGeometry(f, { depth: h, bevelEnabled: false, curveSegments: 40 });
  form.rotateX(-Math.PI / 2);
  const m = klar(k, 0xbfe3ee, 0.42), o = netz(k, form, m, g);
  kanten(k, form, g);
  o.renderOrder = 2;
  return m;
}

/** Runde Linse mit der Achse entlang x. dicke: Wölbung je Seite, negativ für eine Zerstreuungslinse */
export function linsenglas(k, g, { r = 0.6, dicke = 0.15, rand = 0.05, ort = [0, 0, 0], farbe = 0x9fd3ea } = {}) {
  const halb = x => (dicke >= 0 ? rand / 2 + dicke * (1 - x * x) : rand / 2 - dicke * x * x), n = 14, p = [];
  for (let i = 0; i <= n; i++) p.push(new k.T.Vector2(r * i / n, halb(i / n)));
  for (let i = n; i >= 0; i--) p.push(new k.T.Vector2(r * i / n, -halb(i / n)));
  const form = new k.T.LatheGeometry(p, 48);
  form.rotateZ(Math.PI / 2);
  const o = netz(k, form, klar(k, farbe, 0.6), g, ort);
  o.renderOrder = 2;
  return o;
}

/** Fassung: Ring um die Achse x */
export function fassung(k, g, r, y, farbe = 0x23262d) {
  const o = k.ring(r + 0.05, 0.07, farbe, [0, y, 0], g);
  o.rotation.y = Math.PI / 2;
  return o;
}

/** Reiter für die optische Bank mit Stab bis zur Höhe hoehe */
export function reiter(k, g, hoehe) {
  k.box(0.5, 0.3, 0.78, 0x23262d, [0, 0.2, 0], g);
  k.zylinder(0.09, 0.16, 0xc01530, [0, 0.22, 0.45], g, { liegend: 'z' });
  k.zylinder(0.12, 0.2, 0x3b4048, [0, 0.42, 0], g);
  if (hoehe > 0.5) k.zylinder(0.055, hoehe - 0.45, k.mat(0xb9c0c9, { metalness: 0.6, roughness: 0.35 }), [0, 0.45 + (hoehe - 0.45) / 2, 0], g);
}

/** Schiene der optischen Bank */
export function schiene(k, von, bis) {
  const m = k.mat(0xaeb6c0, { metalness: 0.5, roughness: 0.4 }), l = bis - von, x = (von + bis) / 2;
  k.box(l, 0.1, 0.62, m, [x, 0.05, 0]);
  for (const z of [-0.26, 0.26]) k.box(l, 0.07, 0.1, m, [x, 0.13, z]);
  for (const q of [von, bis]) k.box(0.08, 0.2, 0.7, 0x23262d, [q, 0.1, 0]);
}

/** Linse in Fassung auf einem Reiter, Mitte in der Höhe y */
export function bankLinse(k, g, y, form) {
  reiter(k, g, y - form.r - 0.05);
  fassung(k, g, form.r, y);
  return linsenglas(k, g, { ...form, ort: [0, y, 0] });
}

/** Schirm auf einem Reiter. malen(c, breite, hoehe, …) bemalt die Seite, auf die das Licht fällt. */
export function bankSchirm(k, g, y, groesse, malen) {
  reiter(k, g, y - groesse / 2);
  k.box(0.08, groesse + 0.12, groesse + 0.12, 0x59606e, [0.06, y, 0], g);
  const t = k.tafel(groesse, groesse, malen, [0, y, 0], g, { px: 200 });
  t.rotation.y = -Math.PI / 2;
  k.box(0.05, 0.03, 0.85, 0xc01530, [0, 0.06, 0.85], g); // Zeiger zum Lineal
  return t;
}

// ---------- 2D ----------
/** Schnitt durch eine Linse, h: halbe Höhe, d: Wölbung (negativ: Zerstreuungslinse) */
export const linse2d = (x, y, h, d, o = {}) => pfad(d >= 0
  ? `M${x} ${y - h}Q${x + 2 * d} ${y} ${x} ${y + h}Q${x - 2 * d} ${y} ${x} ${y - h}z`
  : `M${x - 4 + d} ${y - h}H${x + 4 - d}Q${x + 4 + d * 0.6} ${y} ${x + 4 - d} ${y + h}H${x - 4 + d}Q${x - 4 - d * 0.6} ${y} ${x - 4 + d} ${y - h}z`, { fill: '#cfeaf5', stroke: '#2b6f8c', ...o });
export const lichtbox2d = (x, y, b = 84, h = 62) => kasten(x, y - h / 2, b, h, { fill: '#2d3a52', rx: 5 }) + kasten(x + b - 6, y - h / 2 + 8, 6, h - 16, { fill: '#ffe27a', 'stroke-width': 1.5 });
export const spiegel2d = (x, y, h = 32) => linie(x, y - h, x, y + h, { 'stroke-width': 8, stroke: '#8fb4cc' }) + linie(x + 5, y - h, x + 5, y + h);
