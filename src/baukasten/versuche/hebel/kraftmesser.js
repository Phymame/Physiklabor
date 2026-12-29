// Federkraftmesser und Kleinteile für die Versuche hebel, flaschenzug und schiefe-ebene: 3D, 2D und vergrößerte Skala.
// Maße in Einheiten der Bühne. Der Kraftmesser beginnt mit der Öse im Ursprung und zeigt nach +y (3D) oder in Zugrichtung (2D).
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';

const UNTEN = 0.2; // Abstand der Hülse von der Öse
const masse = ({ max, laenge, hub }) => {
  const null0 = UNTEN + (laenge - hub) * 0.75, marke = F => null0 + hub * Math.min(max * 1.02, F) / max;
  return { null0, marke, oben: UNTEN + laenge, spitze: F => marke(F) + UNTEN + laenge - null0 + 0.2 };
};
/** Abstand Öse – Hakenspitze bei der Kraft F */
export const kraftmesserLaenge = (bau, F) => masse(bau).spitze(F);

/** Gewundene Feder, Hülse, roter Zeiger, Stab mit Haken. Liefert { g, setze(F) }; bau: { max, laenge, hub, r, fein } */
export function kraftmesser3D(k, wohin, bau) {
  const { max, laenge, hub, r, fein, farbe = 0x1746d1 } = bau, m = masse(bau), g = k.gruppe([0, 0, 0], wohin), stahl = k.mat(0x8d96a3, { metalness: 0.5, roughness: 0.35 });
  k.ring(0.075, 0.018, stahl, [0, 0.075, 0], g);
  k.zylinder(r, 0.09, farbe, [0, UNTEN, 0], g); k.zylinder(r, 0.09, farbe, [0, m.oben, 0], g);
  k.zylinder(r * 0.94, laenge, k.mat(0xeaf3ff, { transparent: true, opacity: 0.42, roughness: 0.15 }), [0, UNTEN + laenge / 2, 0], g).renderOrder = 2;
  const n = 11, punkte = Array.from({ length: n * 8 + 1 }, (_, i) => [r * 0.5 * Math.cos(i * Math.PI / 4), i / (n * 8), r * 0.5 * Math.sin(i * Math.PI / 4)]);
  const feder = k.gruppe([0, UNTEN + 0.04, 0], g); k.kabel(punkte, stahl, r * 0.07, feder);
  const stab = k.gruppe([0, 0, 0], g), lang = m.oben - m.null0 + 0.1;
  k.zylinder(r * 0.8, 0.045, 0xc01530, [0, m.null0, 0], stab); k.zylinder(0.022, lang, stahl, [0, m.null0 + lang / 2, 0], stab);
  const haken = new k.T.Mesh(new k.T.TorusGeometry(0.06, 0.018, 8, 24, Math.PI * 1.5), stahl);
  haken.position.set(0, m.null0 + lang + 0.05, 0); haken.rotation.z = -Math.PI / 2; stab.add(haken);
  const hoch = laenge - 0.1;
  k.tafel(r * 1.3, hoch, (s, w, h) => { // Skala vorn auf der Hülse, Mitte bleibt frei für Feder und Zeiger
    s.fillStyle = '#141a2e'; s.font = `bold ${Math.round(w * 0.27)}px ${k.SCHRIFT}`; s.textAlign = 'right'; s.textBaseline = 'middle';
    for (let i = 0; i <= Math.round(max / fein); i++) { const gross = i % Math.round(1 / fein) === 0, y = h - (m.null0 + hub * i * fein / max - UNTEN - 0.05) / hoch * h; if (gross || i % Math.round(0.5 / fein) === 0) s.fillRect(0, y - 1, w * (gross ? 0.3 : 0.17), 3); if (gross && (max <= 5 || i * fein % 2 === 0)) s.fillText(Math.round(i * fein), w, y); }
  }, [0, UNTEN + laenge / 2, r * 0.98], g, { px: 300, durchsichtig: true }).neu();
  return { g, setze(F) { stab.position.y = m.marke(F) - m.null0; feder.scale.y = m.marke(F) - UNTEN - 0.04; } };
}

/** Kraftmesser in der Zeichnung: Öse bei (x, y), Zugrichtung grad (0: nach rechts, 90: nach oben), u: Pixel je Einheit */
export function kraftmesser2D(x, y, grad, F, bau, u) {
  const m = masse(bau), b = Math.max(6, bau.r * u), x1 = UNTEN * u, x2 = m.oben * u, z = m.marke(F) * u, ende = (m.spitze(F) - 0.12) * u, dreh = { 'stroke-width': 2 };
  const feder = Array.from({ length: 17 }, (_, i) => `${(x1 + (z - x1) * i / 16).toFixed(1)} ${i % 16 === 0 ? 0 : (i % 2 ? -b : b) * 0.55}`).join('L');
  return `<g transform="translate(${x} ${y}) rotate(${-grad})">${kreis(0.08 * u, 0, 0.07 * u, { ...dreh, fill: 'none' })}${kasten(x1, -b, x2 - x1, 2 * b, { ...dreh, fill: '#eaf3ff' })}${pfad(`M${feder}`, { 'stroke-width': 1.5, stroke: '#5b6472' })}`
    + `${linie(z, 0, ende, 0, dreh)}${linie(z, -b, z, b, { stroke: '#c01530', 'stroke-width': 4 })}${pfad(`M${ende} 0a${0.06 * u} ${0.06 * u} 0 1 1 ${0.06 * u} ${0.06 * u}`, dreh)}</g>`;
}

