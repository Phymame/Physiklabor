// Brennweite: paralleles Licht (Bündel 4 cm breit) fällt auf eine dünne Sammellinse. Alle Längen in cm.
// Durchmesser des Lichtflecks: 4 cm · |s − f| / f, im Brennpunkt bleibt ein Fleck von 2 mm (Lampe nicht punktförmig, Linsenfehler).
// Vereinfachungen: dünne Linse, achsennahe Strahlen, keine Farbfehler. Linse B hat 0,7 mal die Brennweite von Linse A.
import { achse, LINIEN } from '../../rechnen.js';
import { kreis, linie, pfeil, text, kasten } from '../../zeichnen.js';
import { bankLinse, bankSchirm, linse2d, linsenglas, nurFalsche, reiter, fassung, schiene, spiegel2d, zahl } from '../brechung/geraete.js';

const M = 0.24, LX = -2.5, HOCH = 1.8, BREIT = 4, REST = 0.2; // Maßstab, Ort und Höhe der Linse, Bündel, kleinster Fleck
const FORM = { A: { r: 0.72, dicke: 0.1 }, B: { r: 0.72, dicke: 0.2 } };
const komma = x => String(+x.toFixed(1)).replace('.', ',');

/** Brennweite aus der Messreihe: Das Quadrat des Durchmessers ist eine Parabel, ihr Scheitel liegt bei f. Liefert { f, y(x) } oder null */
function scheitel(werte) {
  let S = [0, 0, 0, 0, 0], T = [0, 0, 0];
  for (const { s, d } of werte) {
    const g = 1 / Math.max(d, 0.3) ** 2, q = d * d;
    S = S.map((x, i) => x + g * s ** i); T = T.map((x, i) => x + g * q * s ** i);
  }
  const [a, b, c, e, h] = S, det = (m => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]));
  const D = det([a, b, c, b, c, e, c, e, h]);
  if (new Set(werte.map(w => w.s)).size < 3 || !(Math.abs(D) > 1e-9)) return null;
  const k0 = det([T[0], b, c, T[1], c, e, T[2], e, h]) / D, k1 = det([a, T[0], c, b, T[1], e, c, T[2], h]) / D, k2 = det([a, b, T[0], b, c, T[1], c, e, T[2]]) / D, f = -k1 / (2 * k2);
  return k2 > 0 && f > werte[0].s && f < werte.at(-1).s ? { f, y: x => Math.sqrt(Math.max(0, k0 + k1 * x + k2 * x * x)) } : null;
}
const kleinster = werte => werte.reduce((a, b) => (b.d < a.d ? b : a));

