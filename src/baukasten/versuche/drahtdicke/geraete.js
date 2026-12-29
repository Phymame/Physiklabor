// Gemeinsame Geräte für die elektrischen Messversuche: Multimeter, Netzgerät, Widerstand, Kabel, Schaltzeichen, Sicherheitstexte.
// Multimeter und Netzgerät haben ihre zwei Buchsen an derselben Stelle. Deshalb passen die Kabel eines Platzes zu jedem Gerät.
import { kreis, linie, pfad, schaltzeichen, text } from '../../zeichnen.js';

export const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',').replace('-', '−');
export const ROT = 0xc01530, SCHWARZ = 0x20242c, BLAU = 0x1746d1, GRUEN = 0x0b6e4f;
/** Typische Rechenfehler, aber nur die, die sich vom richtigen Wert klar unterscheiden */
export const fallen = (wert, rel, liste) => liste.filter(([falsch]) => Math.abs(falsch - wert) > 2 * rel * Math.abs(wert));

// ---------- 3D ----------
/** Kasten mit runden Ecken, Mitte am Ort */
export function rund(k, b, h, t, r, farbe, ort, wohin) {
  const s = new k.T.Shape(), x = b / 2 - 0.03, y = h / 2 - 0.03;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new k.T.ExtrudeGeometry(s, { depth: t - 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -(t - 0.06) / 2);
  const o = new k.T.Mesh(g, k.mat(farbe));
  o.position.set(...ort); wohin.add(o);
  return o;
}
const BUCHSE = [0.35, 0.5, 0.7]; // Ende der Stecker: rechts und links (−x), Höhe, vorn
/** Ort des Kabelendes an einem Gerät, das am Ort steht. seite: -1 links, 1 rechts */
export const buchse = ([x, y, z], seite) => [x + seite * BUCHSE[0], y + BUCHSE[1], z + BUCHSE[2]];
/** Kabel von einem Punkt zum anderen über Zwischenpunkte auf dem Tisch */
export const weg = (k, punkte, farbe) => k.kabel(punkte, farbe, 0.055);
/** Wegpunkte vom Stecker nach vorn auf den Tisch */
export const heraus = (ort, seite) => { const [x, y, z] = buchse(ort, seite); return [[x, y, z], [x + seite * 0.06, y - 0.12, z + 0.26], [x + seite * 0.2, 0.07, z + 0.5]]; };

/** Digitales Multimeter, schräg aufgestellt. art: 'V' oder 'A'. Buchsen: links V oder A (kommt von Plus), rechts COM. Anzeige mit .zeige('0,50 V') */
export function multimeter(k, wohin, art, name) {
  const farbe = art === 'V' ? BLAU : ROT, g = k.gruppe([0, 0.12, 0.78], wohin);
  g.rotation.x = -0.96;
  rund(k, 1.6, 2, 0.34, 0.16, farbe, [0, 1, -0.17], g);
  rund(k, 1.36, 1.78, 0.36, 0.12, 0x2b3038, [0, 1, -0.155], g);
  const front = k.tafel(1.3, 1.7, (s, w, h, anzeige = '–') => {
    s.fillStyle = '#2b3038'; s.fillRect(0, 0, w, h);
    s.fillStyle = '#dfe9d2'; s.fillRect(w * 0.06, h * 0.04, w * 0.88, h * 0.32);
    s.fillStyle = '#10200f'; s.font = `bold ${Math.round(h * 0.19)}px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(anzeige, w / 2, h * 0.21, w * 0.82);
    s.strokeStyle = '#ffffff'; s.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI; s.beginPath(); s.moveTo(w / 2 + Math.cos(a) * h * 0.165, h * 0.57 + Math.sin(a) * h * 0.165); s.lineTo(w / 2 + Math.cos(a) * h * 0.19, h * 0.57 + Math.sin(a) * h * 0.19); s.stroke(); }
    s.fillStyle = '#ffffff'; s.font = `bold ${Math.round(h * 0.085)}px ${k.SCHRIFT}`; s.fillText(art, w * 0.23, h * 0.785); s.fillText('COM', w * 0.8, h * 0.785);
  }, [0, 1.02, 0.03], g, { px: 220 });
  front.neu('–');
  k.zylinder(0.24, 0.1, 0x11141a, [0, 0.9, 0.08], g, { liegend: 'z' }); k.box(0.07, 0.4, 0.05, 0xffffff, [0, 0.9, 0.14], g);
  for (const [x, f] of [[-0.35, ROT], [0.35, SCHWARZ]]) { k.zylinder(0.12, 0.06, 0x11141a, [x, 0.36, 0.05], g, { liegend: 'z' }); k.zylinder(0.075, 0.3, f, [x, 0.36, 0.2], g, { liegend: 'z' }); }
  k.box(1, 0.95, 0.07, 0x2b3038, [0, 0.47, -0.62], wohin).rotation.x = 0.18; // Stütze
  k.schild(name, [0, 1.42, -0.75], { hoehe: 0.36, wohin });
  return { zeige: t => front.neu(t) };
}
/** Regelbares Netzgerät. Buchsen vorn: links Minus, rechts Plus. Anzeige mit .zeige('0,50 V') */
export function netzgeraet(k, wohin) {
  const g = k.gruppe([0, 0, 0], wohin);
  rund(k, 2.3, 1.7, 1.2, 0.1, 0xd9dde3, [0, 0.95, -0.12], g);
  rund(k, 2.1, 1.5, 0.1, 0.08, 0x3a4150, [0, 0.95, 0.48], g);
  for (const x of [-0.85, 0.85]) k.zylinder(0.12, 0.12, 0x222222, [x, 0.06, 0.2], g);
  for (let i = 0; i < 6; i++) k.box(0.02, 0.06, 0.7, 0x6d757e, [1.15, 0.7 + i * 0.12, -0.15], g);
  const feld = k.tafel(1.5, 0.52, (s, w, h, anzeige = '–') => {
    s.fillStyle = '#160a0c'; s.fillRect(0, 0, w, h); s.fillStyle = '#ff5a4d'; s.font = `bold ${Math.round(h * 0.68)}px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(anzeige, w / 2, h / 2 + 4, w * 0.92);
  }, [-0.12, 1.32, 0.545], g, { px: 200 });
  feld.neu('–');
  k.zylinder(0.15, 0.14, 0xf4f6fb, [0.83, 1.3, 0.58], g, { liegend: 'z' }); k.box(0.03, 0.13, 0.03, ROT, [0.83, 1.36, 0.66], g);
  for (const [x, f] of [[-0.35, SCHWARZ], [0.35, ROT]]) { k.zylinder(0.13, 0.08, f, [x, 0.5, 0.55], g, { liegend: 'z' }); k.zylinder(0.075, 0.2, f, [x, 0.5, 0.62], g, { liegend: 'z' }); }
  k.tafel(1.9, 0.26, (s, w, h) => { s.fillStyle = '#3a4150'; s.fillRect(0, 0, w, h); s.fillStyle = '#ffffff'; s.font = `bold ${Math.round(h * 0.95)}px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText('−', w * 0.316, h * 0.52); s.fillText('+', w * 0.684, h * 0.52); }, [0, 0.8, 0.545], g, { px: 200 }).neu();
  k.schild('Netzgerät', [0, 2.12, 0], { hoehe: 0.36, wohin: g });
  return { zeige: t => feld.neu(t) };
}
/** Klemmbuchse, an der Kabel enden (Höhe 0,3) */
export function klemme(k, ort, farbe, wohin) {
  const g = k.gruppe(ort, wohin);
  k.zylinder(0.17, 0.14, 0x20242c, [0, 0.07, 0], g); k.zylinder(0.07, 0.42, k.mat(0xc9ced6, { metalness: 0.7, roughness: 0.3 }), [0, 0.28, 0], g); k.zylinder(0.13, 0.16, farbe, [0, 0.5, 0], g);
  return g;
}
const RINGFARBE = [0x111111, 0x7a4a1e, 0xd02020, 0xf08a1c, 0xf2d21c, 0x1f9a4a, 0x2050d0, 0x8040b0, 0x888888, 0xf4f4f4];
/** Widerstand mit Farbringen auf einer Steckplatte, Klemmen bei x = ±0,65. ohm: höchstens zwei Ziffern und Nullen. .wert(ohm) färbt die Ringe */
export function widerstand(k, ort, name) {
  const g = k.gruppe(ort);
  rund(k, 1.75, 0.8, 0.12, 0.1, 0xf4f6fb, [0, 0.06, 0], g).rotation.x = -Math.PI / 2;
  const metall = k.mat(0xc9ced6, { metalness: 0.7, roughness: 0.3 });
  klemme(k, [-0.65, 0.08, 0], SCHWARZ, g); klemme(k, [0.65, 0.08, 0], SCHWARZ, g);
  k.zylinder(0.03, 1.2, metall, [0, 0.36, 0], g, { liegend: 'x' });
  const beige = k.mat(0xd8b98a);
  k.zylinder(0.15, 0.6, beige, [0, 0.36, 0], g, { liegend: 'x' });
  for (const x of [-0.27, 0.27]) { const s = k.kugel(0.19, beige, [x, 0.36, 0], g); s.scale.x = 0.7; }
  const ringe = [-0.27, -0.1, 0.04, 0.27].map((x, i) => k.zylinder(i % 3 ? 0.156 : 0.197, 0.07, i === 3 ? 0xc9a227 : 0x111111, [x, 0.36, 0], g, { liegend: 'x' }));
  const schild = k.schild(name, [0, 1.02, 0], { hoehe: 0.36, wohin: g });
  let alt;
  g.wert = ohm => {
    if (ohm === alt) return;
    alt = ohm;
    const z = String(ohm);
    [+z[0], +z[1], z.length - 2].forEach((n, i) => ringe[i].material.color.set(new k.T.Color(RINGFARBE[n]).convertSRGBToLinear()));
    schild.text(`${name} = ${ohm} Ω`);
  };
  return g;
}
/** Flüssigkeitsthermometer, liegt auf dem Tisch. Ablenker beim Aufbauen */
export function thermometer(k, wohin) {
  k.zylinder(0.13, 1.8, k.mat(0xe8f1f6, { transparent: true, opacity: 0.6 }), [0.1, 0.14, 0], wohin, { liegend: 'x' });
  k.zylinder(0.04, 1.1, 0xd7263d, [-0.3, 0.14, 0], wohin, { liegend: 'x' }); k.kugel(0.15, 0xd7263d, [-0.85, 0.15, 0], wohin);
  k.schild('Thermometer', [0, 0.62, 0], { hoehe: 0.36, wohin });
}

// ---------- Schaltplan ----------
const NAME = { thermo: 'Thermometer', schnur: 'Schnur' };
/** Schaltzeichen für das Teil an einem Platz, leerer Platz als gestrichelter Kreis. typen: { teil: schaltzeichen } */
export function zeichen(teil, typen, x, y, { senkrecht = false } = {}) {
  if (typen[teil]) return schaltzeichen(typen[teil], x, y, { senkrecht });
  const enden = senkrecht ? linie(x, y - 40, x, y - 22) + linie(x, y + 22, x, y + 40) : linie(x - 40, y, x - 22, y) + linie(x + 22, y, x + 40, y);
  return enden + (teil ? kreis(x, y, 22) + text(x, y - 28, NAME[teil] || teil, { 'font-size': 15 }) : kreis(x, y, 19, { 'stroke-dasharray': '5 4' }));
}
export const punkt = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="#141a2e"/>`;
export const zug = d => pfad(d);
export const KLEIN = { 'font-size': 16 };

// ---------- Unterlagen, gleicher Wortlaut wie beim Versuch zur Drahtlänge ----------
export const SICHER_NETZ = [
  ['Schaltet das Netzgerät erst ein, wenn eure Lehrkraft den Aufbau geprüft hat.', 'Eure Lehrkraft prüft zuerst. Dann schaltet ihr das Netzgerät ein.'],
  ['Dreht den Regler vor dem Einschalten auf 0. Stellt höchstens die Spannung ein, die eure Lehrkraft nennt.', 'Regler zuerst auf 0. Nicht höher drehen, als eure Lehrkraft sagt.'],
  ['Schaltet das Netzgerät vor jedem Umstecken aus.', 'Vor dem Umstecken: Netzgerät aus.'],
  ['Schaltet das Amperemeter immer in Reihe. Parallel zum Bauteil oder direkt am Netzgerät verursacht es einen Kurzschluss.', 'Das Amperemeter kommt in den Kreis. Nie direkt an Plus und Minus.'],
];
export const NETZ = { id: 'netz', name: 'regelbares Netzgerät', anzahl: 1, hinweis: 'Gleichspannung (DC), 0 bis 12 V' };
export const FEHLER_NULL = [['Beide Messgeräte zeigen 0.', 'Alle Geräte zeigen 0.'], ['Ist das Netzgerät eingeschaltet und aufgedreht? Ist der Stromkreis geschlossen?', 'Ist das Netzgerät an? Ist der Kreis zu?']];
export const FEHLER_AMPERE = [['Die Spannung wird angezeigt, die Stromstärke ist 0.', 'Volt ist da, Ampere ist 0.'], ['Liegt das Amperemeter im Stromkreis und ist die richtige Buchse gesteckt? Sonst kann seine Sicherung defekt sein: Bescheid sagen.', 'Ist das Amperemeter im Kreis? Ist die Buchse richtig? Sonst: Bescheid sagen.']];
export const FEHLER_MINUS = [['Die Anzeige ist negativ.', 'Vor der Zahl steht ein Minus.'], ['Vertauscht am Messgerät die beiden Kabel. Vorher das Netzgerät ausschalten.', 'Netzgerät aus. Dann die 2 Kabel am Messgerät tauschen.']];
export const SCHNELL = ['Ein Amperemeter parallel zum Bauteil ist ein Kurzschluss. Es gehört in Reihe, der Strom muss hindurchfließen.', 'Achtung, Kurzschluss! Das Amperemeter gehört in den Kreis. Der Strom fließt hindurch.'];
export const GLOSSAR = {
  reihe: ['in Reihe', ['Hintereinander im selben Weg. Derselbe Strom fließt durch beide Teile.', 'Ein Teil kommt nach dem anderen. Es gibt nur einen Weg.'], '<path d="M4 30h16M42 30h16M80 30h16"/><path d="M20 21h22v18H20zM58 21h22v18H58z"/>'],
  parallel: ['parallel', ['Nebeneinander, an denselben zwei Anschlüssen.', 'Nebeneinander. Es gibt zwei Wege.'], '<path d="M4 30h16M80 30h16M20 14v32M80 14v32M20 14h18M62 14h18M20 46h18M62 46h18"/><path d="M38 6h24v16H38zM38 38h24v16H38z"/>'],
  ampere: ['Amperemeter', ['Misst die Stromstärke. Es liegt in Reihe, der Strom fließt hindurch.', 'Misst die Stromstärke. Der Strom fließt durch das Gerät.'], '<path d="M4 30h28M68 30h28"/><circle cx="50" cy="30" r="18"/><path d="M42 39l8-19 8 19M45 33h10"/>'],
  volt: ['Voltmeter', ['Misst die Spannung zwischen zwei Stellen. Es liegt parallel zum Bauteil.', 'Misst die Spannung. Es hat 2 eigene Kabel zum Bauteil.'], '<path d="M4 30h28M68 30h28"/><circle cx="50" cy="30" r="18"/><path d="M42 21l8 18 8-18"/>'],
};
