// Elektromagnet: Spule auf einem Eisenkern, gezählt werden Büroklammern, die hängen bleiben.
// Vereinfachtes Modell: Anzahl = Zahl je (0,5 A · 100 Windungen) · Stromstärke · Windungszahl, abgerundet auf ganze Klammern.
// Gemessen ist das in Schulversuchen ungefähr so, solange der Eisenkern nicht gesättigt ist (hier höchstens 600 A · Windungen, offener Kern).
// Ohne Eisenkern trägt die Spule rund ein Fünfzehntel.
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';
import { BLAU, ROT, kabelsatz, netzgeraet, passend } from '../leiterfeld/geraete.js';

const HOCH = 1.2, HALT = 1.9, ENDE = 3.4; // s: Schale oben angekommen, wieder nach unten, fertig
const FARBEN = ['#c01530', '#1746d1', '#1c8a4a', '#c98a00'];
const komma = (x, n = 1) => x.toFixed(n).replace('.', ',');
const hebung = t => { const sanft = u => u * u * (3 - 2 * u); return t <= HOCH ? sanft(t / HOCH) : t <= HALT ? 1 : 1 - sanft(Math.min(1, (t - HALT) / (ENDE - HALT))); };
// Verteilung auf Ketten: ungefähr drei Klammern je Kette, höchstens acht Ketten
const ketten = n => { const zahl = Math.min(8, Math.ceil(n / 3)); return Array.from({ length: zahl }, (_, i) => Math.floor(n / zahl) + (i < n % zahl ? 1 : 0)); };
const paarMitDoppeltemStrom = w => { for (const a of [...w].reverse()) for (const b of w) if (a.n > 0 && Math.abs(b.I - 2 * a.I) < 1e-6) return [a, b]; return w[0].n > 0 && w.at(-1).I > w[0].I ? [w[0], w.at(-1)] : null; };

