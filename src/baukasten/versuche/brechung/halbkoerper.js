// Halbrunder Körper auf der drehbaren Winkelscheibe: gemeinsame Szene und Zeichnung für brechung und totalreflexion.
// Das Licht läuft immer nach +x auf die Mitte M der Scheibe. Gedreht wird die Scheibe mit dem Körper. Winkel von oben gesehen,
// 0° ist die Richtung des Lichts, positiv zum Betrachter hin. r.durch und r.zurueck: Richtung in Grad (oder null), r.R: Anteil des gespiegelten Lichts.
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';
import { blende, deckkraft, halbkoerper, lichtbox, lichtbox2d, linse2d, linsenglas, reiter, spiegel, spiegel2d } from './geraete.js';

export const N = { acryl: 1.49, wasser: 1.33 };
export const FARBEN = [['#d0141e', 0xd0141e], ['#0a7d2c', 0x0a7d2c], ['#1f4fd8', 0x1f4fd8]];
export const grad = Math.PI / 180;

/** Fresnel für unpolarisiertes Licht. Liefert Winkel zum Lot hinter der Grenzfläche (null bei Totalreflexion) und gespiegelten Anteil */
export function grenzflaeche(winkel, n1, n2) {
  const s = n1 * Math.sin(winkel * grad) / n2;
  if (s >= 1) return { winkel: null, R: 1 };
  const c1 = Math.cos(winkel * grad), c2 = Math.sqrt(1 - s * s);
  return { winkel: Math.asin(s) / grad, R: (((n1 * c1 - n2 * c2) / (n1 * c1 + n2 * c2)) ** 2 + ((n1 * c2 - n2 * c1) / (n1 * c2 + n2 * c1)) ** 2) / 2 };
}

