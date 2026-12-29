// Kleine Helfer für 2D-Zeichnungen (def.plan und Anzeigen). Alles liefert SVG-Text. Fläche: 600 × 380.
const TINTE = '#141a2e';
const attr = (o = {}) => Object.entries(o).map(([k, w]) => ` ${k}="${w}"`).join('');
export const linie = (x1, y1, x2, y2, o) => `<path d="M${x1} ${y1}L${x2} ${y2}"${attr({ stroke: TINTE, 'stroke-width': 3, fill: 'none', ...o })}/>`;
export const pfad = (d, o) => `<path d="${d}"${attr({ stroke: TINTE, 'stroke-width': 3, fill: 'none', 'stroke-linejoin': 'round', ...o })}/>`;
export const kreis = (x, y, r, o) => `<circle cx="${x}" cy="${y}" r="${r}"${attr({ stroke: TINTE, 'stroke-width': 3, fill: '#fff', ...o })}/>`;
export const kasten = (x, y, b, h, o) => `<rect x="${x}" y="${y}" width="${b}" height="${h}"${attr({ stroke: TINTE, 'stroke-width': 3, fill: '#fff', ...o })}/>`;
export const text = (x, y, wort, o) => `<text x="${x}" y="${y}"${attr({ 'font-size': 17, 'text-anchor': 'middle', fill: TINTE, stroke: 'none', ...o })}>${wort}</text>`;
export function pfeil(x1, y1, x2, y2, { farbe = TINTE, dicke = 3 } = {}) {
  const l = Math.hypot(x2 - x1, y2 - y1) || 1, ex = (x2 - x1) / l, ey = (y2 - y1) / l, s = 4 * dicke;
  return linie(x1, y1, x2 - ex * s * 0.8, y2 - ey * s * 0.8, { stroke: farbe, 'stroke-width': dicke })
    + `<path d="M${x2} ${y2}L${x2 - ex * s - ey * s * 0.45} ${y2 - ey * s + ex * s * 0.45}L${x2 - ex * s + ey * s * 0.45} ${y2 - ey * s - ex * s * 0.45}z" fill="${farbe}"/>`;
}
/** Schaltzeichen, Mitte bei (x, y), Anschlüsse je 40 links und rechts (senkrecht: oben und unten). typ: batterie, lampe, widerstand, schalter, volt, ampere, motor, solar */
export function schaltzeichen(typ, x, y, { name = '', senkrecht = false } = {}) {
  const draht = (a, b) => linie(-40, 0, a, 0) + linie(b, 0, 40, 0), rund = z => draht(-19, 19) + kreis(0, 0, 19) + (z ? `<g${senkrecht ? ' transform="rotate(-90)"' : ''}>${text(0, 7, z, { 'font-size': 20 })}</g>` : '');
  const bild = {
    batterie: () => draht(-6, 6) + linie(-6, -20, -6, 20) + linie(6, -10, 6, 10, { 'stroke-width': 7 }),
    lampe: () => rund('') + pfad('M-13 -13L13 13M13 -13L-13 13'),
    widerstand: () => draht(-24, 24) + kasten(-24, -10, 48, 20),
    schalter: () => draht(-22, 22) + linie(-22, 0, 20, -18),
    volt: () => rund('V'), ampere: () => rund('A'), motor: () => rund('M'),
    solar: () => draht(-22, 22) + kasten(-22, -16, 44, 32) + linie(-4, -10, -4, 10) + linie(5, -6, 5, 6, { 'stroke-width': 6 }),
  }[typ]();
  return `<g transform="translate(${x} ${y})${senkrecht ? ' rotate(90)' : ''}">${bild}</g>${name ? (senkrecht ? text(x + 28, y + 6, name, { 'text-anchor': 'start' }) : text(x, y - 28, name)) : ''}`;
}
