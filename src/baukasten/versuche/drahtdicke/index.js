// Dicke und Material: gespannter Draht, 1 m lang, R = ρ · ℓ / A. Das Netzgerät hält etwa 0,5 V.
// Vereinfacht: Der Draht bleibt kühl, das Voltmeter greift direkt am Draht ab (Klemmen und Kabel stören nicht), Messgeräte sind ideal.
// Die Drahtdicke ist in 3D stark übertrieben, damit man Unterschiede sieht.
import { achse } from '../../rechnen.js';
import { kreis, linie, text } from '../../zeichnen.js';
import { FEHLER_AMPERE, FEHLER_MINUS, FEHLER_NULL, GLOSSAR, GRUEN, KLEIN, NETZ, ROT, SCHNELL, SCHWARZ, SICHER_NETZ, fallen, heraus, klemme, multimeter, netzgeraet, punkt, rund, weg, zahl, zeichen, zug } from './geraete.js';

// ρ in Ω · mm² / m
const STOFF = { konstantan: { name: 'Konstantan', rho: 0.5, farbe: 0xd8bd84 }, eisen: { name: 'Eisen', rho: 0.12, farbe: 0x4d525a }, chromnickel: { name: 'Chromnickel', rho: 1.1, farbe: 0xc3ccd8 } };
const flaeche = d => Math.PI / 4 * d * d;
const X0 = -2.2, X1 = 5.6, ZD = -0.6, NETZ_ORT = [-5.1, 0, -1.4], A_ORT = [-3.4, 0, 2], V_ORT = [1.7, 0, 2.2];

