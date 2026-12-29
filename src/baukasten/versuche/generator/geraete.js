// Gemeinsame Modelle für die Versuche Generator, Transformator, Hochspannungsleitung, Solarzelle und Windrad.
// 3D: alles um den Ursprung gebaut, Unterkante bei y = 0, Buchsen vorne (+z). 2D: SVG-Text wie in zeichnen.js.
import { erlaubt } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';

export const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',');
/** Rechenfallen weglassen, die zufällig fast das richtige Ergebnis liefern */
export const fallenOhne = (wert, toleranz, fallen) => fallen.filter(([f]) => Number.isFinite(f) && Math.abs(f - wert) > 1.2 * erlaubt(toleranz, wert));
export const KUPFER = 0xb8692e, HOLZ = 0xc79a5f, EISEN = 0x6b7480;

/** Platte mit runden Ecken, b × h in der xy-Ebene, Dicke t, Mitte am Ort. loch: halbe Weite eines Lochs in der Mitte */
export function rundplatte(k, b, h, t, r, farbe, ort, wohin, loch = 0) {
  const { T } = k, s = new T.Shape(), x = b / 2, y = h / 2, f = Math.min(0.04, t / 4);
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  if (loch) { const p = new T.Path(); p.moveTo(-loch, -loch); p.lineTo(-loch, loch); p.lineTo(loch, loch); p.lineTo(loch, -loch); p.lineTo(-loch, -loch); s.holes.push(p); }
  const g = new T.ExtrudeGeometry(s, { depth: t - 2 * f, bevelEnabled: true, bevelSize: f, bevelThickness: f, bevelOffset: -f, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -(t - 2 * f) / 2);
  const o = new T.Mesh(g, k.mat(farbe));
  o.position.set(...ort); wohin.add(o);
  return o;
}

export function buchse(k, ort, wohin, farbe = 0xc01530) {
  const g = k.gruppe(ort, wohin);
  k.ring(0.085, 0.035, farbe, [0, 0, 0.02], g);
  k.zylinder(0.07, 0.03, 0x111111, [0, 0, 0], g, { liegend: 'z' });
  return g;
}

/** Leitung mit Steckern an beiden Enden */
export function leitung(k, punkte, farbe, wohin, dicke = 0.05) {
  const g = k.gruppe([0, 0, 0], wohin), stecker = (a, b) => { const d = b.map((q, i) => q - a[i]), l = Math.hypot(...d); k.strahl(a, a.map((q, i) => q + d[i] / l * Math.min(0.3, l)), farbe, 0.085, { leuchtet: false, wohin: g }); };
  k.kabel(punkte, farbe, dicke, g);
  stecker(punkte[0], punkte[1]); stecker(punkte.at(-1), punkte.at(-2));
  return g;
}
/** Leitung zwischen zwei Buchsen, die nach vorne zeigen: nach vorn heraus, auf dem Tisch über die Punkte in mitte, wieder hinein */
export function vorn(k, a, b, farbe, mitte = [], wohin = undefined, weit = 0.8) {
  const aus = ([x, y, z]) => [[x, y, z], [x, y - 0.03, z + 0.36], [x, 0.07, z + weit]];
  return leitung(k, [...aus(a), ...mitte.map(([x, z]) => [x, 0.07, z]), ...aus(b).reverse()], farbe, wohin);
}

/** Spulenkörper mit Wicklung, Achse y, von y = 0 bis laenge. .windungen(0…1) ändert die Dicke der Wicklung */
export function wicklung(k, wohin, { laenge = 1.5, radius = 0.72, halb = 0.85, loch = 0.34, farbe = 0x1b2a55 } = {}) {
  const { T } = k, g = k.gruppe([0, 0, 0], wohin), d = 0.1, n = 15, hoch = laenge - 2 * d, p = [];
  for (const y of [d / 2, laenge - d / 2]) { const s = rundplatte(k, 2 * halb, 2 * halb, d, 0.12, farbe, [0, y, 0], g, loch); s.rotation.x = Math.PI / 2; }
  for (let i = 0; i <= n * 6; i++) p.push(new T.Vector2(radius - 0.05 + 0.05 * Math.abs(Math.sin(i / 6 * Math.PI)), d + hoch * i / (n * 6)));
  const draht = new T.Mesh(new T.LatheGeometry(p, 40), k.mat(KUPFER, { metalness: 0.35, roughness: 0.4 }));
  g.add(draht);
  g.windungen = wie => { draht.scale.x = draht.scale.z = 0.58 + 0.42 * wie; };
  return g;
}
/** Klemmleiste mit zwei Buchsen (x = ±weit) und Aufschrift in der Mitte */
export function klemmleiste(k, wohin, ort, { breite = 1.6, weit = 0.58, aufschrift = '', schrift = 60 } = {}) {
  const g = k.gruppe(ort, wohin);
  rundplatte(k, breite, 0.5, 0.18, 0.08, 0x1b2a55, [0, 0, 0], g);
  buchse(k, [-weit, 0, 0.1], g, 0xc01530); buchse(k, [weit, 0, 0.1], g, 0x1746d1);
  const feld = k.tafel(weit * 1.45, 0.38, (s, w, h, wort) => { s.fillStyle = '#fff'; s.fillRect(0, 0, w, h); s.fillStyle = '#141a2e'; s.font = `bold ${schrift}px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(wort, w / 2, h / 2 + 3, w - 8); }, [0, 0, 0.1], g, { px: 200 });
  feld.neu(aufschrift);
  g.schreibe = wort => feld.neu(wort);
  return g;
}
/** Stehende Experimentierspule auf Holzklötzen, zwischen denen das untere Joch des Eisenkerns Platz hat. Buchsen: siehe SPULE */
export const SPULE = { unten: 0.62, buchseX: 0.58, buchseY: 0.95, buchseZ: 1.03 };
export function spule(k, wohin, ort, farbe) {
  const g = k.gruppe(ort, wohin);
  for (const z of [-0.6, 0.6]) k.box(1.5, SPULE.unten, 0.4, HOLZ, [0, SPULE.unten / 2, z], g);
  const koerper = k.gruppe([0, SPULE.unten, 0], g), w = wicklung(k, koerper, { farbe });
  const leiste = klemmleiste(k, g, [0, SPULE.buchseY, SPULE.buchseZ - 0.12]);
  g.stelle = n => { w.windungen(Math.min(1, n / 1200)); leiste.schreibe(`N = ${n}`); };
  return g;
}
export const SCHENKEL = 1.45; // Abstand der Schenkel des Eisenkerns von der Mitte
/** Geschlossener Kern aus Blechen: unteres und oberes Joch, zwei Schenkel */
export function kern(k, wohin, stoff) {
  const g = k.gruppe([0, 0, 0], wohin), b = 0.56, oben = 2.2, blech = stoff || k.mat(EISEN, { metalness: 0.45, roughness: 0.45 }), lagen = stoff ? 1 : 5, t = b / lagen;
  for (let i = 0; i < lagen; i++) {
    const z = -b / 2 + (i + 0.5) * t, d = t * (stoff ? 1 : 0.86);
    for (const y of [b / 2, oben + b / 2]) k.box(2 * SCHENKEL + b, b, d, blech, [0, y, z], g);
    for (const x of [-SCHENKEL, SCHENKEL]) k.box(b, oben - b, d, blech, [x, (oben + b) / 2, z], g);
  }
  return g;
}

/** Netzgerät 2,2 × 1,7 × 1,6 mit Anzeige. Buchsen: NETZ */
export const NETZ = { x: 0.32, y: 0.42, z: 0.84 };
export function netzgeraet(k, wohin) {
  const g = k.gruppe([0, 0, 0], wohin), koerper = rundplatte(k, 2.2, 1.6, 1.6, 0.14, 0xd5dae2, [0, 0.88, 0], g);
  for (const [x, z] of [[-0.8, 0.5], [0.8, 0.5], [-0.8, -0.5], [0.8, -0.5]]) k.zylinder(0.1, 0.1, 0x222222, [x, 0.05, z], g);
  rundplatte(k, 2.02, 1.42, 0.06, 0.1, 0x2b3550, [0, 0.88, 0.8], g);
  const feld = k.tafel(1.15, 0.46, (s, w, h, wort) => { s.fillStyle = '#10200f'; s.fillRect(0, 0, w, h); s.fillStyle = '#7dffa0'; s.font = `bold 76px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(wort, w / 2, h / 2 + 4, w - 12); }, [-0.32, 1.26, 0.84], g, { px: 200 });
  const knopf = k.gruppe([0.62, 1.22, 0.9], g); k.zylinder(0.2, 0.14, 0xf4f6fb, [0, 0, 0], knopf, { liegend: 'z' }); k.box(0.05, 0.18, 0.03, 0xc01530, [0, 0.08, 0.08], knopf);
  const wort = k.tafel(0.5, 0.3, (s, w, h) => { s.fillStyle = '#2b3550'; s.fillRect(0, 0, w, h); s.fillStyle = '#fff'; s.font = `bold 60px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText('AC ~', w / 2, h / 2, w); }, [0, 0.76, 0.84], g, { px: 200 });
  wort.neu();
  buchse(k, [-NETZ.x, NETZ.y, NETZ.z], g, 0xffc400); buchse(k, [NETZ.x, NETZ.y, NETZ.z], g, 0xffc400);
  for (let i = 0; i < 5; i++) k.box(0.9, 0.012, 0.06, 0x7d8694, [0, 1.69, -0.5 + i * 0.16], g);
  g.zeige = (volt, knopfstellung = 0.5) => { feld.neu(volt); knopf.rotation.z = 2.2 - 4.4 * knopfstellung; };
  koerper.castShadow = false;
  return g;
}

/** Handmultimeter, schräg aufgestellt. .zeige(Text, HOLD). Buchsen: MULTI */
const NEIGUNG = 0.32, dreh = (y, z) => [y * Math.cos(NEIGUNG) + z * Math.sin(NEIGUNG), -y * Math.sin(NEIGUNG) + z * Math.cos(NEIGUNG)];
const [BY, BZ] = dreh(0.3, 0.25);
export const MULTI = { x: 0.3, y: BY + 0.05, z: BZ };
export function multimeter(k, wohin, name, zeichen, ort = [0, 0, 0]) {
  const g = k.gruppe(ort, wohin), s = k.gruppe([0, 0.05, 0], g);
  s.rotation.x = -NEIGUNG;
  rundplatte(k, 1.6, 2.3, 0.4, 0.2, 0xf2b705, [0, 1.15, 0], s); rundplatte(k, 1.4, 2.1, 0.1, 0.14, 0x2c3038, [0, 1.15, 0.19], s);
  const feld = k.tafel(1.22, 0.62, (c, w, h, wert, hold) => {
    c.fillStyle = '#dfe9d2'; c.fillRect(0, 0, w, h); c.fillStyle = '#10200f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold 66px ${k.SCHRIFT}`; c.fillText(wert, w / 2, h * 0.62, w - 12);
    if (hold) { c.font = `bold 27px ${k.SCHRIFT}`; c.textAlign = 'left'; c.fillText('HOLD', 10, 20); }
  }, [0, 1.76, 0.25], s, { px: 200 });
  k.zylinder(0.36, 0.08, 0x111418, [0, 0.98, 0.27], s, { liegend: 'z' }); const zeiger = k.box(0.08, 0.6, 0.06, 0x4a5160, [0, 0.98, 0.33], s); zeiger.rotation.z = 0.6;
  k.box(0.04, 0.16, 0.02, 0xffffff, [-0.12, 1.16, 0.37], s).rotation.z = 0.6;
  const wort = k.tafel(0.36, 0.26, (c, w, h) => { c.fillStyle = '#2c3038'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `bold 48px ${k.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(zeichen, w / 2, h / 2, w); }, [-0.48, 1.24, 0.25], s, { px: 200 });
  wort.neu();
  buchse(k, [-MULTI.x, 0.3, 0.25], s, 0xc01530); buchse(k, [MULTI.x, 0.3, 0.25], s, 0x3a3f4a);
  k.box(1, 1.5, 0.05, 0x2c3038, [0, 0.75, -0.72], g).rotation.x = 0.25; // Ständer
  k.schild(name, [0, 2.62, -0.7], { hoehe: 0.36, wohin: g });
  feld.neu('–', false);
  g.zeige = (wert, hold = false) => feld.neu(wert, hold);
  return g;
}

/** Zeigerinstrument mit Skala 0…max. .zeige(wert). Buchsen: ZEIGER */
export const ZEIGER = { x: 0.6, y: 0.3, z: 0.66 };
export function zeigerinstrument(k, wohin, name, einheit, max) {
  const g = k.gruppe([0, 0, 0], wohin);
  rundplatte(k, 2.1, 1.9, 0.6, 0.14, 0x2b3550, [0, 1, 0.3], g);
  const feld = k.tafel(1.86, 1.16, (c, w, h, wert) => {
    c.fillStyle = '#fbfbf5'; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#141a2e'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const mx = w / 2, my = h * 1.02, r = h * 0.72, ort = (a, q) => [mx - q * Math.cos(a), my - q * Math.sin(a)], winkel = x => Math.PI * (0.17 + 0.66 * x / max);
    for (let i = 0; i <= 30; i++) { const a = winkel(i * max / 30), gross = i % 5 === 0; c.lineWidth = gross ? 4 : 2; c.beginPath(); c.moveTo(...ort(a, r)); c.lineTo(...ort(a, r + (gross ? 20 : 11))); c.stroke(); if (gross && i % 10 === 0) { c.font = `bold 27px ${k.SCHRIFT}`; c.fillText(i * max / 30, ...ort(a, r + 38)); } }
    c.font = `bold 34px ${k.SCHRIFT}`; c.fillText(einheit, mx, h * 0.62);
    c.strokeStyle = '#c01530'; c.lineWidth = 5; c.beginPath(); c.moveTo(mx, my); c.lineTo(...ort(winkel(wert), r + 14)); c.stroke();
  }, [0, 1.24, 0.61], g, { px: 200 });
  feld.neu(0);
  k.zylinder(0.1, 0.08, 0x111418, [0, 0.62, 0.62], g, { liegend: 'z' });
  buchse(k, [-ZEIGER.x, ZEIGER.y, 0.6], g, 0xc01530); buchse(k, [ZEIGER.x, ZEIGER.y, 0.6], g, 0x7d8694);
  k.schild(name, [0, 2.25, 0], { hoehe: 0.36, wohin: g });
  g.zeige = wert => feld.neu(+wert.toFixed(1));
  return g;
}

/** Flachbatterie 4,5 V */
export function batterie(k, wohin) {
  rundplatte(k, 1.3, 1.3, 0.5, 0.1, 0x1746d1, [0, 0.65, 0], wohin); rundplatte(k, 1.32, 0.35, 0.52, 0.1, 0xffc400, [0, 1.1, 0], wohin);
  k.box(0.2, 0.3, 0.03, 0xc9a227, [-0.3, 1.42, 0], wohin).rotation.z = 0.2; k.box(0.2, 0.45, 0.03, 0xc9a227, [0.3, 1.48, 0], wohin).rotation.z = -0.2;
  k.tafel(1.1, 0.5, (s, w, h) => { s.fillStyle = '#1746d1'; s.fillRect(0, 0, w, h); s.fillStyle = '#fff'; s.font = `bold 60px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText('4,5 V', w / 2, h / 2); }, [0, 0.55, 0.26], wohin, { px: 200 }).neu();
}

// ---------- 2D ----------
export const leer = (x, y) => kreis(x, y, 13, { 'stroke-dasharray': '5 4' });
export const messer2d = (x, y, wert, name, buchsen = true) => kasten(x - 50, y - 34, 100, 68, { rx: 8, fill: '#f2b705' }) + kasten(x - 41, y - 26, 82, 30, { fill: '#dfe9d2', 'stroke-width': 2 }) + text(x, y - 4, wert, { 'font-size': 18, 'font-weight': 700 }) + text(x, y - 44, name) + (buchsen ? kreis(x - 22, y + 20, 5, { fill: '#c01530' }) + kreis(x + 22, y + 20, 5, { fill: '#141a2e' }) : '');
export const netz2d = (x, y, wert) => kasten(x - 50, y - 34, 100, 68, { rx: 8, fill: '#d5dae2' }) + kasten(x - 41, y - 26, 82, 30, { fill: '#10200f', 'stroke-width': 2 }) + text(x, y - 4, wert, { fill: '#7dffa0', 'font-weight': 700 }) + kreis(x - 22, y + 20, 5, { fill: '#ffc400' }) + kreis(x + 22, y + 20, 5, { fill: '#ffc400' }) + text(x, y - 44, 'Netzgerät');
export const batterie2d = (x, y) => kasten(x - 28, y - 30, 56, 60, { fill: '#1746d1' }) + text(x, y + 6, '4,5 V', { fill: '#fff' }) + linie(x - 12, y - 30, x - 15, y - 44) + linie(x + 12, y - 30, x + 16, y - 48);
/** Senkrechte Wicklung mit n sichtbaren Windungen, Mitte (x, y) */
export const spule2d = (x, y, b, h, n) => kasten(x - b / 2 - 4, y - h / 2 - 8, b + 8, 8, { fill: '#1b2a55' }) + kasten(x - b / 2 - 4, y + h / 2, b + 8, 8, { fill: '#1b2a55' })
  + Array.from({ length: n }, (_, i) => linie(x - b / 2, y - h / 2 + (i + 0.5) * h / n, x + b / 2, y - h / 2 + (i + 0.5) * h / n, { stroke: '#b8692e', 'stroke-width': Math.min(9, h / n * 0.75), 'stroke-linecap': 'round' })).join('');
export const draht2d = (d, farbe = '#c01530') => pfad(d, { stroke: farbe });