export default {
  titel: 'Wie wird ein Elektromagnet stärker?',
  frage: ['Wie hängt die Stärke eines Elektromagneten von der Stromstärke ab?', 'Mehr Strom im Elektromagneten: Was ändert sich?'],
  parameter: zufall => ({ c: zufall(2.05, 2.5, 0.05) }), // Klammern je 0,5 A bei 100 Windungen
  regler: [
    { id: 'I', name: ['Stromstärke I', 'Stromstärke I'], einheit: 'A', min: 0.5, max: 3, schritt: 0.5, start: 1 },
    { id: 'N', ab: 2, name: ['Windungen der Spule', 'Windungen der Spule'], start: 100, wahl: [[100, ['100', '100']], [200, ['200', '200']]] },
    { id: 'kern', ab: 3, name: ['Eisenkern in der Spule', 'Eisenkern in der Spule'], start: 'ja', wahl: [['ja', ['mit Eisenkern', 'mit Eisenkern']], ['nein', ['ohne Eisenkern', 'ohne Eisenkern']]] },
  ],
  rechne(e, p, zeit) {
    const n = Math.floor(p.c * (e.I / 0.5) * (e.N / 100) * (e.kern === 'ja' ? 1 : 1 / 15) + 1e-9);
    return { n, hebung: hebung(zeit), haengt: zeit >= HOCH ? n : 0 };
  },
  lauf: { ende: () => ENDE, tempo: 1, knopf: ['Klammern anheben und senken', 'Klammern hoch und runter'] },

  vermutung: {
    frage: ['Du verdoppelst die Stromstärke. Wie viele Büroklammern trägt der Elektromagnet dann?', 'Der Strom ist doppelt so stark. Wie viele Klammern hält der Magnet?'],
    antworten: [['gleich', ['Genauso viele', 'Genauso viele.']], ['doppelt', ['Ungefähr doppelt so viele', 'Ungefähr doppelt so viele.']], ['weniger', ['Weniger als vorher', 'Weniger als vorher.']]],
  },
  aufbau: {
    plaetze: [{ id: 'arm', name: ['Am Arm des Stativs', 'Oben am Stativ'] }, { id: 'tisch', name: ['Auf dem Hebetisch', 'Auf dem Hebetisch'] }, { id: 'rechts', name: ['Platz rechts', 'Platz rechts'] }],
    teile: [{ id: 'klammern', name: ['Schale mit Büroklammern', 'Schale mit Büroklammern'] }, { id: 'netz', name: ['Netzgerät mit Stromanzeige', 'Netzgerät mit Stromanzeige'] }, { id: 'spule', name: ['Spule mit Eisenkern', 'Spule mit Eisenkern'] }, { id: 'muenzen', name: ['Schale mit Kupferstücken', 'Schale mit Kupferstücken'], ab: 2 }],
    loesung: { arm: 'spule', tisch: 'klammern', rechts: 'netz' },
    fehler: p => (Object.values(p).includes('muenzen') ? ['Kupfer wird von Magneten nicht angezogen. Zum Zählen brauchst du etwas aus Eisen oder Stahl.', 'Ein Magnet zieht Kupfer nicht an. Nimm etwas aus Eisen.'] : null),
  },
  messen: {
    x: 'I',
    groessen: [
      { id: 'I', aus: 'regler', name: ['Stromstärke', 'Stromstärke'], kopf: 'I in A', stellen: 1, grenzen: [0.1, 3] },
      { id: 'n', aus: 'ablesen', name: ['Anzahl der Klammern', 'Wie viele Klammern?'], kopf: 'Klammern', stellen: 0, toleranz: 0.4, grenzen: [0, 200] },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, gleich: ['N', 'kern'], gleichText: ['Windungszahl und Kern blieben gleich', 'Immer dieselbe Spule'],
    vorschlag: [0.5, 1, 2, 3],
    ziele: werte => (werte.some(w => w.e?.kern === 'nein') ? [[false, ['Messreihe mit Eisenkern (Werte ohne Kern ansehen, dann löschen)', 'Alle Werte mit Eisenkern. Lösche die anderen Werte.']]] : []),
    probe: [0.5, 1, 1.5, 2, 2.5, 3].map(I => ({ I })),
    anzeigen: z => [{ art: 'bild', name: ['Die Klammern, die am Magneten hingen, zum Zählen hingelegt', 'Diese Klammern hingen am Magneten. Zähle sie.'], flaeche: '0 0 600 190', svg: zaehlbild(z) }],
  },
  auswerten: {
    diagramm: { x: 'I', y: 'n', rechts: { ende: 3.5, schritt: 0.5 }, oben: werte => { const m = Math.max(...werte.map(w => w.n)), ende = [10, 20, 30, 40].find(e => e >= m) || 200; return { ende, schritt: ende / 10 }; }, linie: 'ursprung' },
    rechnungen(werte) {
      const paar = paarMitDoppeltemStrom(werte);
      if (!paar) return [];
      const [a, b] = paar, ohne = (wert, tol, liste) => liste.filter(([w]) => Number.isFinite(w) && Math.abs(w - wert) > tol * 1.01), mal = b.n / a.n, viel = werte.at(-1), je = viel.n / viel.I;
      return [
        { id: 'mal', name: [`Wie viel Mal so viele Klammern hängen bei ${komma(b.I)} A wie bei ${komma(a.I)} A?`, `${komma(b.I)} A und ${komma(a.I)} A: Wie viel Mal so viele Klammern sind es?`], einheit: 'Mal', wert: mal, toleranz: { abs: 0.06 },
          ansatz: { 1: [`Teile die Anzahlen: ${b.n} : ${a.n}`, `Rechne: ${b.n} : ${a.n}`], 2: ['Teile die größere Anzahl durch die kleinere.', 'Teile: große Anzahl durch kleine Anzahl.'], 3: ['Vergleiche die Anzahlen durch Teilen.', 'Teile die Anzahlen.'] },
          fallen: ohne(mal, 0.06, [[a.n / b.n, ['Du hast falsch herum geteilt. Die größere Anzahl kommt zuerst.', 'Falsch herum! Die große Zahl kommt zuerst.']], [b.n - a.n, ['Du hast abgezogen. Gefragt ist, wie viel Mal so viele es sind.', 'Nicht minus rechnen. Du musst teilen.']]]) },
        { id: 'je', ab: 2, name: [`Wie viele Klammern kommen bei ${komma(viel.I)} A auf 1 A?`, `${komma(viel.I)} A: Wie viele Klammern sind das für 1 A?`], einheit: 'Klammern je A', wert: je, toleranz: { abs: 0.06 },
          ansatz: { 1: [`${viel.n} : ${komma(viel.I)}`, `Rechne: ${viel.n} : ${komma(viel.I)}`], 2: ['Teile die Anzahl durch die Stromstärke.', 'Teile die Anzahl durch die Stromstärke.'], 3: [`Anzahl ${viel.n}, I = ${komma(viel.I)} A`, `${viel.n} Klammern, ${komma(viel.I)} A`] },
          fallen: ohne(je, 0.06, [[viel.I / viel.n, ['Du hast Stromstärke durch Anzahl geteilt. Gefragt sind Klammern je Ampere.', 'Falsch herum! Rechne Klammern durch Ampere.']], [viel.I * viel.n, ['Du hast malgenommen. Teile die Anzahl durch die Stromstärke.', 'Nicht mal, sondern geteilt.']]]) },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Was gilt für diesen Elektromagneten?', 'Was stimmt?'], r: 'mehr', t: ['Schau in dein Diagramm: Was passiert mit der Anzahl, wenn die Stromstärke größer wird?', 'Schau in dein Diagramm. Mehr Strom: Was macht die Anzahl?'], a: [['egal', ['Die Stromstärke spielt keine Rolle, solange Strom fließt', 'Es ist egal, wie stark der Strom ist.']], ['mehr', ['Bei doppelter Stromstärke trägt er etwa doppelt so viele Klammern', 'Doppelter Strom: etwa doppelt so viele Klammern.']], ['weniger', ['Je größer die Stromstärke, desto schwächer der Magnet', 'Mehr Strom macht den Magneten schwächer.']]] },
    { id: 'd2', f: ['Du willst den Einfluss der Windungszahl untersuchen. Was musst du gleich lassen?', 'Du willst wissen: Was machen mehr Windungen? Was bleibt gleich?'], r: 'strom', t: ['Bei einem fairen Vergleich ändert sich nur eine Größe.', 'Ändere immer nur eine Sache.'], a: [['strom', ['Stromstärke und Eisenkern', 'Strom und Eisenkern.']], ['nichts', ['Nichts, ich darf alles gleichzeitig ändern', 'Nichts. Ich darf alles ändern.']], ['anzahl', ['Die Anzahl der Klammern, die hängen', 'Die Zahl der Klammern, die hängen.']]] },
    { id: 'd3', f: ['Ein Schrottkran hebt Eisen mit einem Elektromagneten. Welchen Vorteil hat er gegenüber einem Dauermagneten?', 'Ein Kran hebt Schrott mit einem Elektromagneten. Warum nimmt man keinen normalen Magneten?'], r: 'aus', t: ['Wie bekommt der Kran den Schrott wieder los?', 'Der Kran muss den Schrott auch loslassen. Wie geht das?'], a: [['strom', ['Er braucht keinen Strom', 'Er braucht keinen Strom.']], ['kupfer', ['Er zieht auch Kupfer und Aluminium an', 'Er zieht auch Kupfer und Aluminium an.']], ['aus', ['Man kann ihn ausschalten', 'Man kann ihn ausmachen.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je größer die Stromstärke, …', 'Im Diagramm sieht man, …']],
    2: [['Beschreibe den Zusammenhang zwischen Stromstärke und Anzahl der Klammern. Begründe, warum dein Vergleich fair war.', 'Wie hängen Strom und Anzahl der Klammern zusammen? Warum war dein Vergleich fair?'], []],
    3: [['Ein Elektromagnet soll bei 1 A so viel tragen wie deiner bei 3 A. Schlage zwei Veränderungen vor und begründe sie.', 'Ein Magnet soll bei 1 A so stark sein wie deiner bei 3 A. Was kannst du ändern? Nenne 2 Ideen. Warum hilft das?'], []],
  },
  hilfen: {
    aufbauen: [['Der Elektromagnet hängt oben. Die Klammern werden von unten an ihn herangehoben.', 'Der Magnet hängt oben. Die Klammern kommen von unten.']],
    messen: [['Stelle die Stromstärke ein, hebe die Schale an und zähle danach die Klammern.', 'Stelle den Strom ein. Hebe die Schale. Zähle die Klammern.'], ['In jeder vollen Reihe liegen zehn Klammern, nach fünf ist eine Lücke.', 'In einer vollen Reihe sind 10 Klammern. Nach 5 ist eine Lücke.']],
    auswerten: [['Zeichne zuerst nach rechts die Stromstärke, dann nach oben die Anzahl.', 'Zuerst nach rechts zum Strom. Dann nach oben zur Anzahl.'], ['„Wie viel Mal so viele“ heißt: Teile die beiden Anzahlen.', '„Wie viel Mal“ heißt: Du musst teilen.']],
  },
  glossar: [
    ['Elektromagnet', ['Spule mit Eisenkern. Sie ist nur magnetisch, wenn Strom fließt.', 'Eine Spule mit Eisen darin. Mit Strom ist sie ein Magnet. Ohne Strom nicht.'], '<path d="M42 6h16v48H42z" fill="#9aa2ab"/><path d="M34 14h32M34 24h32M34 34h32M34 44h32" stroke="#b86a2a" stroke-width="6"/>'],
    ['Windung', ['Ein Umlauf des Drahts um den Kern.', 'Der Draht geht einmal um den Kern herum.'], '<ellipse cx="50" cy="30" rx="26" ry="12" stroke="#b86a2a" stroke-width="6"/>'],
    ['Stromstärke', ['Sagt, wie viel Ladung in jeder Sekunde fließt. Formelzeichen I, Einheit Ampere (A).', 'Sie sagt, wie viel Strom fließt. Einheit: Ampere (A).'], '<path d="M6 30h20M74 30h20"/><circle cx="50" cy="30" r="22" fill="#fff"/><path d="M41 40l9-22 9 22M44 33h12"/>'],
  ],
  mappe: {
    weg: ['Ich habe die Stromstärke in einem Elektromagneten verändert und jedes Mal gezählt, wie viele Büroklammern er trägt.', 'Ich habe den Strom im Elektromagneten verändert. Ich habe jedes Mal die Klammern gezählt.'],
    echt: ['Wir haben die Stromstärke in einem Elektromagneten verändert und jedes Mal gezählt, wie viele Büroklammern er trägt.', 'Wir haben den Strom im Elektromagneten verändert. Wir haben jedes Mal die Klammern gezählt.'],
    merke: ['Je größer die Stromstärke, desto stärker ist ein Elektromagnet. Auch mehr Windungen und ein Eisenkern machen ihn stärker.', 'Mehr Strom macht den Elektromagneten stärker. Mehr Windungen und ein Eisenkern auch.'],
  },
  kamera: { schraeg: [-0.12, 1.28, 14], oben: [0, 0.2, 14], vorn: [0, 1.45, 12], ziel: [0.6, 3.1, 0] },
  szene(k) {
    const X = -1.5, POL = 3.3, TIEF = 0.55, HUB = 2.28; // Magnet, Höhe des Pols, Platte des Hebetischs unten, Weg nach oben
    const stahl = k.mat(0xaab2bb, { metalness: 0.65, roughness: 0.3 }), eisen = k.mat(0x7f8791, { metalness: 0.6, roughness: 0.4 }), kupfer = k.mat(0xb8521c, { metalness: 0.4, roughness: 0.35 }), dunkel = k.mat(0x2b3446);
    k.tisch(11.5, 6.5);
    // Stativ mit Arm
    k.box(1.6, 0.16, 1.3, dunkel, [X - 1.9, 0.08, -0.5]); k.zylinder(0.09, 5.9, stahl, [X - 1.9, 3, -0.5]);
    k.box(0.34, 0.34, 0.34, dunkel, [X - 1.9, POL + 2.13, -0.5]); k.strahl([X - 2, POL + 2.13, -0.53], [X - 0.2, POL + 2.13, 0], 0xaab2bb, 0.07, { leuchtet: false }); k.zylinder(0.36, 0.26, dunkel, [X, POL + 2.13, 0]);
    // Hebetisch mit zwei Scheren
    k.box(2.1, 0.12, 1.5, dunkel, [X, 0.06, 0]); const platte = k.box(2.1, 0.1, 1.5, stahl, [X, TIEF - 0.05, 0]);
    const L = 1.62, beine = Array.from({ length: 8 }, () => k.strahl([0, 0, 0], [1, 0, 0], 0x7f8791, 0.055, { leuchtet: false }));
    k.platz('arm', [X, POL, 0]); k.platz('tisch', [X, TIEF, 0]); k.platz('rechts', [3, 0, 0]);

    // Schraube mit Kopf nach unten als Eisenkern, darauf die Spule aus Kupferlackdraht
    const spule = k.teil('spule'), kern = k.gruppe([0, 0, 0], spule);
    k.zylinder(0.62, 0.22, eisen, [0, 0.11, 0], kern, { ecken: 6 }); k.zylinder(0.24, 2, eisen, [0, 1.1, 0], kern);
    for (const y of [0.32, 1.86]) { const s = k.ring(0.53, 0.24, dunkel, [0, y, 0], spule); s.rotation.x = Math.PI / 2; s.scale.z = 0.2; }
    k.zylinder(0.3, 1.5, k.mat(0x4a5568, { side: k.T.DoubleSide }), [0, 1.09, 0], spule, { offen: true });
    const lage = r => { const g = k.gruppe([0, 0, 0], spule); for (let i = 0; i < 14; i++) { const o = k.ring(r, 0.052, kupfer, [0, 0.42 + i * 0.103, 0], g); o.rotation.x = Math.PI / 2; } return g; };
    lage(0.4); const zweite = lage(0.52); lage(0.36);
    for (const v of [-1, 1]) k.zylinder(0.09, 0.3, v < 0 ? BLAU : ROT, [0.62, 1.95, v * 0.2], spule);

    // Büroklammer als gebogener Draht, oben eingehängt bei y = 0, 0,5 lang
    const punkte = [[-0.045, -0.16], [-0.045, -0.34], [0, -0.39], [0.045, -0.34], [0.045, -0.06], [-0.018, 0], [-0.085, -0.06], [-0.085, -0.4], [0, -0.48], [0.085, -0.4], [0.085, -0.14]];
    const form = new k.T.TubeGeometry(new k.T.CatmullRomCurve3(punkte.map(([a, b]) => new k.T.Vector3(a, b, 0))), 60, 0.017, 6), farben = FARBEN.map(f => k.mat(f, { metalness: 0.2, roughness: 0.4 }));
    const klammer = (i, ort, wohin) => { const m = new k.T.Mesh(form, farben[i % 4]); m.position.set(...ort); wohin.add(m); return m; };
    const schale = (g, rand) => { const w = k.mat(rand, { transparent: true, opacity: 0.55, side: k.T.DoubleSide, roughness: 0.2 }); k.zylinder(0.72, 0.42, w, [0, 0.24, 0], g, { r2: 0.88, offen: true }); k.zylinder(0.72, 0.05, w, [0, 0.03, 0], g); const o = k.ring(0.88, 0.035, 0xffffff, [0, 0.45, 0], g); o.rotation.x = Math.PI / 2; };
    const voll = k.teil('klammern'); schale(voll, 0xdbe9f5);
    for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 0.62 * Math.sqrt((i % 35) / 35), m = klammer(i, [r * Math.cos(a), 0.12 + (i / 70) * 0.26, r * Math.sin(a)], voll); m.rotation.set(Math.PI / 2 + 0.3 * Math.sin(i), 0.3 * Math.cos(i * 3), i * 1.7); m.position.x -= 0.24 * Math.sin(i * 1.7) * 0.8; }
    const muenzen = k.teil('muenzen'); schale(muenzen, 0xdbe9f5);
    for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 0.5 * Math.sqrt((i % 12) / 12), o = k.zylinder(0.17, 0.05, kupfer, [r * Math.cos(a), 0.12 + i * 0.011, r * Math.sin(a)], muenzen); o.rotation.set(0.3 * Math.sin(i), 0, 0.3 * Math.cos(i)); }
    const haengend = Array.from({ length: 32 }, (_, i) => klammer(i, [0, 0, 0], k.szene));

    const netz = k.teil('netz'), geraet = netzgeraet(k, netz);
    const kabel = kabelsatz(k, [
      [[[3.5, 0.45, 0.9], [3.4, 0.35, 1.4], [2.4, 0.2, 1.9], [1.4, 1.2, 1.7], [0.9, 3.4, 1.1], [0.2, 5.1, 0.5], [X + 0.62, POL + 2.1, 0.2]], ROT],
      [[[2.5, 0.45, 0.9], [2.4, 0.35, 1.2], [1.6, 0.3, 1.3], [0.9, 1.3, 1], [0.5, 3.4, 0.4], [0, 4.9, -0.1], [X + 0.62, POL + 2.1, -0.2]], BLAU],
    ]);
    return z => {
      const p = z.plaetze, y = TIEF + (z.r ? z.r.hebung : 0) * HUB, stufe = (y - 0.1 - 0.12) / 2, breit = Math.sqrt(L * L - stufe * stufe) / 2;
      platte.position.y = y - 0.05;
      beine.forEach((b, i) => { const vorn = i & 1 ? 0.6 : -0.6, hoch = i & 2 ? stufe : 0, v = i & 4 ? 1 : -1; b.setze([X - v * breit, 0.12 + hoch, vorn], [X + v * breit, 0.12 + hoch + stufe, vorn]); });
      passend(netz, p.rechts === 'netz', 0.6); passend(voll, true); passend(spule, p.arm === 'spule', 0.7); kern.visible = z.e.kern === 'ja'; zweite.visible = z.e.N === 200;
      if (p.tisch && z.aufgebaut) k.teil(p.tisch).position.y = y;
      if (p.arm && p.arm !== 'spule') k.teil(p.arm).position.set(X, 0, 2.2); // passt nicht an den Arm, liegt davor
      kabel.visible = z.aufgebaut;
      geraet.zeige(z.aufgebaut ? `${komma(z.e.I)} A` : '0,0 A');
      for (const m of haengend) m.visible = false;
      if (!z.r?.haengt) return;
      let i = 0;
      const pol = POL + (z.e.kern === 'ja' ? 0 : 0.28), radius = z.r.n < 4 ? 0.2 : 0.46;
      ketten(z.r.haengt).forEach((zahl, j, alle) => { for (let s = 0; s < zahl; s++) { const m = haengend[i++], a = (j + 0.5) / alle.length * Math.PI * 2; m.position.set(X + radius * Math.cos(a), pol - s * 0.4, radius * Math.sin(a)); m.rotation.y = (s % 2 ? 1.2 : 0) - a * 0.3; m.visible = m.position.y > y + 0.3; } });
      if (z.r.hebung === 1) haengend.forEach(m => { m.visible = false; });
    };
  },
  plan(z) { // von vorn
    const p = z.plaetze, y = 300 - (z.r ? z.r.hebung : 0) * 104, X = 210;
    let s = linie(20, 350, 590, 350) + kasten(50, 340, 90, 10, { fill: '#2b3446' }) + linie(95, 340, 95, 26, { 'stroke-width': 7, stroke: '#7f8791' }) + linie(95, 44, X, 44, { 'stroke-width': 7, stroke: '#7f8791' });
    if (z.aufgebaut) s += pfad(`M${X + (z.e.N === 200 ? 32 : 24)} 64H410V270H470V250`, { stroke: '#1746d1' }) + pfad(`M${X + (z.e.N === 200 ? 32 : 24)} 141H392V300H530V250`, { stroke: '#c01530' });
    const h = (345 - y - 8) / 2;
    s += kasten(X - 48, y, 96, 8, { fill: '#aab2bb' }) + [0, 1].map(i => linie(X - 36, y + 8 + i * h, X + 36, y + 8 + (i + 1) * h, { stroke: '#7f8791' }) + linie(X + 36, y + 8 + i * h, X - 36, y + 8 + (i + 1) * h, { stroke: '#7f8791' })).join('') + kasten(X - 48, 343, 96, 7, { fill: '#2b3446' });
    if (p.arm === 'spule') {
      s += z.e.kern === 'ja' ? kasten(X - 9, 44, 18, 112, { fill: '#9aa2ab' }) + kasten(X - 26, 152, 52, 12, { fill: '#9aa2ab' }) : kasten(X - 11, 50, 22, 98, { fill: '#fff' });
      for (let i = 0; i < 8; i++) s += kasten(X - (z.e.N === 200 ? 32 : 24), 60 + i * 11, z.e.N === 200 ? 64 : 48, 9, { rx: 4, fill: '#c8702a', 'stroke-width': 1.5 });
      if (z.r?.haengt && z.r.hebung < 1) { let i = 0; ketten(z.r.haengt).forEach((zahl, j, alle) => { for (let q = 0; q < zahl; q++, i++) { const o = (z.e.kern === 'ja' ? 166 : 150) + q * 20; if (o + 16 < y - 18) s += klammerbild(X + (j - (alle.length - 1) / 2) * 13, o, i, true); } }); }
      s += text(X + 44, 108, `${z.e.N} Windungen`, { 'text-anchor': 'start' });
    } else s += p.arm ? kasten(X - 25, 54, 50, 50) : kreis(X, 100, 14, { 'stroke-dasharray': '5 4' });
    if (p.tisch === 'klammern' || p.tisch === 'muenzen') s += pfad(`M${X - 44} ${y - 24}l8 22h72l8 -22`, { fill: '#e8eef5' }) + text(X + 56, 326, p.tisch === 'klammern' ? 'Klammern' : 'Kupfer', { 'text-anchor': 'start' }) + [0, 1, 2, 3, 4].map(i => (p.tisch === 'klammern' ? klammerbild(X - 32 + i * 13, y - 6, i, false) : kreis(X - 26 + i * 13, y - 8, 5, { fill: '#c8702a', 'stroke-width': 1.5 }))).join('');
    else s += p.tisch ? kasten(X - 25, y - 42, 50, 40) : kreis(X, y - 16, 14, { 'stroke-dasharray': '5 4' });
    if (p.rechts === 'netz') s += kasten(430, 160, 140, 90, { rx: 6 }) + text(500, 190, 'Netzgerät') + text(500, 216, z.aufgebaut ? `${komma(z.e.I)} A` : '0,0 A', { 'font-weight': 700 }) + text(470, 243, '−', { 'font-size': 22 }) + text(530, 243, '+', { 'font-size': 22 });
    else s += p.rechts ? kasten(470, 180, 60, 50) : kreis(500, 205, 14, { 'stroke-dasharray': '5 4' });
    return s;
  },
  status: z => (z.fertig ? ['Zähle die Klammern, die am Magneten hängen.', 'Zähle die Klammern am Magneten.'] : z.zeit > 0 ? ['Die Schale wird angehoben und wieder gesenkt.', 'Die Schale geht hoch und wieder runter.'] : [`I = ${komma(z.e.I)} A. Hebe jetzt die Schale an den Magneten.`, `Der Strom ist ${komma(z.e.I)} A. Hebe jetzt die Schale hoch.`]),
  echt: {
    messen: { gleich: [], mindest: 4 },
    rechenauftrag: ['Vergleicht zwei Messwerte, bei denen die Stromstärke einmal doppelt so groß ist. Teilt die Anzahlen.', 'Sucht 2 Werte: Der Strom ist einmal doppelt so groß. Teilt die Zahlen der Klammern.'],
  },
  unterlagen: {
    material: [
      { id: 'schraube', name: 'Eisenschraube oder dicker Eisennagel als Kern', anzahl: 1, hinweis: 'etwa 8 bis 10 cm lang, weiches Eisen, kein gehärteter Stahl' }, { id: 'draht', name: 'Kupferlackdraht, etwa 4 m', anzahl: 1, hinweis: '0,5 bis 0,8 mm dick, für 100 Windungen, oder fertige Spule mit Eisenkern' },
      { id: 'netz', name: 'Netzgerät mit einstellbarer Strombegrenzung und Stromanzeige', anzahl: 1 }, { id: 'kabel', name: 'Experimentierkabel mit Krokodilklemmen', anzahl: 2 }, { id: 'stativ', name: 'Stativ mit Klemme', anzahl: 1 }, { id: 'klammern', name: 'Schale mit gleichen Büroklammern aus Stahl', anzahl: 1, hinweis: 'mindestens 50 Stück' },
    ],
    sicherheit: [
      ['Stellt höchstens 2 A ein. Schaltet den Strom nur zum Messen ein und danach sofort aus: Der Draht wird heiß.', 'Höchstens 2 A! Strom nur zum Messen an. Dann sofort aus. Der Draht wird heiß.'],
      ['Fasst die Spule während und kurz nach dem Messen nicht an.', 'Die Spule nicht anfassen. Sie ist heiß.'],
      ['Schaltet erst ein, wenn eure Lehrkraft die Schaltung geprüft hat. Haltet Handys und Karten vom Magneten fern.', 'Zuerst schaut die Lehrkraft. Dann macht ihr den Strom an. Handys und Karten weg vom Magneten.'],
    ],
    aufbauten: [{ auftrag: ['Baut einen Elektromagneten und befestigt ihn über einer Schale mit Büroklammern.', 'Baut einen Elektromagneten. Er hängt über der Schale mit den Klammern.'], schritte: [
      ['Wickelt 100 Windungen Draht eng und immer in derselben Richtung um die Schraube. Lasst an beiden Enden 20 cm frei.', 'Wickelt den Draht 100 Mal um die Schraube. Immer in dieselbe Richtung. An beiden Enden bleiben 20 cm frei.'],
      ['Kratzt an den Enden den Lack ab, damit sie leiten.', 'Kratzt den Lack an den Enden ab.'],
      ['Klemmt den Elektromagneten mit dem Kopf nach unten in das Stativ.', 'Klemmt den Magneten an das Stativ. Der Kopf zeigt nach unten.'],
      ['Verbindet die Enden mit dem ausgeschalteten Netzgerät.', 'Verbindet die Enden mit dem Netzgerät. Es ist noch aus.'],
    ] }],
    durchfuehrung: [
      ['Stellt 0,5 A ein. Hebt die Schale an, bis der Kopf in den Klammern steckt, und senkt sie langsam ab.', 'Stellt 0,5 A ein. Hebt die Schale hoch. Der Kopf ist in den Klammern. Senkt die Schale langsam.'],
      ['Schaltet den Strom über einer leeren Stelle des Tischs aus und zählt die Klammern, die herunterfallen.', 'Macht den Strom aus. Die Klammern fallen auf den Tisch. Zählt sie.'],
      ['Wiederholt das mit 1 A, 1,5 A und 2 A. Messt jede Stromstärke am besten dreimal und nehmt den Mittelwert.', 'Macht das auch mit 1 A, 1,5 A und 2 A. Messt jedes Mal 3 Mal. Nehmt den Wert in der Mitte.'],
      ['Ändert nur die Stromstärke. Spule, Kern und Klammern bleiben gleich.', 'Ändert nur den Strom. Alles andere bleibt gleich.'],
    ],
    fehler: [
      [['Es bleiben keine Klammern hängen.', 'Keine Klammer bleibt hängen.'], ['Prüft, ob Strom fließt und ob der Lack an den Enden wirklich ab ist.', 'Fließt Strom? Ist der Lack an den Enden ab?']],
      [['Klammern hängen, obwohl der Strom aus ist.', 'Der Strom ist aus. Klammern hängen noch.'], ['Der Kern ist noch etwas magnetisch. Schüttelt die Klammern ab, bevor ihr neu messt.', 'Das Eisen ist noch ein bisschen magnetisch. Macht die Klammern ab. Messt neu.']],
      [['Die Anzahl ist jedes Mal anders.', 'Die Zahl ist jedes Mal anders.'], ['Taucht den Kopf immer gleich tief ein und senkt die Schale langsam. Nehmt den Mittelwert aus drei Messungen.', 'Macht es immer gleich und langsam. Messt 3 Mal. Nehmt den Wert in der Mitte.']],
    ],
    lehrkraft: {
      vorbereitung: ['Strombegrenzung auf 2 A stellen. 4 m Kupferlackdraht mit 0,5 mm haben etwa 0,35 Ω: Ohne Begrenzung wirkt die Spule wie ein Kurzschluss.', 'Klammern vorher testen: Auch lackierte oder mit Kunststoff überzogene Klammern funktionieren, wenn der Draht aus Stahl ist. Magnetisierte Klammern aussortieren.'],
      erwartung: ['Die Punkte liegen ungefähr auf einer Geraden durch den Ursprung. Streuung von zwei bis drei Klammern ist normal.', 'Die Simulation rechnet mit einem linearen Zusammenhang und rundet auf ganze Klammern ab. Bei echten Kernen flacht die Kurve bei großer Stromstärke ab (Sättigung). Auch eine leicht gekrümmte Kurve ist richtig.', 'Simulation bei 100 Windungen: 0,5 A etwa 2, 1 A etwa 4 bis 5, 2 A etwa 8 bis 10, 3 A etwa 12 bis 15 Klammern. Doppelte Windungszahl trägt etwa doppelt so viele.'],
      typisch: ['„Der Strom geht in die Klammern.“ Der Lackdraht ist isoliert, nur das Magnetfeld wirkt.', 'Windungszahl und Stromstärke werden gleichzeitig verändert.', 'Beim Wickeln wird die Richtung gewechselt. Dann heben sich die Windungen teilweise auf.'],
    },
  },
};

// Büroklammer: senkrecht hängend oder liegend, etwa 30 lang
function klammerbild(x, y, i, haengt, gross = 0.62) {
  return `<g transform="translate(${x} ${y}) scale(${gross})${haengt ? '' : ' rotate(-90) translate(-1 0)'}"><path d="M-4 9V22a4 4 0 0 0 8 0V5A6 6 0 0 0 -8 5V24a8 8 0 0 0 16 0V9" fill="none" stroke="${FARBEN[i % 4]}" stroke-width="3" stroke-linecap="round"/></g>`;
}
// Klammern in Reihen zu zehn, nach fünf eine Lücke
function zaehlbild(z) {
  let s = '<rect width="600" height="190" fill="#f6efe2"/>';
  if (!z.fertig) return s + text(300, 102, 'Hier liegen gleich die Klammern zum Zählen.', { 'font-size': 20 });
  if (!z.r.n) return s + text(300, 102, 'Keine Klammer blieb hängen.', { 'font-size': 20 });
  for (let i = 0; i < z.r.n; i++) s += klammerbild(52 + (i % 10) * 52 + (i % 10 > 4 ? 28 : 0), 8 + Math.floor(i / 10) * 60, i, true, 1.5);
  return s;
}