/** Vergrößerte Skala für messen.anzeigen: Der rote Zeiger wird abgelesen. */
export function kraftSkala(F, { max, fein }) {
  const x = w => 45 + 505 * w / max, z = x(Math.min(max * 1.02, F)), eins = Math.round(1 / fein);
  let s = kasten(4, 14, 592, 132, { fill: '#eaf3ff', rx: 14 }) + pfad('M4 118' + Array.from({ length: 33 }, (_, i) => `L${(8 + (z - 12) * (i + 0.5) / 33).toFixed(1)} ${i % 2 ? 106 : 130}`).join('') + `L${z.toFixed(1)} 118`, { stroke: '#7b8594', 'stroke-width': 2 });
  s += linie(z, 118, 596, 118, { stroke: '#7b8594', 'stroke-width': 6 });
  for (let i = 0; i <= Math.round(max / fein); i++) { const gross = i % eins === 0, halb = i * 2 % eins === 0; s += linie(x(i * fein), 90, x(i * fein), gross ? 54 : halb ? 66 : 75, { 'stroke-width': gross ? 3 : 1.6 }); if (gross) s += text(x(i * fein), 46, Math.round(i * fein), { 'font-size': 24 }); }
  return s + text(578, 46, 'N', { 'font-size': 24, 'font-weight': 700 }) + linie(z, 58, z, 138, { stroke: '#c01530', 'stroke-width': 3.5 }) + kasten(z - 4, 100, 8, 38, { fill: '#c01530', stroke: 'none' });
}

/** Zweite Skala unter kraftSkala: Maßstab von 0 bis max cm, y: Oberkante des Lineals */
export function wegSkala(s, max, y) {
  const x = w => 25 + 500 * w / max;
  return kasten(4, y, 592, 74, { fill: '#ffd84d' }) + Array.from({ length: max + 1 }, (_, i) => linie(x(i), y, x(i), y + (i % 10 === 0 ? 30 : i % 5 === 0 ? 22 : 14), { 'stroke-width': i % 10 === 0 ? 3 : 1.4 }) + (i % 10 === 0 ? text(x(i), y + 57, i, { 'font-size': 24 }) : '')).join('')
    + text(566, y + 57, 'cm', { 'font-size': 24, 'font-weight': 700 }) + linie(x(0), y - 14, x(s), y - 14, { stroke: '#c01530', 'stroke-width': 7 }) + pfad(`M${x(s)} ${y}l-9 -20h18z`, { fill: '#c01530', stroke: 'none' });
}

/** Schlitzgewichte zu je 100 g (etwa 1 N) auf einem Teller mit Haken. Steht bei y = 0. Liefert { hoch, zeige(anzahl) } */
export function gewichte3D(k, wohin, { r = 0.5, dicke = 0.14, hoch = 1.5, viele = 10 }) {
  const messing = k.mat(0xc79a3a, { metalness: 0.55, roughness: 0.35 }), stahl = k.mat(0x8d96a3, { metalness: 0.5, roughness: 0.35 });
  k.zylinder(r * 1.08, 0.06, stahl, [0, 0.03, 0], wohin); k.zylinder(0.035, hoch - 0.12, stahl, [0, (hoch - 0.12) / 2, 0], wohin); k.ring(0.07, 0.02, stahl, [0, hoch - 0.07, 0], wohin);
  const scheiben = Array.from({ length: viele }, (_, i) => { const g = k.gruppe([0, 0.06 + (i + 0.5) * dicke, 0], wohin); k.zylinder(r, dicke * 0.9, messing, [0, 0, 0], g); k.box(0.07, dicke * 0.92, r, 0x4a3a16, [0, 0, r * 0.52], g); g.rotation.y = i % 2 ? 0.5 : -0.4; return g; });
  return { hoch, zeige(anzahl) { scheiben.forEach((s, i) => { s.visible = i < anzahl; }); } };
}

/** Stoppuhr als Ablenker, liegt auf dem Tisch */
export function stoppuhr3D(k, wohin) {
  const g = k.gruppe([0, 0, 0], wohin); g.rotation.x = 0.35;
  k.zylinder(0.55, 0.2, 0x2b3240, [0, 0.3, 0], g); k.zylinder(0.46, 0.02, 0xffffff, [0, 0.41, 0], g); k.zylinder(0.07, 0.18, 0x8d96a3, [0, 0.3, -0.62], g, { liegend: 'z' });
  for (let i = 0; i < 12; i++) { const s = k.box(0.03, 0.01, 0.1, 0x222222, [0.38 * Math.sin(i * Math.PI / 6), 0.425, -0.38 * Math.cos(i * Math.PI / 6)], g); s.rotation.y = -i * Math.PI / 6; }
  k.box(0.03, 0.02, 0.36, 0xc01530, [0, 0.435, -0.14], g);
}
export const stoppuhr2D = (x, y) => kasten(x - 5, y - 32, 10, 10) + kreis(x, y, 23) + linie(x, y, x, y - 15, { stroke: '#c01530' }) + linie(x, y, x + 9, y + 4);
export const gewichte2D = (x, unten, anzahl, { b = 60, h = 6, hoch = 65 } = {}) => linie(x, unten, x, unten - hoch) + kreis(x, unten - hoch, 4, { 'stroke-width': 2 }) + Array.from({ length: anzahl }, (_, i) => kasten(x - b / 2, unten - 4 - (i + 1) * h, b, h, { fill: '#e2b95a', 'stroke-width': 1.5 })).join('') + linie(x - b / 2 - 3, unten - 2, x + b / 2 + 3, unten - 2, { 'stroke-width': 4 });

export const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',');
/** Fallen, die zufällig nahe am richtigen Wert liegen, fallen weg */
export const fallenOhne = (wert, rel, liste) => liste.filter(([w]) => Math.abs(w - wert) > 2 * rel * Math.abs(wert));
