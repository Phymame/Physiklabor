// Solarzelle: Kurzschlussstrom I = I0 · cos(a) · (40 cm / d)². a: Winkel, um den die Zelle aus der senkrechten Stellung zum Licht gedreht ist.
// Vereinfachungen: punktförmige Lampe (Abstandsgesetz), kein Streulicht aus dem Raum, keine zusätzliche Reflexion bei flachem Einfall, Temperatur bleibt gleich.
// Auf dem Tisch ist 1 cm = 0,12 Einheiten. Gedreht wird um die senkrechte Achse.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';
import { HOLZ, ZEIGER, buchse, draht2d, fallenOhne, leer, rundplatte, vorn, zahl, zeigerinstrument } from '../generator/geraete.js';

const M = 0.12, LINKS = -5.3, HOCH = 1.75, HALB = 0.8, MAX = 150, STRAHLEN = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => i * 0.038);
const bogen = grad => grad * Math.PI / 180;
/** Wie weit ein Strahl kommt: auf die Zelle oder daran vorbei. t: Neigung des Strahls, d: Abstand, a: Winkel. Liefert [weg, trifft] */
function strahlweg(t, d, a, halb, ende) {
  const nenner = Math.cos(a) - t * Math.sin(a), u = t * d / nenner;
  return nenner > 0 && Math.abs(u) <= halb ? [d + u * Math.sin(a), true] : [ende, false];
}

