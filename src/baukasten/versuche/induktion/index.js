// Induktion: Ein Stabmagnet bewegt sich auf einer Holzleiste in eine Spule hinein oder heraus. Längen in cm, Spannung in mV.
// Vereinfacht: Magnet als Dipol auf der Spulenachse, Fluss über fünf Stellen der 4 cm langen Spule gemittelt, U = Änderung des Flusses je Zeit.
// Der Zeiger folgt ohne Trägheit. Die Spule ist so angeschlossen, dass der Zeiger nach rechts geht, wenn der Nordpol voran hineinkommt.
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { BLAU, ROT, kabelsatz, passend } from '../leiterfeld/geraete.js';

const N = 600, RADIUS = 2, WEIT = 10, MAX = 100; // Windungen, Radius der Spule, Start des Magneten, Ende der Skala in mV
const DAUER = { langsam: 1.6, schnell: 0.7 }, RUHE = 0.4; // s
const kopplung = x => [-2, -1, 0, 1, 2].reduce((s, q) => s + (1 + ((x - q) / RADIUS) ** 2) ** -1.5, 0) / 5;
const sanft = u => u * u * (3 - 2 * u); // gleichmäßig anfahren und abbremsen
const wo = (e, t) => {
  if (e.bewegung === 'ruht') return 0;
  const u = sanft(Math.min(1, Math.max(0, t / DAUER[e.tempo])));
  return WEIT * (e.bewegung === 'hinein' ? 1 - u : u);
};
// 1,2 A·m² ist ein kräftiger Schulmagnet von etwa 6 cm Länge. m: Schwankung je Startcode
const spannung = (e, p, t) => (e.pol === 'nord' ? 1 : -1) * N * 4e-7 * Math.PI * 1.2 * p.m / (2 * RADIUS / 100) * (kopplung(wo(e, t + 1e-4)) - kopplung(wo(e, t - 1e-4))) / 2e-4 * 1000;
const winkel = U => Math.max(-1.08, Math.min(1.08, U / MAX)) * 50; // Grad, positiv nach rechts

