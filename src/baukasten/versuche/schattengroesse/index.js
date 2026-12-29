// Schattengröße: punktförmige Lampe, Strahlensatz. Alle Längen in cm. Auf dem Tisch ist 1 cm = 0,09 Einheiten.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfeil, text } from '../../zeichnen.js';

const M = 0.09, LINKS = -5.6; // Maßstab und Lage der Lampe auf dem Tisch
const x3 = cm => LINKS + cm * M;

export default {
  titel: 'Schattengröße',
  frage: ['Wie hängt die Größe eines Schattens vom Abstand zwischen Lampe und Gegenstand ab?', 'Wann ist der Schatten groß? Wann ist er klein?'],
  parameter: zufall => ({ G: zufall(8, 12, 0.5) }), // Höhe der Figur
  regler: [
    { id: 'a', name: ['Abstand Lampe – Figur', 'Abstand von der Lampe zur Figur'], einheit: 'cm', min: 20, max: 80, schritt: 1, start: 50 },
    { id: 'b', ab: 2, name: ['Abstand Lampe – Schirm', 'Abstand von der Lampe zum Schirm'], einheit: 'cm', min: 90, max: 120, schritt: 10, start: 100 },
  ],
  rechne: (e, p) => ({ B: p.G * e.b / e.a }),

  vermutung: {
    frage: ['Du schiebst die Figur näher an die Lampe. Was passiert mit dem Schatten?', 'Die Figur kommt näher zur Lampe. Was macht der Schatten?'],
    antworten: [['groesser', ['Er wird größer', 'Er wird größer.']], ['kleiner', ['Er wird kleiner', 'Er wird kleiner.']], ['gleich', ['Er bleibt gleich groß', 'Er bleibt gleich.']]],
  },

  aufbau: {
    plaetze: [
      { id: 'links', name: ['Platz links', 'Platz links'] },
      { id: 'mitte', name: ['Platz in der Mitte', 'Platz in der Mitte'] },
      { id: 'rechts', name: ['Platz rechts', 'Platz rechts'] },
    ],
    teile: [
      { id: 'schirm', name: ['Schirm', 'Schirm'] }, { id: 'figur', name: ['Figur', 'Figur'] }, { id: 'lampe', name: ['Lampe', 'Lampe'] },
      { id: 'spiegel', name: ['Spiegel', 'Spiegel'], ab: 3 },
    ],
    loesung: { links: 'lampe', mitte: 'figur', rechts: 'schirm' },
    fehler: p => (p.mitte === 'schirm' ? ['Der Schirm steht vor der Figur. So kann kein Schatten der Figur auf ihn fallen.', 'Der Schirm steht vor der Figur. Dann gibt es keinen Schatten.'] : null),
  },

  messen: {
    x: 'a',
    groessen: [
      { id: 'a', aus: 'regler', name: ['Abstand Lampe – Figur', 'Abstand'], kopf: 'a in cm', stellen: 0, grenzen: [5, 300] },
      { id: 'B', aus: 'ablesen', name: ['Höhe des Schattens', 'Höhe vom Schatten'], kopf: 'Schatten in cm', stellen: 1, toleranz: 0.6, grenzen: [1, 300] },
    ],
    mindest: { 1: 5, 2: 5, 3: 6 }, spanne: [30, 70], gleich: ['b'], gleichText: ['Der Schirm blieb stehen', 'Der Schirm blieb stehen'],
    vorschlag: [20, 30, 40, 60, 80],
    probe: [20, 30, 40, 50, 60, 80].map(a => ({ a })),
    anzeigen: z => [{ art: 'lineal', name: ['Lineal am Schirm: Höhe des Schattens', 'Lineal am Schirm'], von: 0, wert: z.r.B, min: 0, max: z.r.B > 40 ? 80 : 40, strich: 1, zahl: 10, einheit: 'cm' }],
  },

  auswerten: {
    diagramm: { x: 'a', y: 'B', rechts: { ende: 100, schritt: 10 }, oben: werte => achse(Math.max(...werte.map(w => w.B)), 'Schatten in cm'), linie: 'kurve' },
    rechnungen(werte) {
      const nah = werte[0], fern = werte.at(-1);
      return [
        { id: 'faktor', name: [`Wie viel Mal so groß ist der Schatten bei ${nah.a} cm wie bei ${fern.a} cm?`, `Schatten bei ${nah.a} cm: Wie viel Mal so groß wie bei ${fern.a} cm?`], einheit: 'Mal', wert: nah.B / fern.B, toleranz: { rel: 0.05 },
          ansatz: { 1: [`${String(nah.B).replace('.', ',')} cm : ${String(fern.B).replace('.', ',')} cm`, `Rechne: ${String(nah.B).replace('.', ',')} : ${String(fern.B).replace('.', ',')}`], 2: ['Teile den großen durch den kleinen Schatten.', 'Teile: großer Schatten durch kleiner Schatten.'] },
          fallen: [[fern.B / nah.B, ['Du hast falsch herum geteilt. Der größere Schatten kommt zuerst.', 'Falsch herum! Der große Schatten kommt zuerst.']], [nah.B - fern.B, ['Du hast abgezogen. Gefragt ist, wie viel Mal so groß er ist.', 'Nicht minus rechnen. Du musst teilen.']]] },
      ];
    },
  },

  deuten: [
    { id: 'd1', f: ['Was gilt für den Schatten?', 'Was stimmt?'], r: 'nah', t: ['Schau in dein Diagramm: Wo liegen die größten Werte?', 'Schau in dein Diagramm. Wo ist der Schatten am größten?'],
      a: [['nah', ['Je näher die Figur an der Lampe steht, desto größer ist der Schatten', 'Figur nah an der Lampe: großer Schatten.']], ['fern', ['Je weiter die Figur von der Lampe entfernt ist, desto größer ist der Schatten', 'Figur weit weg von der Lampe: großer Schatten.']], ['egal', ['Der Abstand spielt keine Rolle', 'Der Abstand ist egal.']]] },
    { id: 'd2', f: ['Warum entsteht überhaupt ein Schatten?', 'Warum gibt es einen Schatten?'], r: 'gerade', t: ['Verfolge einen Lichtstrahl von der Lampe zum Rand der Figur und weiter.', 'Geh mit dem Finger den Weg vom Licht. Was passiert an der Figur?'],
      a: [['gerade', ['Licht breitet sich geradlinig aus und kommt nicht durch die Figur', 'Licht geht gerade. Es kommt nicht durch die Figur.']], ['dunkel', ['Die Figur sendet Dunkelheit aus', 'Die Figur macht Dunkelheit.']], ['kurve', ['Das Licht läuft in einer Kurve um die Figur herum', 'Das Licht geht um die Figur herum.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je näher die Figur an der Lampe steht, …', 'Der Schatten entsteht, weil …']],
    2: [['Beschreibe, wie Abstand und Schattengröße zusammenhängen, und begründe es mit der geradlinigen Ausbreitung des Lichts.', 'Wie hängen Abstand und Schatten zusammen? Warum ist das so?'], []],
    3: [['Ein Schattentheater braucht einen Schatten, der dreimal so hoch ist wie die Figur. Erkläre, wo Figur, Lampe und Schirm stehen müssen.', 'Der Schatten soll 3 Mal so hoch sein wie die Figur. Wo stehen Lampe, Figur und Schirm? Erkläre.'], []],
  },
  hilfen: {
    aufbauen: [['Das Licht muss zuerst auf die Figur treffen und danach auf den Schirm.', 'Zuerst Licht, dann Figur, dann Schirm.']],
    messen: [['Der Schatten beginnt am Lineal bei 0. Lies an der roten Marke ab.', 'Schau auf das Lineal. Die rote Marke zeigt die Höhe.'], ['Verändere nur den Abstand der Figur. Lampe und Schirm bleiben stehen.', 'Schiebe nur die Figur. Lampe und Schirm bleiben stehen.']],
    auswerten: [['Suche zuerst den Abstand auf der Achse nach rechts und gehe dann senkrecht nach oben.', 'Zuerst nach rechts zum Abstand. Dann nach oben.']],
  },
  glossar: [
    ['Schirm', ['Helle Fläche, auf der man Licht und Schatten sieht.', 'Eine helle Wand. Darauf siehst du den Schatten.'], '<path d="M50 6v48" stroke-width="8"/>'],
    ['Schatten', ['Bereich hinter einem Gegenstand, in den kein Licht der Lampe kommt.', 'Hier kommt kein Licht hin. Es ist dunkel.'], '<circle cx="14" cy="30" r="8" fill="#ffc400"/><path d="M44 20v20" stroke-width="6"/><path d="M50 18L94 8v44L50 42z" fill="#9aa2ab" stroke="none"/>'],
    ['geradlinig', ['Ohne Kurve, immer in dieselbe Richtung.', 'Ganz gerade, ohne Kurve.'], '<path d="M8 30h78M76 22l12 8-12 8"/>'],
  ],
  mappe: {
    weg: ['Ich habe eine Figur zwischen Lampe und Schirm gestellt und ihren Abstand zur Lampe verändert. Zu jedem Abstand habe ich die Höhe des Schattens gemessen.', 'Ich habe eine Figur zwischen Lampe und Schirm gestellt. Dann habe ich die Figur verschoben. Ich habe jedes Mal den Schatten gemessen.'],
    echt: ['Wir haben eine Figur zwischen Lampe und Schirm gestellt und ihren Abstand zur Lampe verändert. Zu jedem Abstand haben wir die Höhe des Schattens gemessen.', 'Wir haben eine Figur zwischen Lampe und Schirm gestellt. Dann haben wir die Figur verschoben. Wir haben jedes Mal den Schatten gemessen.'],
    merke: ['Licht breitet sich geradlinig aus. Je näher ein Gegenstand an der Lampe steht, desto größer ist sein Schatten.', 'Licht geht gerade. Steht etwas nah an der Lampe, ist der Schatten groß.'],
  },

  kamera: { schraeg: [-0.45, 1.05, 15], vorn: [0, 1.4, 14], ziel: [0, 1.2, 0] },
  szene(k) {
    k.tisch(14, 6.4);
    k.lineal(120, M, [LINKS, 0.01, 1.9]);
    k.platz('links', [LINKS, 0, 0]); k.platz('mitte', [x3(50), 0, 0]); k.platz('rechts', [x3(100), 0, 0]);
    const lampe = k.teil('lampe');
    k.zylinder(0.35, 0.15, 0x222222, [0, 0.08, 0], lampe); k.zylinder(0.06, 0.9, 0x555555, [0, 0.5, 0], lampe);
    k.kugel(0.2, k.mat(0xffe08a, { emissive: 0xffc020, emissiveIntensity: 1 }), [0, 1, 0], lampe);
    const figur = k.teil('figur'), koerper = k.gruppe([0, 0, 0], figur), farbe = k.mat(0x7a3fb0);
    k.zylinder(0.3, 1, farbe, [0, 0.5, 0], koerper, { r2: 0.05 }); k.kugel(0.17, farbe, [0, 0.83, 0], koerper);
    const schirm = k.teil('schirm');
    k.box(0.12, 6, 5, 0xffffff, [0.1, 3, 0], schirm);
    const schatten = k.gruppe([0.02, 0, 0], schirm), grau = new k.T.MeshBasicMaterial({ color: 0x555b66 });
    const umriss = k.zylinder(0.3, 1, grau, [0, 0.5, 0], schatten, { r2: 0.05 }), kopf = k.kugel(0.17, grau, [0, 0.83, 0], schatten);
    umriss.scale.x = kopf.scale.x = 0.02;
    k.zylinder(0.3, 0.15, 0x222222, [0, 0.08, 0], k.teil('spiegel')); k.box(0.08, 1.6, 1.2, k.mat(0xbcd3e6, { metalness: 0.6, roughness: 0.1 }), [0, 0.95, 0], k.teil('spiegel'));
    const oben = k.strahl([0, 0, 0], [1, 0, 0]);
    k.ziehbar(figur, 'a', { wert: x => (x - LINKS) / M });
    return z => {
      const g = z.p.G * M, auf = z.aufgebaut;
      koerper.scale.set(0.9, g, 0.9);
      schatten.visible = oben.visible = auf;
      if (!auf) return;
      figur.position.x = x3(z.e.a); schirm.position.x = x3(z.e.b);
      const s = z.r.B * M;
      schatten.scale.set(1, s, 0.9 * z.e.b / z.e.a);
      lampe.children[2].position.y = 0.02; lampe.children[1].visible = false; // Lampe auf Tischhöhe: Der Schatten beginnt bei 0
      oben.setze([LINKS, 0.02, 0], [x3(z.e.b), s, 0]);
    };
  },
  plan(z) {
    const x = cm => 50 + cm * 4.1, y = cm => 330 - cm * 4.1, da = teil => Object.entries(z.plaetze).find(([, t]) => t === teil)?.[0];
    const ort = { links: 50, mitte: x(z.aufgebaut ? z.e.a : 50), rechts: x(z.aufgebaut ? z.e.b : 100) };
    let s = linie(20, 330, 580, 330);
    for (const p of ['links', 'mitte', 'rechts']) if (!z.plaetze[p]) s += kreis(ort[p], 330, 12, { 'stroke-dasharray': '5 4' });
    if (da('lampe')) s += kreis(ort[da('lampe')], 330, 13, { fill: '#ffc400' }) + text(ort[da('lampe')], 362, 'Lampe');
    if (da('figur')) s += kasten(ort[da('figur')] - 5, y(z.p.G), 10, z.p.G * 4.1, { fill: '#7a3fb0' }) + text(ort[da('figur')], 362, 'Figur');
    if (da('schirm')) s += linie(ort[da('schirm')], 30, ort[da('schirm')], 330, { 'stroke-width': 6, stroke: '#9aa2ab' }) + text(ort[da('schirm')], 362, 'Schirm');
    if (da('spiegel')) s += linie(ort[da('spiegel')], 250, ort[da('spiegel')], 330, { 'stroke-width': 6, stroke: '#1746d1' });
    if (z.r) s += linie(50, 330, ort.rechts, Math.max(24, y(z.r.B)), { stroke: '#c98a00' }) + linie(ort.rechts, Math.max(24, y(z.r.B)), ort.rechts, 330, { 'stroke-width': 8 }) + pfeil(60, 300, ort.mitte - 8, 300, { dicke: 2 }) + text((50 + ort.mitte) / 2, 292, 'a');
    return s;
  },
  status: z => [`Figur bei ${z.e.a} cm, Schirm bei ${z.e.b} cm. Zieh an der Figur.`, `Figur: ${z.e.a} cm. Du kannst an der Figur ziehen.`],

  echt: {
    rechenauftrag: ['Teile den größten Schatten durch den kleinsten. Wie viel Mal so groß ist er?', 'Rechne: größter Schatten durch kleinster Schatten.'],
  },
  unterlagen: {
    material: [
      { id: 'lampe', name: 'LED-Taschenlampe mit einer einzigen LED', anzahl: 1, hinweis: 'möglichst ohne Linse, damit der Schatten scharf wird' },
      { id: 'figur', name: 'kleine Figur oder Pappstreifen', anzahl: 1, hinweis: 'etwa 5 bis 10 cm hoch, mit Knete als Fuß' },
      { id: 'schirm', name: 'weißer Karton als Schirm', anzahl: 1, hinweis: 'mindestens A3, mit Stütze' },
      { id: 'lineal', name: 'Lineal oder Zollstock', anzahl: 2 },
    ],
    sicherheit: [
      ['Schaut nicht direkt in die Lampe und leuchtet niemandem in die Augen.', 'Nicht in die Lampe schauen. Leuchtet niemandem in die Augen.'],
      ['Räumt Taschen aus dem Weg, bevor der Raum dunkel wird.', 'Räumt die Taschen weg. Dann macht das Licht aus.'],
    ],
    aufbauten: [{ auftrag: ['Stellt Lampe, Figur und Schirm in eine gerade Reihe.', 'Lampe, Figur und Schirm stehen in einer Reihe.'], schritte: [
      ['Legt den Zollstock auf den Tisch und stellt die Lampe an den Anfang.', 'Zollstock auf den Tisch. Die Lampe steht bei 0.'],
      ['Stellt den Schirm in 100 cm Abstand auf.', 'Der Schirm steht bei 100 cm.'],
      ['Stellt die Figur dazwischen und richtet die Lampe auf sie.', 'Die Figur steht dazwischen. Die Lampe zeigt auf die Figur.'],
    ] }],
    durchfuehrung: [
      ['Stellt die Figur 20 cm vor die Lampe und messt die Höhe des Schattens.', 'Figur bei 20 cm. Messt den Schatten.'],
      ['Verschiebt nur die Figur, zum Beispiel auf 30, 40, 60 und 80 cm, und messt jedes Mal.', 'Schiebt nur die Figur: 30, 40, 60 und 80 cm. Messt jedes Mal.'],
    ],
    fehler: [[['Der Schatten ist unscharf.', 'Der Schatten ist nicht scharf.'], ['Nehmt eine kleinere Lichtquelle oder stellt die Figur näher an den Schirm.', 'Nehmt eine kleinere Lampe.']], [['Der Schatten passt nicht auf den Schirm.', 'Der Schatten ist zu groß.'], ['Nehmt eine kleinere Figur oder vergrößert den Abstand zur Lampe.', 'Nehmt eine kleinere Figur.']]],
    lehrkraft: {
      vorbereitung: ['Raum abdunkeln können.', 'Lampen testen: Mehrere LEDs in einer Lampe erzeugen mehrere Schatten.'],
      erwartung: ['Halber Abstand zur Lampe ergibt einen doppelt so hohen Schatten.', 'Figur 8 cm, Schirm 100 cm: bei 20 cm etwa 40 cm, bei 40 cm etwa 20 cm, bei 80 cm etwa 10 cm Schatten.'],
      typisch: ['Lampe, Figur und Schirm stehen nicht in einer Linie.', 'Vorstellung, der Schatten gehe von der Figur aus.'],
    },
  },
};