export default {
  titel: 'Einfluss von Dicke und Material',
  frage: ['Welcher Draht leitet den Strom am besten? Untersuche den Einfluss der Dicke.', 'Welcher Draht leitet besser: ein dünner oder ein dicker?'],
  parameter: zufall => ({ U: zufall(0.48, 0.52, 0.01), f: zufall(0.96, 1.04, 0.01) }), // Spannung in V, Schwankung des Materials
  regler: [
    { id: 'd', name: ['Durchmesser d des Drahtes', 'So dick ist der Draht'], einheit: 'mm', min: 0.2, max: 0.7, schritt: 0.1, start: 0.4 },
    { id: 'stoff', ab: 2, name: ['Material des Drahtes', 'Material'], start: 'konstantan', wahl: Object.entries(STOFF).map(([id, s]) => [id, [s.name, s.name]]) },
  ],
  rechne(e, p) {
    const A = flaeche(e.d), R = STOFF[e.stoff].rho * p.f / A;
    return { A, R, U: p.U, I: Math.round(1000 * p.U / R) / 1000 };
  },

  vermutung: {
    frage: ['Du nimmst statt eines dünnen Drahtes einen dicken aus demselben Material. Was passiert mit dem Widerstand?', 'Der Draht wird dicker. Was macht sein Widerstand?'],
    antworten: [['groesser', ['Er wird größer', 'Er wird größer.']], ['gleich', ['Er bleibt gleich', 'Er bleibt gleich.']], ['kleiner', ['Er wird kleiner', 'Er wird kleiner.']]],
  },
  aufbau: {
    plaetze: [{ id: 'halter', name: ['Zwischen den Klemmen', 'Zwischen den Klemmen'] }, { id: 'reihe', name: ['In Reihe zum Draht', 'In Reihe zum Draht'] }, { id: 'parallel', name: ['Parallel zum Draht', 'Parallel zum Draht'] }],
    teile: [{ id: 'volt', name: ['Voltmeter', 'Voltmeter'] }, { id: 'schnur', name: ['Schnur aus Nylon', 'Schnur aus Nylon'], ab: 2 }, { id: 'draht', name: ['Prüfdraht', 'Prüfdraht'] }, { id: 'ampere', name: ['Amperemeter', 'Amperemeter'] }],
    loesung: { halter: 'draht', reihe: 'ampere', parallel: 'volt' },
    fehler: p => (p.parallel === 'ampere' ? SCHNELL : p.halter === 'schnur' ? ['Nylon ist ein Isolator. Zwischen die Klemmen gehört der Draht, den du untersuchen willst.', 'Nylon leitet keinen Strom. Hier brauchst du den Draht.'] : null),
  },

  auftrag: { zeichnen: ['Zeichne, wie der Widerstand R vom Querschnitt A abhängt.', 'Zeichne: Querschnitt A nach rechts, Widerstand R nach oben.'] },
  messen: {
    x: 'd',
    groessen: [
      { id: 'd', aus: 'regler', name: ['Durchmesser', 'Dicke'], kopf: 'd in mm', stellen: 1, grenzen: [0.05, 2] },
      { id: 'U', aus: 'ablesen', name: ['Spannung', 'Spannung'], kopf: 'U in V', stellen: 2, toleranz: 0.005, grenzen: [0.05, 6] },
      { id: 'I', aus: 'ablesen', name: ['Stromstärke', 'Stromstärke'], kopf: 'I in A', stellen: 3, toleranz: { abs: 0.001, rel: 0.01 }, grenzen: [0.005, 3] },
      { id: 'A', aus: 'rechnen', name: ['Querschnitt', 'Querschnitt'], kopf: 'A in mm²', stellen: 3, berechne: w => flaeche(w.d) },
      { id: 'R', aus: 'rechnen', name: ['Widerstand', 'Widerstand'], kopf: 'R in Ω', stellen: 2, berechne: w => w.U / w.I },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [0.2, 0.6], gleich: ['stoff'], gleichText: ['Immer dasselbe Material', 'Das Material blieb gleich'],
    vorschlag: [0.2, 0.3, 0.4, 0.6],
    probe: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map(d => ({ d })),
    anzeigen: z => [{ art: 'digital', name: ['Voltmeter', 'Voltmeter'], wert: z.r.U, stellen: 2, einheit: 'V' }, { art: 'digital', name: ['Amperemeter', 'Amperemeter'], wert: z.r.I, stellen: 3, einheit: 'A' }],
  },
  auswerten: {
    diagramm: { x: 'A', y: 'R', rechts: werte => achse(Math.max(...werte.map(w => w.A)), 'A in mm²'), oben: werte => achse(Math.max(...werte.map(w => w.R)), 'R in Ω'), linie: 'kurve' },
    rechnungen(werte) {
      const duenn = werte[0], dick = werte.at(-1), mm = w => `${zahl(w.d)} mm`, rDick = dick.U / dick.I, mal = duenn.R / dick.R;
      return [
        { id: 'dick', name: [`Widerstand des dicksten Drahtes (${mm(dick)})`, `Widerstand vom dicksten Draht (${mm(dick)})`], einheit: 'Ω', wert: rDick, toleranz: { rel: 0.02 },
          ansatz: { 1: [`R = U : I = ${zahl(dick.U, 2)} V : ${zahl(dick.I, 3)} A`, `Rechne: ${zahl(dick.U, 2)} : ${zahl(dick.I, 3)}`], 2: [`R = U : I, mit U = ${zahl(dick.U, 2)} V und I = ${zahl(dick.I, 3)} A`, `R = U : I. Die Spannung ist ${zahl(dick.U, 2)} V. Die Stromstärke ist ${zahl(dick.I, 3)} A.`], 3: [`U = ${zahl(dick.U, 2)} V, I = ${zahl(dick.I, 3)} A`, `U ist ${zahl(dick.U, 2)} V. I ist ${zahl(dick.I, 3)} A.`] },
          fallen: fallen(rDick, 0.02, [[dick.I / dick.U, ['Du hast Stromstärke durch Spannung geteilt. Es gilt R = U : I.', 'Falsch herum! Rechne Volt durch Ampere.']], [dick.U * dick.I, ['Du hast malgenommen. Es gilt R = U : I.', 'Nicht mal, sondern geteilt: Volt durch Ampere.']]]) },
        { id: 'faktor', name: [`Der dünnste Draht (${mm(duenn)}) hat ${zahl(duenn.R, 2)} Ω. Wie viel Mal so groß ist das wie beim dicksten?`, `Der dünnste Draht (${mm(duenn)}) hat ${zahl(duenn.R, 2)} Ω. Wie viel Mal so viel ist das wie beim dicksten Draht?`], einheit: 'Mal', wert: mal, toleranz: { rel: 0.04 },
          ansatz: { 1: ['Teile den großen Widerstand durch den kleinen.', 'Teile: großer Widerstand durch kleiner Widerstand.'], 2: ['Teile die beiden Widerstände.', 'Teile die 2 Widerstände.'] },
          fallen: fallen(mal, 0.04, [[1 / mal, ['Du hast falsch herum geteilt. Der größere Widerstand kommt zuerst.', 'Falsch herum! Der große Widerstand kommt zuerst.']], [duenn.R - dick.R, ['Du hast abgezogen. Gefragt ist, wie viel Mal so groß er ist.', 'Nicht minus rechnen. Du musst teilen.']]]) },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Wie ändert sich der Widerstand mit dem Querschnitt des Drahtes?', 'Der Draht wird dicker. Was macht der Widerstand?'], r: 'kleiner', t: ['Schau in dein Diagramm: Wo liegen die Punkte bei großem Querschnitt?', 'Schau in dein Diagramm. Geh nach rechts. Liegen die Punkte höher oder tiefer?'],
      a: [['groesser', ['Je größer der Querschnitt, desto größer der Widerstand', 'Dicker Draht: großer Widerstand.']], ['gleich', ['Der Querschnitt hat keinen Einfluss', 'Die Dicke ist egal.']], ['kleiner', ['Je größer der Querschnitt, desto kleiner der Widerstand', 'Dicker Draht: kleiner Widerstand.']]] },
    { id: 'd2', f: ['Warum leitet ein dicker Draht besser als ein dünner aus demselben Material?', 'Warum leitet ein dicker Draht besser?'], r: 'platz', t: ['Stell dir vor, zwei gleiche Drähte liegen nebeneinander. Wie viele Wege hat der Strom?', 'Lege in Gedanken 2 Drähte nebeneinander. Zusammen sind sie ein dicker Draht. Wo fließen die Elektronen?'],
      a: [['platz', ['Im dicken Draht können mehr Elektronen nebeneinander fließen', 'Im dicken Draht fließen mehr Elektronen nebeneinander.']], ['spannung', ['Am dicken Draht liegt eine größere Spannung', 'Der dicke Draht bekommt mehr Spannung.']], ['kurz', ['Der dicke Draht ist kürzer', 'Der dicke Draht ist kürzer.']]] },
    { id: 'd3', f: ['Drei Drähte sind gleich lang und gleich dick. Konstantan hat 2,5 Ω, Eisen 0,6 Ω und Chromnickel 5,6 Ω. Welches Material leitet am besten?', '3 Drähte sind gleich lang und gleich dick. Konstantan: 2,5 Ω. Eisen: 0,6 Ω. Chromnickel: 5,6 Ω. Welches Material leitet am besten?'], r: 'eisen', t: ['Der Widerstand hemmt den Strom. Was bedeutet dann ein kleiner Wert?', 'Der Widerstand bremst den Strom. Was heißt dann eine kleine Zahl?'],
      a: [['chromnickel', ['Chromnickel', 'Chromnickel']], ['eisen', ['Eisen', 'Eisen']], ['alle', ['Alle gleich gut, denn sie sind gleich dick', 'Alle gleich gut. Sie sind gleich dick.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je dicker der Draht, desto …', 'Der Widerstand hängt auch ab von …']],
    2: [['Beschreibe, wie der Widerstand von Dicke und Material abhängt. Belege die Dicke mit zwei deiner Messwerte.', 'Wie hängt der Widerstand von der Dicke ab? Nimm 2 Werte von dir als Beispiel. Was macht das Material?'], []],
    3: [['Ein Verlängerungskabel für starke Geräte hat dickere Adern als ein Lampenkabel. Erkläre das mit deinem Ergebnis. Warum nimmt man außerdem Kupfer und nicht Eisen?', 'Ein Kabel für starke Geräte ist innen dicker als ein Lampenkabel. Warum? Warum ist innen Kupfer und kein Eisen?'], []],
  },
  hilfen: {
    aufbauen: [['Der Strom fließt durch das Amperemeter und durch den Draht. Das Voltmeter bekommt zwei eigene Kabel zu den Enden des Drahtes.', 'Der Strom fließt durch das Amperemeter. Das Voltmeter hat 2 eigene Kabel zum Draht.']],
    messen: [['Stelle eine Dicke ein, lies beide Messgeräte ab und trage U und I ein.', 'Stelle die Dicke ein. Lies Volt und Ampere ab. Schreibe beide Zahlen auf.'], ['Verändere nur die Dicke. Bleibe bei einem Material.', 'Ändere nur die Dicke. Das Material bleibt gleich.']],
    auswerten: [['Der Widerstand ist R = U : I. Teile Volt durch Ampere.', 'Rechne: Volt durch Ampere.'], ['Der Querschnitt A ist die Fläche des Kreises, den man am durchgeschnittenen Draht sieht. Die App berechnet ihn aus dem Durchmesser.', 'A ist die Fläche vom Draht, wenn man ihn durchschneidet. Die App rechnet A aus.']],
  },
  glossar: [
    ['Querschnitt', ['Die Fläche, die man sieht, wenn man den Draht durchschneidet.', 'Schneide den Draht durch. Du siehst einen Kreis. Seine Fläche ist der Querschnitt.'], '<path d="M8 18h62M8 42h62"/><path d="M8 18c-6 6-6 18 0 24"/><ellipse cx="72" cy="30" rx="8" ry="12" fill="#ffc400"/>'],
    ['Widerstand', ['Gibt an, wie stark ein Bauteil den Strom hemmt. Einheit Ohm (Ω).', 'Er bremst den Strom. Man misst ihn in Ohm (Ω).'], '<path d="M4 30h24M72 30h24"/><path d="M28 20h44v20H28z"/>'],
    GLOSSAR.reihe, GLOSSAR.parallel,
  ],
  mappe: {
    weg: ['Ich habe 1 m lange Drähte aus demselben Material, aber mit verschiedener Dicke eingespannt. Mit Voltmeter und Amperemeter habe ich ihren Widerstand bestimmt.', 'Ich habe Drähte eingespannt: dünne und dicke. Alle waren 1 m lang. Ich habe Volt und Ampere gemessen und den Widerstand berechnet.'],
    echt: ['Wir haben 1 m lange Drähte aus demselben Material, aber mit verschiedener Dicke eingespannt. Mit Voltmeter und Amperemeter haben wir ihren Widerstand bestimmt.', 'Wir haben Drähte eingespannt: dünne und dicke. Alle waren 1 m lang. Wir haben Volt und Ampere gemessen und den Widerstand berechnet.'],
    merke: ['Je größer der Querschnitt eines Drahtes ist, desto kleiner ist sein Widerstand: doppelter Querschnitt, halber Widerstand. Auch das Material bestimmt den Widerstand.', 'Ein dicker Draht hat einen kleinen Widerstand. Doppelter Querschnitt: halber Widerstand. Auch das Material ist wichtig.'],
  },

  kamera: { schraeg: [-0.1, 0.82, 15], oben: [0, 0.08, 15], vorn: [0, 1.2, 14.5], ziel: [0.1, 0.3, -0.2] },
  szene(k) {
    k.tisch(13.8, 8.2);
    k.platz('halter', [(X0 + X1) / 2, 0.1, ZD]); k.platz('reihe', A_ORT); k.platz('parallel', V_ORT);
    rund(k, X1 - X0 + 0.9, 1.9, 0.1, 0.08, 0x6f4a26, [(X0 + X1) / 2, 0.05, -1.05], k.szene).rotation.x = -Math.PI / 2;
    k.lineal(100, (X1 - X0) / 100, [X0, 0.115, -1.6], undefined, { tiefe: 0.6 });
    klemme(k, [X0, 0.1, ZD], ROT); klemme(k, [X1, 0.1, ZD], SCHWARZ);
    const netz = netzgeraet(k, k.gruppe(NETZ_ORT));
    const ampere = multimeter(k, k.teil('ampere'), 'A', 'Amperemeter'), volt = multimeter(k, k.teil('volt'), 'V', 'Voltmeter');
    // Prüfdraht und Schnur: zwischen den Klemmen gespannt, an anderen Plätzen aufgewickelt
    const gespannt = {}, rolle = {};
    for (const [id, farbe, r] of [['draht', 0xc9a86a, 1], ['schnur', 0xf4f6fb, 0.05]]) {
      const g = k.teil(id);
      gespannt[id] = k.zylinder(r, X1 - X0, k.mat(farbe, id === 'draht' ? { metalness: 0.2, roughness: 0.4 } : {}), [0, 0.22, 0], g, { liegend: 'x' });
      rolle[id] = k.gruppe([0, 0.08, 0], g);
      for (let i = 0; i < 4; i++) k.ring(0.5 + (i % 2) * 0.05, 0.035, farbe, [0, i * 0.05, 0], rolle[id]).rotation.x = Math.PI / 2;
    }
    const schild = k.schild('', [0, 1.75, 0], { hoehe: 0.42, wohin: k.teil('draht') });
    // Kabel
    const L = [X0, 0.42, ZD], R = [X1, 0.42, ZD];
    weg(k, [R, [X1 + 0.5, 0.2, ZD - 0.4], [6.3, 0.07, -2], [5.4, 0.07, -3.1], [0, 0.07, -3.3], [-5.2, 0.07, -3.1], [-6.5, 0.07, -2.4], [-6.6, 0.07, -0.9], [-6.1, 0.07, 0], ...heraus(NETZ_ORT, -1).reverse()], SCHWARZ);
    const kabel = {
      reihe: [
        weg(k, [...heraus(NETZ_ORT, 1), [-4.5, 0.07, 0.5], [-4.65, 0.07, 1.6], [-4.55, 0.07, 2.9], ...heraus(A_ORT, -1).reverse()], ROT),
        weg(k, [...heraus(A_ORT, 1), [-2.3, 0.07, 2.6], [-2.25, 0.07, 1], [-2.3, 0.2, 0.1], L], ROT),
      ],
      parallel: [
        weg(k, [...heraus(V_ORT, -1), [0.55, 0.07, 3], [0.2, 0.07, 1.6], [-1.3, 0.07, 0.8], [-1.85, 0.2, 0.1], L], GRUEN),
        weg(k, [...heraus(V_ORT, 1), [2.85, 0.07, 3], [3.2, 0.07, 1.6], [4.8, 0.07, 0.8], [5.4, 0.2, 0.1], R], GRUEN),
      ],
    };
    return z => {
      for (const p in kabel) for (const o of kabel[p]) o.visible = ['ampere', 'volt'].includes(z.plaetze[p]);
      for (const id in gespannt) { const da = z.plaetze.halter === id; gespannt[id].visible = da; rolle[id].visible = !da; }
      const s = STOFF[z.e.stoff];
      gespannt.draht.scale.set(z.e.d * 0.19, 1, z.e.d * 0.19);
      gespannt.draht.material.color.set(k.mat(s.farbe).color);
      schild.visible = z.plaetze.halter === 'draht';
      schild.text(`${s.name}, d = ${zahl(z.e.d)} mm`);
      netz.zeige(`${zahl(z.p.U, 2)} V`);
      volt.zeige(z.r ? `${zahl(z.r.U, 2)} V` : '– V');
      ampere.zeige(z.r ? `${zahl(z.r.I, 3)} A` : '– A');
    };
  },
  plan(z) {
    const p = z.plaetze, T = { volt: 'volt', ampere: 'ampere', draht: 'widerstand' }, werte = z.r && !z.skizze;
    let s = zug('M260 60H80V110M80 190V240H200M280 240H460V60H340M150 240V330H200M280 330H330V240') + punkt(150, 240) + punkt(330, 240);
    s += zeichen('quelle', { quelle: 'batterie' }, 300, 60) + text(300, 26, `Netzgerät, ${zahl(z.p.U, 2)} V`, KLEIN) + text(274, 52, '+') + text(328, 52, '−');
    s += zeichen(p.reihe, T, 80, 150, { senkrecht: true }) + zeichen(p.halter, T, 240, 240) + zeichen(p.parallel, T, 240, 330);
    if (z.r) {
      s += text(240, 212, `${STOFF[z.e.stoff].name}, 1 m lang`, KLEIN);
      s += kreis(530, 200, z.e.d * 62, { fill: '#e6d3a3' }) + linie(530 - z.e.d * 62, 200, 530 + z.e.d * 62, 200, { 'stroke-width': 2 }) + text(530, 272, `d = ${zahl(z.e.d)} mm`, KLEIN) + text(530, 296, 'Querschnitt,', KLEIN) + text(530, 316, 'vergrößert', KLEIN);
    }
    if (werte) s += text(110, 156, `I = ${zahl(z.r.I, 3)} A`, { ...KLEIN, 'text-anchor': 'start' }) + text(240, 372, `U = ${zahl(z.r.U, 2)} V`, KLEIN);
    return s;
  },
  status: z => [`${STOFF[z.e.stoff].name}, 1 m lang, d = ${zahl(z.e.d)} mm. Der Draht ist hier dicker gezeichnet als in Wirklichkeit.`, `Der Draht ist ${zahl(z.e.d)} mm dick (im Bild dicker).`],

  echt: {
    messen: { mindest: 3 },
    rechenauftrag: ['Berechne für jeden Draht den Querschnitt A = 0,785 · d · d und den Widerstand R = U : I.', 'Rechne für jeden Draht: A = 0,785 · d · d. Dann R = U : I.'],
  },
  unterlagen: {
    material: [
      { ...NETZ, hinweis: 'Gleichspannung (DC), lässt sich auf etwa 0,5 V einstellen, Strombegrenzung 2 A' },
      { id: 'volt', name: 'Multimeter als Voltmeter', anzahl: 1, hinweis: 'Gleichspannung (DC), Messbereich 2 V' },
      { id: 'ampere', name: 'Multimeter als Amperemeter', anzahl: 1, hinweis: 'Gleichstrom (DC), Messbereich 10 A' },
      { id: 'draehte', name: 'Konstantandrähte, gut 1 m lang, verschieden dick', anzahl: 4, hinweis: 'zum Beispiel 0,2 / 0,3 / 0,5 / 0,7 mm, blank' },
      { id: 'stoffe', name: 'Eisendraht und Chromnickeldraht zum Vergleich', anzahl: 2, hinweis: 'gleich dick wie einer der Konstantandrähte' },
      { id: 'halter', name: 'Isolierstützen mit Klemmen', anzahl: 2 }, { id: 'meterstab', name: 'Meterstab aus Holz', anzahl: 1 }, { id: 'kabel', name: 'Kabel', anzahl: 5 },
    ],
    sicherheit: [...SICHER_NETZ,
      ['Stellt höchstens 0,5 V ein und spannt immer 1 m Draht ein. Kurze Stücke lassen zu viel Strom durch und werden heiß.', 'Nur 0,5 V. Immer 1 m Draht. Kurzer Draht wird heiß!'],
      ['Fasst den Draht nicht an, solange Strom fließt. Achtet auf die Enden: Der dünne Draht kann stechen und zurückfedern.', 'Draht nicht anfassen, wenn Strom fließt. Die Enden können stechen. Passt auf eure Augen auf.']],
    aufbauten: [{ auftrag: ['Spannt den Draht ein und baut eine Schaltung, mit der ihr Spannung und Stromstärke gleichzeitig messt.', 'Spannt den Draht ein. Baut den Stromkreis. Messt Volt und Ampere.'], schritte: [
      ['Schaltet das Netzgerät aus und dreht den Regler auf 0.', 'Netzgerät aus. Regler auf 0.'],
      ['Stellt die Klemmen genau 1 m voneinander entfernt auf und spannt den ersten Draht ein.', 'Die Klemmen stehen 1 m auseinander. Spannt den ersten Draht ein.'],
      ['Baut den Stromkreis: Pluspol, Amperemeter, Draht, Minuspol.', 'Baut den Kreis mit 3 Kabeln: Plus, Amperemeter, Draht, Minus.'],
      ['Schließt das Voltmeter mit zwei Kabeln an die beiden Enden des Drahtes an.', 'Dann das Voltmeter: 2 Kabel an die 2 Enden vom Draht.'],
      ['Stellt das Amperemeter auf 10 A Gleichstrom. Steckt die Kabel in COM und 10 A.', 'Amperemeter: 10 A. Kabel in COM und 10 A.'],
      ['Lasst den Aufbau prüfen. Schaltet erst dann das Netzgerät ein und stellt etwa 0,5 V ein.', 'Zeigt den Aufbau eurer Lehrkraft. Dann Netzgerät an. Dreht auf etwa 0,5 V.'],
    ] }],
    durchfuehrung: [
      ['Lest Voltmeter und Amperemeter gleichzeitig ab und tragt d, U und I sofort ein.', 'Lest beide Geräte ab. Schreibt d, U und I sofort auf.'],
      ['Schaltet das Netzgerät aus, spannt den nächsten Draht ein und messt wieder. Verändert nur die Dicke.', 'Netzgerät aus. Nächster Draht. Netzgerät an. Messen. Ändert nur die Dicke.'],
      ['Vergleicht zum Schluss drei gleich dicke Drähte aus verschiedenem Material. Notiert diese Werte getrennt.', 'Am Ende: 3 Drähte, gleich dick, aber anderes Material. Schreibt diese Werte extra auf.'],
    ],
    fehler: [FEHLER_NULL, FEHLER_AMPERE, FEHLER_MINUS, [['Die Werte schwanken stark.', 'Die Zahlen springen.'], ['Eine Klemme hat keinen guten Kontakt. Setzt sie neu an und wischt den Draht dort ab.', 'Eine Klemme sitzt schlecht. Macht sie neu fest.']]],
    lehrkraft: {
      vorbereitung: [
        'Vorab mit dem dicksten Draht und mit Eisendraht testen: Die Stromstärke muss unter 2 A und unter dem Wert bleiben, den Netzgerät und Messgeräte vertragen. Strombegrenzung am Netzgerät einstellen.',
        'Das Voltmeter direkt am Draht anschließen, nicht am Netzgerät. Sonst messen die Gruppen Kabel und Klemmen mit. Bei dicken Drähten ist das deutlich zu merken.',
        'Lässt sich 0,5 V schlecht einstellen: bei Konstantan ab 0,2 bis 0,5 mm gehen auch 1 V, dann höchstens etwa 0,4 A.',
        'Bei dünnem Draht löst der Messbereich 10 A nur grob auf. Unter 200 mA ist der Messbereich 200 mA genauer, dafür muss umgesteckt werden.',
        'Kupfer nicht verwenden: 1 m mit 0,5 mm Dicke hat weniger als 0,1 Ω, das wäre fast ein Kurzschluss.',
      ],
      tabelle: { kopf: ['1 m Draht, 0,5 V', '0,2 mm', '0,5 mm', '0,7 mm'], zeilen: ['chromnickel', 'konstantan', 'eisen'].map(id => [STOFF[id].name, ...[0.2, 0.5, 0.7].map(d => { const R = STOFF[id].rho / flaeche(d); return `${zahl(R, R < 10 ? 1 : 0)} Ω, ${zahl(0.5 / R, 2)} A`; })]) },
      erwartung: ['R ist umgekehrt proportional zum Querschnitt A: doppelter Querschnitt, halber Widerstand. Beim doppelten Durchmesser ist es nur noch ein Viertel.', 'Die Simulation rechnet mit 0,5 (Konstantan), 0,12 (Eisen) und 1,1 (Chromnickel) Ω · mm² / m. Eisendraht streut je nach Legierung stark.'],
      typisch: ['Durchmesser und Querschnitt werden verwechselt.', 'Ein großer Widerstand wird mit „leitet gut“ gleichgesetzt.', 'Vorstellung, der Strom fließe nur an der Oberfläche des Drahtes.'],
    },
  },
};
