// Parallelschaltung: zwei Widerstände an derselben Spannung. I1 = U / R1, I2 = U / R2, I = I1 + I2.
// Vereinfacht: Messgeräte und Kabel sind ideal, das Netzgerät hält die eingestellte Spannung genau, keine Toleranz der Widerstände.
import { text } from '../../zeichnen.js';
import { FEHLER_MINUS, FEHLER_NULL, GLOSSAR, KLEIN, NETZ, ROT, SCHWARZ, SICHER_NETZ, fallen, heraus, klemme, multimeter, netzgeraet, punkt, weg, widerstand, zahl, zeichen, zug } from '../drahtdicke/geraete.js';

const PAARE = [[150, 330], [220, 470], [150, 470], [180, 330], [220, 330]]; // Ω
const NETZ_ORT = [-5.1, 0, -2.4], ORT = { haupt: [-4.4, 0, 1.6], zweig1: [-0.6, 0, -2.4], zweig2: [-0.6, 0, 1.9] }, XR = 2.9, Z1 = -1.4, Z2 = 1.9, KL = [-2.4, 0, -0.3], KR = [5.5, 0, -0.3];
const AMPERE = ['ampere1', 'ampere2', 'ampere3'];

export default {
  titel: 'Parallelschaltung messen',
  frage: ['Wie teilt sich der Strom auf, wenn zwei Widerstände parallel geschaltet sind?', 'Zwei Widerstände liegen nebeneinander. Wie teilt sich der Strom auf?'],
  parameter(zufall) { const [R1, R2] = PAARE[Math.floor(zufall(0, PAARE.length))]; return { R1, R2 }; },
  regler: [{ id: 'U', name: ['Spannung U am Netzgerät', 'Spannung am Netzgerät'], einheit: 'V', min: 2, max: 10, schritt: 1, start: 3 }],
  rechne(e, p) {
    const I1 = Math.round(1e4 * e.U / p.R1) / 10, I2 = Math.round(1e4 * e.U / p.R2) / 10;
    return { I1, I2, I: Math.round(10 * (I1 + I2)) / 10 };
  },

  vermutung: {
    frage: ['Ein kleiner und ein großer Widerstand liegen parallel. Durch welchen fließt mehr Strom?', 'Ein kleiner und ein großer Widerstand liegen nebeneinander. Wo fließt mehr Strom?'],
    antworten: [['gross', ['Durch den großen Widerstand', 'Durch den großen.']], ['klein', ['Durch den kleinen Widerstand', 'Durch den kleinen.']], ['gleich', ['Durch beide gleich viel', 'Durch beide gleich viel.']]],
  },
  aufbau: {
    plaetze: [{ id: 'haupt', name: ['In der Hauptleitung', 'In der Hauptleitung'] }, { id: 'zweig1', name: ['Im Zweig von R₁', 'Im Weg von R₁'] }, { id: 'zweig2', name: ['Im Zweig von R₂', 'Im Weg von R₂'] }],
    teile: [{ id: 'ampere1', name: ['Amperemeter 1', 'Amperemeter 1'] }, { id: 'volt', name: ['Voltmeter', 'Voltmeter'] }, { id: 'ampere2', name: ['Amperemeter 2', 'Amperemeter 2'] }, { id: 'ampere3', name: ['Amperemeter 3', 'Amperemeter 3'] }],
    loesung: { haupt: AMPERE, zweig1: AMPERE, zweig2: AMPERE },
    fehler: p => (Object.values(p).includes('volt') ? ['Das Voltmeter lässt fast keinen Strom durch. In den Weg des Stroms gehört ein Amperemeter.', 'Das Voltmeter lässt fast keinen Strom durch. Nimm hier ein Amperemeter.'] : null),
  },

  messen: {
    x: 'U',
    groessen: [
      { id: 'U', aus: 'regler', name: ['Spannung am Netzgerät', 'Spannung am Netzgerät'], kopf: 'U in V', stellen: 0, grenzen: [0.5, 15] },
      { id: 'I1', aus: 'ablesen', name: ['Strom durch R₁', 'Strom durch R₁'], kopf: 'I₁ in mA', stellen: 1, toleranz: 0.1, grenzen: [0.1, 200] },
      { id: 'I2', aus: 'ablesen', name: ['Strom durch R₂', 'Strom durch R₂'], kopf: 'I₂ in mA', stellen: 1, toleranz: 0.1, grenzen: [0.1, 200] },
      { id: 'I', aus: 'ablesen', name: ['Strom in der Hauptleitung', 'Strom in der Hauptleitung'], kopf: 'I in mA', stellen: 1, toleranz: 0.1, grenzen: [0.1, 400] },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [4, 8], vorschlag: [2, 4, 6, 10],
    probe: [2, 4, 5, 6, 8, 10].map(U => ({ U })),
    anzeigen: z => [['I1', ['Amperemeter bei R₁', 'Amperemeter bei R₁']], ['I2', ['Amperemeter bei R₂', 'Amperemeter bei R₂']], ['I', ['Amperemeter in der Hauptleitung', 'Amperemeter Hauptleitung']]].map(([id, name]) => ({ art: 'digital', name, wert: z.r[id], stellen: 1, einheit: 'mA' })),
  },
  auswerten: {
    rechnungen(werte) {
      const w = werte.at(-1), a = zahl(w.I1), b = zahl(w.I2), U = String(w.U).replace('.', ','), bei = `bei U = ${U} V`, summe = w.I1 + w.I2, mal = w.I1 / w.I2, R = w.U / (w.I / 1000);
      return [
        { id: 'summe', name: [`Ströme in beiden Zweigen zusammen, ${bei}`, `I₁ und I₂ zusammen, ${bei}`], einheit: 'mA', wert: summe, toleranz: 0.2,
          ansatz: { 1: [`I₁ + I₂ = ${a} mA + ${b} mA`, `Rechne: ${a} + ${b}`], 2: [`I₁ = ${a} mA, I₂ = ${b} mA`, `I₁ ist ${a} mA. I₂ ist ${b} mA.`] },
          fallen: fallen(summe, 0.03, [[Math.abs(w.I1 - w.I2), ['Du hast abgezogen. Gesucht ist die Summe.', 'Nicht minus. Rechne plus.']], [w.I1 * w.I2, ['Du hast malgenommen. Gesucht ist die Summe.', 'Nicht mal. Rechne plus.']]]) },
        { id: 'mal', name: [`I₁ ist wie viel Mal so groß wie I₂, ${bei}?`, `I₁ ist wie viel Mal so groß wie I₂, ${bei}?`], einheit: 'Mal', wert: mal, toleranz: { rel: 0.03 },
          ansatz: { 1: [`I₁ : I₂ = ${a} mA : ${b} mA`, `Rechne: ${a} : ${b}`], 2: ['Teile I₁ durch I₂.', 'Teile I₁ durch I₂.'] },
          fallen: fallen(mal, 0.03, [[1 / mal, ['Du hast falsch herum geteilt. Rechne I₁ : I₂.', 'Falsch herum! I₁ kommt zuerst.']], [w.I1 - w.I2, ['Du hast abgezogen. Gefragt ist, wie viel Mal so groß I₁ ist.', 'Nicht minus. Du musst teilen.']]]) },
        { id: 'rges', ab: 2, name: [`Gesamtwiderstand der Schaltung, ${bei}`, `Widerstand von beiden zusammen, ${bei}`], einheit: 'Ω', wert: R, toleranz: { rel: 0.02 },
          ansatz: { 2: [`R = U : I, mit I = ${zahl(w.I)} mA = ${zahl(w.I / 1000, 4)} A`, `R = U : I. Die Stromstärke in der Hauptleitung ist ${zahl(w.I)} mA. Das sind ${zahl(w.I / 1000, 4)} A.`], 3: [`I = ${zahl(w.I)} mA in der Hauptleitung. Achte auf die Einheit.`, `I ist ${zahl(w.I)} mA in der Hauptleitung. Achte auf die Einheit.`] },
          fallen: fallen(R, 0.02, [[w.U / w.I, ['Du hast mA eingesetzt. Rechne zuerst in Ampere um: 1000 mA = 1 A.', 'Mache aus mA zuerst A. 1000 mA sind 1 A.']], [w.I / 1000 / w.U, ['Du hast falsch herum geteilt. Es gilt R = U : I.', 'Falsch herum! Rechne Volt durch Ampere.']]]) },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Welche Regel gilt für die Stromstärken in der Parallelschaltung?', 'Was stimmt für die Ströme?'], r: 'summe', t: ['Vergleiche I₁ + I₂ mit der Stromstärke in der Hauptleitung.', 'Rechne I₁ plus I₂. Vergleiche mit der Hauptleitung.'],
      a: [['ueberall', ['Die Stromstärke ist überall gleich groß', 'Der Strom ist überall gleich.']], ['summe', ['Die Zweigströme ergeben zusammen den Strom in der Hauptleitung', 'I₁ und I₂ sind zusammen so groß wie I.']], ['halb', ['In jedem Zweig fließt genau die Hälfte', 'In jedem Weg fließt genau die Hälfte.']]] },
    { id: 'd2', f: ['Durch welchen der beiden Widerstände fließt der größere Strom?', 'Wo fließt mehr Strom?'], r: 'klein', t: ['Lies ab, wie viel Ohm R₁ und R₂ haben, und vergleiche mit I₁ und I₂.', 'Wie viel Ohm hat R₁? Wie viel hat R₂? Vergleiche mit den Strömen.'],
      a: [['klein', ['Durch den kleineren Widerstand', 'Durch den kleineren Widerstand.']], ['gross', ['Durch den größeren Widerstand', 'Durch den größeren Widerstand.']], ['nah', ['Durch den, der näher am Netzgerät liegt', 'Durch den nahen Widerstand.']]] },
    { id: 'd3', f: ['Du schaltest einen dritten Widerstand parallel dazu. Was passiert mit dem Strom in der Hauptleitung?', 'Ein dritter Widerstand kommt parallel dazu. Was macht der Strom in der Hauptleitung?'], r: 'mehr', t: ['Der dritte Widerstand ist ein weiterer Weg für den Strom. Die Spannung bleibt gleich.', 'Jetzt gibt es 3 Wege für den Strom. Die Spannung bleibt gleich.'],
      a: [['weniger', ['Er wird kleiner, denn es gibt mehr Widerstände', 'Er wird kleiner.']], ['gleich', ['Er bleibt gleich und teilt sich nur anders auf', 'Er bleibt gleich.']], ['mehr', ['Er wird größer, denn ein weiterer Zweigstrom kommt dazu', 'Er wird größer. Ein Weg kommt dazu.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['In der Hauptleitung fließt …', 'Durch den kleineren Widerstand …']],
    2: [['Beschreibe die Regel für die Stromstärken in der Parallelschaltung. Belege sie mit deinen Messwerten.', 'Was gilt für die Ströme? Nimm Zahlen von dir als Beispiel.'], []],
    3: [['An einer Steckdosenleiste hängen Wasserkocher, Toaster und Heizlüfter gleichzeitig. Erkläre mit deinem Ergebnis, warum das gefährlich werden kann.', 'An einer Steckdosenleiste hängen Wasserkocher, Toaster und Heizlüfter. Alle sind an. Warum ist das gefährlich? Denke an den Strom.'], []],
  },
  hilfen: {
    aufbauen: [['Alle drei Geräte messen, wie viel Strom an ihrer Stelle fließt. Welches Messgerät misst die Stromstärke?', 'Du misst 3 Mal Strom. Welches Gerät misst Strom?']],
    messen: [['Stelle eine Spannung ein, lies alle drei Amperemeter ab und trage die Werte ein. Nimm danach eine andere Spannung.', 'Stelle die Spannung ein. Lies alle 3 Geräte ab. Schreibe die Zahlen auf.'], ['Die Schilder sagen dir, welches Amperemeter wo sitzt: bei R₁, bei R₂ oder in der Hauptleitung.', 'Über jeder Anzeige steht der Ort. Lies die Namen.']],
    auswerten: [['Zähle die beiden Zweigströme zusammen und vergleiche mit I.', 'Rechne I₁ plus I₂. Vergleiche mit I.'], ['1000 mA sind 1 A. Teile mA durch 1000, bevor du R = U : I rechnest.', '1000 mA sind 1 A. Teile zuerst durch 1000.']],
  },
  glossar: [
    GLOSSAR.parallel, GLOSSAR.ampere,
    ['Hauptleitung', ['Der gemeinsame Teil des Stromkreises, bevor sich der Strom verzweigt.', 'Hier fließt der ganze Strom. Danach gibt es 2 Wege.'], '<path d="M6 30h38" stroke="#c01530" stroke-width="7"/><path d="M44 30V12h48M44 30v18h48"/>'],
    ['Zweig', ['Einer der Wege, auf die sich der Strom verteilt.', 'Ein Weg von mehreren.'], '<path d="M6 30h38M44 30v18h48"/><path d="M44 30V12h48" stroke="#c01530" stroke-width="7"/>'],
  ],
  mappe: {
    weg: ['Ich habe zwei Widerstände parallel an ein Netzgerät angeschlossen. Bei verschiedenen Spannungen habe ich die Stromstärke in jedem Zweig und in der Hauptleitung gemessen.', 'Ich habe 2 Widerstände parallel angeschlossen. Ich habe den Strom an 3 Stellen gemessen: bei R₁, bei R₂ und in der Hauptleitung.'],
    echt: ['Wir haben zwei Widerstände parallel an ein Netzgerät angeschlossen. Bei verschiedenen Spannungen haben wir die Stromstärke in jedem Zweig und in der Hauptleitung gemessen.', 'Wir haben 2 Widerstände parallel angeschlossen. Wir haben den Strom an 3 Stellen gemessen: bei R₁, bei R₂ und in der Hauptleitung.'],
    merke: ['In der Parallelschaltung liegt an jedem Zweig dieselbe Spannung. Die Zweigströme ergeben zusammen den Gesamtstrom: I₁ + I₂ = I. Durch den kleineren Widerstand fließt der größere Strom.', 'Parallelschaltung: Jeder Weg hat die gleiche Spannung. Der Strom teilt sich auf: I₁ + I₂ = I. Durch den kleineren Widerstand fließt mehr Strom.'],
  },

  kamera: { schraeg: [-0.1, 0.8, 16.2], oben: [0, 0.08, 15.5], vorn: [0, 1.2, 15], ziel: [0, 0.3, -0.7] },
  szene(k) {
    k.tisch(13.8, 8.8);
    for (const p in ORT) k.platz(p, ORT[p]);
    const netz = netzgeraet(k, k.gruppe(NETZ_ORT)), R1 = widerstand(k, [XR, 0, Z1], 'R₁'), R2 = widerstand(k, [XR, 0, Z2], 'R₂');
    klemme(k, KL, ROT); klemme(k, KR, SCHWARZ);
    const geraet = Object.fromEntries(AMPERE.map((id, i) => [id, multimeter(k, k.teil(id), 'A', `Amperemeter ${i + 1}`)]));
    multimeter(k, k.teil('volt'), 'V', 'Voltmeter').zeige('– V');
    const l = [KL[0], 0.35, KL[2]], r = [KR[0], 0.35, KR[2]], an = (s, z) => [XR + s * 0.65, 0.4, z];
    weg(k, [an(1, Z1), [4.3, 0.1, -1.2], [4.9, 0.1, -0.7], r], SCHWARZ); weg(k, [an(1, Z2), [4.3, 0.1, 1.8], [5.3, 0.1, 0.9], r], SCHWARZ);
    weg(k, [r, [6.2, 0.1, -0.8], [6.4, 0.07, -2.2], [6.1, 0.07, -3.8], [4.5, 0.07, -4.1], [-3, 0.07, -4.1], [-5.8, 0.07, -3.9], [-6.55, 0.07, -3.1], [-6.55, 0.07, -1.8], [-6.05, 0.07, -1], ...heraus(NETZ_ORT, -1).reverse()], SCHWARZ);
    const kabel = {
      haupt: [weg(k, [...heraus(NETZ_ORT, 1), [-4.9, 0.07, -0.6], [-5.6, 0.07, 0.3], [-5.7, 0.07, 1.9], ...heraus(ORT.haupt, -1).reverse()], ROT), weg(k, [...heraus(ORT.haupt, 1), [-3.25, 0.07, 2.3], [-3, 0.07, 1.1], [-2.7, 0.1, 0.1], l], ROT)],
      zweig1: [weg(k, [l, [-2, 0.1, -0.75], ...heraus(ORT.zweig1, -1).reverse()], ROT), weg(k, [...heraus(ORT.zweig1, 1), [0.9, 0.07, -1.1], [1.7, 0.12, -1.35], an(-1, Z1)], ROT)],
      zweig2: [weg(k, [l, [-2.1, 0.1, 0.3], [-1.85, 0.07, 1.4], [-1.75, 0.07, 2.6], ...heraus(ORT.zweig2, -1).reverse()], ROT), weg(k, [...heraus(ORT.zweig2, 1), [0.7, 0.07, 2.7], [1.6, 0.12, 2.1], an(-1, Z2)], ROT)],
    };
    return z => {
      for (const p in kabel) for (const o of kabel[p]) o.visible = !!z.plaetze[p];
      R1.wert(z.p.R1); R2.wert(z.p.R2);
      netz.zeige(z.r ? `${zahl(z.e.U)} V` : '– V');
      for (const id of AMPERE) geraet[id].zeige(z.r ? `${zahl({ haupt: z.r.I, zweig1: z.r.I1, zweig2: z.r.I2 }[Object.keys(ORT).find(p => z.plaetze[p] === id)])} mA` : '– mA');
    };
  },
  plan(z) {
    const p = z.plaetze, T = { ampere1: 'ampere', ampere2: 'ampere', ampere3: 'ampere', volt: 'volt' }, werte = z.r && !z.skizze;
    let s = zug('M260 60H60V110M60 190V245H150M340 60H550V245H500M150 170V320M500 170V320') + punkt(150, 245) + punkt(500, 245) + zeichen('quelle', { quelle: 'batterie' }, 300, 60) + text(300, 26, z.r ? `Netzgerät, U = ${zahl(z.e.U)} V` : 'Netzgerät', KLEIN) + text(274, 52, '+') + text(328, 52, '−') + zeichen(p.haupt, T, 60, 150, { senkrecht: true });
    for (const [y, name, platz, wort] of [[170, `R₁ = ${z.p.R1} Ω`, p.zweig1, z.r && `I₁ = ${zahl(z.r.I1)} mA`], [320, `R₂ = ${z.p.R2} Ω`, p.zweig2, z.r && `I₂ = ${zahl(z.r.I2)} mA`]]) {
      s += zug(`M150 ${y}H200M280 ${y}H360M440 ${y}H500`) + zeichen(platz, T, 240, y) + zeichen('r', { r: 'widerstand' }, 400, y) + text(400, y - 24, name, KLEIN);
      if (werte) s += text(240, y + 42, wort, KLEIN);
    }
    return werte ? s + text(90, 130, `I = ${zahl(z.r.I)} mA`, { ...KLEIN, 'text-anchor': 'start' }) : s;
  },
  status: z => [`${z.e.U} V am Netzgerät. Lies die drei Amperemeter ab.`, `Netzgerät: ${z.e.U} V. Lies die 3 Geräte ab.`],

  echt: {
    messen: { mindest: 4 },
    rechenauftrag: ['Berechne für zwei Messungen I₁ + I₂ und vergleiche mit I.', 'Rechne für 2 Messungen: I₁ plus I₂. Vergleiche mit I.'],
  },
  unterlagen: {
    material: [{ ...NETZ, hinweis: 'Gleichspannung (DC), 0 bis 10 V, mit Spannungsanzeige' },
      { id: 'ampere', name: 'Multimeter als Amperemeter', anzahl: 3, hinweis: 'Gleichstrom (DC), Messbereich 200 mA. Mit nur einem Gerät nacheinander messen' },
      { id: 'widerstand', name: 'verschiedene Widerstände, zum Beispiel 150 Ω und 330 Ω', anzahl: 2, hinweis: 'mindestens 1 W belastbar' }, { id: 'kabel', name: 'Kabel', anzahl: 8 }],
    sicherheit: [...SICHER_NETZ, ['Stellt höchstens 10 V ein. Die Widerstände können heiß werden, fasst sie während der Messung nicht an.', 'Höchstens 10 V. Die Widerstände können heiß werden. Nicht anfassen!']],
    aufbauten: [{ auftrag: ['Schaltet zwei Widerstände parallel und messt den Strom in jedem Zweig und in der Hauptleitung.', 'Baut 2 Widerstände parallel. Messt den Strom an 3 Stellen.'], schritte: [
      ['Schaltet das Netzgerät aus und dreht den Regler auf 0.', 'Netzgerät aus. Regler auf 0.'],
      ['Baut den ersten Zweig: Verzweigung links, Amperemeter, R₁, Verzweigung rechts.', 'Baut den ersten Weg: Amperemeter, dann R₁.'],
      ['Baut den zweiten Zweig genauso mit einem Amperemeter und R₂ zwischen dieselben Verzweigungen.', 'Baut den zweiten Weg genauso: Amperemeter, dann R₂.'],
      ['Verbindet den Pluspol über das dritte Amperemeter mit der linken Verzweigung und die rechte Verzweigung mit dem Minuspol.', 'Plus geht zum dritten Amperemeter und dann nach links zu den 2 Wegen. Rechts geht ein Kabel zu Minus.'],
      ['Stellt alle Amperemeter auf 200 mA Gleichstrom. Steckt die Kabel in COM und mA.', 'Alle Amperemeter: 200 mA. Kabel in COM und mA.'],
      ['Lasst den Aufbau prüfen. Schaltet erst dann das Netzgerät ein.', 'Zeigt den Aufbau eurer Lehrkraft. Dann Netzgerät an.'],
    ] }],
    durchfuehrung: [
      ['Stellt nacheinander mindestens vier Spannungen ein, zum Beispiel 2, 4, 6 und 10 V. Lest jedes Mal alle drei Amperemeter ab.', 'Stellt 2, 4, 6 und 10 V ein. Lest jedes Mal alle 3 Geräte ab.'],
      ['Tragt U, I₁, I₂ und I sofort ein. Prüft dabei, welches Gerät an welcher Stelle sitzt.', 'Schreibt U, I₁, I₂ und I sofort auf. Welches Gerät ist wo?'],
      ['Dreht am Ende auf 0 zurück und schaltet das Netzgerät aus.', 'Am Ende: Regler auf 0. Netzgerät aus.'],
    ],
    fehler: [FEHLER_NULL, FEHLER_MINUS,
      [['Nur ein Amperemeter zeigt 0.', 'Nur ein Gerät zeigt 0.'], ['In diesem Zweig ist eine Verbindung offen, oder die Sicherung des Messgeräts ist defekt. Netzgerät ausschalten und prüfen.', 'In diesem Weg ist etwas offen. Netzgerät aus. Prüft die Kabel. Sonst: Bescheid sagen.']],
      [['I₁ und I₂ ergeben zusammen nicht genau I.', 'I₁ plus I₂ ist nicht genau I.'], ['Kleine Abweichungen kommen von den Messgeräten. Stellt alle auf denselben Messbereich.', 'Kleine Unterschiede sind normal. Stellt alle Geräte gleich ein.']]],
    lehrkraft: {
      vorbereitung: ['Widerstände vorher nachmessen. Übliche Toleranz ist 5 %.', 'Belastung prüfen: P = U² : R. Bei 150 Ω und 10 V sind es 0,67 W. Kleine Bauteile mit 0,25 W sind dafür zu schwach.', 'Mit nur einem Amperemeter messen die Gruppen nacheinander an den drei Stellen, vor jedem Umstecken Netzgerät aus.', 'Sicherungen der Amperemeter prüfen und Ersatz bereitlegen.'],
      tabelle: { kopf: ['R₁ und R₂', 'I₁ bei 6 V', 'I₂', 'I'], zeilen: PAARE.map(([a, b]) => [`${a} Ω und ${b} Ω`, ...[6 / a, 6 / b, 6 / a + 6 / b].map(I => `${zahl(1000 * I)} mA`)]) },
      erwartung: ['I₁ + I₂ = I, und I₁ : I₂ = R₂ : R₁. Der Gesamtwiderstand ist kleiner als der kleinste Einzelwiderstand.', 'Echte Amperemeter haben selbst einige Ohm Widerstand. Die Ströme sind deshalb bis zu etwa 5 % kleiner als berechnet.'],
      typisch: ['Vorstellung, das Netzgerät liefere immer denselben Strom.', 'Vorstellung, der Strom teile sich immer genau zur Hälfte.', 'mA nicht in A umgerechnet: R ist dann um den Faktor 1000 zu klein.'],
    },
  },
};
