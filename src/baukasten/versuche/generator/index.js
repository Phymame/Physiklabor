// Generator: Ein Magnet dreht sich vor einer Spule mit Eisenkern.
// Vereinfachung: Effektivwert U = 4,44 · N · n · Φ (sinusförmiger Verlauf, fester magnetischer Fluss Φ, unbelastet). n: Umdrehungen des Magneten je Sekunde.
// Die Bewegung läuft in Echtzeit. Das Messgerät hält den Wert am Ende fest (HOLD), wie bei vielen Multimetern.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, text } from '../../zeichnen.js';
import { HOLZ, MULTI, draht2d, fallenOhne, klemmleiste, leer, messer2d, multimeter, rundplatte, vorn, wicklung, zahl } from './geraete.js';

const RAD = 1.25, SCHEIBE = RAD / 3, ACHSE_X = -0.9, RAD_X = -4, HOCH = 1.9; // Die Scheibe dreht sich dreimal so schnell wie das Kurbelrad
const anzeige = z => (z.r && z.zeit > 0 ? z.r.U : 0);

export default {
  titel: 'Generator',
  frage: ['Wie hängt die Spannung eines Generators davon ab, wie schnell er sich dreht?', 'Der Generator dreht sich langsam oder schnell. Was macht die Spannung?'],
  parameter: zufall => ({ fluss: zufall(0.8, 1.2, 0.02) * 1e-4 }), // Wb
  regler: [
    { id: 'n', name: ['Umdrehungen des Magneten je Sekunde', 'So oft dreht sich der Magnet in 1 Sekunde'], einheit: 'je s', min: 1, max: 6, schritt: 0.5, start: 2 },
    { id: 'N', ab: 2, name: ['Windungen der Spule', 'Windungen der Spule'], start: 600, wahl: [[300, ['300', '300']], [600, ['600', '600']], [1200, ['1200', '1200']]] },
  ],
  rechne: (e, p, zeit) => ({ U: Math.round(100 * 4.44 * e.N * e.n * p.fluss) / 100, phi: 2 * Math.PI * e.n * zeit }),
  lauf: { ende: () => 4, tempo: 1, knopf: ['Kurbel drehen', 'Kurbel drehen'] },

  vermutung: {
    frage: ['Der Magnet dreht sich doppelt so schnell. Was passiert mit der Spannung?', 'Der Magnet dreht sich doppelt so schnell. Was macht die Spannung?'],
    antworten: [['gleich', ['Sie bleibt gleich', 'Sie bleibt gleich.']], ['doppelt', ['Sie wird doppelt so groß', 'Sie wird doppelt so groß.']], ['halb', ['Sie wird halb so groß', 'Sie wird halb so groß.']]],
  },
  aufbau: {
    plaetze: [{ id: 'achse', name: ['Auf der Drehachse', 'Auf der Achse. Sie dreht sich.'] }, { id: 'daneben', name: ['Neben der Drehachse', 'Neben der Achse'] }, { id: 'kabel', name: ['Rechts: Hier wird die Spannung gemessen', 'Rechts: Hier misst du die Spannung'] }],
    teile: [{ id: 'spule', name: ['Spule mit Eisenkern', 'Spule mit Eisenkern'] }, { id: 'volt', name: ['Voltmeter für Wechselspannung', 'Voltmeter'] }, { id: 'magnet', name: ['Magnet', 'Magnet'] }, { id: 'holz', name: ['Holzstab', 'Holzstab'], ab: 2 }],
    loesung: { achse: 'magnet', daneben: 'spule', kabel: 'volt' },
    fehler: p => (p.achse === 'spule' ? ['An der Spule hängen Kabel. Dreht sie sich mit, verdrehen sich die Kabel. In diesem Modell dreht sich das andere Teil.', 'An der Spule sind Kabel. Die Kabel dürfen sich nicht drehen.'] : null),
  },
  messen: {
    x: 'n',
    groessen: [
      { id: 'n', aus: 'regler', name: ['Drehzahl', 'Drehzahl'], kopf: 'n in 1/s', stellen: 1, grenzen: [0.2, 30] },
      { id: 'U', aus: 'ablesen', name: ['Spannung', 'Spannung'], kopf: 'U in V', stellen: 2, toleranz: 0.02, grenzen: [0.01, 12] },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [2, 5], gleich: ['N'], gleichText: ['Immer dieselbe Spule', 'Die Spule blieb gleich'],
    vorschlag: [1, 2, 4, 6], probe: [1, 2, 3, 4, 5, 6].map(n => ({ n })),
    anzeigen: z => [{ art: 'digital', name: ['Voltmeter (Wechselspannung)', 'Voltmeter'], wert: anzeige(z), stellen: 2, einheit: 'V' }],
  },
  auswerten: {
    diagramm: { x: 'n', y: 'U', rechts: werte => achse(Math.max(6, ...werte.map(w => w.n)), 'n in 1/s'), oben: werte => achse(Math.max(...werte.map(w => w.U)), 'U in V'), linie: 'ursprung' },
    rechnungen(werte) {
      const w = werte.at(-1), je = w.U / w.n, u = zahl(w.U, 2), n = zahl(w.n), tol = { rel: 0.03 };
      return [
        { id: 'je', name: ['Wie viel Volt liefert der Generator für jede Umdrehung je Sekunde? Teile die größte Spannung durch ihre Drehzahl.', 'Größte Spannung durch Drehzahl: Wie viel Volt sind das?'], einheit: 'V', wert: je, toleranz: tol,
          ansatz: { 1: [`U : n = ${u} V : ${n}`, `Rechne: ${u} : ${n}`], 2: [`U : n, mit U = ${u} V und n = ${n} je Sekunde`, `U : n. U ist ${u} V. n ist ${n}.`], 3: [`U = ${u} V, n = ${n} je Sekunde`, `U: ${u} V. n: ${n}.`] },
          fallen: fallenOhne(je, tol, [[w.n / w.U, ['Du hast falsch herum geteilt. Rechne Spannung durch Drehzahl.', 'Falsch herum! Rechne Spannung durch Drehzahl.']], [w.n * w.U, ['Du hast malgenommen. Hier musst du teilen.', 'Nicht mal, sondern geteilt.']]]) },
        { id: 'neun', ab: 2, name: ['Welche Spannung erwartest du bei 9 Umdrehungen je Sekunde?', 'Der Magnet dreht sich 9 Mal in 1 Sekunde. Wie groß ist die Spannung?'], einheit: 'V', wert: 9 * je, toleranz: { rel: 0.04 },
          ansatz: { 2: ['Nimm dein Ergebnis von oben mal 9.', 'Rechne: Ergebnis von oben mal 9.'], 3: ['Spannung und Drehzahl sind proportional.', 'Doppelte Drehzahl: doppelte Spannung.'] },
          fallen: fallenOhne(9 * je, { rel: 0.04 }, [[9 * w.U, ['Du hast die ganze Spannung mal 9 genommen. Nimm die Spannung für eine Umdrehung je Sekunde mal 9.', 'Nimm die Zahl aus der Aufgabe davor. Nicht die ganze Spannung.']], [w.U + 9 - w.n, ['Du hast addiert. Bei einer Proportionalität musst du malnehmen.', 'Nicht plus rechnen. Rechne mal.']]]) },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Was gilt für Spannung und Drehzahl?', 'Was stimmt?'], r: 'prop', t: ['Vergleiche in deiner Tabelle die Spannung bei einer Drehzahl und bei der doppelten Drehzahl.', 'Schau in deine Tabelle: Was passiert bei doppelter Drehzahl?'], a: [['egal', ['Die Spannung hängt nicht von der Drehzahl ab', 'Die Drehzahl ist egal.']], ['prop', ['Doppelte Drehzahl ergibt doppelte Spannung', 'Doppelte Drehzahl: doppelte Spannung.']], ['kehr', ['Doppelte Drehzahl ergibt halbe Spannung', 'Doppelte Drehzahl: halbe Spannung.']]] },
    { id: 'd2', f: ['Warum entsteht in der Spule eine Spannung?', 'Warum gibt es in der Spule eine Spannung?'], r: 'feld', t: ['Steht der Magnet still, zeigt das Voltmeter nichts an. Was ändert sich beim Drehen?', 'Magnet steht still: keine Spannung. Was ist beim Drehen anders?'], a: [['feld', ['Das Magnetfeld in der Spule ändert sich ständig', 'Das Magnetfeld in der Spule ändert sich immer wieder.']], ['reib', ['Der Magnet reibt an der Spule', 'Der Magnet reibt an der Spule.']], ['speicher', ['In der Spule ist Strom gespeichert, der herausgeschüttelt wird', 'In der Spule ist Strom gespeichert.']]] },
    { id: 'd3', f: ['Welche Energieumwandlung findet im Generator statt?', 'Was macht der Generator mit der Energie?'], r: 'bewegung', t: ['Was steckst du beim Kurbeln hinein, und was kommt an den Kabeln heraus?', 'Du kurbelst. Was kommt aus den Kabeln?'], a: [['elektrisch', ['Elektrische Energie wird in Bewegungsenergie umgewandelt', 'Aus elektrischer Energie wird Bewegung.']], ['waerme', ['Wärme wird in elektrische Energie umgewandelt', 'Aus Wärme wird elektrische Energie.']], ['bewegung', ['Bewegungsenergie wird in elektrische Energie umgewandelt', 'Aus Bewegung wird elektrische Energie.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je schneller sich der Magnet dreht, …', 'Eine Spannung entsteht, weil …']],
    2: [['Erkläre, wie ein Generator Spannung erzeugt und wovon sie abhängt.', 'Wie macht ein Generator Spannung? Wann ist sie groß?'], []],
    3: [['Ein Fahrraddynamo treibt die Lampe an. Erkläre, warum die Lampe beim langsamen Fahren schwach und beim schnellen Fahren hell leuchtet und woher die Energie kommt.', 'Ein Dynamo am Fahrrad macht die Lampe an. Du fährst langsam: wenig Licht. Du fährst schnell: viel Licht. Warum? Woher kommt die Energie?'], []],
  },
  hilfen: {
    aufbauen: [['Ein Teil dreht sich, das andere steht still daneben. An dem stehenden Teil hängen die Kabel.', 'Ein Teil dreht sich. Das andere Teil steht still. Dort sind die Kabel.'], ['Der Magnet kommt auf die Achse. Die Spule steht daneben und ist mit dem Voltmeter verbunden.', 'Der Magnet dreht sich. Die Spule steht daneben. Die Kabel gehen zum Voltmeter.']],
    messen: [['Stelle die Drehzahl ein, drehe die Kurbel und lies danach das Voltmeter ab.', 'Stelle die Drehzahl ein. Drehe die Kurbel. Lies dann das Voltmeter ab.'], ['Am Ende steht „HOLD“ in der Anzeige. Das Messgerät hält dann den Wert fest.', '„HOLD“ heißt: Das Messgerät merkt sich den Wert.']],
    auswerten: [['Teile die Spannung durch die Drehzahl, die in derselben Zeile steht.', 'Nimm eine Zeile. Teile die Spannung durch die Drehzahl.']],
  },
  glossar: [
    ['Generator', ['Gerät, das aus Bewegung elektrische Energie macht.', 'Du drehst ihn. Dann gibt es elektrische Energie.'], '<circle cx="50" cy="30" r="22"/><path d="M42 40V20l16 20V20" />'],
    ['Drehzahl', ['Anzahl der Umdrehungen in einer Sekunde, Formelzeichen n.', 'So viele Umdrehungen in 1 Sekunde.'], '<path d="M70 18a24 24 0 1 0 4 18"/><path d="M58 18h14V4"/>'],
    ['Induktion', ['Ändert sich das Magnetfeld in einer Spule, entsteht eine Spannung.', 'Das Magnetfeld in der Spule ändert sich. Dann gibt es eine Spannung.'], '<path d="M8 22h22v16H8z" fill="#c01530"/><path d="M36 30h12M44 24l7 6-7 6"/><path d="M60 12v36M70 12v36M80 12v36" stroke="#b8692e" stroke-width="6"/>'],
    ['Wechselspannung', ['Spannung, die ständig ihre Richtung wechselt. Zeichen: ~', 'Plus und Minus tauschen immer wieder. Zeichen: ~'], '<path d="M8 30h84" stroke-width="1.5"/><path d="M10 30q13-36 26 0t26 0 26 0"/>'],
  ],
  mappe: {
    weg: ['Ich habe einen Magneten vor einer Spule verschieden schnell gedreht und jedes Mal die Spannung der Spule gemessen.', 'Ich habe einen Magneten vor einer Spule gedreht: langsam und schnell. Ich habe die Spannung gemessen.'],
    echt: ['Wir haben einen Generator verschieden schnell gedreht und jedes Mal die Spannung gemessen.', 'Wir haben einen Generator gedreht: langsam und schnell. Wir haben die Spannung gemessen.'],
    merke: ['Dreht sich ein Magnet vor einer Spule, entsteht durch Induktion eine Wechselspannung. Sie ist proportional zur Drehzahl. Der Generator wandelt Bewegungsenergie in elektrische Energie um.', 'Ein Magnet dreht sich vor einer Spule. Dann gibt es eine Spannung. Doppelt so schnell heißt: doppelte Spannung. Aus Bewegung wird elektrische Energie.'],
  },
  kamera: { schraeg: [-0.12, 1.08, 14.5], vorn: [0, 1.4, 13], ziel: [-0.1, 1.15, 0.3] },
  szene(k) {
    k.tisch(13.4, 6.6);
    // Gestell mit Kurbelrad, Riemen und Achse
    k.box(5.5, 0.22, 2.1, HOLZ, [-2.75, 0.11, -0.2]);
    for (const x of [RAD_X, ACHSE_X]) { rundplatte(k, 0.5, HOCH + 0.3, 0.2, 0.2, 0x8a5a2b, [x, (HOCH + 0.3) / 2 + 0.05, -0.95], k.szene); }
    const metall = k.mat(0xaab2bd, { metalness: 0.7, roughness: 0.3 });
    k.zylinder(0.08, 1, metall, [RAD_X, HOCH, -0.55], undefined, { liegend: 'z' }); k.zylinder(0.08, 1.5, metall, [ACHSE_X, HOCH, -0.25], undefined, { liegend: 'z' });
    const rad = k.gruppe([RAD_X, HOCH, -0.45]);
    k.ring(RAD - 0.06, 0.09, 0x1746d1, [0, 0, 0], rad); k.zylinder(0.22, 0.24, 0x1746d1, [0, 0, 0], rad, { liegend: 'z' });
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4; k.strahl([0, 0, 0], [Math.cos(a) * (RAD - 0.08), Math.sin(a) * (RAD - 0.08), 0], 0x1746d1, 0.06, { leuchtet: false, wohin: rad }); }
    k.strahl([0, 0, 0.3], [0, 0.95, 0.3], metall, 0.07, { leuchtet: false, wohin: rad }); k.zylinder(0.08, 0.4, metall, [0, 0, 0.15], rad, { liegend: 'z' });
    k.zylinder(0.14, 0.7, 0x8a5a2b, [0, 0.95, 0.68], rad, { liegend: 'z' });
    const scheibe = k.gruppe([ACHSE_X, HOCH, -0.45]);
    k.zylinder(SCHEIBE - 0.03, 0.16, 0x1746d1, [0, 0, 0], scheibe, { liegend: 'z' }); k.box(0.1, SCHEIBE * 1.4, 0.18, 0xffffff, [0, 0, 0], scheibe);
    const b = Math.asin((RAD - SCHEIBE) / (ACHSE_X - RAD_X));
    for (const s of [1, -1]) k.strahl([RAD_X + (RAD + 0.03) * Math.sin(b), HOCH + s * (RAD + 0.03) * Math.cos(b), -0.45], [ACHSE_X + SCHEIBE * Math.sin(b), HOCH + s * SCHEIBE * Math.cos(b), -0.45], 0x222222, 0.045, { leuchtet: false });

    k.platz('achse', [ACHSE_X, HOCH, 0.35], { marke: 0.8 }); k.platz('daneben', [1.15, 0, 0.35]); k.platz('kabel', [4.5, 0, 0.6]);

    const stab = (id, a, c, na, nc) => { // Stab mit Bohrung für die Achse
      const g = k.gruppe([0, 0, 0], k.teil(id));
      rundplatte(k, 1, 0.5, 0.4, 0.06, a, [0.5, 0, 0], g); rundplatte(k, 1, 0.5, 0.4, 0.06, c, [-0.5, 0, 0], g); k.zylinder(0.13, 0.46, metall, [0, 0, 0], g, { liegend: 'z' });
      if (na) for (const [wort, x, grund] of [[na, 0.68, '#c01530'], [nc, -0.68, '#0b6e4f']]) k.tafel(0.34, 0.34, (s, w, h) => { s.fillStyle = grund; s.fillRect(0, 0, w, h); s.fillStyle = '#fff'; s.font = `bold 58px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(wort, w / 2, h / 2 + 3); }, [x, 0, 0.21], g, { px: 200 }).neu();
      return g;
    };
    const magnet = stab('magnet', 0xc01530, 0x0b6e4f, 'N', 'S'), holz = stab('holz', 0xd9b27a, 0xd9b27a);
    // Liegende Spule mit Eisenkern auf einem Holzgestell
    const spule = k.teil('spule'), liegend = k.gruppe([-0.75, HOCH, 0], spule);
    liegend.rotation.z = -Math.PI / 2;
    const draht = wicklung(k, liegend, { halb: 0.75, radius: 0.64, loch: 0.26 });
    k.box(1.7, 0.46, 0.46, k.mat(0x6b7480, { metalness: 0.45, roughness: 0.45 }), [0, HOCH, 0], spule);
    k.box(1.7, 0.12, 1.7, HOLZ, [0, 0.06, 0], spule);
    for (const x of [-0.55, 0.55]) rundplatte(k, 1.2, HOCH - 0.8, 0.14, 0.1, HOLZ, [x, (HOCH - 0.8) / 2 + 0.06, 0], spule).rotation.y = Math.PI / 2;
    const leiste = klemmleiste(k, spule, [0, 0.37, 0.76]);
    const volt = multimeter(k, k.teil('volt'), 'Voltmeter', 'V ~');
    const s = [1.15, 0.37, 0.35 + 0.86], m = [4.5, MULTI.y, 0.6 + MULTI.z];
    const kabel = [
      vorn(k, [s[0] - 0.58, s[1], s[2]], [m[0] + MULTI.x, m[1], m[2]], 0xc01530, [[1.6, 2.75], [4, 2.75]], undefined, 1),
      vorn(k, [s[0] + 0.58, s[1], s[2]], [m[0] - MULTI.x, m[1], m[2]], 0x1746d1, [[2.6, 2.1]], undefined, 0.75),
    ];
    return z => {
      const phi = z.r ? z.r.phi : 0;
      rad.rotation.z = -phi / 3; scheibe.rotation.z = -phi;
      for (const [id, g] of [['magnet', magnet], ['holz', holz]]) { const auf = z.plaetze.achse === id; g.rotation.z = auf ? 0.45 - phi : 0; g.position.y = auf ? 0 : 0.25; }
      draht.windungen(z.e.N / 1200); leiste.schreibe(`N = ${z.e.N}`);
      volt.zeige(z.r ? `${zahl(anzeige(z), 2)} V` : '– V', !!z.r && z.fertig);
      for (const g of kabel) g.visible = z.plaetze.daneben === 'spule' && z.plaetze.kabel === 'volt';
    };
  },
  plan(z) {
    const p = z.plaetze, grad = z.r ? z.r.phi * 180 / Math.PI : 0, dreh = (g, x, y, s) => `<g transform="rotate(${g.toFixed(1)} ${x} ${y})">${s}</g>`;
    const b = Math.asin(40 / 170), t = (x, r, s) => [x + r * Math.sin(b), 190 + s * r * Math.cos(b)];
    let s = linie(10, 330, 590, 330) + kasten(20, 312, 270, 18, { fill: '#c79a5f' }) + linie(80, 190, 80, 312, { 'stroke-width': 10, stroke: '#8a5a2b' }) + linie(250, 190, 250, 312, { 'stroke-width': 10, stroke: '#8a5a2b' });
    for (const v of [1, -1]) s += linie(...t(80, 60, v), ...t(250, 20, v));
    s += dreh(grad / 3, 80, 190, kreis(80, 190, 60, { stroke: '#1746d1', 'stroke-width': 7 }) + linie(80, 190, 80, 145, { 'stroke-width': 8 }) + kreis(80, 145, 9, { fill: '#8a5a2b' })) + dreh(grad, 250, 190, kreis(250, 190, 20, { stroke: '#1746d1', 'stroke-width': 5 }) + linie(250, 190, 250, 174));
    const stab = (x, y, a, c, w1, w2) => kasten(x, y - 13, 46, 26, { fill: a }) + kasten(x - 46, y - 13, 46, 26, { fill: c }) + (w1 ? text(x + 30, y + 6, w1, { fill: '#fff' }) + text(x - 30, y + 6, w2, { fill: '#fff' }) : '');
    const teil = (id, x, y) => ({ magnet: () => stab(x, y, '#c01530', '#0b6e4f', 'N', 'S'), holz: () => stab(x, y, '#d9b27a', '#d9b27a'), volt: () => messer2d(x, y, z.r ? `${zahl(anzeige(z), 2)} V` : '– V', 'Voltmeter'),
      spule: () => kasten(x - 48, y - 12, 96, 24, { fill: '#9aa2ab' }) + kasten(x - 42, y - 38, 7, 76, { fill: '#1b2a55' }) + kasten(x + 35, y - 38, 7, 76, { fill: '#1b2a55' }) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => linie(x - 29 + i * 8.3, y - 30, x - 29 + i * 8.3, y + 30, { stroke: '#b8692e', 'stroke-width': 6, 'stroke-linecap': 'round' })).join('') + linie(x - 30, y + 38, x - 30, 330) + linie(x + 30, y + 38, x + 30, 330) }[id]());
    s += p.daneben ? teil(p.daneben, 373, 190) + (p.daneben === 'spule' ? text(373, 138, z.aufgebaut ? `Spule, N = ${z.e.N}` : 'Spule') : '') : leer(373, 190);
    if (p.daneben === 'spule' && p.kabel === 'volt') s += draht2d('M356 221V300H542V232') + draht2d('M390 221V275H498V232', '#1746d1');
    s += p.kabel ? teil(p.kabel, 520, 212) : leer(520, 212);
    s += p.achse ? dreh(p.achse === 'magnet' || p.achse === 'holz' ? grad - 26 : 0, 250, 190, teil(p.achse, 250, 190)) : leer(250, 190);
    return s + text(80, 112, 'Kurbelrad') + (z.aufgebaut ? text(300, 362, `Drehzahl n = ${zahl(z.e.n)} Umdrehungen je Sekunde`) : '');
  },
  status: z => (z.zeit > 0 && !z.fertig ? ['Die Kurbel dreht sich gleichmäßig.', 'Die Kurbel dreht sich.'] : z.fertig ? ['Die Kurbel steht wieder. Das Voltmeter hält den Wert fest (HOLD). Lies ab.', 'Die Kurbel steht. Das Voltmeter hat den Wert behalten. Lies ab.'] : ['Stelle die Drehzahl ein und drehe die Kurbel.', 'Stelle ein. Dann drehe die Kurbel.']),
  echt: {
    messen: { gleich: [], mindest: 4 },
    rechenauftrag: ['Teile für die kleinste und die größte Drehzahl die Spannung durch die Drehzahl. Vergleicht die Ergebnisse.', 'Rechnet für die kleinste und die größte Drehzahl: Spannung durch Drehzahl. Ist das Ergebnis gleich?'],
  },
  unterlagen: {
    material: [
      { id: 'gen', name: 'Generatormodell mit Handkurbel, drehendem Magneten und fester Spule', anzahl: 1, hinweis: 'zum Beispiel aus der Schulsammlung oder Fahrraddynamo mit Kurbel' },
      { id: 'mess', name: 'Voltmeter für Wechselspannung', anzahl: 1, hinweis: 'Messbereich 20 V ~' }, { id: 'kabel', name: 'Experimentierkabel', anzahl: 2 }, { id: 'uhr', name: 'Stoppuhr', anzahl: 1 }, { id: 'punkt', name: 'Klebepunkt für die Kurbel', anzahl: 1 },
    ],
    sicherheit: [
      ['Haltet Haare, Ärmel und Finger weg von Rad und Riemen.', 'Haare, Ärmel und Finger weg vom Rad.'],
      ['Die Kabel kommen nur an das Messgerät, nie an eine Steckdose oder ein Netzgerät.', 'Die Kabel kommen nur an das Messgerät. Nie an die Steckdose!'],
      ['Haltet starke Magnete fern von Herzschrittmachern, Handys und Karten mit Magnetstreifen. Klemmt euch nicht die Finger.', 'Magnete weg von Herzschrittmachern, Handys und Karten. Vorsicht: Finger nicht einklemmen.'],
    ],
    aufbauten: [{ auftrag: ['Stellt den Generator fest auf und schließt das Voltmeter an.', 'Stellt den Generator fest hin. Schließt das Voltmeter an.'], schritte: [
      ['Klemmt das Generatormodell am Tisch fest, damit es beim Kurbeln nicht rutscht.', 'Macht den Generator am Tisch fest.'],
      ['Klebt einen Punkt auf die Kurbel. So könnt ihr die Umdrehungen zählen.', 'Klebt einen Punkt auf die Kurbel. So könnt ihr gut zählen.'],
      ['Verbindet die beiden Anschlüsse der Spule mit dem Voltmeter und stellt Wechselspannung (V ~) ein.', 'Verbindet Spule und Voltmeter mit 2 Kabeln. Stellt V ~ ein.'],
    ] }],
    durchfuehrung: [
      ['Eine Person kurbelt 10 Sekunden lang gleichmäßig, eine zählt die Umdrehungen, eine liest die Spannung ab.', 'Eine Person kurbelt 10 Sekunden lang gleich schnell. Eine zählt. Eine liest die Spannung ab.'],
      ['Berechnet die Drehzahl des Magneten: Umdrehungen der Kurbel durch 10, mal Übersetzung des Riemens. Die Übersetzung nennt euch die Lehrkraft.', 'Rechnet: Umdrehungen durch 10. Dann mal die Zahl von der Lehrkraft (Übersetzung).'],
      ['Wiederholt die Messung mit mindestens vier verschiedenen Geschwindigkeiten.', 'Messt mit 4 verschiedenen Geschwindigkeiten.'],
    ],
    fehler: [
      [['Die Anzeige springt hin und her.', 'Die Zahl springt.'], ['Kurbelt gleichmäßiger, zum Beispiel im Takt eines Metronoms. Schätzt die Mitte der Werte.', 'Kurbelt gleichmäßig. Zählt dabei laut mit.']],
      [['Das Voltmeter zeigt 0 V.', 'Das Voltmeter zeigt 0 V.'], ['Prüft, ob Wechselspannung (V ~) eingestellt ist und beide Stecker fest sitzen.', 'Ist V ~ eingestellt? Sitzen die Stecker fest?']],
    ],
    lehrkraft: {
      vorbereitung: ['Übersetzung des Riemens bestimmen und anschreiben (in der Simulation dreht sich der Magnet dreimal so schnell wie die Kurbel).', 'Messgerät vorher testen: Viele Digitalmultimeter messen Wechselspannung unter etwa 40 Hz ungenau. Dann ein Drehspulinstrument mit Wechselspannungsbereich oder eine Messwerterfassung nehmen.', 'Prüfen, dass die Spannung auch bei schnellem Kurbeln unter 12 V bleibt. Bei einem Fahrraddynamo die Lampe anschließen.'],
      erwartung: ['Doppelte Drehzahl ergibt etwa doppelte Spannung, die Punkte liegen auf einer Geraden durch den Ursprung.', 'Simulation: 600 Windungen ergeben je Umdrehung in der Sekunde etwa 0,2 bis 0,3 V. Gerechnet wird mit dem Effektivwert ohne angeschlossenes Gerät.', 'Doppelte Windungszahl ergibt bei gleicher Drehzahl doppelte Spannung.'],
      typisch: ['„Der Magnet verbraucht sich“ oder „der Strom ist in der Spule gespeichert“.', 'Umdrehungen der Kurbel und des Magneten werden verwechselt.', 'Drehzahl und Windungszahl werden gleichzeitig verändert.'],
    },
  },
};
