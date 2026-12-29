// Anhalteweg = Reaktionsweg v · tR + Bremsweg v² : (2 · a). Zeit 0: Der Ball rollt auf die Straße. Wege in m.
// Vereinfacht: Während der Reaktionszeit bleibt die Geschwindigkeit gleich, danach ist die Bremsverzögerung sofort voll da und konstant (Vollbremsung, ebene Straße).
// Das Auto ist in 3D und in der Zeichnung größer dargestellt als die Strecke. Es zählt immer die vordere Stoßstange.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { leer2, ohneTreffer } from '../strahlung-abstand/modelle.js';

const M = 0.078, X0 = -5.1, BALL = 147; // 1 m auf dem Tisch, Beginn der Strecke, Ort des Balls in m
const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',');
const paarVon = werte => { const a = werte.find(w => werte.some(q => q.v === 2 * w.v)) || werte[0]; return [a, werte.find(q => q.v === 2 * a.v) || werte.at(-1)]; };
const faktor = (id, werte, g, name, ab = 1) => {
  const [langsam, schnell] = paarVon(werte), a = schnell[g], b = Math.max(0.1, langsam[g]);
  return ohneTreffer({ id, ab, name: [`Wie viel Mal so lang ist der ${name} bei ${zahl(schnell.v, 0)} km/h wie bei ${zahl(langsam.v, 0)} km/h?`, `${name}: Wie viel Mal so lang ist er bei ${zahl(schnell.v, 0)} km/h wie bei ${zahl(langsam.v, 0)} km/h?`], einheit: 'Mal', wert: a / b, toleranz: { rel: 0.04 },
    ansatz: { 1: [`${zahl(a)} m : ${zahl(b)} m`, `Rechne: ${zahl(a)} : ${zahl(b)}`], 2: ['Teile den längeren durch den kürzeren Weg.', 'Teile: langer Weg durch kurzer Weg.'], 3: ['Vergleiche die beiden Wege aus deiner Tabelle.', 'Vergleiche die 2 Wege aus deiner Tabelle.'] },
    fallen: [[b / a, ['Du hast falsch herum geteilt. Der längere Weg kommt zuerst.', 'Falsch herum! Der lange Weg kommt zuerst.']], [a - b, ['Du hast abgezogen. Gefragt ist, wie viel Mal so lang er ist.', 'Nicht minus rechnen. Du musst teilen.']]] });
};
// Zwei Lineale untereinander, die Skala passt zur Länge des Wegs (Striche: 0,5 m oder 1 m)
function lineale(r) {
  return [['Reaktionsweg', 'vor dem Bremsen', r.bis, r.sR, '#ffc400'], ['Bremsweg', 'beim Bremsen', r.brems, r.sB, '#d7263d']].map(([name, was, wert, ganz, farbe], i) => {
    const max = [15, 30, 60, 90].find(m => ganz <= m * 0.97), fein = max <= 30 ? 0.5 : 1, gross = max <= 15 ? 1 : max <= 30 ? 5 : 10, x = m => 24 + m * 540 / max, y = i * 170;
    let s = text(24, y + 26, `${name}: ${was}`, { 'font-size': 25, 'text-anchor': 'start', 'font-weight': 700 }) + kasten(4, y + 72, 592, 74, { fill: '#ffd84d', 'stroke-width': 2 });
    for (let j = 0; j <= max / fein; j++) { const m = j * fein, da = m % gross === 0; s += linie(x(m), y + 72, x(m), y + (da ? 100 : m % 5 === 0 ? 94 : m % 1 ? 82 : 87), { 'stroke-width': da ? 2.5 : 1.3 }) + (da ? text(x(m), y + 132, m, { 'font-size': 27 }) : ''); }
    return s + kasten(x(0), y + 42, Math.max(0.5, wert * 540 / max), 14, { fill: farbe, 'stroke-width': 1.5 }) + `<path d="M${x(wert)} ${y + 72}l-9 -18h18z" fill="#c01530"/>` + linie(x(wert), y + 36, x(wert), y + 72, { stroke: '#c01530', 'stroke-width': 2 }) + text(592, y + 26, 'in m', { 'font-size': 23, 'text-anchor': 'end' });
  }).join('');
}

