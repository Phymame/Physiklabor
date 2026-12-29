// Mondphasen im Modell: Strahler = Sonne (links), Kugel = Mond, Kopf = Beobachter auf der Nordhalbkugel der Erde.
// Winkel: 0° = Mond zwischen Lampe und Kopf, von oben gesehen gegen den Uhrzeigersinn. Das Licht ist parallel.
import { kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { strahler } from './strahler.js';

const BAHN = 2.6, HOCH = 2.15, KUGEL = 0.48; // Bahnradius, Höhe des Mondes über dem Tisch, Radius
const HELL = '#f6efd8', DUNKEL = '#39404f', rad = grad => grad * Math.PI / 180;
// Ort auf der Bahn von oben: links ist die Lampe, vorn (z > 0) ist 90°
const ort = (grad, r) => [-r * Math.cos(rad(grad)), r * Math.sin(rad(grad))];

export default {
  titel: 'Mondphasen',
  frage: ['Warum sieht der Mond von der Erde aus immer wieder anders aus?', 'Der Mond sieht jeden Tag etwas anders aus. Warum?'],
  parameter: zufall => ({ muetze: Math.floor(zufall(0, 3)) }), // Farbe der Mütze
  regler: [{ id: 'stand', name: ['Stellung des Mondes auf seiner Bahn', 'Der Mond steht auf seiner Bahn bei'], einheit: '°', min: 0, max: 315, schritt: 45, start: 135 }],
  rechne(e) {
    const a = e.stand;
    return { hell: a === 0 ? 'keine' : a === 180 ? 'ganz' : a < 180 ? 'rechts' : 'links', phase: a === 0 ? 'neu' : a === 180 ? 'voll' : a < 180 ? 'zu' : 'ab' };
  },

  vermutung: {
    frage: ['Warum sehen wir oft nur einen Teil des Mondes hell?', 'Oft ist nur ein Teil vom Mond hell. Warum?'],
    antworten: [['schatten', ['Der Schatten der Erde fällt auf den Mond', 'Der Schatten der Erde ist auf dem Mond.']], ['blick', ['Wir schauen von verschiedenen Seiten auf die beleuchtete Hälfte', 'Eine Hälfte ist hell. Wir sehen sie von verschiedenen Seiten.']], ['wolken', ['Wolken verdecken einen Teil des Mondes', 'Wolken sind vor dem Mond.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz links', 'Platz links'] }, { id: 'mitte', name: ['Mitte des Kreises', 'Mitte vom Kreis'] }, { id: 'bahn', name: ['Platz auf der Kreisbahn', 'Platz auf dem Kreis'] }],
    teile: [{ id: 'kopf', name: ['Kopf (du auf der Erde)', 'Kopf (du auf der Erde)'] }, { id: 'mond', name: ['Weiße Kugel (Mond)', 'Weiße Kugel (Mond)'] }, { id: 'lampe', name: ['Lampe (Sonne)', 'Lampe (Sonne)'] }, { id: 'schwarz', name: ['Schwarze Kugel', 'Schwarze Kugel'], ab: 2 }],
    loesung: { links: 'lampe', mitte: 'kopf', bahn: 'mond' },
    fehler: p => (p.bahn === 'schwarz' ? ['Eine schwarze Kugel wirft kaum Licht zurück. So sieht man die helle Seite nicht.', 'Die schwarze Kugel wird nicht hell. Nimm eine andere.'] : p.mitte === 'lampe' ? ['Die Lampe ist die Sonne. Der Mond kreist aber nicht um die Sonne in der Mitte, sondern um dich auf der Erde.', 'Die Lampe ist die Sonne. Der Mond läuft um die Erde. Die Erde ist in der Mitte.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'null', name: ['Mond zwischen Lampe und Kopf (0°)', 'Der Mond ist zwischen Lampe und Kopf (0°)'], einstellung: { stand: 0 } },
      { id: 'sichel1', ab: 3, name: ['Ein Achtel der Bahn weiter (45°)', 'Ein kleines Stück weiter (45°)'], einstellung: { stand: 45 } },
      { id: 'viertel', name: ['Ein Viertel der Bahn weiter (90°)', 'Ein Viertel vom Kreis weiter (90°)'], einstellung: { stand: 90 } },
      { id: 'halb', name: ['Kopf zwischen Lampe und Mond (180°)', 'Der Kopf ist zwischen Lampe und Mond (180°)'], einstellung: { stand: 180 } },
      { id: 'dreiviertel', name: ['Drei Viertel der Bahn (270°)', 'Drei Viertel vom Kreis (270°)'], einstellung: { stand: 270 } },
      { id: 'sichel2', ab: 3, name: ['Sieben Achtel der Bahn (315°)', 'Fast einmal herum (315°)'], einstellung: { stand: 315 } },
    ],
    felder: [
      { id: 'hell', name: ['Welcher Teil des Mondes erscheint vom Kopf aus hell?', 'Der Kopf schaut zum Mond. Was ist hell?'], wahl: [['keine', ['kein Teil', 'nichts']], ['rechts', ['die rechte Seite', 'die rechte Seite']], ['links', ['die linke Seite', 'die linke Seite']], ['ganz', ['die ganze Scheibe', 'alles']]] },
      { id: 'phase', name: ['Wie heißt diese Mondphase?', 'Wie heißt der Mond jetzt?'], wahl: [['neu', ['Neumond', 'Neumond']], ['zu', ['zunehmender Mond', 'zunehmender Mond']], ['voll', ['Vollmond', 'Vollmond']], ['ab', ['abnehmender Mond', 'abnehmender Mond']]] },
    ],
    soll: r => ({ hell: r.hell, phase: r.phase }),
    sollEcht: f => ({ null: { hell: 'keine', phase: 'neu' }, sichel1: { hell: 'rechts', phase: 'zu' }, viertel: { hell: 'rechts', phase: 'zu' }, halb: { hell: 'ganz', phase: 'voll' }, dreiviertel: { hell: 'links', phase: 'ab' }, sichel2: { hell: 'links', phase: 'ab' } }[f.id]),
    anzeigen: z => [{ art: 'bild', name: ['So sieht der Kopf den Mond', 'So sieht der Kopf den Mond'], flaeche: '0 0 600 260', svg: `<rect width="600" height="260" fill="#10162a"/>${mondbild(300, 130, 100, z.e.stand)}${text(130, 137, 'links', { fill: '#fff', 'font-size': 22 })}${text(470, 137, 'rechts', { fill: '#fff', 'font-size': 22 })}` }],
  },
  deuten: [
    { id: 'd1', f: ['Wodurch entstehen die Mondphasen?', 'Warum gibt es Mondphasen?'], r: 'blick', t: ['Schau in der 3D-Ansicht: Welche Seite der Kugel ist hell? Wohin schaut der Kopf?', 'Schau auf die Kugel. Welche Seite ist hell? Wohin schaut der Kopf?'],
      a: [['schatten', ['Der Schatten der Erde verdeckt einen Teil des Mondes', 'Der Schatten der Erde ist auf dem Mond.']], ['blick', ['Der Mond umkreist die Erde, dadurch sehen wir verschieden viel von seiner beleuchteten Hälfte', 'Der Mond läuft um die Erde. Wir sehen viel oder wenig von der hellen Hälfte.']], ['selbst', ['Der Mond leuchtet selbst und schaltet sich nach und nach ab', 'Der Mond leuchtet selbst. Er geht an und aus.']]] },
    { id: 'd2', f: ['Es ist Halbmond. Wie viel von der ganzen Mondkugel beleuchtet die Sonne?', 'Es ist Halbmond. Wie viel von der Mondkugel ist im Sonnenlicht?'], r: 'haelfte', t: ['Drehe die 3D-Ansicht und schau dir die Kugel von allen Seiten an.', 'Drehe die Ansicht. Schau auf die ganze Kugel.'],
      a: [['haelfte', ['Die Hälfte, wie immer', 'Die Hälfte. Das ist immer so.']], ['viertel', ['Nur ein Viertel', 'Nur ein Viertel.']], ['ganz', ['Die ganze Kugel', 'Die ganze Kugel.']]] },
    { id: 'd3', f: ['Du siehst abends eine schmale Sichel, die rechts hell ist. Wie verändert sich der Mond in den nächsten Tagen?', 'Der Mond ist eine schmale Sichel. Rechts ist er hell. Wie sieht er in den nächsten Tagen aus?'], r: 'mehr', t: ['Stelle 45° ein und schiebe den Mond dann weiter. Wächst der helle Teil?', 'Stelle 45° ein. Dann stelle 90° ein. Was macht der helle Teil?'],
      a: [['weniger', ['Der helle Teil wird kleiner, dann kommt Neumond', 'Der helle Teil wird kleiner. Dann kommt Neumond.']], ['gleich', ['Er bleibt eine Sichel', 'Er bleibt gleich.']], ['mehr', ['Der helle Teil wird größer, bis Vollmond ist', 'Der helle Teil wird größer. Dann kommt Vollmond.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Bei Vollmond steht der Mond …', 'Der Mond sieht verschieden aus, weil …']],
    2: [['Erkläre, wie Neumond, zunehmender Mond, Vollmond und abnehmender Mond entstehen.', 'Wie entstehen Neumond, Vollmond, zunehmender Mond und abnehmender Mond?'], []],
    3: [['Jemand sagt: „Die Mondphasen entstehen durch den Schatten der Erde.“ Widerlege das mit deinen Beobachtungen.', 'Jemand sagt: „Der Schatten der Erde macht die Mondphasen.“ Das ist falsch. Erkläre warum.'], []],
  },
  hilfen: {
    aufbauen: [['Der Mond läuft auf der Kreisbahn um die Erde. Die Sonne ist weit weg.', 'Der Mond läuft im Kreis um die Erde. Die Sonne ist weit weg.']],
    beobachten: [['Schau in das dunkle Bild: So sieht der Kopf den Mond.', 'Schau in das dunkle Bild. So sieht der Kopf den Mond.'], ['Zunehmend oder abnehmend? Schiebe den Mond eine Stellung weiter und vergleiche, ob der helle Teil wächst oder schrumpft.', 'Schiebe den Mond ein Stück weiter. Wird der helle Teil größer? Dann nimmt er zu.']],
  },
  glossar: [
    ['Mondphase', ['Aussehen des Mondes an einem Tag, je nachdem, wie viel von der hellen Hälfte wir sehen.', 'So sieht der Mond gerade aus.'], '<circle cx="18" cy="30" r="13" fill="#39404f"/><circle cx="50" cy="30" r="13" fill="#39404f"/><path d="M50 17a13 13 0 0 1 0 26z" fill="#fff"/><circle cx="82" cy="30" r="13" fill="#fff"/>'],
    ['Neumond', ['Die beleuchtete Hälfte zeigt von uns weg. Wir sehen den Mond nicht.', 'Du siehst den Mond nicht.'], '<circle cx="50" cy="30" r="22" fill="#39404f"/>'],
    ['zunehmend', ['Der helle Teil wird von Tag zu Tag größer.', 'Der helle Teil wird jeden Tag größer.'], '<path d="M8 40l24-6 24-10 30-16M74 8h12v12"/>'],
    ['abnehmend', ['Der helle Teil wird von Tag zu Tag kleiner.', 'Der helle Teil wird jeden Tag kleiner.'], '<path d="M8 10l24 6 24 10 30 16M74 44l12-2-2-12"/>'],
  ],
  mappe: {
    weg: ['Ich habe eine weiße Kugel als Mond im Licht einer Lampe um einen Kopf geführt und beobachtet, welcher Teil vom Kopf aus hell erscheint.', 'Eine Lampe war die Sonne. Eine weiße Kugel war der Mond. Der Mond ist um den Kopf gelaufen. Ich habe geschaut: Welcher Teil ist hell?'],
    echt: ['Wir haben eine weiße Kugel als Mond im Licht einer Lampe um unseren Kopf geführt und beobachtet, welcher Teil hell erscheint.', 'Eine Lampe war die Sonne. Eine weiße Kugel war der Mond. Wir haben die Kugel um den Kopf geführt. Wir haben geschaut: Welcher Teil ist hell?'],
    merke: ['Die Sonne beleuchtet immer eine Hälfte des Mondes. Weil der Mond die Erde umkreist, sehen wir verschieden viel davon. Mit dem Schatten der Erde haben die Mondphasen nichts zu tun.', 'Eine Hälfte vom Mond ist im Sonnenlicht. Der Mond läuft um die Erde. Darum sehen wir viel oder wenig von der hellen Hälfte. Der Schatten der Erde macht keine Mondphasen.'],
  },
  kamera: { schraeg: [-0.1, 0.7, 14.5], oben: [0, 0.06, 15], vorn: [0, 1.25, 14.5], ziel: [-1.1, 0.7, 0.1] },
  szene(k) {
    k.tisch(12.6, 8);
    k.dunkel(0.48);
    // Kreisbahn mit Umlaufrichtung und Winkeln auf dem Tisch
    k.tafel(7.4, 7.4, (c, w, h) => {
      const e = w / 7.4, m = w / 2;
      c.strokeStyle = '#5b4524'; c.lineWidth = 5; c.setLineDash([16, 12]); c.beginPath(); c.arc(m, m, BAHN * e, 0, 7); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#3d2d14'; c.font = `bold ${0.3 * e}px ${k.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let g = 0; g < 360; g += 45) { const [x, y] = ort(g, BAHN), [u, v] = ort(g, BAHN + 0.72); c.beginPath(); c.arc(m + x * e, m + y * e, 0.09 * e, 0, 7); c.fill(); c.fillText(g + '°', m + u * e, m + v * e); }
      // Pfeil gegen den Uhrzeigersinn zwischen 45° und 90°
      for (const g of [67, 247]) { const [x, y] = ort(g, BAHN), t = rad(g); c.save(); c.translate(m + x * e, m + y * e); c.rotate(Math.atan2(Math.cos(t), Math.sin(t))); c.beginPath(); c.moveTo(0.24 * e, 0); c.lineTo(-0.16 * e, 0.17 * e); c.lineTo(-0.16 * e, -0.17 * e); c.fill(); c.restore(); }
    }, [0, 0.012, 0], undefined, { liegt: true, durchsichtig: true, px: 200 }).neu();
    const [px, pz] = ort(135, BAHN);
    k.platz('links', [-5.4, 0, 0]); k.platz('mitte', [0, 0, 0]); k.platz('bahn', [px, 0, pz]);

    strahler(k, k.teil('lampe'), 1.9, 0.9);
    const licht = [-1.5, 0, 1.5].map(z => k.pfeil([-4.5, 1.9, z * 0.4], [-3.45, 1.9, z * 0.4], 0xffc400, 0.045));

    // Mond am Stab: eine Hälfte hell (zur Lampe), eine dunkel
    const staender = g => { k.zylinder(0.34, 0.1, 0x6b4a22, [0, 0.05, 0], g); k.zylinder(0.035, HOCH, 0xb98a55, [0, HOCH / 2, 0], g); };
    const mond = k.teil('mond'); staender(mond);
    for (const [farbe, von] of [[HELL, 0], [DUNKEL, Math.PI]]) {
      const o = new k.T.Mesh(new k.T.SphereGeometry(KUGEL, 32, 32, von - Math.PI / 2, Math.PI), new k.T.MeshBasicMaterial({ color: new k.T.Color(farbe).convertSRGBToLinear(), side: k.T.DoubleSide }));
      o.position.y = HOCH; mond.add(o);
    }
    const schwarz = k.teil('schwarz'); staender(schwarz); k.kugel(KUGEL, 0x15171b, [0, HOCH, 0], schwarz);

    // Kopf mit Mütze, schaut nach +z und dreht sich zum Mond
    const kopf = k.teil('kopf'), haut = k.mat(0xd9a679), stoff = k.mat(0xa8122b), pulli = k.mat(0x35507a);
    k.zylinder(0.62, 0.5, pulli, [0, 0.25, 0], kopf, { r2: 0.3 }); k.zylinder(0.17, 0.35, haut, [0, 0.62, 0], kopf);
    const schaedel = k.kugel(0.5, haut, [0, 1.2, 0], kopf); schaedel.scale.set(0.88, 1.05, 0.95);
    for (const x of [-0.17, 0.17]) { k.kugel(0.085, 0xffffff, [x, 1.27, 0.42], kopf); k.kugel(0.045, 0x14161b, [x, 1.28, 0.49], kopf); k.kugel(0.11, haut, [x * 2.6, 1.2, 0], kopf).scale.x = 0.5; }
    k.kugel(0.08, haut, [0, 1.15, 0.5], kopf); k.box(0.2, 0.03, 0.03, 0x8a3b32, [0, 0.98, 0.42], kopf);
    const haube = new k.T.Mesh(new k.T.SphereGeometry(0.53, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), stoff);
    haube.position.set(0, 1.26, -0.03); kopf.add(haube); k.kugel(0.13, 0xffffff, [0, 1.84, -0.03], kopf);
    const reif = k.ring(0.49, 0.055, stoff, [0, 1.4, -0.03], kopf); reif.rotation.x = Math.PI / 2;
    const blick = k.strahl([0, 0, 0], [0, 0, 1], 0xffffff, 0.02);

    return z => {
      stoff.color.setHex([0xa8122b, 0x0b6e4f, 0x7a3fb0][z.p.muetze]).convertSRGBToLinear();
      for (const p of licht) p.visible = !!z.r;
      blick.visible = !!z.r;
      if (!z.r) return;
      const [x, y] = ort(z.e.stand, BAHN), l = Math.hypot(x, y);
      mond.position.set(x, 0, y);
      kopf.rotation.y = Math.atan2(x, y);
      blick.setze([x / l * 0.6, 1.36, y / l * 0.6], [x / l * (l - KUGEL - 0.05), HOCH - 0.12, y / l * (l - KUGEL - 0.05)]);
    };
  },
  plan(z) { // von oben
    const X = 345, Y = 196, r = 125, a = z.r ? z.e.stand : 135, p = z.plaetze, [mx, my] = ort(a, r), da = { links: [62, Y], mitte: [X, Y], bahn: [X + mx, Y + my] };
    const male = {
      lampe: ([x, y]) => `<path d="M${x - 24} ${y - 12}h14l24 -26v76l-24 -26h-14z" fill="#3b424e" stroke="#141a2e" stroke-width="3"/><path d="M${x + 16} ${y - 36}v72" stroke="#ffc400" stroke-width="7"/>` + text(x, y + 66, 'Lampe'),
      mond: ([x, y]) => kreis(x, y, 19, { fill: DUNKEL }) + `<path d="M${x} ${y - 18}a18 18 0 0 0 0 36z" fill="${HELL}"/>`,
      schwarz: ([x, y]) => kreis(x, y, 19, { fill: '#15171b' }),
      kopf: ([x, y]) => `<g transform="translate(${x} ${y}) rotate(${z.r ? Math.atan2(my, mx) * 180 / Math.PI : 0})"><path d="M22 -7l11 7-11 7z" fill="#d9a679" stroke="#141a2e" stroke-width="2"/>${kreis(0, 0, 24, { fill: ['#a8122b', '#0b6e4f', '#7a3fb0'][z.p.muetze] })}</g>`,
    };
    let s = kreis(X, Y, r, { fill: 'none', 'stroke-dasharray': '9 7', 'stroke-width': 2 }) + text(530, 368, 'Blick von oben', { 'font-size': 15 });
    for (let g = 0; g < 360; g += 45) { const [u, v] = ort(g, r + 38); s += kreis(X + ort(g, r)[0], Y + ort(g, r)[1], 4, { fill: '#141a2e' }) + text(X + u, Y + v + 6, g + '°', { 'font-size': 16 }); }
    for (const g of [67, 247]) { const u = ort(g - 5, r), v = ort(g + 5, r); s += pfeil(X + u[0], Y + u[1], X + v[0], Y + v[1]); }
    if (z.r) s += [-40, 0, 40].map(d => pfeil(100, Y + d, 152, Y + d, { farbe: '#c98a00' })).join('') + linie(X + mx * 0.3, Y + my * 0.3, X + mx * 0.82, Y + my * 0.82, { 'stroke-width': 2 });
    for (const [id, o] of Object.entries(da)) s += p[id] ? male[p[id]](o) : kreis(...o, 12, { 'stroke-dasharray': '5 4' });
    if (p.mitte === 'kopf') s += text(X, Y + 46 * (my > 0 && z.r && z.e.stand === 90 ? -1 : 1) + 4, 'Kopf', { 'font-size': 16 });
    return s;
  },
  status: z => [`Der Mond steht bei ${z.e.stand}°. Er läuft von oben gesehen gegen den Uhrzeigersinn.`, `Der Mond steht bei ${z.e.stand}°. Die Pfeile zeigen: So läuft der Mond.`],

  unterlagen: {
    material: [
      { id: 'lampe', name: 'helle LED-Lampe ohne Schirm', anzahl: 1, hinweis: 'zum Beispiel Tischlampe, in Kopfhöhe, eine für die ganze Klasse genügt', klasse: true },
      { id: 'kugel', name: 'weiße Styroporkugel auf einem Spieß', anzahl: 1, hinweis: '6 bis 10 cm Durchmesser' },
    ],
    sicherheit: [
      ['Schaut nicht direkt in die Lampe. Lasst sie stehen und fasst sie nicht an, sie kann heiß werden.', 'Nicht in die Lampe schauen. Nicht anfassen: Sie ist vielleicht heiß.'],
      ['Haltet Abstand zueinander, damit niemand den Spieß ins Auge bekommt.', 'Vorsicht mit dem Spieß. Haltet Abstand.'],
      ['Räumt Taschen und Kabel aus dem Weg, bevor der Raum dunkel wird.', 'Räumt Taschen und Kabel weg. Dann macht das Licht aus.'],
    ],
    aufbauten: [{ auftrag: ['Dein Kopf ist die Erde, die Kugel ist der Mond, die Lampe ist die Sonne.', 'Dein Kopf ist die Erde. Die Kugel ist der Mond. Die Lampe ist die Sonne.'], schritte: [
      ['Stellt die Lampe in Kopfhöhe auf und dunkelt den Raum ab.', 'Die Lampe steht so hoch wie eure Köpfe. Macht den Raum dunkel.'],
      ['Stellt euch mindestens 2 m von der Lampe entfernt auf.', 'Bleibt 2 m weg von der Lampe.'],
      ['Haltet die Kugel mit gestrecktem Arm etwas höher als euren Kopf. So liegt sie nicht in eurem Schatten.', 'Haltet die Kugel mit langem Arm vor euch. Sie ist etwas höher als euer Kopf.'],
    ] }],
    durchfuehrung: [
      ['Haltet die Kugel in Richtung der Lampe (0°). Schaut auf die Kugel, nicht in die Lampe.', 'Haltet die Kugel zur Lampe (0°). Schaut auf die Kugel, nicht in die Lampe.'],
      ['Dreht euch langsam nach links, gegen den Uhrzeigersinn, und schaut dabei immer auf die Kugel.', 'Dreht euch langsam nach links. Schaut immer auf die Kugel.'],
      ['Haltet nach jeder Vierteldrehung an (90°, 180°, 270°) und notiert, welche Seite hell ist.', 'Haltet nach jeder Vierteldrehung an: 90°, 180°, 270°. Welche Seite ist hell? Schreibt es auf.'],
      ['Niveau 3: Beobachtet auch bei 45° und 315°.', 'Niveau 3: Schaut auch bei 45° und 315°.'],
    ],
    fehler: [
      [['Bei 180° ist die Kugel dunkel.', 'Bei 180° ist die Kugel dunkel.'], ['Die Kugel liegt im Schatten eures Kopfes. Haltet sie höher.', 'Euer Kopf macht Schatten. Haltet die Kugel höher.']],
      [['Hell und dunkel sind kaum zu unterscheiden.', 'Hell und dunkel sehen fast gleich aus.'], ['Dunkelt den Raum besser ab und stellt euch nicht neben helle Wände.', 'Macht den Raum dunkler. Geht weg von hellen Wänden.']],
      [['Rechts und links sind vertauscht.', 'Rechts und links sind falsch herum.'], ['Ihr habt euch in die falsche Richtung gedreht. Dreht euch nach links.', 'Dreht euch in die andere Richtung: nach links.']],
    ],
    lehrkraft: {
      vorbereitung: ['Raum gut abdunkeln können, eine Lampe für alle in der Mitte.', 'Die Lampe steht im Modell nah. Je weiter weg, desto besser passt die helle Seite zu den Winkeln.'],
      erwartung: ['0°: dunkel (Neumond), 90°: rechts hell (zunehmend), 180°: ganz hell (Vollmond), 270°: links hell (abnehmend).', 'Gilt für den Blick von der Nordhalbkugel. Ein Umlauf von Neumond zu Neumond dauert rund 29,5 Tage.'],
      typisch: ['Mondphasen werden mit dem Schatten der Erde erklärt. Der Schatten spielt nur bei einer Mondfinsternis eine Rolle.', 'Vorstellung, bei Neumond sei der Mond gar nicht beleuchtet.', 'Größen und Abstände im Modell sind nicht maßstäblich: Der Mond ist rund 30 Erddurchmesser entfernt.'],
    },
  },
};

// Mond, wie ihn der Kopf sieht. Die Grenze zwischen Hell und Dunkel ist eine halbe Ellipse.
function mondbild(x, y, r, grad) {
  const s = kreis(x, y, r, { fill: '#2b3245', stroke: '#4a5470', 'stroke-width': 2 });
  if (grad === 0) return s;
  const a = grad > 180 ? 360 - grad : grad, e = r * Math.abs(Math.cos(rad(a)));
  return s + `<g transform="translate(${x} ${y})${grad > 180 ? ' scale(-1 1)' : ''}">${pfad(`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${e.toFixed(2)} ${r} 0 0 ${a > 90 ? 1 : 0} 0 ${-r}z`, { fill: HELL, stroke: 'none' })}</g>`;
}