export default {
  titel: 'Brennweite bestimmen',
  frage: ['In welchem Abstand hinter der Linse wird paralleles Licht am stärksten gebündelt?', 'Eine Linse sammelt Licht. In welchem Abstand ist der Lichtfleck am kleinsten?'],
  parameter: zufall => ({ f: zufall(11, 19, 0.5) }), // Brennweite von Linse A
  regler: [
    { id: 's', name: ['Abstand Linse – Schirm', 'Abstand von der Linse zum Schirm'], einheit: 'cm', min: 4, max: 30, schritt: 0.5, start: 5 },
    { id: 'linse', ab: 2, name: ['Linse', 'Linse'], start: 'A', wahl: [['A', ['Linse A, flach gewölbt', 'Linse A (dünn)']], ['B', ['Linse B, stark gewölbt', 'Linse B (dick)']]] },
  ],
  rechne(e, p) {
    const f = e.linse === 'B' ? p.f * 0.7 : p.f;
    return { f, d: Math.hypot(BREIT * (e.s - f) / f, REST) };
  },

  vermutung: {
    frage: ['Du schiebst den Schirm langsam von der Linse weg. Was passiert mit dem Lichtfleck?', 'Du schiebst den Schirm weg von der Linse. Was macht der Lichtfleck?'],
    antworten: [['kleiner', ['Er wird immer kleiner', 'Er wird immer kleiner.']], ['erst', ['Er wird erst kleiner, dann wieder größer', 'Zuerst wird er kleiner. Dann wird er wieder größer.']], ['groesser', ['Er wird immer größer', 'Er wird immer größer.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz links', 'Platz links'] }, { id: 'mitte', name: ['Platz in der Mitte', 'Platz in der Mitte'] }, { id: 'rechts', name: ['Platz rechts', 'Platz rechts'] }],
    teile: [{ id: 'schirm', name: ['Schirm', 'Schirm'] }, { id: 'sammel', name: ['Sammellinse', 'Sammellinse'] }, { id: 'spiegel', name: ['Spiegel', 'Spiegel'], ab: 2 }, { id: 'lampe', name: ['Lampe mit parallelem Licht', 'Lampe mit parallelem Licht'] }, { id: 'zerstreu', name: ['Zerstreuungslinse', 'Zerstreuungslinse'], ab: 3 }],
    loesung: { links: 'lampe', mitte: 'sammel', rechts: 'schirm' },
    fehler: p => (p.mitte === 'zerstreu' ? ['Diese Linse ist in der Mitte dünner als am Rand. Sie bündelt das Licht nicht.', 'Diese Linse ist in der Mitte dünn. Sie sammelt kein Licht.'] : p.mitte === 'schirm' ? ['Der Schirm steht vor der Linse. So kommt kein Licht zur Linse.', 'Der Schirm steht vor der Linse. Dann kommt kein Licht zur Linse.'] : null),
  },
  messen: {
    x: 's',
    groessen: [
      { id: 's', aus: 'regler', name: ['Abstand Linse – Schirm', 'Abstand'], kopf: 'Abstand in cm', stellen: 1, grenzen: [1, 200] },
      { id: 'd', aus: 'ablesen', name: ['Durchmesser des Lichtflecks', 'Breite vom Lichtfleck'], kopf: 'Fleck in cm', stellen: 1, toleranz: 0.2, grenzen: [0, 50] },
    ],
    mindest: { 1: 5, 2: 6, 3: 6 }, spanne: [6, 25], gleich: ['linse'], gleichText: ['Immer dieselbe Linse', 'Immer die gleiche Linse'],
    vorschlag: [5, 10, 15, 20, 25, 30],
    ziele: werte => [[werte.length > 0 && kleinster(werte).d <= 1.05, ['Ein Lichtfleck, der höchstens 1 cm breit ist', 'Ein Fleck mit 1 cm oder weniger']]],
    probe: [5, 10, 15, 20, 25, 30].map(s => ({ s })),
    anzeigen: z => [{ art: 'lineal', name: ['Lineal am Schirm: Durchmesser des Lichtflecks', 'Lineal am Schirm: Breite vom Lichtfleck'], von: 0, wert: z.r.d, min: 0, max: z.r.d > 6 ? 12 : 6, strich: z.r.d > 6 ? 0.2 : 0.1, zahl: 1, einheit: 'cm' }],
  },
  auswerten: {
    diagramm: { x: 's', y: 'd', rechts: { ende: 30, schritt: 5, taste: 0.5 }, oben: werte => achse(Math.max(...werte.map(w => w.d)), 'Fleck in cm'), linie: werte => scheitel(werte)?.y || LINIEN.kurve(werte.map(w => [w.s, w.d])) },
    rechnungen(werte) {
      const f = scheitel(werte)?.f || kleinster(werte).s, dpt = 100 / f;
      return [
        { id: 'f', name: ['Lies im Diagramm ab: Bei welchem Abstand ist die Kurve ganz unten? Das ist die Brennweite f.', 'Schau ins Diagramm. Wo ist die Kurve ganz unten? Das ist die Brennweite f.'], einheit: 'cm', wert: f, toleranz: 0.8,
          ansatz: { 1: ['Suche den tiefsten Punkt der Kurve und gehe senkrecht nach unten zur Achse.', 'Suche den tiefsten Punkt. Gehe gerade nach unten. Lies dort ab.'], 2: ['Der tiefste Punkt kann auch zwischen zwei Messwerten liegen.', 'Der tiefste Punkt kann zwischen 2 Messwerten sein.'], 3: ['Der tiefste Punkt kann auch zwischen zwei Messwerten liegen.', 'Der tiefste Punkt kann zwischen 2 Messwerten sein.'] },
          fallen: nurFalsche(f, 0.8, [[werte.at(-1).s, ['Das ist der größte Abstand. Gesucht ist der Abstand mit dem kleinsten Fleck.', 'Das ist der größte Abstand. Suche den kleinsten Fleck.']]]) },
        { id: 'dpt', name: ['Berechne die Brechkraft D = 1 : f. Setze f in Metern ein.', 'Berechne die Brechkraft D. Rechne 1 durch f. Nimm f in Metern.'], einheit: 'dpt', wert: dpt, toleranz: { rel: 0.08 },
          ansatz: { 1: ['Einfacher: D = 100 : (Brennweite in cm). Runde auf eine Stelle nach dem Komma.', 'Rechne: 100 durch die Brennweite in cm. Runde auf 1 Stelle nach dem Komma.'], 2: ['Wandle f zuerst in Meter um: 10 cm = 0,10 m.', 'Rechne f zuerst in Meter um: 10 cm = 0,10 m.'], 3: ['1 dpt = 1 : 1 m', '1 dpt heißt: 1 durch 1 Meter.'] },
          fallen: nurFalsche(dpt, dpt * 0.08, [[1 / f, ['Du hast f in cm eingesetzt. Rechne zuerst in Meter um.', 'Du hast cm genommen. Rechne zuerst in Meter um.']], [f / 100, ['Du hast f nur in Meter umgerechnet. Jetzt teile 1 durch diesen Wert.', 'Das ist f in Metern. Jetzt rechne 1 durch diese Zahl.']], [f, ['Das ist die Brennweite in cm. Gesucht ist die Brechkraft.', 'Das ist die Brennweite. Du musst noch rechnen.']]]) },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Was ist die Brennweite einer Sammellinse?', 'Was ist die Brennweite?'], r: 'abstand', t: ['Lies im Wörterbuch bei „Brennpunkt“ nach und schau auf die Strahlen.', 'Schau auf die Strahlen. Wo treffen sie sich? Was hast du gemessen?'],
      a: [['dicke', ['Die Dicke der Linse in der Mitte', 'So dick ist die Linse.']], ['abstand', ['Der Abstand von der Linse zu dem Punkt, in dem sich parallele Strahlen treffen', 'Der Abstand von der Linse zu dem Punkt, wo sich die Strahlen treffen.']], ['schirm', ['Der Abstand von der Lampe zum Schirm', 'Der Abstand von der Lampe zum Schirm.']]] },
    { id: 'd2', f: ['Warum wird der Lichtfleck hinter dem Brennpunkt wieder größer?', 'Hinter dem Brennpunkt wird der Fleck wieder größer. Warum?'], r: 'kreuz', t: ['Verfolge einen Strahl von der Linse durch den Brennpunkt bis zum Schirm.', 'Geh mit dem Finger einen Strahl entlang, bis zum Schirm.'],
      a: [['kreuz', ['Die Strahlen kreuzen sich dort und laufen wieder auseinander', 'Die Strahlen kreuzen sich. Dann gehen sie auseinander.']], ['mehr', ['Dort entsteht zusätzliches Licht', 'Dort entsteht neues Licht.']], ['zurueck', ['Der Schirm wirft das Licht zur Linse zurück', 'Der Schirm schickt das Licht zurück.']]] },
    { id: 'd3', f: ['Eine andere Linse ist stärker gewölbt. Wie ist ihre Brennweite?', 'Eine andere Linse ist dicker und runder. Wie ist ihre Brennweite?'], r: 'kurz', t: ['Eine stärker gewölbte Linse knickt das Licht stärker. Wo treffen sich die Strahlen dann?', 'Diese Linse macht einen stärkeren Knick. Wo treffen sich dann die Strahlen?'],
      a: [['lang', ['Länger', 'Länger.']], ['gleich', ['Gleich, denn alle Linsen haben dieselbe Brennweite', 'Gleich. Alle Linsen haben die gleiche Brennweite.']], ['kurz', ['Kürzer', 'Kürzer.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Die Brennweite meiner Linse ist …', 'Vor und hinter dem Brennpunkt ist der Lichtfleck …']],
    2: [['Beschreibe, wie man die Brennweite einer unbekannten Sammellinse bestimmt.', 'Du hast eine neue Linse. Wie findest du die Brennweite?'], []],
    3: [['Eine Linse hat 5 dpt, eine andere 10 dpt. Vergleiche ihre Brennweiten und ihre Wölbung.', 'Linse 1 hat 5 dpt. Linse 2 hat 10 dpt. Vergleiche: Brennweite und Form.'], []],
  },
  hilfen: {
    aufbauen: [['Das Licht geht zuerst durch die Linse und fällt dann auf den Schirm.', 'Zuerst die Lampe, dann die Linse, dann der Schirm.']],
    messen: [['Der Lichtfleck beginnt am Lineal bei 0. Lies an der roten Marke ab, auf eine Stelle nach dem Komma.', 'Schau auf das Lineal. Die rote Marke zeigt die Breite. Ein kleiner Strich ist 0,1 oder 0,2 cm.'], ['Miss große und kleine Abstände. Dort, wo der Fleck klein ist, lohnen sich zusätzliche Messungen.', 'Miss auch kurz vor und kurz hinter der Stelle mit dem kleinen Fleck.']],
    auswerten: [['Zeichne zuerst alle Punkte. Die Kurve hat eine tiefste Stelle.', 'Zeichne alle Punkte. Suche die tiefste Stelle.'], ['Rechne die Brennweite in Meter um. Beispiel: 20 cm = 0,20 m, also D = 1 : 0,20 = 5 dpt.', 'Beispiel: 20 cm sind 0,20 m. 1 : 0,20 = 5. Das sind 5 dpt.']],
  },
  glossar: [
    ['Sammellinse', ['Linse, die in der Mitte dicker ist als am Rand. Sie bündelt Licht.', 'Eine Linse mit dicker Mitte. Sie sammelt Licht.'], '<path d="M50 4q20 26 0 52q-20 -26 0 -52z" fill="#cfeaf5"/>'],
    ['Brennpunkt', ['Punkt, in dem sich parallele Strahlen hinter der Sammellinse treffen.', 'Hier treffen sich die Strahlen hinter der Linse.'], '<path d="M28 4q16 26 0 52q-16 -26 0 -52z" fill="#cfeaf5"/><path d="M4 14H28L74 30L28 46H4M4 30H74" stroke="#c98a00"/><circle cx="74" cy="30" r="5" fill="#c01530"/>'],
    ['Brennweite', ['Abstand von der Linse zum Brennpunkt, Formelzeichen f.', 'So weit ist es von der Linse zum Brennpunkt. Zeichen: f'], '<path d="M20 4q16 26 0 52q-16 -26 0 -52z" fill="#cfeaf5"/><circle cx="82" cy="30" r="5" fill="#c01530"/><path d="M24 46H80M32 41l-8 5 8 5M72 41l8 5 -8 5"/>'],
    ['Brechkraft', ['Sagt, wie stark eine Linse Licht bündelt. D = 1 : f, Einheit Dioptrie (dpt).', 'So stark sammelt eine Linse das Licht. Die Einheit heißt Dioptrie, kurz dpt.'], '<path d="M30 4q30 26 0 52q-30 -26 0 -52z" fill="#cfeaf5"/><path d="M6 16H30L64 30L30 44H6" stroke="#c98a00"/>'],
  ],
  mappe: {
    weg: ['Ich habe paralleles Licht auf eine Sammellinse fallen lassen und den Schirm dahinter verschoben. Zu jedem Abstand habe ich den Durchmesser des Lichtflecks gemessen. Wo er am kleinsten ist, liegt der Brennpunkt.', 'Licht ist durch eine Linse gegangen. Ich habe den Schirm verschoben. Ich habe jedes Mal den Lichtfleck gemessen. Am kleinsten Fleck ist der Brennpunkt.'],
    echt: ['Wir haben paralleles Licht auf eine Sammellinse fallen lassen und den Schirm dahinter verschoben. Zu jedem Abstand haben wir den Durchmesser des Lichtflecks gemessen. Wo er am kleinsten ist, liegt der Brennpunkt.', 'Licht ist durch eine Linse gegangen. Wir haben den Schirm verschoben. Wir haben jedes Mal den Lichtfleck gemessen. Am kleinsten Fleck ist der Brennpunkt.'],
    merke: ['Eine Sammellinse bündelt paralleles Licht im Brennpunkt. Sein Abstand von der Linse heißt Brennweite f. Je kürzer die Brennweite, desto größer ist die Brechkraft D = 1 : f in Dioptrien.', 'Eine Sammellinse sammelt Licht im Brennpunkt. Der Abstand von der Linse zum Brennpunkt heißt Brennweite. Kurze Brennweite heißt: große Brechkraft.'],
  },
  kamera: { schraeg: [-0.5, 1.1, 14.6], vorn: [-0.95, 1.25, 12.5], oben: [0, 0.1, 13.5], ziel: [-0.4, 1.1, 0] },
  szene(k) {
    k.tisch(13.4, 6.4);
    k.dunkel(0.45);
    schiene(k, -6, 5.4);
    k.lineal(30, M, [LX, 0.012, 1.55], undefined, { alle: 5, tiefe: 0.7 });
    k.platz('links', [-5, 0.17, 0], { marke: 0.8 }); k.platz('mitte', [LX, 0.17, 0], { marke: 0.8 }); k.platz('rechts', [LX + 20 * M, 0.17, 0], { marke: 0.8 });
    const H = HOCH - 0.17; // Achse über der Schiene
    const lampe = k.teil('lampe'), birne = new k.T.MeshBasicMaterial({ color: 0xfff1b0 });
    reiter(k, lampe, H - 0.7);
    k.zylinder(0.72, 1.3, 0x2d3a52, [-0.1, H, 0], lampe, { liegend: 'x' });
    k.zylinder(0.62, 0.3, 0x1b2436, [-0.9, H, 0], lampe, { liegend: 'x', r2: 0.72 });
    k.zylinder(0.78, 0.16, 0x1b2436, [0.55, H, 0], lampe, { liegend: 'x' });
    k.zylinder(0.55, 0.02, birne, [0.64, H, 0], lampe, { liegend: 'x' });
    for (let i = 0; i < 4; i++) k.ring(0.725, 0.025, 0x1b2436, [-0.6 + i * 0.22, H, 0], lampe).rotation.y = Math.PI / 2; // Kühlrippen
    k.box(0.3, 0.1, 0.2, 0xc01530, [-0.2, H + 0.74, 0], lampe);
    const sammel = k.teil('sammel'), glas = { B: bankLinse(k, sammel, H, FORM.B), A: linsenglas(k, sammel, { ...FORM.A, ort: [0, H, 0] }) };
    bankLinse(k, k.teil('zerstreu'), H, { r: 0.72, dicke: -0.13, rand: 0.34 });
    const spiegel = k.teil('spiegel');
    reiter(k, spiegel, H - 0.75); fassung(k, spiegel, 0.72, H); k.zylinder(0.72, 0.06, k.mat(0xcfe0ec, { metalness: 0.7, roughness: 0.08 }), [0, H, 0], spiegel, { liegend: 'x' });
    const schirm = k.teil('schirm'), GR = 2.9;
    const flaeche = bankSchirm(k, schirm, H, GR, (c, w, h, d) => {
      c.fillStyle = '#e9ecf2'; c.fillRect(0, 0, w, h);
      const cm = M * w / GR;
      c.strokeStyle = '#9aa7bd'; c.lineWidth = 1.5;
      for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(w / 2 + i * cm, 0); c.lineTo(w / 2 + i * cm, h); c.moveTo(0, h / 2 + i * cm); c.lineTo(w, h / 2 + i * cm); c.stroke(); }
      if (!d) return;
      c.fillStyle = `rgba(255,196,0,${Math.max(0.45, Math.min(1, 2 / d)).toFixed(2)})`; c.beginPath(); c.arc(w / 2, h / 2, d / 2 * cm, 0, 7); c.fill();
      c.strokeStyle = '#a86a00'; c.lineWidth = 2; c.stroke();
    });
    const strahlen = [-2, -1, 0, 1, 2].map(i => ({ h: i * BREIT / 4, vor: k.strahl([0, 0, 0], [1, 0, 0], 0xffb000, 0.022), nach: k.strahl([0, 0, 0], [1, 0, 0], 0xffb000, 0.022) }));
    k.ziehbar(schirm, 's', { wert: x => (x - LX) / M });
    return z => {
      glas.A.visible = z.e.linse !== 'B'; glas.B.visible = z.e.linse === 'B';
      birne.color.setHex(z.r ? 0xfff1b0 : 0x8b8f99);
      flaeche.neu(z.r ? +z.r.d.toFixed(2) : 0);
      if (z.r) schirm.position.x = LX + z.e.s * M;
      for (const { h, vor, nach } of strahlen) {
        vor.visible = nach.visible = !!z.r;
        if (!z.r) continue;
        vor.setze([-4.35, HOCH + h * M, 0], [LX, HOCH + h * M, 0]);
        nach.setze([LX, HOCH + h * M, 0], [LX + z.e.s * M, HOCH + h * M * (1 - z.e.s / z.r.f), 0]);
      }
    };
  },
  plan(z) {
    const X = cm => 170 + cm * 13, Y = 170, HM = 13, p = z.plaetze, s0 = z.r ? z.e.s : 20, ort = { links: 60, mitte: X(0), rechts: X(s0) };
    let s = linie(20, 300, 580, 300, { 'stroke-width': 8, stroke: '#aeb6c0' });
    for (let c = 0; c <= 30; c++) s += linie(X(c), 312, X(c), c % 5 ? 320 : 326, { 'stroke-width': c % 5 ? 1.2 : 2.2 }) + (c % 5 ? '' : text(X(c), 344, c, { 'font-size': 16 }));
    s += text(X(15), 368, 'Abstand in cm', { 'font-size': 16 });
    if (z.r) for (const i of [-2, -1, 0, 1, 2]) { const h = i * BREIT / 4 * HM; s += linie(100, Y + h, X(0), Y + h, { stroke: '#c98a00', 'stroke-width': 2 }) + linie(X(0), Y + h, X(s0), (Y + h * (1 - s0 / z.r.f)).toFixed(1), { stroke: '#c98a00', 'stroke-width': 2 }); }
    for (const q of ['links', 'mitte', 'rechts']) {
      const x = ort[q], t = p[q];
      if (!t) { s += kreis(x, Y, 13, { 'stroke-dasharray': '5 4' }); continue; }
      s += linie(x, 298, x, Y + 42, { stroke: '#59606e' }) + kasten(x - 13, 286, 26, 14, { fill: '#23262d' });
      if (t === 'lampe') s += kasten(x - 38, Y - 42, 76, 84, { fill: '#2d3a52', rx: 6 }) + kasten(x + 34, Y - 34, 6, 68, { fill: '#ffe27a', 'stroke-width': 1.5 }) + text(x, Y - 56, 'Lampe');
      if (t === 'sammel') s += linse2d(x, Y, 44, z.e.linse === 'B' ? 17 : 9) + text(x, Y - 56, z.niveau > 1 ? `Linse ${z.e.linse}` : 'Linse');
      if (t === 'zerstreu') s += linse2d(x, Y, 44, -8);
      if (t === 'spiegel') s += spiegel2d(x, Y, 44);
      if (t === 'schirm') s += linie(x + 4, Y - 84, x + 4, Y + 84, { 'stroke-width': 8, stroke: '#9aa2ab' }) + text(x, Y - 96, 'Schirm');
    }
    if (z.r) { const h = Math.max(1, z.r.d / 2 * HM); s += linie(X(s0) + 1, (Y - h).toFixed(1), X(s0) + 1, (Y + h).toFixed(1), { stroke: '#ffb000', 'stroke-width': 6 }) + (s0 > 7 ? pfeil(X(0) + 4, 272, X(s0) - 16, 272, { dicke: 2 }) : ''); }
    return s;
  },
  status: z => [`Schirm bei ${komma(z.e.s)} cm hinter der Linse. Zieh am Schirm.`, `Schirm: ${komma(z.e.s)} cm hinter der Linse`],

  echt: {
    messen: { gleich: [], mindest: 5 },
    rechenauftrag: ['Lies aus dem Diagramm die Brennweite f ab. Berechne die Brechkraft D = 1 : f mit f in Metern.', 'Lies die Brennweite ab. Rechne sie in Meter um. Rechne dann 1 durch die Brennweite.'],
  },
  unterlagen: {
    material: [
      { id: 'lampe', name: 'Experimentierleuchte mit parallelem Licht', anzahl: 1, hinweis: 'oder helle LED-Lampe in mindestens 3 m Abstand' },
      { id: 'linse', name: 'Sammellinse, Brennweite 10 bis 20 cm', anzahl: 1, hinweis: 'in einer Halterung' },
      { id: 'schirm', name: 'Schirm mit Zentimeterpapier', anzahl: 1 },
      { id: 'lineal', name: 'Lineal oder optische Bank mit Skala', anzahl: 1 },
    ],
    sicherheit: [
      ['Schaut nie durch eine Linse in die Sonne oder in eine helle Lampe. Das kann blind machen.', 'Schaut nie durch eine Linse in die Sonne oder in eine helle Lampe. Ihr könnt blind werden.'],
      ['Bündelt kein Sonnenlicht. Im Brennpunkt wird es so heiß, dass Papier brennt. Diesen Versuch zeigt nur die Lehrkraft.', 'Kein Sonnenlicht durch die Linse! Im Brennpunkt ist es sehr heiß. Papier kann brennen. Das zeigt nur die Lehrkraft.'],
      ['Lasst Linsen nicht am Fenster liegen und legt sie auf ein Tuch, damit sie nicht zerbrechen.', 'Legt Linsen nicht ans Fenster. Legt sie auf ein Tuch. Glas kann brechen.'],
      ['Eine Halogenlampe wird heiß. Fasst sie nicht am Gehäuse an.', 'Die Lampe kann heiß werden. Nicht anfassen.'],
    ],
    aufbauten: [{ auftrag: ['Stellt Lampe, Linse und Schirm in eine gerade Reihe.', 'Lampe, Linse und Schirm stehen in einer Reihe.'], schritte: [
      ['Stellt die Lampe an ein Ende der Bank und richtet sie gerade nach vorn. Ihr Licht soll ein gleich breites Bündel sein.', 'Die Lampe steht am Anfang. Das Licht ist überall gleich breit.'],
      ['Stellt die Linse senkrecht in das Licht. Hier ist die 0 des Lineals.', 'Die Linse steht senkrecht im Licht. Hier ist die 0 vom Lineal.'],
      ['Stellt den Schirm hinter die Linse, ebenfalls senkrecht.', 'Der Schirm steht senkrecht hinter der Linse.'],
    ] }],
    durchfuehrung: [
      ['Stellt den Schirm 5 cm hinter die Linse und messt den Durchmesser des Lichtflecks.', 'Schirm bei 5 cm. Messt die Breite vom Lichtfleck.'],
      ['Verschiebt den Schirm in Schritten von 5 cm bis 30 cm und messt jedes Mal.', 'Schiebt den Schirm immer 5 cm weiter, bis 30 cm. Messt jedes Mal.'],
      ['Messt zusätzlich dort, wo der Fleck am kleinsten ist.', 'Messt auch dort, wo der Fleck am kleinsten ist.'],
    ],
    fehler: [
      [['Der Fleck wird nirgends richtig klein.', 'Der Fleck wird nie klein.'], ['Das Licht ist nicht parallel. Stellt die Lampe weiter weg oder verschiebt ihre Vorderlinse.', 'Stellt die Lampe weiter weg.']],
      [['Der Fleck ist schief oder länglich.', 'Der Fleck ist schief.'], ['Stellt Linse und Schirm senkrecht zum Licht.', 'Stellt Linse und Schirm gerade hin.']],
    ],
    lehrkraft: {
      vorbereitung: ['Parallelität prüfen: Ohne Linse muss der Lichtfleck in 10 cm und 50 cm Abstand gleich groß sein.', 'Brennweite der Linsen vorher abkleben.', 'Linsen nie in der Sonne liegen lassen.', 'In der Simulation ist die Linse ideal dünn, das Bündel 4 cm breit und der kleinste Fleck 2 mm groß.'],
      erwartung: ['Linse mit f = 15 cm, Bündel 4 cm: 2,7 cm Fleck bei 5 cm, 1,3 cm bei 10 cm, fast ein Punkt bei 15 cm, 1,3 cm bei 20 cm, 4 cm bei 30 cm.', 'f = 10 cm entspricht 10 dpt, f = 20 cm entspricht 5 dpt.', 'Eine Abweichung von 1 cm bei f ist normal. Der Fleck ist nahe am Brennpunkt schwer zu unterscheiden.'],
      typisch: ['Vorstellung, das Licht ende im Brennpunkt.', 'Brennweite wird vom Rand der Lampe statt von der Linse gemessen.', 'f wird in cm in D = 1 : f eingesetzt.'],
    },
  },
};