export default {
  titel: 'Solarzelle',
  frage: ['Wie hängt der Strom einer Solarzelle davon ab, wie sie zum Licht steht?', 'Die Solarzelle steht gerade oder schräg zum Licht. Was macht der Strom?'],
  parameter: zufall => ({ I0: zufall(116, 144, 2) }), // mA bei 40 cm und senkrechtem Licht
  regler: [
    { id: 'a', name: ['Winkel der Solarzelle (0° heißt: Das Licht trifft senkrecht auf)', 'Winkel (0° heißt: Die Zelle schaut genau zur Lampe)'], einheit: '°', min: 0, max: 80, schritt: 5, start: 20 },
    { id: 'd', ab: 2, name: ['Abstand zur Lampe', 'Abstand zur Lampe'], einheit: 'cm', min: 40, max: 60, schritt: 10, start: 40 },
  ],
  rechne: (e, p) => ({ I: Math.round(10 * p.I0 * Math.cos(bogen(e.a)) * (40 / e.d) ** 2) / 10 }),

  vermutung: {
    frage: ['Du drehst die Solarzelle immer schräger zum Licht. Was passiert mit der Stromstärke?', 'Du drehst die Solarzelle vom Licht weg. Was macht der Strom?'],
    antworten: [['gleich', ['Sie bleibt gleich, solange Licht auf die Zelle fällt', 'Er bleibt gleich.']], ['groesser', ['Sie wird größer', 'Er wird größer.']], ['kleiner', ['Sie wird kleiner', 'Er wird kleiner.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz links', 'Platz links'] }, { id: 'scheibe', name: ['Auf der Winkelscheibe', 'Auf der Scheibe mit den Winkeln'] }, { id: 'kabel', name: ['Rechts: Hier wird der Strom gemessen', 'Rechts: Hier misst du den Strom'] }],
    teile: [{ id: 'ampere', name: ['Amperemeter', 'Amperemeter'] }, { id: 'zelle', name: ['Solarzelle', 'Solarzelle'] }, { id: 'lampe', name: ['Strahler', 'Strahler (Lampe)'] }, { id: 'spiegel', name: ['Spiegel', 'Spiegel'], ab: 2 }],
    loesung: { links: 'lampe', scheibe: 'zelle', kabel: 'ampere' },
    fehler: p => (p.scheibe === 'spiegel' ? ['Ein Spiegel wirft das Licht zurück. Er liefert keinen elektrischen Strom.', 'Ein Spiegel macht keinen Strom. Er wirft das Licht nur zurück.'] : null),
  },
  messen: {
    x: 'a',
    groessen: [
      { id: 'a', aus: 'regler', name: ['Winkel', 'Winkel'], kopf: 'Winkel in °', stellen: 0, grenzen: [0, 90] },
      { id: 'I', aus: 'ablesen', name: ['Stromstärke', 'Strom'], kopf: 'I in mA', stellen: 0, toleranz: 3, grenzen: [0, 5000] },
    ],
    mindest: { 1: 5, 2: 5, 3: 6 }, spanne: [10, 70], gleich: ['d'], gleichText: ['Der Abstand zur Lampe blieb gleich', 'Der Abstand blieb gleich'],
    vorschlag: [0, 20, 40, 60, 80], probe: [0, 15, 30, 45, 60, 80].map(a => ({ a })),
    anzeigen: z => [{ art: 'zeiger', name: ['Amperemeter', 'Amperemeter'], wert: z.r.I, max: MAX, einheit: 'mA' }],
  },
  auswerten: {
    diagramm: { x: 'a', y: 'I', rechts: { ende: 90, schritt: 10, titel: 'Winkel in °' }, oben: werte => achse(Math.max(...werte.map(w => w.I)), 'I in mA'), linie: 'kurve' },
    rechnungen(werte) {
      const null0 = werte[0], schraeg = werte.at(-1), rest = werte.slice(1, -1), mitte = rest.length ? rest.reduce((b, w) => (Math.abs(w.a - 30) < Math.abs(b.a - 30) ? w : b)) : null;
      const eine = (id, w, ab) => {
        const wert = 100 * w.I / null0.I, tol = { abs: 1 };
        return { id, ab, name: [`Wie viel Prozent der Stromstärke bei ${null0.a}° bleiben bei ${w.a}° übrig?`, `Bei ${null0.a}° sind es 100 Prozent. Wie viel Prozent sind es bei ${w.a}°?`], einheit: '%', wert, toleranz: tol,
          ansatz: { 1: [`${zahl(w.I, 0)} mA : ${zahl(null0.I, 0)} mA · 100`, `Rechne: ${zahl(w.I, 0)} : ${zahl(null0.I, 0)} · 100`], 2: [`Teile I bei ${w.a}° durch I bei ${null0.a}° und nimm mal 100.`, `Teile: Strom bei ${w.a}° durch Strom bei ${null0.a}°. Dann mal 100.`], 3: [`Grundwert: I bei ${null0.a}°`, `100 Prozent ist der Strom bei ${null0.a}°.`] },
          fallen: fallenOhne(wert, tol, [[wert / 100, ['Das ist der Anteil als Kommazahl. Nimm ihn noch mal 100.', 'Rechne noch mal 100.']], [100 - wert, ['Das ist der Teil, der fehlt. Gefragt ist, was übrig bleibt.', 'So viel fehlt. Gefragt ist: Wie viel bleibt?']], [100 * null0.I / w.I, ['Du hast falsch herum geteilt.', `Falsch herum! Teile durch den Strom bei ${null0.a}°.`]]]) };
      };
      return [...(mitte ? [eine('mitte', mitte, 2)] : []), eine('schraeg', schraeg, 1)];
    },
  },
  deuten: [
    { id: 'd1', f: ['Wann liefert die Solarzelle den größten Strom?', 'Wann ist der Strom am größten?'], r: 'senkrecht', t: ['Suche in deinem Diagramm den höchsten Punkt.', 'Such im Diagramm den höchsten Punkt.'], a: [['schraeg', ['Wenn das Licht schräg auf die Zelle trifft', 'Die Zelle steht schräg zum Licht.']], ['senkrecht', ['Wenn das Licht senkrecht auf die Zelle trifft', 'Die Zelle schaut genau zur Lampe.']], ['egal', ['Immer gleich, solange die Lampe leuchtet', 'Der Strom ist immer gleich.']]] },
    { id: 'd2', f: ['Warum wird der Strom kleiner, wenn die Zelle schräg steht?', 'Die Zelle steht schräg. Warum ist der Strom kleiner?'], r: 'weniger', t: ['Verfolge die Lichtstrahlen: Wie viele treffen die Zelle, wie viele gehen vorbei?', 'Zähle die Strahlen: Wie viele treffen die Zelle?'], a: [['weniger', ['Es trifft weniger Licht auf die Zelle', 'Weniger Licht trifft die Zelle.']], ['dunkler', ['Die Lampe leuchtet dann schwächer', 'Die Lampe ist dann dunkler.']], ['kuehl', ['Die Zelle wird kälter und arbeitet deshalb nicht mehr', 'Die Zelle ist zu kalt.']]] },
    { id: 'd3', f: ['Welche Energieumwandlung findet in der Solarzelle statt?', 'Was macht die Solarzelle mit der Energie?'], r: 'licht', t: ['Was kommt auf der Zelle an, und was fließt durch die Kabel weg?', 'Was kommt zur Zelle? Was geht durch die Kabel?'], a: [['waerme', ['Wärme der Lampe wird in elektrische Energie umgewandelt', 'Aus Wärme wird elektrische Energie.']], ['umgekehrt', ['Elektrische Energie wird in Lichtenergie umgewandelt', 'Aus elektrischer Energie wird Licht.']], ['licht', ['Lichtenergie wird in elektrische Energie umgewandelt', 'Aus Licht wird elektrische Energie.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je schräger die Solarzelle zum Licht steht, …', 'Den größten Strom gibt es, wenn …']],
    2: [['Erkläre, warum Solarzellen auf dem Dach schräg stehen und nach Süden zeigen.', 'Solarzellen auf dem Dach stehen schräg. Sie zeigen nach Süden. Warum?'], []],
    3: [['Manche Solaranlagen drehen sich mit der Sonne mit. Beurteile mit deinen Werten, ob sich das schon bei 20° Abweichung lohnt und wie es bei 60° aussieht.', 'Manche Solarzellen drehen sich mit der Sonne. Lohnt sich das bei 20°? Und bei 60°? Nimm deine Werte.'], []],
  },
  hilfen: {
    aufbauen: [['Die Zelle, die du drehen willst, gehört auf die Winkelscheibe. Das Licht kommt von links.', 'Du willst die Zelle drehen. Sie kommt auf die Scheibe. Das Licht kommt von links.']],
    messen: [['Ein Teilstrich auf der Skala sind 5 mA. Du darfst auch Werte zwischen zwei Strichen schätzen.', 'Ein Strich sind 5 mA. Zwischen 2 Strichen darfst du schätzen.'], ['Verändere nur den Winkel. Der Abstand zur Lampe bleibt gleich.', 'Ändere nur den Winkel. Der Abstand bleibt gleich.']],
    auswerten: [['Teile den kleineren Strom durch den Strom bei der senkrechten Stellung und nimm das Ergebnis mal 100.', 'Teile: kleiner Strom durch Strom am Anfang. Dann mal 100.']],
  },
  glossar: [
    ['Solarzelle', ['Bauteil, das Licht in elektrische Energie umwandelt.', 'Sie macht aus Licht elektrische Energie.'], '<path d="M28 6h44v48H28z" fill="#1746d1"/><path d="M28 22h44M28 38h44M50 6v48" stroke="#fff" stroke-width="2"/>'],
    ['Winkel', ['Hier: So weit ist die Zelle aus der Stellung genau zum Licht herausgedreht.', 'So weit ist die Zelle vom Licht weggedreht. 0° heißt: genau zum Licht.'], '<path d="M12 50h76M12 50L66 8M46 50a34 34 0 0 0-8-20"/>'],
    ['senkrecht', ['Im rechten Winkel, also 90° zwischen Lichtstrahl und Zelle.', 'Das Licht kommt gerade von vorne auf die Zelle.'], '<path d="M70 6v48" stroke-width="6"/><path d="M8 30h54M52 22l10 8-10 8" stroke="#c98a00"/>'],
    ['mA', ['Milliampere, ein Tausendstel Ampere: 1000 mA = 1 A.', 'Einheit für kleinen Strom. 1000 mA sind 1 A.'], '<circle cx="50" cy="30" r="22"/><path d="M42 40l8-20 8 20M45 33h10"/>'],
  ],
  mappe: {
    weg: ['Ich habe eine Solarzelle vor einem Strahler gedreht und bei verschiedenen Winkeln die Stromstärke gemessen. Der Abstand blieb gleich.', 'Ich habe eine Solarzelle vor einer Lampe gedreht. Ich habe bei jedem Winkel den Strom gemessen.'],
    echt: ['Wir haben eine Solarzelle vor einem Strahler gedreht und bei verschiedenen Winkeln die Stromstärke gemessen. Der Abstand blieb gleich.', 'Wir haben eine Solarzelle vor einer Lampe gedreht. Wir haben bei jedem Winkel den Strom gemessen.'],
    merke: ['Eine Solarzelle wandelt Lichtenergie in elektrische Energie um. Der Strom ist am größten, wenn das Licht senkrecht auftrifft. Je schräger die Zelle steht, desto weniger Licht trifft sie und desto kleiner ist der Strom.', 'Eine Solarzelle macht aus Licht elektrische Energie. Schaut sie genau zum Licht, ist der Strom am größten. Steht sie schräg, trifft weniger Licht auf die Zelle. Dann ist der Strom kleiner.'],
  },
  kamera: { schraeg: [-0.4, 0.92, 14.6], oben: [0, 0.08, 14.5], vorn: [0, 1.38, 14], ziel: [0, 0.9, 0.2] },
  szene(k) {
    k.tisch(13.8, 6.8);
    k.dunkel(0.35);
    const ort = d => LINKS + d * M, MX = 4.7, MZ = 1.3;
    // Winkelscheibe auf einem Schlitten, der mit dem Abstand wandert
    const schlitten = k.gruppe([ort(40), 0, 0]);
    k.box(ort(60) - LINKS + 1.6, 0.05, 0.3, 0x9aa2ab, [(ort(60) + LINKS) / 2 + 0.6, 0.03, 0]);
    k.zylinder(1.3, 0.1, HOLZ, [0, 0.1, 0], schlitten);
    k.tafel(2.5, 2.5, (c, w, h) => {
      const m = w / 2; c.fillStyle = '#fff'; c.beginPath(); c.arc(m, m, m * 0.99, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#141a2e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${w * 0.075}px ${k.SCHRIFT}`;
      for (let g = 0; g <= 90; g += 5) { const a = bogen(g), x = -Math.cos(a), y = Math.sin(a), gross = g % 10 === 0; c.lineWidth = gross ? 4 : 2; c.beginPath(); c.moveTo(m + x * m * 0.97, m + y * m * 0.97); c.lineTo(m + x * m * (gross ? 0.85 : 0.9), m + y * m * (gross ? 0.85 : 0.9)); c.stroke(); if (g % 20 === 0) c.fillText(g, m + x * m * 0.72, m + y * m * 0.72); }
    }, [0, 0.16, 0], schlitten, { px: 200, liegt: true, durchsichtig: true }).neu();
    k.platz('links', [LINKS, 0, 0]); k.platz('scheibe', [ort(40), 0.17, 0], { marke: 0.9 }); k.platz('kabel', [MX, 0, MZ]);
    // Strahler mit Fuß und Reflektor
    const lampe = k.teil('lampe'), schwarz = k.mat(0x2b2f38, { side: k.T.DoubleSide });
    k.zylinder(0.55, 0.12, 0x2b2f38, [0, 0.06, 0], lampe); k.zylinder(0.06, HOCH, 0x8d97a5, [0, HOCH / 2, 0], lampe);
    const kopf = k.zylinder(0.22, 0.75, schwarz, [0.05, HOCH, 0], lampe, { liegend: 'x', r2: 0.52, offen: true }); kopf.castShadow = false;
    k.zylinder(0.24, 0.25, 0x2b2f38, [-0.42, HOCH, 0], lampe, { liegend: 'x' });
    const glas = k.mat(0xfff2c0, { emissive: 0xffd860, emissiveIntensity: 0.1 }); k.zylinder(0.47, 0.04, glas, [0.36, HOCH, 0], lampe, { liegend: 'x' });
    // Solarzelle auf drehbarem Halter mit Zeiger
    const zelle = k.teil('zelle'), drehteil = k.gruppe([0, 0, 0], zelle);
    k.zylinder(0.22, 0.12, 0x2b2f38, [0, 0.06, 0], drehteil); k.zylinder(0.05, 0.95, 0x8d97a5, [0.09, 0.5, 0], drehteil);
    const rahmen = k.gruppe([0, HOCH - 0.17, 0], drehteil), platte = rundplatte(k, 2 * HALB + 0.16, 1.66, 0.12, 0.06, 0xd5dae2, [0.07, 0, 0], rahmen); platte.rotation.y = -Math.PI / 2;
    const bild = k.tafel(2 * HALB, 1.5, (c, w, h) => {
      c.fillStyle = '#12307e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#0a1c4d'; c.lineWidth = 6; for (const i of [1, 2]) { c.beginPath(); c.moveTo(w * i / 3, 0); c.lineTo(w * i / 3, h); c.stroke(); } c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
      c.strokeStyle = '#a9b8dc'; c.lineWidth = 1.5; for (let x = 8; x < w; x += 13) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.lineWidth = 5; for (const y of [0.25, 0.75]) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); }
    }, [0, 0, 0], rahmen, { px: 200 }); bild.neu(); bild.rotation.y = -Math.PI / 2;
    const zeiger = k.gruppe([0, 0.05, 0], drehteil); k.box(1, 0.04, 0.05, 0xc01530, [-0.6, 0, 0], zeiger);
    k.zylinder(0.4, 0.1, 0x222222, [0, 0.05, 0], k.teil('spiegel')); k.box(0.1, 1.5, 1.5, k.mat(0xbcd3e6, { metalness: 0.6, roughness: 0.1 }), [0, 0.95, 0], k.teil('spiegel'));
    const dose = k.gruppe([1.05, 0, 1.15], schlitten); k.box(0.7, 0.36, 0.3, 0x2b3550, [0, 0.18, 0], dose); buchse(k, [-0.17, 0.2, 0.16], dose, 0x7d8694); buchse(k, [0.17, 0.2, 0.16], dose, 0xc01530);
    const ampere = zeigerinstrument(k, k.teil('ampere'), 'Amperemeter', 'mA', MAX);
    // Kabel hängen am Messgerät und werden in x-Richtung passend gestreckt
    const strecke = MX - ort(40) - 1.05, kabel = [[0.17, -ZEIGER.x, 0xc01530, 2.6], [-0.17, ZEIGER.x, 0x1746d1, 3.1]].map(([von, bis, farbe, weit]) => {
      const g = k.gruppe([MX, 0, 0]);
      vorn(k, [-strecke + von, 0.2, 1.32], [bis, ZEIGER.y, MZ + ZEIGER.z], farbe, [[-strecke / 2, weit]], g, weit - 1.75);
      return g;
    });
    const strahlen = STRAHLEN.map(() => k.strahl([0, 0, 0], [1, 0, 0], 0xffc400, 0.028));
    return z => {
      const da = z.plaetze.scheibe === 'zelle', a = da && z.aufgebaut ? bogen(z.e.a) : 0, x = ort(z.e.d);
      schlitten.position.x = x; if (z.plaetze.scheibe) k.teil(z.plaetze.scheibe).position.x = x;
      drehteil.rotation.y = a;
      glas.emissiveIntensity = z.r ? 1 : 0.1;
      ampere.zeige(z.r ? z.r.I : 0);
      const s = (MX - x - 1.05) / strecke;
      for (const g of kabel) { g.visible = da && z.plaetze.kabel === 'ampere'; g.scale.x = s; }
      strahlen.forEach((o, i) => {
        o.visible = !!z.r;
        if (!z.r) return;
        const t = STRAHLEN[i], [weg] = strahlweg(t, z.e.d * M, a, HALB, 8.4);
        o.setze([LINKS + 0.4, HOCH, 0.4 * t], [LINKS + weg, HOCH, weg * t]);
      });
    };
  },
  plan(z) { // Blick von oben
    const p = z.plaetze, X = 62, Y = 150, s0 = 6.1, zx = X + (z.aufgebaut ? z.e.d : 40) * s0, a = z.aufgebaut ? bogen(z.e.a) : 0, halb = 42, y2 = 285;
    let s = text(300, 26, 'Blick von oben', { 'font-size': 15 });
    s += kreis(zx, Y, 74, { fill: '#f4f6fb', 'stroke-width': 2 });
    if (z.r) for (const t of STRAHLEN) { const [weg] = strahlweg(t, z.e.d * s0, a, halb, 400); s += linie(X + 20, Y + t * 20, X + weg, Y + t * weg, { stroke: '#d79a00', 'stroke-width': 2 }); }
    s += [0, 20, 40, 60, 80].map(g => { const c = Math.cos(bogen(g)), n = Math.sin(bogen(g)); return linie(zx - 74 * c, Y + 74 * n, zx - 66 * c, Y + 66 * n, { 'stroke-width': 2 }) + text(zx - 90 * c, Y + 90 * n + 5, `${g}°`, { 'font-size': 15, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' }); }).join('');
    const messgeraet = (x, y) => { const w = Math.PI * (0.17 + 0.66 * (z.r ? z.r.I : 0) / MAX); return kasten(x - 62, y - 48, 124, 92, { rx: 8, fill: '#2b3550' }) + kasten(x - 54, y - 40, 108, 58, { 'stroke-width': 2 })
      + [0, 1, 2, 3, 4, 5, 6].map(i => { const q = Math.PI * (0.17 + 0.66 * i / 6); return linie(x - 38 * Math.cos(q), y + 14 - 38 * Math.sin(q), x - 45 * Math.cos(q), y + 14 - 45 * Math.sin(q), { 'stroke-width': 2 }); }).join('') + linie(x, y + 14, x - 41 * Math.cos(w), y + 14 - 41 * Math.sin(w), { stroke: '#c01530' }) + text(x + 38, y + 13, 'mA', { 'font-size': 15 }) + kreis(x - 30, y + 31, 5, { fill: '#c01530' }) + kreis(x + 30, y + 31, 5, { fill: '#9aa2ab' }) + text(x, y - 56, 'Amperemeter'); };
    const teil = (id, x, y) => ({ ampere: () => messgeraet(x, y), lampe: () => pfad(`M${x - 34} ${y - 14}h20l32 -14v56l-32 -14h-20z`, { fill: '#ffc400' }),
      zelle: () => `<g transform="rotate(${(-a * 180 / Math.PI).toFixed(1)} ${x} ${y})">${kasten(x, y - halb, 10, 2 * halb, { fill: '#1746d1' })}${linie(x, y, x - 62, y, { stroke: '#c01530' })}</g>`, spiegel: () => kasten(x - 4, y - 38, 8, 76, { fill: '#bcd3e6' }) }[id]());
    if (p.scheibe === 'zelle' && p.kabel === 'ampere') s += draht2d(`M${zx + 4} ${Y + 60}V346H470V${y2 + 31}`) + draht2d(`M${zx + 22} ${Y + 60}V360H530V${y2 + 31}`, '#1746d1') + kreis(zx + 4, Y + 58, 5, { fill: '#c01530' }) + kreis(zx + 22, Y + 58, 5, { fill: '#9aa2ab' });
    s += p.links ? teil(p.links, X, Y) + (p.links === 'lampe' ? text(X, Y - 42, 'Strahler') : '') : leer(X, Y);
    s += p.scheibe ? teil(p.scheibe, zx, Y) : leer(zx, Y);
    s += p.kabel ? teil(p.kabel, 500, y2) : leer(500, y2);
    return s + (z.r ? text(120, 330, `Winkel ${z.e.a}°`) + text(120, 354, `Abstand ${z.e.d} cm`) : '');
  },
  status: z => [`Winkel ${z.e.a}°, Abstand ${z.e.d} cm. Lies das Amperemeter ab.`, `Winkel ${z.e.a}°. Lies das Amperemeter ab.`],
  echt: {
    messen: { gleich: [], mindest: 5 },
    rechenauftrag: ['Berechnet, wie viel Prozent der größten Stromstärke bei dem größten Winkel übrig bleiben.', 'Größter Strom: 100 Prozent. Wie viel Prozent sind es beim größten Winkel?'],
  },
  unterlagen: {
    material: [
      { id: 'zelle', name: 'Solarzelle auf Halter', anzahl: 1, hinweis: 'etwa 0,5 V, mit Kabelanschlüssen' }, { id: 'lampe', name: 'LED-Strahler oder Halogenlampe', anzahl: 1, hinweis: 'mit Schutzglas und standfestem Fuß' },
      { id: 'mess', name: 'Amperemeter', anzahl: 1, hinweis: 'Messbereich passend zur Zelle, zum Beispiel 200 mA' }, { id: 'winkel', name: 'Winkelscheibe oder großes Geodreieck', anzahl: 1 }, { id: 'mass', name: 'Lineal', anzahl: 1, hinweis: 'mindestens 50 cm' }, { id: 'kabel', name: 'Experimentierkabel', anzahl: 2 },
    ],
    sicherheit: [
      ['Der Strahler wird sehr heiß. Fasst ihn nicht an, auch nicht direkt nach dem Ausschalten, und haltet Papier und Kleidung fern.', 'Die Lampe wird sehr heiß. Nicht anfassen! Auch nicht nach dem Ausschalten. Papier und Kleidung weg von der Lampe.'],
      ['Schaut nicht direkt in den Strahler und leuchtet niemandem in die Augen.', 'Nicht in die Lampe schauen. Leuchtet niemandem in die Augen.'],
      ['Der Abstand zwischen Strahler und Zelle beträgt mindestens 40 cm. Schaltet den Strahler zwischen den Messungen aus.', 'Zwischen Lampe und Zelle sind mindestens 40 cm. Nach dem Messen: Lampe aus.'],
      ['Verlegt das Netzkabel so, dass niemand darüber stolpert. Benutzt keine beschädigten Lampen oder Stecker.', 'Niemand darf über das Kabel stolpern. Ist etwas kaputt? Sagt es der Lehrkraft.'],
    ],
    aufbauten: [{ auftrag: ['Stellt die Solarzelle auf der Winkelscheibe vor den Strahler.', 'Die Solarzelle steht auf der Scheibe mit den Winkeln. Davor steht die Lampe.'], schritte: [
      ['Stellt den Strahler auf und richtet ihn waagerecht aus.', 'Stellt die Lampe hin. Sie leuchtet gerade nach vorne.'], ['Stellt die Winkelscheibe in 40 cm Abstand auf und die Solarzelle darauf, genau in die Mitte.', 'Die Scheibe steht 40 cm vor der Lampe. Die Zelle steht genau in der Mitte.'],
      ['Verbindet die Solarzelle direkt mit dem Amperemeter (Gleichstrom, mA).', 'Verbindet Zelle und Amperemeter mit 2 Kabeln. Stellt mA und Gleichstrom ein.'],
      ['Dreht die Zelle so, dass sie genau zum Strahler zeigt. Das ist der Winkel 0°.', 'Die Zelle schaut genau zur Lampe. Das ist 0°.'],
    ] }],
    durchfuehrung: [
      ['Dunkelt den Raum etwas ab. Schaltet den Strahler ein und lest bei 0° die Stromstärke ab.', 'Macht den Raum dunkler. Lampe an. Lest bei 0° den Strom ab.'], ['Dreht die Zelle in Schritten, zum Beispiel auf 20°, 40°, 60° und 80°, und lest jedes Mal ab.', 'Dreht die Zelle: 20°, 40°, 60°, 80°. Lest jedes Mal den Strom ab.'],
      ['Messt zügig, denn eine warme Solarzelle verhält sich etwas anders.', 'Messt schnell. Die Zelle soll nicht heiß werden.'],
    ],
    fehler: [
      [['Bei 80° fließt noch viel Strom.', 'Bei 80° ist der Strom noch groß.'], ['Licht aus dem Raum stört. Dunkelt besser ab und stellt nichts Helles neben die Zelle.', 'Es ist zu hell im Raum. Macht den Raum dunkler.']],
      [['Der größte Strom ist nicht bei 0°.', 'Der größte Strom ist nicht bei 0°.'], ['Richtet Zelle und Strahler neu aus. Die Zelle muss über der Mitte der Winkelscheibe stehen.', 'Die Zelle schaut nicht genau zur Lampe. Stellt sie neu hin.']],
    ],
    lehrkraft: {
      vorbereitung: ['Raum abdunkeln können. Restlicht ohne Strahler vorher messen und gegebenenfalls abziehen.', 'Messbereich prüfen: Der Kurzschlussstrom hängt stark von Zelle und Lampe ab. Mit LED-Strahlern ist er meist kleiner als mit Halogenlampen.', 'LED-Strahler bevorzugen, weil sie weniger heiß werden. Halogenstrahler nur mit Schutzglas.'],
      erwartung: ['Bei 20° bleiben etwa 94 Prozent, bei 40° etwa 77 Prozent, bei 60° etwa 50 Prozent und bei 80° etwa 17 Prozent (Kosinus des Winkels).', 'Die Simulation rechnet ohne Streulicht und ohne stärkere Spiegelung bei flachem Lichteinfall. Echte Werte weichen vor allem über 60° ab.', 'Gemessen wird der Kurzschlussstrom, weil er ungefähr proportional zum auftreffenden Licht ist. Der Kurzschluss schadet einer Solarzelle nicht.'],
      typisch: ['Winkel zwischen Licht und Zellenfläche statt Winkel zur senkrechten Stellung abgelesen.', 'Vorstellung, die Solarzelle nutze die Wärme der Lampe.', 'Beim Drehen verändert sich auch der Abstand.'],
      tabelle: { kopf: ['Winkel', 'Anteil am größten Strom'], zeilen: [['0°', '100 %'], ['20°', '94 %'], ['40°', '77 %'], ['60°', '50 %'], ['80°', '17 %']] },
    },
  },
};
