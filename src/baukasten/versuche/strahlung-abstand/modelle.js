// Gemeinsame Geräte für die Versuche zur Radioaktivität (und die Stoppuhr): 3D-Modelle, 2D-Zeichnungen, Zählstatistik
import { zufallAus } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';

/** Zahl der Impulse beim Mittelwert m. Schwankt wie beim Zählen (Wurzel aus m), höchstens 2 Standardabweichungen. Gleicher Schlüssel, gleiche Zahl. */
export function zaehle(m, schluessel) {
  const z = zufallAus(schluessel);
  let summe = -6;
  for (let i = 0; i < 12; i++) summe += z();
  return Math.max(0, Math.round(m + Math.max(-2, Math.min(2, summe)) * Math.sqrt(m)));
}
/** Fallen, die zufällig fast das richtige Ergebnis treffen, weglassen */
export const ohneTreffer = r => ({ ...r, fallen: r.fallen.filter(([w]) => Number.isFinite(w) && Math.abs(w - r.wert) > 1.5 * Math.max(r.toleranz.abs || 0, (r.toleranz.rel || 0) * Math.abs(r.wert))) });

// ---------- 3D ----------
function maleZeichen(c, x, y, r) { // Strahlenzeichen: schwarze Flügel auf gelbem Dreieck
  c.fillStyle = '#ffd200'; c.strokeStyle = '#111'; c.lineWidth = r * 0.12; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x, y - r * 1.75); c.lineTo(x + r * 1.65, y + r * 1.1); c.lineTo(x - r * 1.65, y + r * 1.1); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#111';
  c.beginPath(); c.arc(x, y, r * 0.17, 0, 7); c.fill();
  for (const w of [0, 120, 240]) { const a = (w + 60) * Math.PI / 180, b = a + Math.PI / 3; c.beginPath(); c.arc(x, y, r * 0.85, a, b); c.arc(x, y, r * 0.28, b, a, true); c.closePath(); c.fill(); }
}
const metall = k => k.mat(0xc3c9d1, { metalness: 0.55, roughness: 0.35 });
function stativ(k, x, hoehe, wohin) {
  k.zylinder(0.42, 0.12, 0x2b2f38, [x, 0.06, 0], wohin); k.zylinder(0.3, 0.06, 0x2b2f38, [x, 0.15, 0], wohin, { r2: 0.12 });
  k.zylinder(0.06, hoehe - 0.1, metall(k), [x, hoehe / 2, 0], wohin);
}
/** Zählrohr: Fenster bei x = 0, das Rohr zeigt nach hinten in Richtung dir (−1 links, 1 rechts). Buchse am hinteren Ende */
export function zaehlrohr(k, wohin, { dir = -1, r = 0.3, lang = 2, hoehe = 1 } = {}) {
  stativ(k, dir * lang * 0.55, hoehe - r * 0.6, wohin);
  k.zylinder(r, lang - 0.3, metall(k), [dir * (lang / 2 + 0.05), hoehe, 0], wohin, { liegend: 'x' });
  k.zylinder(r * 1.12, 0.2, 0x20242c, [dir * 0.1, hoehe, 0], wohin, { liegend: 'x' });
  k.zylinder(r * 0.8, 0.02, 0xd8a64a, [-dir * 0.005, hoehe, 0], wohin, { liegend: 'x' }); // dünnes Fenster
  k.zylinder(r * 1.05, 0.22, 0x20242c, [dir * (lang - 0.05), hoehe, 0], wohin, { liegend: 'x' });
  k.zylinder(r * 0.35, 0.18, metall(k), [dir * (lang + 0.13), hoehe, 0], wohin, { liegend: 'x' });
  k.ring(r * 1.04, 0.05, 0x20242c, [dir * lang * 0.55, hoehe, 0], wohin).rotation.y = Math.PI / 2; // Klemme
  k.schild('Zählrohr', [dir * lang * 0.5, hoehe + r + 0.42, 0], { hoehe: 0.36, wohin });
}
/** Umschlossenes Präparat: Metallstift mit Kapsel, Austritt bei x = 0, Stift zeigt in Richtung dir. Liefert das Namensschild, .text(neuer Name) */
export function praeparat(k, wohin, { dir = 1, r = 0.2, hoehe = 1, name = 'Präparat' } = {}) {
  stativ(k, dir * 0.85, hoehe - r * 0.5, wohin);
  k.zylinder(r, 0.35, metall(k), [dir * 0.18, hoehe, 0], wohin, { liegend: 'x' });
  k.zylinder(r * 0.6, 0.02, 0x4a4f58, [-dir * 0.005, hoehe, 0], wohin, { liegend: 'x' });
  k.zylinder(r * 0.55, 1.1, metall(k), [dir * 0.85, hoehe, 0], wohin, { liegend: 'x' });
  k.zylinder(r * 0.85, 0.3, 0xc01530, [dir * 1.45, hoehe, 0], wohin, { liegend: 'x' });
  k.box(0.26, r * 1.9, r * 1.9, 0x20242c, [dir * 0.85, hoehe, 0], wohin);
  k.tafel(0.95, 0.85, (c, w, h) => maleZeichen(c, w / 2, h * 0.62, h * 0.33), [dir * 0.85, hoehe * 0.5, 0.46], wohin, { px: 200, durchsichtig: true }).neu();
  return k.schild(name, [dir * 0.85, hoehe + r + 0.42, 0], { hoehe: 0.36, wohin });
}
/** Zählgerät, etwa 2,6 breit, Buchse links bei [−1,42; 0,45; 0]. .zeige(Zahl, Einheit) */
export function zaehler(k, wohin, name = 'Zähler') {
  k.box(2.6, 1.45, 1, 0xe6e9ee, [0, 0.82, 0], wohin); k.box(2.62, 0.1, 1.02, 0x1746d1, [0, 1.5, 0], wohin);
  for (const x of [-1.05, 1.05]) k.box(0.3, 0.1, 0.8, 0x20242c, [x, 0.05, 0], wohin);
  k.box(2.4, 1.2, 0.04, 0x2f3745, [0, 0.8, 0.51], wohin);
  for (const [x, c] of [[-0.9, 0x1f9d55], [-0.55, 0xc01530]]) k.zylinder(0.11, 0.1, c, [x, 0.38, 0.56], wohin, { liegend: 'z' });
  k.zylinder(0.17, 0.12, 0xd5dae2, [0.05, 0.38, 0.57], wohin, { liegend: 'z' }); k.box(0.03, 0.16, 0.03, 0xc01530, [0.05, 0.43, 0.64], wohin);
  for (let i = 0; i < 9; i++) k.zylinder(0.035, 0.02, 0x0c0f15, [0.65 + (i % 3) * 0.16, 0.24 + Math.floor(i / 3) * 0.14, 0.54], wohin, { liegend: 'z', ecken: 10 }); // Lautsprecher
  k.zylinder(0.12, 0.14, metall(k), [-1.36, 0.45, 0], wohin, { liegend: 'x' });
  k.schild(name, [0, 1.95, 0], { hoehe: 0.36, wohin });
  const feld = k.tafel(2.2, 0.66, (c, w, h, zahl = '–', einheit = '') => {
    c.fillStyle = '#1a0d0d'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle';
    c.fillStyle = '#ff5a48'; c.font = `bold ${h * 0.72}px ${k.SCHRIFT}`; c.textAlign = 'right'; c.fillText(zahl, w * 0.6, h * 0.55);
    c.fillStyle = '#fff'; c.font = `bold ${h * 0.21}px ${k.SCHRIFT}`; c.textAlign = 'left'; einheit.split('|').forEach((s, i, l) => c.fillText(s, w * 0.63, h * (0.5 + (i - (l.length - 1) / 2) * 0.32)));
  }, [0, 1.0, 0.54], wohin, { px: 200 });
  return { zeige: (zahl, einheit = 'Impulse|je Minute') => feld.neu(String(zahl), einheit) };
}
/** Stoppuhr, steht schräg auf dem Tisch, etwa 1,5 groß. .zeige('12,3 s') */
export function stoppuhr(k, wohin) {
  const g = k.gruppe([0, 0.86, 0], wohin); g.rotation.x = -0.22;
  k.zylinder(0.8, 0.26, 0x20242c, [0, 0, 0], g, { liegend: 'z' }); k.zylinder(0.7, 0.3, 0xffc400, [0, 0, 0], g, { liegend: 'z' });
  k.zylinder(0.13, 0.24, metall(k), [0, 0.88, 0], g); k.zylinder(0.19, 0.1, 0xc01530, [0, 1.02, 0], g);
  for (const s of [-1, 1]) { const b = k.zylinder(0.1, 0.2, metall(k), [s * 0.6, 0.62, 0], g); b.rotation.z = -s * 0.77; }
  const fuss = k.box(0.5, 0.9, 0.06, 0x5b6472, [0, 0.4, -0.5], wohin); fuss.rotation.x = 0.35;
  k.box(0.9, 0.08, 0.5, 0x5b6472, [0, 0.04, 0.1], wohin);
  const feld = k.tafel(1.2, 0.5, (c, w, h, wort = '–') => { c.fillStyle = '#dfe9d2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#20242c'; c.lineWidth = 8; c.strokeRect(0, 0, w, h); c.fillStyle = '#10200f'; c.font = `bold ${h * 0.6}px ${k.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(wort, w / 2, h / 2 + 3, w - 24); }, [0, 0, 0.16], g, { px: 220 });
  k.schild('Stoppuhr', [0, 2.35, 0], { hoehe: 0.36, wohin });
  return { zeige: wort => feld.neu(wort) };
}

// ---------- 2D ----------
export const leer2 = (x, y) => kreis(x, y, 13, { 'stroke-dasharray': '5 4' });
export function zeichen2(x, y, r) {
  const P = (w, q) => `${(x + q * Math.cos(w * Math.PI / 180)).toFixed(1)} ${(y + q * Math.sin(w * Math.PI / 180)).toFixed(1)}`;
  return pfad(`M${x} ${y - r * 1.75}L${x + r * 1.65} ${y + r * 1.1}H${x - r * 1.65}z`, { fill: '#ffd200', 'stroke-width': 2 }) + kreis(x, y, r * 0.17, { fill: '#111', 'stroke-width': 0 })
    + [60, 180, 300].map(w => pfad(`M${P(w, r * 0.28)}L${P(w, r * 0.85)}A${r * 0.85} ${r * 0.85} 0 0 1 ${P(w + 60, r * 0.85)}L${P(w + 60, r * 0.28)}z`, { fill: '#111', stroke: 'none' })).join('');
}
const fuss2 = (x, y, unten) => linie(x, y, x, unten, { 'stroke-width': 5 }) + linie(x - 18, unten, x + 18, unten, { 'stroke-width': 7 });
/** Fenster bei x, Rohr in Richtung dir, Achse bei y, Tisch bei unten */
export const zaehlrohr2 = (x, y, unten, dir = -1) => fuss2(x + dir * 45, y, unten) + kasten(dir < 0 ? x - 84 : x, y - 13, 84, 26, { fill: '#c3c9d1' }) + kasten(dir < 0 ? x - 9 : x, y - 15, 9, 30, { fill: '#20242c' }) + text(x + dir * 44, y - 24, 'Zählrohr');
export const praeparat2 = (x, y, unten, dir = 1, wort = 'Präparat') => fuss2(x + dir * 34, y, unten) + kasten(dir > 0 ? x + 16 : x - 60, y - 5, 44, 10, { fill: '#c3c9d1' }) + kasten(dir > 0 ? x : x - 16, y - 9, 16, 18, { fill: '#c3c9d1' }) + zeichen2(x + dir * 34, y + 30, 11) + text(x + dir * 34, y - 24, wort);
/** obere linke Ecke bei (x, y), 190 × 74 */
export const zaehler2 = (x, y, zahl, einheit = 'Impulse je Minute') => kasten(x, y, 190, 74, { rx: 6, fill: '#e6e9ee' }) + kasten(x + 10, y + 9, 170, 36, { fill: '#1a0d0d' }) + text(x + 95, y + 36, zahl, { 'font-size': 25, fill: '#ff6a58', 'font-weight': 700 }) + text(x + 95, y + 64, einheit, { 'font-size': 16 }) + text(x + 95, y - 9, 'Zähler');
export const stoppuhr2 = (x, y, wort) => kasten(x - 6, y - 46, 12, 12, { fill: '#c01530' }) + kreis(x, y, 36, { fill: '#ffc400' }) + kasten(x - 40, y - 15, 80, 30, { fill: '#dfe9d2' }) + text(x, y + 7, wort, { 'font-size': 19, 'font-weight': 700 });
export const lampe2 = (x, unten) => kasten(x - 9, unten - 22, 18, 22, { fill: '#9aa2ab' }) + kreis(x, unten - 38, 17, { fill: '#fff3c4' });
export const thermometer2 = (x, unten) => kasten(x - 5, unten - 78, 10, 66, { rx: 5 }) + kreis(x, unten - 11, 10, { fill: '#d7263d' });