export default {
  titel: 'Reaktions-, Brems- und Anhalteweg',
  frage: ['Wie weit fährt ein Auto noch, wenn plötzlich ein Ball auf die Straße rollt?', 'Ein Ball rollt auf die Straße. Das Auto bremst. Wie weit fährt es noch?'],
  parameter: zufall => ({ tR: zufall(0.9, 1.1, 0.05), a: zufall(7.6, 8.4, 0.1) }), // Reaktionszeit in s, Bremsverzögerung auf trockener Straße in m/s²
  regler: [
    { id: 'v', name: ['Geschwindigkeit', 'So schnell fährt das Auto'], einheit: 'km/h', min: 30, max: 100, schritt: 10, start: 70 },
    { id: 'fahrbahn', ab: 2, name: ['Fahrbahn', 'Straße'], start: 'trocken', wahl: [['trocken', ['trocken', 'trocken']], ['nass', ['nass', 'nass']]] },
    { id: 'person', ab: 3, name: ['Person am Steuer', 'Person am Lenkrad'], start: 'wach', wahl: [['wach', ['aufmerksam', 'passt auf']], ['handy', ['vom Handy abgelenkt', 'schaut auf das Handy']]] },
  ],
  rechne(e, p, zeit) {
    const v = e.v / 3.6, tR = p.tR + (e.person === 'handy' ? 1 : 0), a = p.a * (e.fahrbahn === 'nass' ? 0.62 : 1), sR = v * tR, sB = v * v / (2 * a);
    const t = Math.max(0, Math.min(zeit - tR, v / a)), bis = v * Math.min(zeit, tR), brems = v * t - a * t * t / 2;
    return { sR, sB, tR, bis, brems, ort: bis + brems, bremst: zeit > tR + 1e-6, steht: zeit >= tR + v / a - 1e-9 };
  },
  lauf: { ende: (e, p) => p.tR + (e.person === 'handy' ? 1 : 0) + e.v / 3.6 / (p.a * (e.fahrbahn === 'nass' ? 0.62 : 1)), tempo: 1, knopf: ['Ball rollt los', 'Ball rollt los'] },

  vermutung: {
    frage: ['Ein Auto fährt doppelt so schnell. Wie lang ist dann der Bremsweg, also der Weg vom Bremsbeginn bis zum Stehen?', 'Das Auto ist doppelt so schnell. Wie lang ist der Weg beim Bremsen?'],
    antworten: [['gleich', ['Gleich lang', 'Gleich lang.']], ['doppelt', ['Doppelt so lang', 'Doppelt so lang.']], ['mehr', ['Mehr als doppelt so lang', 'Mehr als doppelt so lang.']]],
  },
  aufbau: {
    plaetze: [{ id: 'start', name: ['Auf der Straße bei 0 m', 'Auf der Straße bei 0 m'] }, { id: 'rand', name: ['Am Straßenrand', 'Neben der Straße'] }, { id: 'ende', name: ['Weit vor dem Auto, auf dem Gehweg', 'Weit vorne, auf dem Gehweg'] }],
    teile: [{ id: 'ball', name: ['Ball', 'Ball'] }, { id: 'mass', name: ['Maßband', 'Maßband'] }, { id: 'auto', name: ['Auto', 'Auto'] }, { id: 'waage', name: ['Waage', 'Waage'], ab: 2 }],
    loesung: { start: 'auto', rand: 'mass', ende: 'ball' },
  },
  messen: {
    x: 'v',
    groessen: [
      { id: 'v', aus: 'regler', name: ['Geschwindigkeit', 'Geschwindigkeit'], kopf: 'v in km/h', stellen: 0 },
      { id: 'sR', aus: 'ablesen', name: ['Reaktionsweg', 'Reaktionsweg'], kopf: 'Reaktionsweg in m', stellen: 1, toleranz: { abs: 0.4, rel: 0.02 } },
      { id: 'sB', aus: 'ablesen', name: ['Bremsweg', 'Bremsweg'], kopf: 'Bremsweg in m', stellen: 1, toleranz: { abs: 0.4, rel: 0.02 } },
      { id: 'sA', aus: 'rechnen', name: ['Anhalteweg', 'Anhalteweg'], kopf: 'Anhalteweg in m', stellen: 1, berechne: w => w.sR + w.sB },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [40, 80], gleich: ['fahrbahn', 'person'], gleichText: ['Fahrbahn und Person am Steuer blieben gleich', 'Straße und Person blieben gleich'],
    vorschlag: [30, 50, 60, 80, 100],
    ziele: werte => [[werte.some(w => werte.some(q => q.v === 2 * w.v)), ['Eine Geschwindigkeit und genau die doppelte, zum Beispiel 30 km/h und 60 km/h', 'Ein Tempo und das doppelte Tempo (zum Beispiel 30 und 60 km/h)']]],
    probe: [30, 40, 50, 60, 80, 100].map(v => ({ v })),
    anzeigen: z => [{ art: 'bild', name: ['Beide Wege am Maßband, vergrößert', 'Die 2 Wege am Maßband, groß'], flaeche: '0 0 600 320', svg: lineale(z.r) }],
  },
  auswerten: {
    diagramm: { x: 'v', y: 'sA', rechts: { ende: 120, schritt: 10 }, oben: werte => achse(Math.max(...werte.map(w => w.sA)), 'Anhalteweg (m)'), linie: 'kurve' },
    rechnungen(werte) {
      const [, w] = paarVon(werte);
      return [
        ohneTreffer({ id: 'anhalten', name: [`Anhalteweg bei ${w.v} km/h`, `Wie lang ist der Anhalteweg bei ${w.v} km/h?`], einheit: 'm', wert: w.sR + w.sB, toleranz: { abs: 0.3 },
          ansatz: { 1: [`${zahl(w.sR)} m + ${zahl(w.sB)} m`, `Rechne: ${zahl(w.sR)} + ${zahl(w.sB)}`], 2: ['Anhalteweg = Reaktionsweg + Bremsweg', 'Anhalteweg = Reaktionsweg + Bremsweg'] },
          fallen: [[w.sB, ['Das ist nur der Bremsweg. Auch vor dem Bremsen fährt das Auto weiter.', 'Das ist nur der Bremsweg. Der Reaktionsweg fehlt noch.']], [w.sR, ['Das ist nur der Reaktionsweg. Der Bremsweg fehlt.', 'Der Bremsweg fehlt noch.']], [Math.abs(w.sB - w.sR), ['Du hast abgezogen. Beide Wege werden zusammengezählt.', 'Nicht minus, sondern plus.']]] }),
        faktor('brems', werte, 'sB', 'Bremsweg'), faktor('reakt', werte, 'sR', 'Reaktionsweg', 2),
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Ein Auto oder Fahrrad fährt doppelt so schnell. Was passiert mit dem Bremsweg?', 'Du fährst doppelt so schnell. Wie lang ist der Bremsweg?'], r: 'vier', t: ['Vergleiche den Bremsweg bei einer Geschwindigkeit und bei der doppelten.', 'Vergleiche in der Tabelle: Tempo und doppeltes Tempo.'], a: [['doppelt', ['Er wird etwa doppelt so lang', 'Etwa doppelt so lang.']], ['vier', ['Er wird etwa viermal so lang', 'Etwa 4 Mal so lang.']], ['gleich', ['Er bleibt etwa gleich', 'Etwa gleich lang.']]] },
    { id: 'd2', f: ['Warum steht ein Fahrzeug nicht sofort, wenn die Person am Steuer den Ball sieht?', 'Du siehst den Ball. Warum steht das Fahrzeug nicht sofort?'], r: 'beides', t: ['Der Anhalteweg besteht aus zwei Teilen.', 'Der Anhalteweg hat 2 Teile. Welche?'], a: [['beides', ['Die Person braucht Zeit zum Reagieren, und auch das Bremsen braucht einen Weg', 'Die Person muss reagieren. Dann muss sie noch bremsen.']], ['brems', ['Nur das Bremsen braucht einen Weg, reagieren kostet keinen Weg', 'Nur das Bremsen braucht Weg.']], ['kaputt', ['Das passiert nur, wenn die Bremsen defekt sind', 'Das passiert nur bei kaputten Bremsen.']]] },
    { id: 'd3', f: ['Jemand ist am Steuer vom Handy abgelenkt. Welcher Weg wird dadurch länger?', 'Jemand schaut beim Fahren auf das Handy. Welcher Weg wird länger?'], r: 'reaktion', t: ['Das Handy verändert die Bremsen nicht. Es verändert, wann man bremst.', 'Die Bremsen sind gleich gut. Aber wann bremst die Person?'], a: [['brems', ['Nur der Bremsweg', 'Nur der Bremsweg.']], ['keiner', ['Keiner', 'Kein Weg wird länger.']], ['reaktion', ['Der Reaktionsweg und damit auch der Anhalteweg', 'Der Reaktionsweg. Dann ist auch der Anhalteweg länger.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Der Anhalteweg besteht aus …', 'Fährt man doppelt so schnell, …']],
    2: [['Erkläre mit deinen Messwerten, warum vor Schulen oft nur 30 km/h erlaubt sind.', 'Vor der Schule darf man oft nur 30 km/h fahren. Warum? Nutze deine Zahlen.'], []],
    3: [['Jemand sagt: „Bei Nebel mit 80 km/h reichen 50 m Sicht, meine Bremsen sind gut.“ Beurteile die Aussage mit deinen Messwerten.', 'Es ist neblig. Man sieht nur 50 m weit. Jemand fährt 80 km/h und sagt: „Meine Bremsen sind gut.“ Reicht das? Nutze deine Zahlen.'], []],
  },
  hilfen: {
    aufbauen: [['Am Straßenrand muss man die Meter ablesen können.', 'Neben der Straße willst du Meter ablesen.']],
    messen: [['Stelle die Geschwindigkeit ein, lass den Ball rollen und warte, bis das Auto steht.', 'Stelle das Tempo ein. Lass den Ball rollen. Warte, bis das Auto steht.'], ['Beide Lineale beginnen bei 0. Lies an der roten Marke ab, auf eine Stelle nach dem Komma.', 'Schau auf die rote Marke am Lineal. Schreibe eine Ziffer nach dem Komma auf.'], ['Gelb ist der Weg vor dem Bremsen, Rot ist der Weg beim Bremsen.', 'Gelb: Das Auto bremst noch nicht. Rot: Das Auto bremst.']],
    auswerten: [['Der Anhalteweg ist die Summe aus Reaktionsweg und Bremsweg.', 'Zähle Reaktionsweg und Bremsweg zusammen.']],
  },
  glossar: [
    ['Reaktionsweg', ['Weg, den das Fahrzeug noch ungebremst fährt, bevor der Fuß auf die Bremse tritt.', 'Du siehst die Gefahr. Du bremst noch nicht. So weit fährst du in dieser Zeit.'], '<path d="M8 40h84M8 32v16M92 32v16"/><path d="M12 14h76v12H12z" fill="#ffc400"/>'],
    ['Bremsweg', ['Weg vom Beginn des Bremsens bis zum Stehen.', 'So weit fährst du beim Bremsen, bis du stehst.'], '<path d="M8 40h84M8 32v16M92 32v16"/><path d="M12 14h76v12H12z" fill="#c01530"/>'],
    ['Anhalteweg', ['Reaktionsweg und Bremsweg zusammen.', 'Reaktionsweg plus Bremsweg.'], '<path d="M8 40h84M8 32v16M92 32v16"/><path d="M12 14h32v12H12z" fill="#ffc400"/><path d="M44 14h44v12H44z" fill="#c01530"/>'],
  ],
  mappe: {
    weg: ['Ich habe ein Auto mit verschiedenen Geschwindigkeiten fahren lassen, bis es wegen eines Balls anhalten musste. Reaktionsweg und Bremsweg habe ich am Maßband abgelesen.', 'Ein Auto musste wegen eines Balls anhalten. Ich habe das Tempo geändert. Ich habe Reaktionsweg und Bremsweg abgelesen.'],
    echt: ['Wir sind mit dem Fahrrad verschieden schnell gefahren, haben an einer Linie gebremst und den Bremsweg gemessen.', 'Wir sind Fahrrad gefahren. An einer Linie haben wir gebremst. Wir haben den Bremsweg gemessen.'],
    merke: ['Anhalteweg = Reaktionsweg + Bremsweg. Bei doppelter Geschwindigkeit wird der Reaktionsweg doppelt so lang und der Bremsweg etwa viermal so lang.', 'Anhalteweg = Reaktionsweg + Bremsweg. Doppeltes Tempo: Der Reaktionsweg ist doppelt so lang. Der Bremsweg ist etwa 4 Mal so lang.'],
  },
  kamera: { schraeg: [-0.12, 1, 17], vorn: [0, 1.36, 15], ziel: [0.3, 0.5, 0.3] },
  szene(k) {
    const x3 = m => X0 + m * M, T3 = k.T;
    k.tisch(14.2, 8, 0x8fbf72);
    const asphalt = k.mat(0x5a616c, { roughness: 0.95 }), trocken = new T3.Color(0x5a616c).convertSRGBToLinear(), nass = new T3.Color(0x3a4656).convertSRGBToLinear();
    k.box(14.2, 0.06, 2.4, asphalt, [0, 0.03, 0]);
    for (const z of [-1.55, 1.42]) k.box(14.2, 0.1, z < 0 ? 0.7 : 0.4, 0xc9cdd4, [0, 0.05, z]); // Gehwege
    for (let i = 0; i < 12; i++) k.box(0.6, 0.012, 0.08, 0xffffff, [-6.4 + i * 1.18, 0.066, 0]);
    // Häuser und Bäume hinter der Straße
    for (const [x, c, d, b] of [[-5.4, 0xf0d9b5, 0xa8452f, 1.5], [-0.8, 0xdfe7ee, 0x5b6472, 1.8], [2.2, 0xf3c9a5, 0xa8452f, 1.4]]) {
      k.box(b, 0.9, 0.9, c, [x, 0.45, -3.2]); const dach = k.zylinder(0.75, b + 0.16, d, [x, 1.12, -3.2], undefined, { liegend: 'x', ecken: 3 }); dach.scale.z = 0.95; dach.rotation.order = 'XYZ';
      k.box(0.26, 0.5, 0.04, 0x6b4a2b, [x + 0.05, 0.25, -2.74]); for (const f of [-0.45, 0.45]) k.box(0.28, 0.26, 0.04, 0x8fc3e0, [x + f, 0.55, -2.74]);
    }
    for (const [x, h] of [[-3.6, 1], [-2.5, 0.8], [0.7, 0.9], [3.9, 1.1], [5.1, 0.85], [6.4, 1]]) { k.zylinder(0.07, 0.5 * h, 0x7a5230, [x, 0.25 * h, -2.9]); k.kugel(0.42 * h, 0x3f8a3f, [x, 0.8 * h, -2.9]); k.kugel(0.3 * h, 0x4f9a48, [x + 0.16, 1.1 * h, -2.85]); }
    const pfuetzen = [[-4.2, -0.6, 0.35], [-1.7, 0.9, 0.3], [0.9, -0.55, 0.42], [3.1, 0.95, 0.32], [5, -0.7, 0.36]].map(([x, z, r]) => { const o = k.zylinder(r, 0.012, k.mat(0x9fc6e6, { roughness: 0.1, metalness: 0.3 }), [x, 0.067, z]); o.scale.x = 1.8; return o; });
    k.platz('start', [X0, 0.06, 0.6]); k.platz('rand', [X0 - 0.5, 0, 1.95], { marke: 0.8 }); k.platz('ende', [x3(BALL), 0.1, -1.5], { marke: 0.8 });

    const auto = k.teil('auto'), lack = k.mat(0x1746d1, { roughness: 0.3, metalness: 0.2 }), glas = k.mat(0xbfe0f2, { roughness: 0.1 });
    // Seitenansicht des Autos, vorn bei x = 0
    const koerper = (punkte, tiefe, m, zv = 0) => { const s = new T3.Shape(); punkte.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const o = new T3.Mesh(new T3.ExtrudeGeometry(s, { depth: tiefe, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), m); o.position.z = -tiefe / 2 + zv; auto.add(o); return o; };
    koerper([[-0.03, 0.14], [-0.04, 0.3], [-0.12, 0.37], [-0.42, 0.42], [-1.22, 0.42], [-1.27, 0.3], [-1.27, 0.14]], 0.54, lack);
    koerper([[-0.42, 0.42], [-0.6, 0.66], [-1.05, 0.66], [-1.2, 0.42]], 0.46, lack);
    koerper([[-0.5, 0.45], [-0.63, 0.63], [-0.8, 0.63], [-0.8, 0.45]], 0.49, glas); koerper([[-0.85, 0.45], [-0.85, 0.63], [-1.02, 0.63], [-1.12, 0.45]], 0.49, glas);
    const frontglas = k.box(0.02, 0.27, 0.42, glas, [-0.475, 0.55, 0], auto); frontglas.rotation.z = 0.64;
    for (const z of [-0.2, 0.2]) k.kugel(0.055, k.mat(0xfff3b0, { emissive: 0xffe070, emissiveIntensity: 0.6 }), [-0.01, 0.27, z], auto);
    const rueck = k.mat(0xc01530, { emissive: 0xff1a1a, emissiveIntensity: 0 }); for (const z of [-0.2, 0.2]) k.box(0.05, 0.09, 0.16, rueck, [-1.3, 0.31, z], auto);
    const raeder = [[-0.27, 0.29], [-1.02, 0.29], [-0.27, -0.29], [-1.02, -0.29]].map(([x, z]) => { const g = k.gruppe([x, 0.14, z], auto); k.zylinder(0.14, 0.1, 0x1c1e22, [0, 0, 0], g, { liegend: 'z' }); k.zylinder(0.08, 0.12, 0xd5dae2, [0, 0, 0], g, { liegend: 'z', ecken: 5 }); return g; });

    const mass = k.teil('mass'); k.zylinder(0.42, 0.22, 0xffc400, [0, 0.45, 0], mass, { liegend: 'z' }); k.zylinder(0.16, 0.26, 0x222222, [0, 0.45, 0], mass, { liegend: 'z' }); k.box(0.5, 0.08, 0.4, 0x222222, [0, 0.04, 0], mass); k.kabel([[0, 0.45, 0.14], [0.15, 0.55, 0.16], [0.24, 0.45, 0.2]], 0x222222, 0.04, mass);
    const band = k.lineal(150, M, [X0, 0.012, 1.92], undefined, { alle: 10, tiefe: 0.55 });
    const ball = k.teil('ball'), kugel = k.gruppe([0, 0.24, 0], ball); k.kugel(0.24, 0xc01530, [0, 0, 0], kugel); k.ring(0.236, 0.022, 0xffffff, [0, 0, 0], kugel); k.ring(0.236, 0.022, 0xffffff, [0, 0, 0], kugel).rotation.y = Math.PI / 2;
    const waage = k.teil('waage'); k.box(1.1, 0.24, 0.9, 0xf4f6fb, [0, 0.12, 0], waage); k.zylinder(0.42, 0.06, 0x9aa2ab, [0, 0.29, 0], waage); k.box(0.5, 0.12, 0.02, 0x10200f, [0, 0.12, 0.46], waage);

    // gemalte Streifen auf der Fahrspur und Schilder davor
    const flach = c => new T3.MeshBasicMaterial({ color: new T3.Color(c).convertSRGBToLinear() }), streifen = [0xffc400, 0xd7263d].map(c => k.box(1, 0.012, 0.34, flach(c), [0, 0.082, 0.6]));
    const schilder = [k.schild('Reaktionsweg', [0, 0.1, 2.62], { hoehe: 0.4, farbe: '#141a2e', grund: '#ffc400' }), k.schild('Bremsweg', [0, 0.1, 3.2], { hoehe: 0.4, grund: '#c01530' })];
    const handy = k.schild('schaut auf das Handy', [-0.6, 1.15, 0], { hoehe: 0.36, wohin: auto });
    return z => {
      const r = z.r, nassJetzt = z.e.fahrbahn === 'nass';
      asphalt.color.copy(nassJetzt ? nass : trocken); asphalt.roughness = nassJetzt ? 0.35 : 0.95; for (const o of pfuetzen) o.visible = nassJetzt;
      band.visible = z.plaetze.rand === 'mass'; handy.visible = !!r && z.e.person === 'handy';
      rueck.emissiveIntensity = r?.bremst ? 1.2 : 0;
      const wege = r ? [[0, r.bis], [r.bis, r.bis + r.brems]] : [[0, 0], [0, 0]];
      streifen.forEach((o, i) => { const [a, b] = wege[i], da = b - a > 0.05; o.visible = da; schilder[i].visible = da; if (!da) return; o.scale.x = (b - a) * M; o.position.x = x3((a + b) / 2); schilder[i].position.x = Math.max(X0 + 0.6, x3((a + b) / 2)); });
      if (!r) return;
      auto.position.x = x3(r.ort); for (const g of raeder) g.rotation.z = -r.ort * M / 0.14;
      const q = Math.min(1, z.zeit / 0.8); ball.position.set(x3(BALL), 0.1 - 0.04 * q, -1.5 + 2.1 * q); kugel.rotation.x = 2.1 * q / 0.24;
    };
  },
  plan(z) {
    const p = z.plaetze, r = z.r, x = m => 56 + m * 3.4, Y = 200, nass = z.e.fahrbahn === 'nass';
    const bild = {
      auto: (a, b) => pfad(`M${a - 52} ${b - 8}v-12q2-4 8-5l9-13h18l10 13 15 3v14z`, { fill: '#1746d1', 'stroke-width': 2.5 }) + kreis(a - 40, b - 7, 7) + kreis(a - 12, b - 7, 7) + (r?.bremst ? kasten(a - 56, b - 20, 5, 7, { fill: '#ff2020', stroke: '#c01530', 'stroke-width': 1.5 }) : ''),
      ball: (a, b) => kreis(a, b - 11, 11, { fill: '#c01530' }) + pfad(`M${a - 10} ${b - 14}q10 8 20 0`, { stroke: '#fff', 'stroke-width': 2.5 }), mass: (a, b) => kreis(a, b - 18, 17, { fill: '#ffc400' }) + kreis(a, b - 18, 5, { fill: '#222' }), waage: (a, b) => kasten(a - 22, b - 14, 44, 14) + linie(a - 18, b - 18, a + 18, b - 18, { 'stroke-width': 5 }),
    };
    let s = kasten(4, 120, 592, 84, { fill: nass ? '#7d93ab' : '#c4c9d1', 'stroke-width': 2 }) + linie(10, 146, 590, 146, { stroke: '#fff', 'stroke-dasharray': '22 16', 'stroke-width': 4 }) + text(300, 30, nass ? 'Fahrbahn nass' : 'Fahrbahn trocken') + (z.e.person === 'handy' ? text(300, 54, 'Person am Steuer schaut auf das Handy') : '');
    if (r) { s += kasten(x(0), Y - 2, r.bis * 3.4, 10, { fill: '#ffc400', 'stroke-width': 1.5 }); if (r.brems > 0.05) s += kasten(x(r.bis), Y - 2, r.brems * 3.4, 10, { fill: '#d7263d', 'stroke-width': 1.5 }); }
    if (p.rand === 'mass') s += kasten(x(0) - 12, 214, 534, 34, { fill: '#ffd84d', 'stroke-width': 2 }) + Array.from({ length: 76 }, (_, i) => linie(x(i * 2), 214, x(i * 2), i % 5 ? 220 : 226, { 'stroke-width': 1.3 })).join('') + [0, 20, 40, 60, 80, 100, 120, 140].map(m => text(x(m), 243, m)).join('') + text(560, 268, 'm');
    s += p.start ? bild[p.start](x(r ? r.ort : 0), Y - 2) : leer2(x(0), Y - 20);
    s += p.ende ? bild[p.ende](x(BALL), r && z.zeit > 0 ? Y - 4 : 116) : leer2(x(BALL), 98);
    s += p.rand ? bild[p.rand](24, 250) : leer2(26, 238);
    if (r && z.zeit > 0) s += kasten(150, 292, 24, 14, { fill: '#ffc400', 'stroke-width': 1.5 }) + text(182, 305, 'Reaktionsweg: vor dem Bremsen', { 'text-anchor': 'start' }) + kasten(150, 324, 24, 14, { fill: '#d7263d', 'stroke-width': 1.5 }) + text(182, 337, 'Bremsweg: beim Bremsen', { 'text-anchor': 'start' });
    return s;
  },
  status: z => (z.fertig ? ['Das Auto steht. Lies Reaktionsweg und Bremsweg ab.', 'Das Auto steht. Lies die 2 Wege ab.'] : z.r.bremst ? ['Das Auto bremst.', 'Das Auto bremst.'] : z.zeit ? ['Der Ball ist auf der Straße. Der Fuß ist noch nicht auf der Bremse.', 'Der Ball ist auf der Straße. Das Auto bremst noch nicht.'] : [`Das Auto fährt ${z.e.v} km/h. Lass den Ball auf die Straße rollen.`, `Das Auto fährt ${z.e.v} km/h. Lass den Ball rollen.`]),
  echt: {
    vorfuehrung: ['Echte Autos sind dafür zu gefährlich. Ihr messt mit dem Fahrrad auf dem Schulhof: langsam, mit Helm, auf abgesperrter Fläche und nur unter Aufsicht der Lehrkraft. Gebremst wird an einer Linie, deshalb messt ihr hier nur den Bremsweg.', 'Mit dem Auto ist das zu gefährlich. Ihr nehmt ein Fahrrad. Fahrt langsam und mit Helm. Eure Lehrkraft passt auf. Ihr messt nur den Bremsweg.'],
    plan: fahrradplan,
    messen: {
      gleich: [], mindest: 3, ziele: () => [],
      groessen: [{ id: 'v', aus: 'regler', name: ['Geschwindigkeit', 'Geschwindigkeit'], kopf: 'v in km/h', stellen: 0, grenzen: [2, 120] }, { id: 'sB', aus: 'ablesen', name: ['Bremsweg', 'Bremsweg'], kopf: 'Bremsweg in m', stellen: 1, toleranz: 0.1, grenzen: [0.1, 100] }],
    },
    auswerten: { diagramm: { x: 'v', y: 'sB', rechts: werte => achse(Math.max(...werte.map(w => w.v)), 'v in km/h'), oben: werte => achse(Math.max(...werte.map(w => w.sB)), 'Bremsweg in m'), linie: 'kurve' }, rechnungen: werte => [faktor('brems', werte, 'sB', 'Bremsweg')] },
    rechenauftrag: ['Teilt den Bremsweg bei der größten Geschwindigkeit durch den Bremsweg bei der kleinsten. Vergleicht mit den Geschwindigkeiten.', 'Rechnet: längster Bremsweg durch kürzester Bremsweg. Vergleicht mit dem Tempo.'],
  },
  unterlagen: {
    material: [
      { id: 'rad', name: 'verkehrssicheres Fahrrad mit Tacho', anzahl: 1, hinweis: 'ohne Tacho: Zeit für die letzten 10 m vor der Bremslinie stoppen' }, { id: 'helm', name: 'passender Fahrradhelm', anzahl: 1 },
      { id: 'band', name: 'Maßband', anzahl: 1, hinweis: 'mindestens 10 m' }, { id: 'kreide', name: 'Straßenkreide', anzahl: 1 }, { id: 'kegel', name: 'Hütchen zum Absperren', anzahl: 6, klasse: true },
    ],
    sicherheit: [
      ['Gefahren wird nur auf einer abgesperrten, trockenen und ebenen Fläche ohne Sand und nur, wenn die Lehrkraft dabei ist.', 'Der Platz ist abgesperrt, trocken und eben. Die Lehrkraft ist dabei.'],
      ['Wer fährt, trägt einen passenden Helm und feste Schuhe. Prüft vorher beide Bremsen und die Reifen.', 'Tragt einen Helm und feste Schuhe. Testet vorher beide Bremsen.'],
      ['Fahrt höchstens 15 km/h. Bremst mit beiden Bremsen gleichzeitig und gleichmäßig, nie ruckartig nur mit der Vorderbremse.', 'Fahrt höchstens 15 km/h. Bremst mit beiden Bremsen. Zieht nicht nur die Vorderbremse.'],
      ['Es fährt immer nur eine Person. Alle anderen stehen hinter den Hütchen und nie in Fahrtrichtung. Niemand muss fahren.', 'Nur eine Person fährt. Alle anderen stehen hinter den Hütchen. Niemand muss fahren.'],
    ],
    aufbauten: [{ auftrag: ['Richtet mit eurer Lehrkraft eine Bremsstrecke auf dem Schulhof ein.', 'Baut mit eurer Lehrkraft eine Strecke auf dem Schulhof auf.'], schritte: [
      ['Sperrt die Fläche mit Hütchen ab: 20 m Anlauf und mindestens 15 m freien Auslauf.', 'Stellt Hütchen auf. Vor der Linie sind 20 m Platz. Nach der Linie sind 15 m Platz.'], ['Malt eine deutliche Bremslinie quer über die Bahn.', 'Malt eine dicke Linie. Hier wird gebremst.'], ['Legt das Maßband ab der Bremslinie neben die Bahn, nicht in den Fahrweg.', 'Das Maßband beginnt an der Linie. Es liegt neben der Bahn.']] }],
    durchfuehrung: [
      ['Fahrt gleichmäßig mit etwa 6 km/h auf die Linie zu und bremst, sobald das Vorderrad die Linie erreicht.', 'Fahrt mit 6 km/h. Das Vorderrad ist an der Linie: Jetzt bremst ihr.'], ['Messt von der Linie bis zur Mitte des Vorderrads. Das ist der Bremsweg.', 'Messt von der Linie bis zum Vorderrad. Das ist der Bremsweg.'], ['Wiederholt das mit etwa 9, 12 und 15 km/h. Es fährt immer dieselbe Person mit demselben Rad.', 'Macht das mit 9, 12 und 15 km/h. Immer die gleiche Person fährt.'],
      ['Zum Vergleich ruft die Lehrkraft bei 9 km/h überraschend „Stopp“. Beobachtet, wie weit das Rad noch rollt, bevor es überhaupt bremst.', 'Die Lehrkraft ruft plötzlich „Stopp“. Das Rad fährt 9 km/h. Schaut: Wann beginnt das Bremsen?'],
    ],
    fehler: [[['Der Bremsweg ist bei gleicher Geschwindigkeit sehr verschieden.', 'Der Bremsweg ist jedes Mal anders.'], ['Bremst immer gleich stark und genau an der Linie. Messt dreimal und nehmt den Mittelwert.', 'Bremst immer gleich stark. Messt 3 Mal. Nehmt den Mittelwert.']], [['Das Hinterrad rutscht.', 'Das Hinterrad rutscht weg.'], ['Bremst sanfter und fahrt langsamer. Fragt eure Lehrkraft, bevor ihr weitermacht.', 'Bremst nicht so stark. Fahrt langsamer. Fragt eure Lehrkraft.']]],
    lehrkraft: {
      vorbereitung: ['Fläche prüfen und absperren, schulische Regeln für das Radfahren im Unterricht beachten.', 'Räder und Helme vorher kontrollieren. Nur sichere Fahrerinnen und Fahrer freiwillig fahren lassen.', 'Alternative ohne Fahrrad: Reaktionszeit mit einem fallenden Lineal messen und den Reaktionsweg ausrechnen.'],
      erwartung: ['Simulation: Reaktionszeit 0,9 bis 1,1 s, bei Ablenkung 1 s länger. Bremsverzögerung trocken etwa 8 m/s², nass etwa 5 m/s². Beispiel 50 km/h trocken: etwa 14 m Reaktionsweg und 12 m Bremsweg.', 'Faustformeln der Fahrschule: Reaktionsweg = (v : 10) · 3, Bremsweg = (v : 10) · (v : 10), bei einer Gefahrbremsung die Hälfte davon. Für 50 km/h ergibt das 15 m und 25 m, bei Gefahrbremsung 12,5 m. Die Simulation zeigt eine Vollbremsung und passt zur Formel für die Gefahrbremsung.', 'Fahrrad bei etwa 3 m/s²: 6 km/h rund 0,5 m, 12 km/h rund 2 m, 15 km/h rund 3 m.', 'Vereinfachung: Das Auto ist im Vergleich zur Strecke vergrößert dargestellt. Gemessen wird an der vorderen Stoßstange.'],
      typisch: ['Der Bremsweg wird für den ganzen Anhalteweg gehalten.', 'Vorstellung, der Bremsweg wachse im gleichen Verhältnis wie die Geschwindigkeit.', 'Reaktionsweg und Reaktionszeit werden verwechselt.'],
      tabelle: { kopf: ['v in km/h', 'Reaktionsweg in m', 'Bremsweg trocken in m', 'Bremsweg nass in m'], zeilen: [['30', '8', '4', '7'], ['50', '14', '12', '19'], ['80', '22', '31', '50'], ['100', '28', '48', '78']] },
    },
  },
};

// Echter Versuch: Fahrrad auf dem Schulhof, Bremsweg ab der Linie bis zur Mitte des Vorderrads
function fahrradplan() {
  const huetchen = x => pfad(`M${x - 11} 262L${x} 232L${x + 11} 262z`, { fill: '#e8641b' });
  const rad = x => kreis(x, 214, 26, { fill: 'none' }) + kreis(x + 88, 214, 26, { fill: 'none' }) + pfad(`M${x} 214L${x + 30} 172H${x + 72}L${x + 38} 214zM${x + 30} 172L${x + 38} 214M${x + 88} 214L${x + 70} 158H${x + 84}M${x + 27} 162H${x + 5}M${x + 30} 172L${x + 26} 162`, { stroke: '#1746d1', 'stroke-width': 4 });
  return kasten(20, 240, 560, 26, { fill: '#c9ced8', stroke: 'none' }) + rad(300) + [40, 130, 480, 560].map(huetchen).join('')
    + linie(230, 236, 230, 330, { stroke: '#c01530', 'stroke-width': 6 }) + text(230, 226, 'Bremslinie') + pfeil(50, 200, 170, 200) + text(110, 188, 'Fahrtrichtung')
    + kasten(230, 272, 340, 18, { fill: '#ffd84d' }) + text(500, 312, 'Maßband') + linie(388, 214, 388, 330, { 'stroke-dasharray': '6 5', 'stroke-width': 2 })
    + pfeil(232, 324, 386, 324, { farbe: '#c01530' }) + text(309, 350, 'Bremsweg') + text(300, 60, 'Schulhof, abgesperrte Fläche', { 'font-size': 18 });
}