export default {
  titel: 'Induktion',
  frage: ['Wann erzeugt ein Magnet in einer Spule eine Spannung?', 'Ein Magnet und eine Spule: Wann gibt es eine Spannung?'],
  parameter: zufall => ({ m: zufall(0.9, 1.12, 0.02) }),
  regler: [
    { id: 'bewegung', name: ['Was macht der Magnet?', 'Was macht der Magnet?'], start: 'ruht', wahl: [['ruht', ['liegt still in der Spule', 'liegt still in der Spule']], ['hinein', ['bewegt sich hinein', 'geht hinein']], ['heraus', ['bewegt sich heraus', 'geht heraus']]] },
    { id: 'tempo', name: ['Wie schnell bewegt er sich?', 'Wie schnell?'], start: 'langsam', wahl: [['langsam', ['langsam', 'langsam']], ['schnell', ['schnell', 'schnell']]] },
    { id: 'pol', name: ['Welcher Pol zeigt zur Spule?', 'Welcher Pol zeigt zur Spule?'], start: 'nord', wahl: [['nord', ['Nordpol (rot)', 'Nordpol (rot)']], ['sued', ['Südpol (grün)', 'Südpol (grün)']]] },
  ],
  rechne(e, p, zeit) {
    if (e.bewegung === 'ruht') return { x: 0, U: 0, spitze: 0 };
    const T = DAUER[e.tempo], bis = Math.min(zeit, T), U = zeit > 0 && zeit < T ? spannung(e, p, zeit) : 0;
    let spitze = U;
    for (let i = 1; i < 60; i++) { const u = T * i / 60; if (u < bis) { const v = spannung(e, p, u); if (Math.abs(v) > Math.abs(spitze)) spitze = v; } }
    return { x: wo(e, zeit), U, spitze };
  },
  lauf: { ende: e => (e.bewegung === 'ruht' ? 1.2 : DAUER[e.tempo] + RUHE), tempo: 0.5, knopf: ['Start in Zeitlupe', 'Start in Zeitlupe'] },

  vermutung: {
    frage: ['An eine Spule ist nur ein Spannungsmesser angeschlossen, keine Batterie. Wann schlägt der Zeiger aus?', 'An der Spule ist keine Batterie. Wann bewegt sich der Zeiger?'],
    antworten: [['still', ['Wenn ein Magnet still in der Spule liegt', 'Ein Magnet liegt still in der Spule.']], ['bewegt', ['Wenn sich ein Magnet in die Spule hinein oder heraus bewegt', 'Ein Magnet geht in die Spule hinein oder heraus.']], ['nie', ['Nie, denn ohne Batterie gibt es keine Spannung', 'Nie. Ohne Batterie gibt es keine Spannung.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz links', 'Platz links'] }, { id: 'mitte', name: ['Mitte, um die Holzleiste herum', 'Mitte, um die Holzleiste'] }, { id: 'rechts', name: ['Rechts auf der Holzleiste', 'Rechts auf der Holzleiste'] }],
    teile: [{ id: 'spule', name: ['Spule', 'Spule'] }, { id: 'magnet', name: ['Stabmagnet', 'Stabmagnet'] }, { id: 'messer', name: ['Spannungsmesser', 'Spannungsmesser'] }, { id: 'batterie', name: ['Batterie', 'Batterie'], ab: 2 }],
    loesung: { links: 'messer', mitte: 'spule', rechts: 'magnet' },
    fehler: p => (Object.values(p).includes('batterie') ? ['Mit einer Batterie misst du nur die Spannung der Batterie. Hier soll der Magnet die Spannung erzeugen.', 'Die Batterie muss weg. Der Magnet soll die Spannung machen.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'ruht', name: ['Der Magnet liegt still in der Spule', 'Der Magnet liegt still in der Spule'], einstellung: { bewegung: 'ruht' } },
      { id: 'hinein', name: ['Nordpol voran, langsam hinein', 'Nordpol zur Spule, langsam hinein'], einstellung: { bewegung: 'hinein', tempo: 'langsam', pol: 'nord' } },
      { id: 'heraus', name: ['Nordpol zur Spule, langsam heraus', 'Nordpol zur Spule, langsam heraus'], einstellung: { bewegung: 'heraus', tempo: 'langsam', pol: 'nord' } },
      { id: 'schnell', ab: 2, name: ['Nordpol voran, schnell hinein', 'Nordpol zur Spule, schnell hinein'], einstellung: { bewegung: 'hinein', tempo: 'schnell', pol: 'nord' } },
      { id: 'sued', ab: 3, name: ['Südpol voran, langsam hinein', 'Südpol zur Spule, langsam hinein'], einstellung: { bewegung: 'hinein', tempo: 'langsam', pol: 'sued' } },
    ],
    felder: [
      { id: 'seite', name: ['Wohin schlägt der Zeiger aus?', 'Wohin geht der Zeiger?'], wahl: [['links', ['nach links (Minus)', 'nach links (Minus)']], ['null', ['gar nicht', 'Er bleibt stehen.']], ['rechts', ['nach rechts (Plus)', 'nach rechts (Plus)']]] },
      { id: 'weit', name: ['Wie weit geht der größte Ausschlag? (graue Marke, ohne Vorzeichen)', 'Schau auf die graue Marke: Wie weit ging der Zeiger?'], wahl: [['null', ['Er bleibt bei 0 mV', '0 mV']], ['klein', ['höchstens bis 50 mV', 'bis 50 mV']], ['gross', ['weiter als 50 mV', 'weiter als 50 mV']]] },
    ],
    soll: r => ({ seite: !r.spitze ? 'null' : r.spitze > 0 ? 'rechts' : 'links', weit: !r.spitze ? 'null' : Math.abs(r.spitze) > 50 ? 'gross' : 'klein' }),
    sollEcht: f => (f.id === 'ruht' ? { seite: 'null', weit: 'null' } : {}),
    anzeigen: z => [{ art: 'bild', name: ['Der Spannungsmesser', 'Der Spannungsmesser'], flaeche: '0 0 600 280', svg: `<rect width="600" height="280" fill="#fff"/>${messer(300, 262, 205, z.r)}` }],
  },
  echt: {
    beobachten: {
      felder: [
        { id: 'seite', name: ['Wohin schlägt der Zeiger aus?', 'Wohin geht der Zeiger?'], wahl: [['links', ['nach links (Minus)', 'nach links (Minus)']], ['null', ['gar nicht', 'Er bleibt stehen.']], ['rechts', ['nach rechts (Plus)', 'nach rechts (Plus)']]] },
        { id: 'weit', name: ['Wie weit schlägt der Zeiger aus? Vergleicht die Fälle miteinander.', 'Wie weit geht der Zeiger? Vergleicht.'], wahl: [['null', ['gar nicht', 'gar nicht']], ['klein', ['wenig', 'wenig']], ['gross', ['weit', 'weit']]] },
      ],
    },
  },
  deuten: [
    { id: 'd1', f: ['Wann entsteht in der Spule eine Spannung?', 'Wann gibt es in der Spule eine Spannung?'], r: 'aendert', t: ['Vergleiche den ruhenden Magneten mit dem bewegten Magneten.', 'Magnet still oder Magnet in Bewegung: Was macht der Zeiger?'], a: [['da', ['Immer, wenn ein Magnet in der Spule ist', 'Immer, wenn ein Magnet in der Spule ist.']], ['aendert', ['Nur solange sich das Magnetfeld in der Spule ändert', 'Nur wenn sich das Magnetfeld in der Spule ändert.']], ['batterie', ['Nur wenn eine Batterie angeschlossen ist', 'Nur mit einer Batterie.']]] },
    { id: 'd2', f: ['Ein Magnet kommt schneller in dieselbe Spule. Was ist dann anders?', 'Der Magnet geht schneller in die Spule. Was ist anders?'], r: 'mehr', t: ['Vergleiche die graue Marke bei „langsam“ und bei „schnell“.', 'Vergleiche „langsam“ und „schnell“. Wo steht die graue Marke?'], a: [['mehr', ['Die Spannung ist größer, denn das Magnetfeld ändert sich schneller', 'Die Spannung ist größer. Das Magnetfeld ändert sich schneller.']], ['weniger', ['Die Spannung ist kleiner, denn der Magnet ist kürzer unterwegs', 'Die Spannung ist kleiner. Der Magnet braucht weniger Zeit.']], ['gleich', ['Nichts, denn es ist derselbe Magnet', 'Nichts. Es ist derselbe Magnet.']]] },
    { id: 'd3', f: ['Der Magnet bewegt sich nicht, aber die Spule wird über ihn geschoben. Was zeigt der Spannungsmesser?', 'Der Magnet bleibt liegen. Du schiebst die Spule über ihn. Was macht der Zeiger?'], r: 'auch', t: ['Entscheidend ist, ob sich das Magnetfeld in der Spule ändert.', 'Ändert sich das Magnetfeld in der Spule?'], a: [['nichts', ['Nichts, denn der Magnet muss sich bewegen', 'Nichts. Der Magnet muss sich bewegen.']], ['dauer', ['Eine Spannung, die danach dauernd bleibt', 'Eine Spannung. Sie bleibt immer da.']], ['auch', ['Eine Spannung, solange sich die Spule bewegt', 'Eine Spannung, aber nur bei Bewegung.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Der Zeiger schlägt nur aus, wenn …', 'Beim Herausziehen …']],
    2: [['Erkläre, wovon es abhängt, wie weit und nach welcher Seite der Zeiger ausschlägt.', 'Wann geht der Zeiger weit? Wann geht er nach links, wann nach rechts?'], []],
    3: [['Beim Fahrraddynamo dreht sich ein Magnet neben einer Spule. Erkläre, warum das Licht beim schnellen Fahren heller ist und im Stand ausgeht.', 'Im Fahrraddynamo dreht sich ein Magnet an einer Spule. Du fährst schnell: Das Licht ist hell. Du stehst: Das Licht ist aus. Warum?'], []],
  },
  hilfen: {
    aufbauen: [['Der Magnet soll auf der Leiste in die Spule gleiten. Das Messgerät steht daneben.', 'Der Magnet gleitet auf der Leiste. Die Spule ist in der Mitte.']],
    beobachten: [['Der Ablauf ist verlangsamt. Achte auf den roten Zeiger, solange sich der Magnet bewegt.', 'Du siehst alles langsam. Schau auf den roten Zeiger.'], ['Die graue Marke bleibt dort stehen, wo der rote Zeiger am weitesten war. So kannst du auch am Ende noch ablesen.', 'Die graue Marke zeigt, wie weit der rote Zeiger war. Sie bleibt stehen.']],
  },
  glossar: [
    ['Spule', ['Draht, der viele Male im Kreis gewickelt ist.', 'Ein Draht, viele Male im Kreis gewickelt.'], '<path d="M20 14h60v32H20z" fill="#fff"/><path d="M30 10v40M42 10v40M54 10v40M66 10v40" stroke="#b86a2a" stroke-width="6"/>'],
    ['Induktion', ['In einer Spule entsteht eine Spannung, weil sich das Magnetfeld in ihr ändert.', 'Das Magnetfeld in der Spule ändert sich. Dann gibt es eine Spannung.'], '<path d="M12 18h30v24H12z" fill="#fff"/><path d="M20 14v32M30 14v32" stroke="#b86a2a" stroke-width="5"/><path d="M62 22h32v16H62z" fill="#c01530"/><path d="M58 50H46M52 45l-6 5 6 5"/>'],
    ['Nullpunkt in der Mitte', ['Der Zeiger dieses Messgeräts kann nach links und nach rechts ausschlagen. Links steht für Minus, rechts für Plus.', 'Der Zeiger kann nach links und nach rechts gehen. Links ist Minus, rechts ist Plus.'], '<path d="M14 44a42 42 0 0 1 72 0M50 52V16"/>'],
  ],
  mappe: {
    weg: ['Ich habe einen Stabmagneten in eine Spule hinein und wieder heraus bewegt und dabei den Zeiger des Spannungsmessers beobachtet.', 'Ich habe einen Magneten in eine Spule geschoben und wieder heraus. Ich habe auf den Spannungsmesser geschaut.'],
    echt: ['Wir haben einen Stabmagneten in eine Spule hinein und wieder heraus bewegt und dabei den Zeiger des Spannungsmessers beobachtet.', 'Wir haben einen Magneten in eine Spule geschoben und wieder heraus. Wir haben auf den Spannungsmesser geschaut.'],
    merke: ['Ändert sich das Magnetfeld in einer Spule, entsteht eine Spannung (Induktion). Je schneller es sich ändert, desto größer ist die Spannung. Ein ruhender Magnet erzeugt keine Spannung.', 'Ändert sich das Magnetfeld in einer Spule, gibt es eine Spannung. Schnelle Änderung: große Spannung. Der Magnet liegt still: keine Spannung.'],
  },
  kamera: { schraeg: [-0.1, 1.08, 14.4], oben: [0, 0.1, 14], vorn: [0, 1.38, 14], ziel: [0.45, 1, 0] },
  szene(k) { // 1 Einheit = 2 cm, Achse der Spule bei x = 0, y = 1,75
    const HOLZ = 1.36, holz = k.mat(0xcfa066), kupfer = k.mat(0xc8702a, { metalness: 0.45, roughness: 0.35 }), plastik = k.mat(0x2b3446);
    k.tisch(14, 7);
    k.box(8.8, 0.1, 0.62, holz, [2.7, HOLZ - 0.05, 0]);
    for (const x of [-1.55, 6.9]) k.box(0.3, HOLZ - 0.1, 1.1, 0xa87840, [x, (HOLZ - 0.1) / 2, 0]);
    k.platz('links', [-4.1, 0, 0.3]); k.platz('mitte', [0, 0, 0]); k.platz('rechts', [5, HOLZ, 0]);

    // Spule: Kunststoffkörper mit runder Öffnung, Kupferwicklung, zwei Buchsen
    const spule = k.teil('spule'), Y = 1.75;
    k.box(2.3, 0.2, 1.5, plastik, [0, 0.1, 0], spule);
    for (const x of [-1, 1]) {
      const form = new k.T.Shape(); form.moveTo(-1.3, -1.6); form.lineTo(1.3, -1.6); form.lineTo(1.3, 1.3); form.lineTo(-1.3, 1.3); form.closePath();
      const loch = new k.T.Path(); loch.absarc(0, 0, 0.72, 0, Math.PI * 2, true); form.holes.push(loch);
      const wand = new k.T.Mesh(new k.T.ExtrudeGeometry(form, { depth: 0.12, bevelEnabled: false, curveSegments: 24 }), plastik); wand.rotation.y = Math.PI / 2; wand.position.set(x - 0.06, Y, 0); spule.add(wand);
    }
    const rohr = k.zylinder(0.72, 2, k.mat(0x4a5568, { side: k.T.DoubleSide }), [0, Y, 0], spule, { liegend: 'x', offen: true }); rohr.castShadow = false;
    for (let i = 0; i < 15; i++) { const o = k.ring(1.02, 0.064, kupfer, [-0.87 + i * 0.124, Y, 0], spule); o.rotation.y = Math.PI / 2; }
    const kern = k.zylinder(1.0, 1.9, k.mat(0xa85a20, { side: k.T.DoubleSide }), [0, Y, 0], spule, { liegend: 'x', offen: true }); kern.renderOrder = 0;
    for (const [x, f] of [[-0.6, ROT], [0.6, BLAU]]) { k.box(0.4, 0.34, 0.3, plastik, [x, 0.3, 0.85], spule); k.zylinder(0.11, 0.16, f, [x, 0.32, 1.06], spule, { liegend: 'z' }); }
    k.schild('600 Windungen', [0, 3.35, 0], { hoehe: 0.34, wohin: spule });

    // Stabmagnet: in der Grundstellung zeigt der Nordpol nach links zur Spule
    const magnet = k.teil('magnet'), stab = k.gruppe([0, 0.25, 0], magnet);
    for (const [farbe, x, wort] of [[0xc01530, -0.75, 'N'], [0x1c8a4a, 0.75, 'S']]) {
      k.box(1.5, 0.5, 0.5, farbe, [x, 0, 0], stab);
      for (const v of [-1, 1]) { const t = k.tafel(0.46, 0.46, (s, w, h) => { s.fillStyle = '#fff'; s.font = `bold 52px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(wort, w / 2, h / 2 + 3); }, [x * 1.35, 0, v * 0.256], stab, { durchsichtig: true }).neu(); if (v < 0) t.rotation.y = Math.PI; }
    }
    const batterie = k.teil('batterie'); k.box(1.2, 1.3, 0.5, 0xffc400, [0, 0.65, 0], batterie); k.box(1.21, 0.4, 0.51, 0x222222, [0, 0.2, 0], batterie); for (const x of [-0.3, 0.3]) k.box(0.2, 0.25, 0.06, 0xd4af37, [x, 1.4, 0], batterie);

    // Spannungsmesser mit Nullpunkt in der Mitte
    const messgeraet = k.teil('messer');
    k.box(3, 2.6, 0.9, 0xdfe3e8, [0, 1.3, 0], messgeraet); k.box(3.1, 0.14, 1.1, plastik, [0, 0.07, 0], messgeraet);
    const skala = k.tafel(2.7, 1.75, (s, w, h, zeiger = 0, marke = 0) => {
      const x = w / 2, y = h * 0.95, r = h * 0.7;
      const strahl = (grad, a, b, dicke, farbe) => { const q = (grad - 90) * Math.PI / 180; s.strokeStyle = farbe; s.lineWidth = dicke; s.beginPath(); s.moveTo(x + a * Math.cos(q), y + a * Math.sin(q)); s.lineTo(x + b * Math.cos(q), y + b * Math.sin(q)); s.stroke(); };
      s.fillStyle = '#fff'; s.fillRect(0, 0, w, h); s.fillStyle = '#141a2e'; s.textAlign = 'center'; s.textBaseline = 'middle'; s.font = `bold ${h * 0.12}px ${k.SCHRIFT}`;
      for (let u = -MAX; u <= MAX; u += 10) { const gross = u % 50 === 0, g = winkel(u), q = (g - 90) * Math.PI / 180; strahl(g, r, r * (gross ? 0.86 : 0.92), gross ? 5 : 2.5, '#141a2e'); if (gross) s.fillText(String(u).replace('-', '−'), x + r * 1.17 * Math.cos(q), y + r * 1.17 * Math.sin(q)); }
      s.fillText('mV', x - r * 0.42, y - r * 0.25);
      strahl(marke, r * 0.72, r * 1.03, 9, '#7d8794'); strahl(zeiger, 0, r * 0.97, 6, '#d01530');
      s.fillStyle = '#141a2e'; s.beginPath(); s.arc(x, y, h * 0.045, 0, 7); s.fill();
    }, [0, 1.6, 0.46], messgeraet, { px: 180 });
    skala.neu(0, 0);
    for (const [x, f] of [[-0.6, BLAU], [0.6, ROT]]) k.zylinder(0.13, 0.16, f, [x, 0.4, 0.5], messgeraet, { liegend: 'z' });
    // Kabel vor den Geräten auf dem Tisch
    const kabel = kabelsatz(k, [
      [[[-3.5, 0.4, 0.9], [-3.4, 0.2, 1.3], [-2.6, 0.06, 1.7], [-1.4, 0.06, 1.7], [-0.75, 0.15, 1.45], [-0.6, 0.32, 1.16]], ROT],
      [[[-4.7, 0.4, 0.9], [-4.6, 0.2, 1.4], [-3.6, 0.06, 2.4], [-0.8, 0.06, 2.4], [0.4, 0.12, 1.8], [0.6, 0.32, 1.16]], BLAU],
    ]);
    const weg = k.pfeil([4, 2.7, 0], [3, 2.7, 0], 0x141a2e, 0.06);
    return z => {
      const p = z.plaetze;
      passend(messgeraet, p.links === 'messer', 0.45); passend(spule, p.mitte === 'spule' || p.links === 'spule', 0.5); passend(magnet, p.mitte !== 'magnet', 0.4); passend(batterie, true);
      if (p.mitte && p.mitte !== 'spule') { const g = k.teil(p.mitte); g.position.z = 1.6; } // vor die Leiste statt hinein
      kabel.visible = z.aufgebaut;
      stab.rotation.y = z.e.pol === 'nord' ? 0 : Math.PI;
      skala.neu(Math.round(winkel(z.r?.U || 0) * 2) / 2, Math.round(winkel(z.r?.spitze || 0) * 2) / 2);
      weg.visible = false;
      if (!z.r) return;
      magnet.position.x = z.r.x / 2;
      if (z.zeit > 0 && z.e.bewegung !== 'ruht' && !z.fertig) { const x = z.r.x / 2, v = z.e.bewegung === 'hinein' ? -0.7 : 0.7; if (x > 1.2) weg.setze([x - v, 2.4, 0], [x + v, 2.4, 0]); }
    };
  },
  plan(z) {
    const p = z.plaetze, X = 330, x = X + (z.r ? z.r.x : WEIT) * 18;
    let s = kasten(X - 80, 262, 340, 8, { fill: '#cfa066', 'stroke-width': 2 }) + kasten(X + 236, 270, 14, 60, { fill: '#cfa066', 'stroke-width': 2 }) + linie(20, 330, 590, 330);
    if (z.aufgebaut) s += pfad(`M95 268V350H${X - 24}V300`, { stroke: '#1746d1' }) + pfad(`M145 268V312H${X - 44}V300`, { stroke: '#c01530' });
    const stab = p.rechts === 'magnet' && (() => { const n = z.e.pol === 'nord' ? -1 : 1; return kasten(x - 54, 238, 54, 24, { fill: n < 0 ? '#c01530' : '#1c8a4a' }) + kasten(x, 238, 54, 24, { fill: n < 0 ? '#1c8a4a' : '#c01530' }) + text(x - 20, 257, n < 0 ? 'N' : 'S', { fill: '#fff', 'font-weight': 700 }) + text(x + 20, 257, n < 0 ? 'S' : 'N', { fill: '#fff', 'font-weight': 700 }); })();
    if (p.rechts) s += stab || kasten(x - 25, 222, 50, 40); else s += kreis(x, 250, 13, { 'stroke-dasharray': '5 4' });
    if (p.mitte === 'spule') { // Schnitt durch die Spule: Drähte oben und unten, der Magnet bleibt sichtbar
      s += kasten(X - 40, 200, 80, 100, { fill: 'none' });
      for (let i = 0; i < 6; i++) s += kreis(X - 31 + i * 12.4, 213, 6, { fill: '#c8702a', 'stroke-width': 1.5 }) + kreis(X - 31 + i * 12.4, 287, 6, { fill: '#c8702a', 'stroke-width': 1.5 });
      s += text(X, 188, 'Spule');
    } else s += p.mitte ? kasten(X - 25, 280, 50, 40) : kreis(X, 250, 13, { 'stroke-dasharray': '5 4' });
    if (p.links === 'messer') s += kasten(14, 120, 212, 148, { rx: 8 }) + messer(120, 258, 98, z.r) + text(120, 110, 'Spannungsmesser');
    else s += p.links ? kasten(90, 270, 60, 60) : kreis(120, 316, 13, { 'stroke-dasharray': '5 4' });
    if (z.r && z.e.bewegung !== 'ruht') s += (z.e.bewegung === 'hinein' ? pfeil(X + 160, 200, X + 70, 200) : pfeil(X + 70, 200, X + 160, 200)) + text(X + 115, 186, z.e.tempo);
    return s;
  },
  status: z => (z.fertig ? ['Der Ablauf ist zu Ende. Die graue Marke zeigt den größten Ausschlag.', 'Fertig. Die graue Marke zeigt: So weit war der Zeiger.'] : z.zeit > 0 ? ['Zeitlupe: Schau auf den roten Zeiger.', 'Zeitlupe: Schau auf den roten Zeiger.'] : ['Starte den Ablauf und beobachte den Zeiger.', 'Tippe auf Start. Schau auf den Zeiger.']),
  unterlagen: {
    material: [
      { id: 'spule', name: 'Spule mit 600 bis 1200 Windungen', anzahl: 1, hinweis: 'Der Magnet muss leicht durch die Öffnung passen.' }, { id: 'magnet', name: 'kräftiger Stabmagnet', anzahl: 1 },
      { id: 'messer', name: 'Zeigermessgerät mit Nullpunkt in der Mitte', anzahl: 1, hinweis: 'kleinster Bereich, etwa ±100 mV oder ±100 µA' }, { id: 'kabel', name: 'Experimentierkabel', anzahl: 2 }, { id: 'unterlage', name: 'weiche Unterlage', anzahl: 1, hinweis: 'damit der Magnet nicht hart aufschlägt' },
    ],
    sicherheit: [
      ['Lasst den Magneten nicht fallen. Er kann zersplittern und wird schwächer.', 'Der Magnet darf nicht fallen. Er kann kaputtgehen.'],
      ['Haltet den Magneten fern von Herzschrittmachern, Handys, Uhren und Karten mit Magnetstreifen.', 'Haltet den Magneten weg von Handys, Uhren, Karten und Herzschrittmachern.'],
      ['Schließt die Spule nur an das Messgerät an, nie an eine Steckdose oder ein Netzgerät.', 'Die Spule kommt nur an das Messgerät. Nie an die Steckdose!'],
    ],
    aufbauten: [{ auftrag: ['Schließt die Spule an das Zeigermessgerät an.', 'Verbindet die Spule mit dem Messgerät.'], schritte: [
      ['Legt die Spule so hin, dass ihr den Magneten gerade hineinschieben könnt.', 'Legt die Spule hin. Der Magnet muss gerade hineinpassen.'],
      ['Verbindet die beiden Anschlüsse der Spule mit dem Messgerät. Es ist keine Batterie im Stromkreis.', 'Verbindet die Spule mit 2 Kabeln mit dem Messgerät. Ihr braucht keine Batterie.'],
      ['Prüft, ob der Zeiger genau auf 0 steht. Das Messgerät liegt mindestens 50 cm vom Magneten entfernt.', 'Der Zeiger steht auf 0. Das Messgerät ist 50 cm vom Magneten weg.'],
    ] }],
    durchfuehrung: [
      ['Legt den Magneten in die Spule, wartet kurz und schaut auf den Zeiger.', 'Legt den Magneten in die Spule. Wartet. Was macht der Zeiger?'],
      ['Schiebt den Magneten mit dem Nordpol voran langsam in die Spule. Zieht ihn danach langsam wieder heraus.', 'Der Nordpol zeigt zur Spule. Schiebt den Magneten langsam hinein. Zieht ihn langsam heraus.'],
      ['Wiederholt das Hineinschieben schneller und danach mit dem Südpol voran.', 'Schiebt ihn jetzt schnell hinein. Dann macht es noch einmal mit dem Südpol.'],
      ['Eine Person bewegt den Magneten, eine schaut nur auf den Zeiger.', 'Einer bewegt den Magneten. Einer schaut nur auf den Zeiger.'],
    ],
    fehler: [
      [['Der Zeiger bewegt sich kaum.', 'Der Zeiger bewegt sich fast nicht.'], ['Stellt den kleinsten Messbereich ein, bewegt den Magneten schneller oder nehmt eine Spule mit mehr Windungen.', 'Stellt den kleinsten Bereich ein. Bewegt den Magneten schneller.']],
      [['Der Zeiger geht zur anderen Seite als in der Simulation.', 'Der Zeiger geht zur anderen Seite als in der Simulation.'], ['Das ist nicht falsch. Es hängt davon ab, wie die Spule gewickelt und angeschlossen ist. Vertauscht die beiden Kabel.', 'Das ist nicht falsch. Tauscht die 2 Kabel.']],
    ],
    lehrkraft: {
      vorbereitung: ['Messgerät und Spule vorher zusammen testen. Am besten eignen sich träge Drehspulgeräte mit Mittelnullpunkt. Digitalgeräte zeigen den kurzen Stoß schlecht.', 'Demonstration möglich: Spannungssensor mit Rechner zeigt den ganzen Verlauf.'],
      erwartung: ['Ruhender Magnet: kein Ausschlag. Hinein und heraus: entgegengesetzte Ausschläge. Schneller: größerer Ausschlag. Anderer Pol: andere Seite.', 'Größenordnung in der Simulation bei 600 Windungen: langsam etwa 35 bis 40 mV, schnell etwa 75 bis 95 mV. Echte Werte hängen stark von Magnet, Spule und Bewegung ab.', 'Die Simulation zeigt den Magneten als einfachen Dipol und den Zeiger ohne Trägheit, in halber Geschwindigkeit.'],
      typisch: ['„Der Magnet in der Spule erzeugt Spannung.“ Entscheidend ist die Änderung.', 'Das Messgerät steht zu nah am Magneten und der Zeiger reagiert direkt auf ihn.', 'Links und rechts hängt vom Anschluss ab. Im echten Versuch meldet die App deshalb nur einen Ausschlag beim ruhenden Magneten als auffällig.'],
    },
  },
};

// Zeigerinstrument mit Nullpunkt in der Mitte. (x, y): Drehpunkt, r: Radius der Skala. Rot: Zeiger, grau: größter Ausschlag
function messer(x, y, r, w) {
  const punkt = (grad, a) => { const q = (grad - 90) * Math.PI / 180; return [(x + a * Math.cos(q)).toFixed(1), (y + a * Math.sin(q)).toFixed(1)]; };
  const strich = (grad, a, b, o) => linie(...punkt(grad, a), ...punkt(grad, b), o), klein = r < 150;
  let s = '';
  for (let u = -MAX; u <= MAX; u += 10) {
    const gross = u % 50 === 0, g = winkel(u), [tx, ty] = punkt(g, r * 1.12);
    s += strich(g, r, r * (gross ? 0.88 : 0.93), { 'stroke-width': gross ? 3 : 1.5 });
    if (gross) s += text(tx, +ty + 5, String(u).replace('-', '−'), { 'font-size': klein ? 15 : 22, 'font-weight': 700 });
  }
  s += text(x - r * 0.42, y - r * 0.25, 'mV', { 'font-size': klein ? 16 : 24, 'font-weight': 700 }) + strich(winkel(w?.spitze || 0), r * 0.7, r * 1.02, { stroke: '#7d8794', 'stroke-width': klein ? 6 : 9 }) + strich(winkel(w?.U || 0), 0, r * 0.96, { stroke: '#d01530', 'stroke-width': klein ? 3 : 4 }) + kreis(x, y, klein ? 5 : 8, { fill: '#141a2e' });
  return klein ? s : s + kasten(16, y - 10, 9, 20, { fill: '#7d8794', stroke: 'none' }) + text(34, y + 6, 'grau: größter Ausschlag', { 'text-anchor': 'start', 'font-size': 18 });
}