function maleScheibe(c, w) {
  const m = w / 2, R = m - 3;
  c.translate(m, m);
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
  c.strokeStyle = '#141a2e'; c.fillStyle = '#141a2e'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, R - 2, 0, 7); c.stroke();
  for (let g = 0; g < 360; g++) {
    const l = g % 10 ? (g % 5 ? 0.04 : 0.06) : 0.09, x = Math.cos(g * grad), y = Math.sin(g * grad);
    c.lineWidth = g % 10 ? 1.5 : 3.5; c.beginPath(); c.moveTo(x * R, y * R); c.lineTo(x * R * (1 - l), y * R * (1 - l)); c.stroke();
    if (g % 10) continue;
    const zum = g % 180, wert = zum > 90 ? 180 - zum : zum;
    c.save(); c.translate(x * R * 0.85, y * R * 0.85); c.rotate(g * grad + Math.PI / 2); c.font = `bold ${Math.round(R * 0.075)}px "Atkinson Hyperlegible Next",Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(wert, 0, 0); c.restore();
  }
  c.lineWidth = 3; c.beginPath(); c.moveTo(0, -R * 0.78); c.lineTo(0, R * 0.78); c.stroke();
  c.setLineDash([16, 12]); c.beginPath(); c.moveTo(-R * 0.78, 0); c.lineTo(R * 0.78, 0); c.stroke();
  c.setLineDash([]); c.setTransform(1, 0, 0, 1, 0, 0);
}

const MX = 1.4, R3 = 3.2, HOCH = 0.16;
/** koerper: { Teil-id: Drehung in Grad gegenüber „flache Seite zum Licht“ } */
export function szene(k, koerper) {
  k.tisch(13.4, 7.6);
  k.dunkel(0.3);
  const scheibe = k.gruppe([MX, 0, 0]);
  k.zylinder(R3 + 0.06, 0.07, 0x59606e, [0, 0.035, 0], scheibe, { ecken: 72 });
  k.tafel(2 * R3, 2 * R3, maleScheibe, [0, 0.08, 0], scheibe, { px: 220, liegt: true, durchsichtig: true }).neu();
  k.platz('links', [-4.9, 0, 0]); k.platz('vorn', [-2.75, 0, 0], { marke: 0.7 }); k.platz('mitte', [MX, 0.09, 0]);
  const box = lichtbox(k, k.teil('lichtbox'));
  blende(k, k.teil('blende'));
  const stoffe = Object.keys(koerper).map(id => [id, halbkoerper(k, k.teil(id))]);
  reiter(k, k.teil('linse'), 0.6); linsenglas(k, k.teil('linse'), { r: 0.5, dicke: 0.16, ort: [0, 1.05, 0] });
  spiegel(k, k.teil('spiegel'));
  const breit = new k.T.MeshBasicMaterial({ transparent: true, opacity: 0.4, color: 0xffffff }), kegel = k.box(1.24, 0.012, 0.8, breit, [-3.41, HOCH, 0]);
  const rein = k.strahl([0, 0, 0], [1, 0, 0], 0xff0000, 0.04), durch = k.strahl([0, 0, 0], [1, 0, 0], 0xff0000, 0.04, { deckkraft: 0.99 }), zurueck = k.strahl([0, 0, 0], [1, 0, 0], 0xff0000, 0.036, { deckkraft: 0.99 });
  const lauf = (s, winkel, anteil) => {
    s.visible = winkel !== null;
    if (winkel === null) return;
    s.setze([MX, HOCH, 0], [MX + Math.cos(winkel * grad) * (R3 - 0.02), HOCH, Math.sin(winkel * grad) * (R3 - 0.02)]);
    s.material.opacity = deckkraft(anteil);
  };
  return z => {
    scheibe.rotation.y = -z.e.a * grad;
    for (const [id, m] of stoffe) {
      if (z.plaetze.mitte === id) k.teil(id).rotation.y = -(z.e.a + koerper[id]) * grad;
      m.color.set(z.e.stoff === 'wasser' ? 0x3f8fe0 : 0xbfe3ee).convertSRGBToLinear();
    }
    const an = !!z.r;
    box.an(an);
    rein.visible = kegel.visible = an;
    if (!an) { durch.visible = zurueck.visible = false; return; }
    for (const s of [rein, durch, zurueck, kegel]) s.material.color.setHex(FARBEN[z.p.farbe][1]).convertSRGBToLinear();
    rein.setze([-2.72, HOCH, 0], [MX, HOCH, 0]);
    lauf(durch, z.r.durch, 1 - z.r.R);
    lauf(zurueck, z.r.zurueck, z.r.R);
  };
}

/** Zeichnung von oben */
export function plan(z, koerper) {
  const X = 400, Y = 190, R = 165, p = z.plaetze, a = z.e.a, dreh = (w, l) => [X + Math.cos((w + a) * grad) * l, Y + Math.sin((w + a) * grad) * l], f = v => v.toFixed(1);
  const strecke = (w, l1, l2, o) => { const [x1, y1] = dreh(w, l1), [x2, y2] = dreh(w, l2); return linie(f(x1), f(y1), f(x2), f(y2), o); };
  let s = text(92, 30, 'Blick von oben', { 'font-size': 15 }) + kreis(X, Y, R, { 'stroke-width': 2 });
  for (let g = 0; g < 360; g += 5) s += strecke(g, R, g % 10 ? R - 7 : R - 13, { 'stroke-width': g % 10 ? 1 : 2 });
  for (let g = 0; g < 360; g += 30) { const w = g % 180 > 90 ? 180 - g % 180 : g % 180, [x, y] = dreh(w ? g : g + 7, R - 27); // die 0 steht neben dem Lot
    s += text(f(x), f(y + 5), w, { 'font-size': 15 }); }
  s += strecke(0, R - 42, -(R - 42), { 'stroke-width': 1.5, 'stroke-dasharray': '8 6' }) + strecke(90, 84, -84, { 'stroke-width': 1.5 });
  const teil = (id, x) => {
    if (!id) return kreis(x, Y, 13, { 'stroke-dasharray': '5 4' });
    if (id in koerper) { const q = x === X ? a + koerper[id] : koerper[id]; return `<g transform="translate(${x} ${Y}) rotate(${q})">${pfad('M0 -78A78 78 0 0 1 0 78z', { fill: z.e.stoff === 'wasser' ? '#7db8f0' : '#cfeaf5', 'fill-opacity': 0.6, stroke: '#2b6f8c' })}</g>`; }
    if (id === 'lichtbox') return lichtbox2d(x - 42, Y);
    if (id === 'blende') return linie(x, Y - 34, x, Y - 4, { 'stroke-width': 7 }) + linie(x, Y + 4, x, Y + 34, { 'stroke-width': 7 });
    return id === 'linse' ? linse2d(x, Y, 34, 9) : spiegel2d(x, Y);
  };
  s += teil(p.mitte, X);
  if (z.r) {
    const farbe = FARBEN[z.p.farbe][0], strahl = (w, anteil) => (w === null ? '' : linie(X, Y, f(X + Math.cos(w * grad) * (R - 1)), f(Y + Math.sin(w * grad) * (R - 1)), { stroke: farbe, 'stroke-width': 4, 'stroke-opacity': deckkraft(anteil).toFixed(2) }));
    s += kasten(92, Y - 23, 108, 46, { fill: farbe, 'fill-opacity': 0.25, stroke: 'none' }) + linie(200, Y, X, Y, { stroke: farbe, 'stroke-width': 4 }) + strahl(z.r.durch, 1 - z.r.R) + strahl(z.r.zurueck, z.r.R);
  }
  s += teil(p.links, 58) + teil(p.vorn, 200);
  if (p.links === 'lichtbox') s += text(58, Y + 56, 'Lichtbox');
  if (p.vorn === 'blende') s += text(200, Y + 58, 'Blende');
  return s;
}
