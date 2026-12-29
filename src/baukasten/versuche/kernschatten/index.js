// Kern- und Halbschatten: zwei punktförmige Lampen, von oben betrachtet. Längen in cm, Maßstab auf dem Tisch 0,1.
import { kreis, linie, pfad, text } from '../../zeichnen.js';

const LAMPE = [[-50, -8], [-50, 8]], SCHIRM = 40, HALB = 4; // Orte (längs, quer), halbe Breite des Gegenstands
const JN = [['ja', ['ja', 'ja']], ['nein', ['nein', 'nein']]];

export default {
  titel: 'Kern- und Halbschatten',
  frage: ['Wie sieht der Schatten aus, wenn zwei Lampen leuchten?', 'Zwei Lampen leuchten. Wie sieht der Schatten aus?'],
  parameter: zufall => ({ farbe: Math.floor(zufall(0, 3)) }), // Aussehen des Gegenstands
  regler: [
    { id: 'lampen', name: ['Welche Lampe leuchtet?', 'Welche Lampe ist an?'], start: 'links', wahl: [['links', ['nur die hintere', 'nur hinten']], ['rechts', ['nur die vordere', 'nur vorne']], ['beide', ['beide', 'beide']]] },
    { id: 'ort', name: ['Wo steht der Gegenstand?', 'Wo steht der Gegenstand?'], start: 'mitte', wahl: [['mitte', ['in der Mitte', 'in der Mitte']], ['schirm', ['nah am Schirm', 'nah am Schirm']]] },
  ],
  // Schattenbereich jeder Lampe quer auf dem Schirm: [von, bis] in cm
  rechne(e) {
    const x = e.ort === 'mitte' ? 0 : 28;
    const schatten = LAMPE.map(([l, q]) => [-HALB, HALB].map(r => q + (r - q) * (SCHIRM - l) / (x - l)));
    const an = { links: [0], rechts: [1], beide: [0, 1] }[e.lampen];
    const kern = [Math.max(...an.map(i => schatten[i][0])), Math.min(...an.map(i => schatten[i][1]))];
    return { x, an, schatten, kern: kern[1] > kern[0] ? kern : null, halb: an.length > 1 };
  },

  vermutung: {
    frage: ['Beide Lampen leuchten auf denselben Gegenstand. Was siehst du auf dem Schirm?', 'Beide Lampen sind an. Was siehst du auf dem Schirm?'],
    antworten: [['einer', ['Einen gleichmäßig dunklen Schatten', 'Einen dunklen Schatten.']], ['stufen', ['Einen dunklen Bereich und daneben hellere Schatten', 'In der Mitte dunkel, daneben halb dunkel.']], ['keiner', ['Gar keinen Schatten, weil es heller ist', 'Keinen Schatten. Es ist zu hell.']]],
  },
  aufbau: {
    plaetze: [{ id: 'l1', name: ['Platz hinten links', 'Platz hinten links'] }, { id: 'l2', name: ['Platz vorne links', 'Platz vorne links'] }, { id: 'mitte', name: ['Platz in der Mitte', 'Platz in der Mitte'] }, { id: 'rechts', name: ['Platz rechts', 'Platz rechts'] }],
    teile: [{ id: 'lampe1', name: ['hintere Lampe', 'hintere Lampe'] }, { id: 'schirm', name: ['Schirm', 'Schirm'] }, { id: 'dose', name: ['Dose', 'Dose'] }, { id: 'lampe2', name: ['vordere Lampe', 'vordere Lampe'] }, { id: 'glas', name: ['Glasscheibe', 'Glasscheibe'], ab: 3 }],
    loesung: { l1: ['lampe1', 'lampe2'], l2: ['lampe1', 'lampe2'], mitte: 'dose', rechts: 'schirm' },
  },
  beobachten: {
    faelle: [
      { id: 'eine', name: ['Nur die hintere Lampe leuchtet', 'Nur die hintere Lampe ist an'], einstellung: { lampen: 'links', ort: 'mitte' } },
      { id: 'beide', name: ['Beide Lampen leuchten, Gegenstand in der Mitte', 'Beide Lampen an, Gegenstand in der Mitte'], einstellung: { lampen: 'beide', ort: 'mitte' } },
      { id: 'nah', name: ['Beide Lampen leuchten, Gegenstand nah am Schirm', 'Beide Lampen an, Gegenstand nah am Schirm'], einstellung: { lampen: 'beide', ort: 'schirm' } },
    ],
    felder: [
      { id: 'kern', name: ['Gibt es einen ganz dunklen Bereich?', 'Ist es irgendwo ganz dunkel?'], wahl: JN },
      { id: 'halb', name: ['Gibt es halb dunkle Bereiche?', 'Ist es irgendwo halb dunkel?'], wahl: JN },
    ],
    soll: r => ({ kern: r.kern ? 'ja' : 'nein', halb: r.halb ? 'ja' : 'nein' }),
    sollEcht: f => ({ eine: { halb: 'nein', kern: 'ja' }, beide: { halb: 'ja' }, nah: { halb: 'ja', kern: 'ja' } }[f.id]),
    anzeigen: z => [{ art: 'bild', name: ['Der Schirm von vorn', 'So sieht der Schirm aus'], flaeche: '0 0 600 160', svg: schirmbild(z.r) }],
  },
  deuten: [
    { id: 'd1', f: ['Von welcher Lampe kommt Licht in den Kernschatten?', 'Kernschatten: Welches Licht kommt hin?'], r: 'keins', t: ['Schalte die Lampen einzeln ein: Welche beleuchtet diese Stelle?', 'Mach die Lampen einzeln an. Welche leuchtet dorthin?'], a: [['eins', ['Von genau einer Lampe', 'Von einer Lampe.']], ['beide', ['Von beiden Lampen', 'Von beiden Lampen.']], ['keins', ['Von keiner der beiden Lampen', 'Von keiner Lampe.']]] },
    { id: 'd2', f: ['Warum ist der Halbschatten heller als der Kernschatten?', 'Warum ist der Halbschatten heller?'], r: 'eine', t: ['Der Gegenstand verdeckt dort nur eine der beiden Lampen.', 'Dort ist nur eine Lampe verdeckt. Und die andere?'], a: [['eine', ['Dorthin kommt noch Licht von einer der Lampen', 'Eine Lampe leuchtet noch dorthin.']], ['duenn', ['Der Gegenstand ist dort dünner', 'Der Gegenstand ist dort dünn.']], ['schirm', ['Der Schirm leuchtet dort selbst', 'Der Schirm leuchtet selbst.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Im Kernschatten …', 'Im Halbschatten …']],
    2: [['Erkläre, wie Kernschatten und Halbschatten entstehen.', 'Wie entstehen Kernschatten und Halbschatten?'], []],
    3: [['Auf einem Fußballplatz mit vier Flutlichtmasten hat jeder Spieler mehrere Schatten. Erkläre das.', 'Auf dem Fußballplatz stehen 4 Lampen. Ein Spieler hat mehrere Schatten. Warum?'], []],
  },
  hilfen: {
    aufbauen: [['Beide Lampen stehen nebeneinander auf derselben Seite. Der Schirm steht gegenüber.', 'Die 2 Lampen stehen links. Der Schirm steht rechts.']],
    beobachten: [['Schalte zuerst nur eine Lampe ein und merke dir, wo ihr Schatten liegt.', 'Mach zuerst nur eine Lampe an. Wo ist der Schatten?'], ['Wo sich die Schatten beider Lampen überdecken, ist es ganz dunkel.', 'Wo beide Schatten sind, ist es ganz dunkel.']],
  },
  glossar: [
    ['Kernschatten', ['Bereich, in den von keiner Lampe Licht kommt.', 'Hier ist es ganz dunkel. Kein Licht kommt hin.'], '<path d="M20 10h60v40H20z" fill="#d5dae2" stroke="none"/><path d="M36 10h28v40H36z" fill="#1e2229"/>'],
    ['Halbschatten', ['Bereich, in den nur ein Teil des Lichts kommt.', 'Hier ist es halb dunkel. Eine Lampe leuchtet noch hin.'], '<path d="M20 10h60v40H20z" fill="#9aa2ab"/>'],
  ],
  mappe: {
    weg: ['Ich habe einen Gegenstand mit einer und mit zwei Lampen beleuchtet und den Schatten auf dem Schirm beobachtet.', 'Ich habe einen Gegenstand beleuchtet: mit einer Lampe und mit zwei Lampen. Ich habe auf den Schatten geschaut.'],
    echt: ['Wir haben einen Gegenstand mit einer und mit zwei Lampen beleuchtet und den Schatten auf dem Schirm beobachtet.', 'Wir haben einen Gegenstand beleuchtet: mit einer Lampe und mit zwei Lampen. Wir haben auf den Schatten geschaut.'],
    merke: ['In den Kernschatten kommt von keiner Lampe Licht. In den Halbschatten kommt noch Licht von einer der Lampen, deshalb ist er heller.', 'Kernschatten: Kein Licht kommt hin. Halbschatten: Eine Lampe leuchtet noch hin. Er ist heller.'],
  },
  kamera: { schraeg: [-0.5, 0.85, 14], vorn: [-1.35, 1.2, 14], ziel: [0, 0.8, 0] },
  szene(k) {
    k.tisch(13, 8);
    k.dunkel(0.4);
    k.platz('l1', [-5, 0, -0.8], { marke: 0.6 }); k.platz('l2', [-5, 0, 0.8], { marke: 0.6 }); k.platz('mitte', [0, 0, 0]); k.platz('rechts', [4, 0, 0]);
    const birnen = {};
    for (const id of ['lampe1', 'lampe2']) {
      const g = k.teil(id), m = k.mat(0xffe9a8, { emissive: 0xffc020, emissiveIntensity: 0 });
      k.zylinder(0.3, 0.7, 0x222222, [0, 0.35, 0], g); k.kugel(0.24, m, [0, 0.9, 0], g); birnen[id] = m;
    }
    const dose = k.teil('dose'), wand = k.mat(0x7a3fb0);
    k.zylinder(0.4, 1.6, wand, [0, 0.8, 0], dose);
    k.box(0.08, 1.8, 1.6, k.mat(0xbfe3ee, { transparent: true, opacity: 0.4 }), [0, 0.9, 0], k.teil('glas'));
    const schirm = k.teil('schirm');
    k.box(0.12, 3.2, 7, 0xf4f6fb, [0.08, 1.6, 0], schirm);
    const bild = k.tafel(7, 3.2, (c, w, h, schatten = [], an = []) => {
      const px = cm => w / 2 + cm / 10 * w / 7;
      c.fillStyle = '#fffbe8'; c.fillRect(0, 0, w, h);
      if (!an.length) return;
      const stufen = Array.from({ length: w }, (_, i) => an.filter(l => i > px(schatten[l][0]) && i < px(schatten[l][1])).length);
      stufen.forEach((n, i) => { if (n) { c.fillStyle = n === an.length ? '#23262d' : '#8b8f99'; c.fillRect(i, h * 0.35, 1, h * 0.65); } });
    }, [0, 1.6, 0], schirm);
    bild.rotation.y = -Math.PI / 2;
    const strahlen = [0, 1, 2, 3].map(() => k.strahl([0, 0, 0], [1, 0, 0], 0xffd400, 0.02));
    return z => {
      wand.color.setHex([0x7a3fb0, 0x0b6e4f, 0xa8122b][z.p.farbe]);
      // Welche Lampe steht links (z = -0,8)? Beide dürfen vertauscht sein.
      const ort = z.plaetze.l1 === 'lampe2' ? ['lampe2', 'lampe1'] : ['lampe1', 'lampe2'];
      ort.forEach((id, i) => { birnen[id].emissiveIntensity = z.r?.an.includes(i) ? 1 : 0; });
      bild.neu(z.r?.schatten || [], z.r?.an || []);
      if (z.r) dose.position.x = z.r.x / 10;
      strahlen.forEach((s, i) => {
        const l = i >> 1;
        if (!z.r?.an.includes(l)) { s.visible = false; return; }
        s.setze([-5, 0.9, l ? 0.8 : -0.8], [4, 0.9, z.r.schatten[l][i % 2] / 10]);
      });
    };
  },
  plan(z) { // von oben
    const X = cm => 300 + cm * 5, Y = cm => 190 + cm * 5, p = z.plaetze;
    let s = text(300, 30, 'Blick von oben', { 'font-size': 15 });
    const leer = { l1: [-50, -8], l2: [-50, 8], mitte: [0, 0], rechts: [40, 0] };
    for (const [id, [a, b]] of Object.entries(leer)) if (!p[id]) s += kreis(X(a), Y(b), 12, { 'stroke-dasharray': '5 4' });
    if (z.r) for (const l of z.r.an) for (const rand of z.r.schatten[l]) s += linie(X(-50), Y(LAMPE[l][1]), X(40), Y(rand), { stroke: '#c98a00', 'stroke-width': 2 });
    ['l1', 'l2'].forEach((id, i) => { if (p[id]) s += kreis(X(-50), Y(LAMPE[i][1]), 13, { fill: z.r?.an.includes(i) ? '#ffc400' : '#fff' }); });
    if (p.mitte) s += kreis(X(z.r ? z.r.x : 0), 190, 20, { fill: '#7a3fb0' });
    if (p.rechts) s += linie(X(41), 40, X(41), 340, { stroke: '#9aa2ab', 'stroke-width': 8 });
    if (z.r) {
      for (const l of z.r.an) s += linie(X(41), Y(z.r.schatten[l][0]), X(41), Y(z.r.schatten[l][1]), { stroke: z.r.halb ? '#6d757e' : '#141a2e', 'stroke-width': 10 });
      if (z.r.kern) s += linie(X(41), Y(z.r.kern[0]), X(41), Y(z.r.kern[1]), { 'stroke-width': 12 });
    }
    return s + text(X(-50), 290, 'Lampen') + text(X(41), 368, 'Schirm');
  },
  status: z => (z.r.kern ? ['Schau auf den Schirm: Wo ist es ganz dunkel, wo halb dunkel?', 'Schau auf den Schirm. Wo ist es dunkel?'] : ['Die Schatten der beiden Lampen liegen getrennt nebeneinander.', 'Du siehst zwei Schatten nebeneinander.']),
  unterlagen: {
    material: [{ id: 'lampen', name: 'gleiche LED-Taschenlampen oder Teelichter mit LED', anzahl: 2 }, { id: 'dose', name: 'Dose oder dicker Stift', anzahl: 1 }, { id: 'schirm', name: 'weißer Karton als Schirm', anzahl: 1 }],
    sicherheit: [['Schaut nicht direkt in die Lampen und leuchtet niemandem in die Augen.', 'Nicht in die Lampen schauen. Leuchtet niemandem in die Augen.'], ['Räumt Taschen aus dem Weg, bevor der Raum dunkel wird.', 'Räumt die Taschen weg. Dann macht das Licht aus.']],
    aufbauten: [{ auftrag: ['Stellt zwei Lampen nebeneinander und gegenüber den Schirm.', 'Die 2 Lampen stehen nebeneinander. Der Schirm steht gegenüber.'], schritte: [['Stellt die Lampen etwa 15 cm voneinander entfernt auf.', 'Zwischen den Lampen sind 15 cm Platz.'], ['Stellt den Schirm in etwa 90 cm Abstand auf.', 'Der Schirm ist 90 cm weit weg.'], ['Stellt die Dose in die Mitte.', 'Die Dose steht in der Mitte.']] }],
    durchfuehrung: [['Schaltet zuerst nur eine Lampe ein und beobachtet den Schatten.', 'Macht nur eine Lampe an. Schaut auf den Schatten.'], ['Schaltet beide Lampen ein und vergleicht.', 'Macht beide Lampen an. Was ist anders?'], ['Schiebt die Dose nah an den Schirm und beobachtet wieder.', 'Schiebt die Dose nah an den Schirm. Schaut wieder.']],
    fehler: [[['Es gibt keinen ganz dunklen Bereich.', 'Es ist nirgends ganz dunkel.'], ['Stellt die Lampen näher zusammen oder die Dose näher an den Schirm. Dunkelt den Raum besser ab.', 'Lampen näher zusammen. Dose näher an den Schirm.']]],
    lehrkraft: { vorbereitung: ['Raum abdunkeln können.', 'Beide Lampen sollen gleich hell sein.'], erwartung: ['Eine Lampe: ein scharfer, dunkler Schatten.', 'Zwei Lampen: Die Schatten überdecken sich teilweise. Nah am Schirm ist der Kernschatten am breitesten.'], typisch: ['Halbschatten wird für einen „schwächeren Gegenstand“ gehalten.', 'Restlicht im Raum hellt den Kernschatten auf.'] },
  },
};

function schirmbild(r) {
  const x = cm => 300 + cm * 8;
  let s = '<rect width="600" height="160" fill="#fffbe8"/>';
  for (const l of r.an) s += `<rect x="${x(r.schatten[l][0])}" y="30" width="${x(r.schatten[l][1]) - x(r.schatten[l][0])}" height="130" fill="${r.halb ? '#8b8f99' : '#23262d'}"/>`;
  if (r.kern && r.halb) s += `<rect x="${x(r.kern[0])}" y="30" width="${x(r.kern[1]) - x(r.kern[0])}" height="130" fill="#23262d"/>`;
  return s + pfad('M0 158H600');
}
