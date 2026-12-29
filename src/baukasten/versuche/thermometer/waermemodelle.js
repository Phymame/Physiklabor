// Modelle für die Wärmeversuche (thermometer, eis-erwaermen, waermeleitung, waermedaemmung): Becherglas, Heizplatte, Stativ, Thermometer, Stoppuhr, Eis, Blasen, Dampf.
// Oben 3D (k ist der Werkzeugkasten aus buehne.js), unten dieselben Dinge als 2D-Zeichnung.
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';

const TAU = 2 * Math.PI;
/** Kasten mit runden Ecken (von oben gesehen) und weicher Kante, steht auf y = 0 */
export function rundbox(k, b, h, t, r, farbe, ort, wohin, kante = 0.04) {
  const { T } = k, s = new T.Shape(), x = b / 2 - kante, y = t / 2 - kante;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new T.ExtrudeGeometry(s, { depth: Math.max(0.001, h - 2 * kante), bevelEnabled: true, bevelThickness: kante, bevelSize: kante, bevelSegments: 3, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); g.translate(0, kante, 0);
  const o = new T.Mesh(g, k.mat(farbe));
  o.position.set(...(ort || [0, 0, 0])); (wohin || k.szene).add(o);
  return o;
}
const klar = (k, farbe, opacity, x) => k.mat(farbe, { transparent: true, opacity, depthWrite: false, roughness: 0.1, ...x });

/** Becherglas mit Wasser, .wasser(hoehe) stellt den Wasserstand ein */
export function becherglas(k, wohin, { r = 1, h = 2.6, strich = 0.5, ml = 100, voll = 4 } = {}) {
  const { T } = k, g = k.gruppe([0, 0, 0], wohin), p = (x, y) => new T.Vector2(x, y);
  const boden = k.zylinder(r - 0.06, 0.05, klar(k, 0x9fc3e0, 0.5), [0, 0.03, 0], g);
  const wasser = k.zylinder(r - 0.05, 1, klar(k, 0x3f94dd, 0.45), [0, 0.5, 0], g), spiegel = k.zylinder(r - 0.05, 0.015, klar(k, 0x8cc8f5, 0.6), [0, 1, 0], g);
  const wand = new T.Mesh(new T.LatheGeometry([p(r - 0.1, 0), p(r - 0.02, 0.04), p(r, 0.12), p(r, h - 0.12), p(r + 0.03, h - 0.04), p(r + 0.08, h)], 48), klar(k, 0xdcefff, 0.24, { side: T.DoubleSide }));
  g.add(wand);
  const rand = k.ring(r + 0.07, 0.025, klar(k, 0xf2f9ff, 0.9), [0, h, 0], g); rand.rotation.x = Math.PI / 2;
  // weiße Messstriche auf der Glaswand
  const marken = k.tafel(1.1, h - 0.4, (c, b, hoch) => {
    const px = hoch / (h - 0.4); c.strokeStyle = c.fillStyle = '#ffffff'; c.lineWidth = 5; c.font = `bold 26px ${k.SCHRIFT}`; c.textBaseline = 'middle';
    for (let i = 1; i <= voll; i++) { const y = hoch - (i * strich - 0.2) * px; c.beginPath(); c.moveTo(b * 0.1, y); c.lineTo(b * 0.42, y); c.stroke(); c.fillText(`${i * ml}`, b * 0.48, y); }
  }, [0, 0, 0], g, { durchsichtig: true }).neu();
  marken.geometry.dispose(); marken.geometry = new T.CylinderGeometry(r + 0.012, r + 0.012, h - 0.4, 12, 1, true, -0.95, 1.1 / r); marken.position.y = 0.2 + (h - 0.4) / 2;
  boden.renderOrder = 0; wasser.renderOrder = 1; spiegel.renderOrder = 2; wand.renderOrder = 3; rand.renderOrder = 3; marken.renderOrder = 4;
  g.wasser = y => { wasser.scale.y = y; wasser.position.y = 0.06 + y / 2; spiegel.position.y = 0.06 + y; };
  return g;
}

/** Heizplatte mit runder Kochfläche (Oberseite bei y = 0,6), Drehknopf, Kontrolllampe und Kabel nach hinten. .an(ja) */
export function heizplatte(k, ort = [0, 0, 0], wohin) {
  const g = k.gruppe(ort, wohin);
  rundbox(k, 2.7, 0.48, 2.7, 0.35, 0xe8ebf0, [0, 0.04, 0], g, 0.08);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.zylinder(0.12, 0.06, 0x222222, [x, 0.03, z], g);
  k.zylinder(1.12, 0.05, 0x9aa2ab, [0, 0.535, 0], g);
  const platte = k.mat(0x33373f, { roughness: 0.45, metalness: 0.3 });
  k.zylinder(1.06, 0.06, platte, [0, 0.57, 0], g);
  k.zylinder(0.15, 0.12, 0x222222, [-0.6, 0.27, 1.38], g, { liegend: 'z' }); k.box(0.04, 0.22, 0.05, 0xffffff, [-0.6, 0.3, 1.46], g);
  const lampe = k.mat(0x5b1010, { emissive: 0xff2a10, emissiveIntensity: 0 }); k.kugel(0.07, lampe, [0.75, 0.27, 1.36], g);
  k.kabel([[0.9, 0.25, -1.3], [1.2, 0.07, -1.8], [1.9, 0.06, -2.3], [2.4, 0.06, -3], [2.6, 0.06, -3.6]], 0x222222, 0.05, g);
  g.an = ja => { lampe.emissiveIntensity = ja ? 1 : 0; };
  return g;
}

/** Stativ mit Fuß im Ursprung und Klemme bei (dx, hoehe, 0). dx darf negativ sein. */
export function stativ(k, wohin, { hoehe, klemme, dx, griff = 0.13 }) {
  const g = k.gruppe([0, 0, 0], wohin), stahl = k.mat(0xb9c0c8, { metalness: 0.6, roughness: 0.35 }), s = Math.sign(dx);
  rundbox(k, 1.15, 0.16, 1.5, 0.15, 0x2f3b52, [0, 0, 0], g);
  k.zylinder(0.07, hoehe, stahl, [0, hoehe / 2 + 0.1, 0], g);
  k.zylinder(0.15, 0.26, 0x8a2f2f, [0, klemme, 0], g); k.zylinder(0.05, 0.3, 0x222222, [-s * 0.2, klemme, 0], g, { liegend: 'x' });
  k.zylinder(0.045, Math.abs(dx) - griff, stahl, [(dx - s * griff) / 2, klemme, 0], g, { liegend: 'x' });
  if (griff > 0) { const o = k.ring(griff, 0.04, 0x8a2f2f, [dx, klemme, 0], g); o.rotation.x = Math.PI / 2; o.scale.z = 3; }
  return g;
}

/** Glasthermometer, Spitze der Kugel bei y = 0. .hoch(y): Ende der roten Säule. skala: { von, bis, unten, oben } zeichnet Striche */
export function glasthermometer(k, ort, wohin, { laenge, skala, dick = 0.12 }) {
  const g = k.gruppe(ort, wohin), rot = k.mat(0xd01530, { roughness: 0.35 });
  k.kugel(dick * 0.95, rot, [0, dick, 0], g).scale.y = 1.4;
  const saeule = k.zylinder(dick * 0.38, 1, rot, [0, 0.5, 0], g);
  k.box(dick * 1.15, laenge - 0.5, 0.012, 0xffffff, [0, laenge / 2 + 0.15, -dick * 0.45], g);
  const glas = k.zylinder(dick, laenge, klar(k, 0xdcefff, 0.3), [0, laenge / 2 + 0.05, 0], g); glas.renderOrder = 4;
  k.kugel(dick, klar(k, 0xdcefff, 0.5), [0, laenge + 0.05, 0], g).renderOrder = 4;
  if (skala) {
    const { von, bis, unten, oben } = skala, l = oben - unten;
    const t = k.tafel(0.62, l + 0.3, (c, b, h) => {
      const y = w => h - (0.15 + (w - von) / (bis - von) * l) * h / (l + 0.3);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, b, h); c.fillStyle = '#141a2e'; c.font = `bold 27px ${k.SCHRIFT}`; c.textBaseline = 'middle'; c.textAlign = 'right';
      for (let w = von; w <= bis; w += 2) c.fillRect(0, y(w) - 1, w % 10 ? 10 : 20, w % 10 ? 1.5 : 3);
      for (let w = Math.ceil(von / 20) * 20; w <= bis; w += 20) c.fillText(w, b - 6, y(w));
    }, [dick + 0.31, (unten + oben) / 2, 0], g);
    t.neu();
    g.temperatur = T => g.hoch(unten + (T - von) / (bis - von) * l);
  }
  g.hoch = y => { saeule.scale.y = Math.max(0.01, y - dick); saeule.position.y = dick + (y - dick) / 2; };
  return g;
}

/** Runde Stoppuhr auf einem Fuß, .zeige('60 s') */
export function stoppuhr(k, wohin) {
  const g = k.gruppe([0, 0, 0], wohin), u = k.gruppe([0, 0.98, 0], g);
  rundbox(k, 1.1, 0.16, 0.8, 0.2, 0x222222, [0, 0, 0.02], g);
  u.rotation.x = -0.2;
  k.zylinder(0.86, 0.26, 0x1746d1, [0, 0, 0], u, { liegend: 'z' }); k.zylinder(0.76, 0.3, 0xf4f6fb, [0, 0, 0], u, { liegend: 'z' });
  k.zylinder(0.12, 0.24, 0xd01530, [0, 0.94, 0], u);
  for (const s of [-1, 1]) k.zylinder(0.08, 0.2, 0x222222, [s * 0.6, 0.72, 0], u).rotation.z = -s * 0.7;
  const feld = k.tafel(1.2, 0.56, (c, b, h, wort) => { c.fillStyle = '#dfe9d2'; c.fillRect(0, 0, b, h); c.strokeStyle = '#141a2e'; c.lineWidth = 5; c.strokeRect(2, 2, b - 4, h - 4); c.fillStyle = '#10200f'; c.font = `bold 46px ${k.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(wort, b / 2, h / 2 + 3, b - 14); }, [0, 0.02, 0.16], u);
  g.zeige = wort => feld.neu(wort);
  g.zeige('–');
  return g;
}

/** Küchenwaage als Ablenker */
export function waage(k, wohin) {
  rundbox(k, 1.7, 0.3, 1.7, 0.25, 0xf4f6fb, [0, 0, 0], wohin); k.zylinder(0.68, 0.06, k.mat(0xb9c0c8, { metalness: 0.6, roughness: 0.3 }), [0, 0.36, -0.12], wohin);
  k.tafel(0.7, 0.22, (c, b, h) => { c.fillStyle = '#dfe9d2'; c.fillRect(0, 0, b, h); c.fillStyle = '#10200f'; c.font = `bold 22px ${k.SCHRIFT}`; c.textAlign = 'center'; c.fillText('0 g', b / 2, h * 0.78); }, [0, 0.315, 0.68], wohin, { liegt: true }).neu();
}

/** Eiswürfel im Becherglas. .setze(anteil 0…1, wasserhoehe, zeit) */
export function eiswuerfel(k, wohin, { r = 1, n = 8, a = 0.52 } = {}) {
  const eis = klar(k, 0xe4f5ff, 0.78, { roughness: 0.25 }), oben = Math.ceil(n * 0.63);
  const alle = Array.from({ length: n }, (_, i) => {
    const o = rundbox(k, a, a, a, 0.1, eis, [0, 0, 0], wohin, 0.06), unten = i >= oben, m = unten ? n - oben : oben;
    o.geometry.translate(0, -a / 2, 0); o.renderOrder = 2;
    return { o, w: TAU * (i % oben) / m + (unten ? 0.5 : 0), d: r - a * 0.72 - (unten ? 0.04 : 0), t: unten ? a * 1.0 : a * 0.12, s: i * 1.7 };
  });
  return { setze(anteil, hoehe, zeit = 0) {
    const f = Math.cbrt(Math.max(0, anteil));
    for (const { o, w, d, t, s } of alle) {
      o.visible = f > 0.03;
      o.scale.setScalar(Math.max(0.03, f));
      const dreh = w + zeit * 0.02;
      o.position.set(d * Math.cos(dreh), Math.max(a * f / 2 + 0.05, hoehe - t * f + 0.02 * Math.sin(zeit * 0.3 + s)), d * Math.sin(dreh)); o.rotation.set(0.12 * Math.sin(s), dreh + s, 0.12 * Math.cos(s));
    }
  } };
}

/** Dampfblasen beim Sieden. .setze(staerke 0…1, wasserhoehe, zeit) */
export function blasen(k, wohin, { r = 0.8, n = 34 } = {}) {
  const m = klar(k, 0xffffff, 0.75), alle = Array.from({ length: n }, (_, i) => { const o = k.kugel(1, m, [0, 0, 0], wohin); o.renderOrder = 2; return { o, w: i * 2.4, d: r * Math.sqrt((i * 0.618) % 1), p: (i * 0.37) % 1, g: 0.05 + 0.05 * ((i * 0.71) % 1) }; });
  return { setze(staerke, hoehe, zeit = 0) {
    alle.forEach(({ o, w, d, p, g }, i) => {
      const y = (p + zeit * 0.045) % 1;
      o.visible = i < n * staerke;
      o.position.set(d * Math.cos(w), 0.1 + y * (hoehe - 0.06), d * Math.sin(w)); o.scale.setScalar(g * (0.5 + 0.8 * y));
    });
  } };
}

/** Weicher Dampf über dem Wasser. .setze(staerke 0…1, zeit) */
export function dampf(k, ort, wohin, { hoch = 1.6, n = 7 } = {}) {
  const { T } = k, c = document.createElement('canvas'); c.width = c.height = 64;
  const s = c.getContext('2d'), v = s.createRadialGradient(32, 32, 2, 32, 32, 31); v.addColorStop(0, 'rgba(255,255,255,.9)'); v.addColorStop(1, 'rgba(255,255,255,0)'); s.fillStyle = v; s.fillRect(0, 0, 64, 64);
  const karte = new T.CanvasTexture(c), g = k.gruppe(ort, wohin);
  const alle = Array.from({ length: n }, (_, i) => { const o = new T.Sprite(new T.SpriteMaterial({ map: karte, transparent: true, depthWrite: false })); g.add(o); return { o, p: i / n, x: 0.45 * Math.sin(i * 2.1), z: 0.3 * Math.cos(i * 3.3) }; });
  g.setze = (staerke, zeit = 0) => {
    g.visible = staerke > 0.02;
    for (const { o, p, x, z } of alle) { const y = (p + zeit * 0.012) % 1; o.position.set(x * (1 + y), y * hoch, z); o.scale.setScalar(0.5 + y * 0.9); o.material.opacity = staerke * 0.65 * Math.sin(Math.PI * (0.12 + 0.88 * y)); }
  };
  return g;
}

// ---------- 2D ----------
export const leer2 = (x, y) => kreis(x, y, 14, { fill: 'none', 'stroke-dasharray': '5 4' });
/** Becherglas mit Boden bei (x, y), Breite b, Höhe h, Wasserhöhe w */
export const becher2 = (x, y, b, h, w, { eis = 0, blasen: bl = 0 } = {}) => {
  let s = `<rect x="${x - b / 2 + 2}" y="${y - w}" width="${b - 4}" height="${w}" fill="#bfe0fa"/>` + linie(x - b / 2, y - w, x + b / 2, y - w, { 'stroke-width': 1.5, stroke: '#2f7fc4' });
  if (eis > 0.01) { const a = 24 * Math.cbrt(eis); for (let i = 0; i < 6; i++) { const u = i % 3, v = i > 2; s += `<rect x="${x - b / 2 + 8 + u * (b - 42) / 2 + (u === 2 ? 26 - a : u ? 13 - a / 2 : 0)}" y="${y - w - a * 0.15 + (v ? a * 1.15 : 0)}" width="${a}" height="${a}" rx="4" fill="#f4fbff" stroke="#2f7fc4" stroke-width="1.8"/>`; } }
  for (let i = 0; i < Math.round(16 * bl); i++) s += kreis(x - b / 2 + 10 + (i * i * 7 + i * 29) % (b - 20), y - 6 - (i * 19 + (i % 4) * 5) % Math.max(8, w - 12), 3 + i % 3, { 'stroke-width': 1.5, stroke: '#2f7fc4' });
  return s + pfad(`M${x - b / 2 - 5} ${y - h}q5 2 5 8V${y - 5}q0 5 5 5H${x + b / 2 - 5}q5 0 5 -5V${y - h + 8}q0 -6 5 -8`);
};
export const heizplatte2 = (x, y, b, an) => kasten(x - b / 2, y - 34, b, 34, { rx: 7, fill: '#e8ebf0' }) + kasten(x - b * 0.4, y - 42, b * 0.8, 8, { fill: '#33373f' }) + kreis(x - b * 0.3, y - 17, 8, { fill: '#222' }) + kreis(x + b * 0.3, y - 17, 5, { fill: an ? '#ff2a10' : '#fff', 'stroke-width': 2 });
export const stativ2 = (x, y, h, klemme, bisX) => linie(x, y - 4, x, y - h, { 'stroke-width': 6, stroke: '#6d757e' }) + kasten(x - 30, y - 9, 60, 9, { fill: '#2f3b52' }) + linie(x, klemme, bisX, klemme, { 'stroke-width': 5, stroke: '#6d757e' }) + kreis(x, klemme, 6, { fill: '#8a2f2f', 'stroke-width': 2 });
/** Thermometer: Kugel bei (x, unten), Rohr bis oben, Säule bis y = hoch */
export const thermometer2 = (x, unten, oben, hoch) => kasten(x - 6, oben, 12, unten - oben, { rx: 6, 'stroke-width': 2 }) + kreis(x, unten, 8, { fill: '#d01530', 'stroke-width': 2 }) + linie(x, unten, x, hoch, { stroke: '#d01530', 'stroke-width': 4 });
export const uhr2 = (x, y, wort) => kasten(x - 6, y - 96, 12, 14, { fill: '#d01530' }) + kreis(x, y - 42, 42, { fill: '#e9eefb' }) + kasten(x - 34, y - 57, 68, 30, { fill: '#dfe9d2', 'stroke-width': 2 }) + text(x, y - 35, wort, { 'font-size': 18 });
export const waage2 = (x, y) => kasten(x - 34, y - 20, 68, 20, { rx: 5 }) + kasten(x - 27, y - 28, 54, 8, { fill: '#b9c0c8' });
