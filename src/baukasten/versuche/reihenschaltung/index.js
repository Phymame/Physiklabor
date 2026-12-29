// Reihenschaltung: zwei Widerstände an einem Netzgerät. I = U / (R1 + R2), U1 = R1 · I, U2 = R2 · I.
// Vereinfacht: Messgeräte und Kabel sind ideal, das Netzgerät hält die eingestellte Spannung genau, keine Toleranz der Widerstände.
import { achse } from '../../rechnen.js';
import { text } from '../../zeichnen.js';
import { FEHLER_AMPERE, FEHLER_MINUS, FEHLER_NULL, GLOSSAR, GRUEN, KLEIN, NETZ, ROT, SCHNELL, SCHWARZ, SICHER_NETZ, fallen, heraus, multimeter, netzgeraet, punkt, thermometer, weg, widerstand, zahl, zeichen, zug } from '../drahtdicke/geraete.js';

const PAARE = [[100, 220], [120, 270], [100, 330], [150, 330], [120, 220]]; // Ω
const ORT = { vor: ['vor R₁', 'vor R₁'], zwischen: ['zwischen R₁ und R₂', 'zwischen R₁ und R₂'], nach: ['hinter R₂', 'hinter R₂'] };
const NETZ_ORT = [-5.1, 0, -2.2], ZL = -0.4, X1 = -0.9, X2 = 2.7, A_ORT = { vor: [-2.7, 0, -2.5], zwischen: [0.9, 0, -2.5], nach: [4.7, 0, -2.5] }, V1_ORT = [X1, 0, 2.3], V2_ORT = [X2, 0, 2.3];

export default {
  titel: 'Reihenschaltung messen',
  frage: ['Wie teilt sich die Spannung auf, wenn zwei Widerstände in Reihe geschaltet sind?', 'Zwei Widerstände liegen hintereinander. Wie teilt sich die Spannung auf?'],
  parameter(zufall) { const [R1, R2] = PAARE[Math.floor(zufall(0, PAARE.length))]; return { R1, R2 }; },
  regler: [
    { id: 'U', name: ['Spannung U am Netzgerät', 'Spannung am Netzgerät'], einheit: 'V', min: 2, max: 12, schritt: 1, start: 3 },
    { id: 'ort', name: ['Wo sitzt das Amperemeter?', 'Wo ist das Amperemeter?'], start: 'vor', wahl: Object.entries(ORT) },
  ],
  rechne(e, p) {
    const I = e.U / (p.R1 + p.R2), U1 = Math.round(100 * I * p.R1) / 100;
    return { U1, U2: Math.round(100 * (e.U - U1)) / 100, I: Math.round(1e4 * I) / 10 };
  },

  vermutung: {
    frage: ['Zwei verschieden große Widerstände liegen in Reihe an 6 V. Welche Spannung misst man an jedem?', '2 verschiedene Widerstände liegen in Reihe an 6 V. Wie viel Volt hat jeder?'],
    antworten: [['alle', ['An jedem Widerstand 6 V', 'Jeder hat 6 V.']], ['teil', ['An beiden zusammen 6 V, aber verschieden viel', 'Beide zusammen haben 6 V. Einer hat mehr.']], ['halb', ['An jedem Widerstand genau 3 V', 'Jeder hat genau 3 V.']]],
  },
  aufbau: {
    plaetze: [{ id: 'reihe', name: ['In Reihe zu R₁ und R₂', 'In Reihe'] }, { id: 'par1', name: ['Parallel zu R₁', 'Parallel zu R₁'] }, { id: 'par2', name: ['Parallel zu R₂', 'Parallel zu R₂'] }],
    teile: [{ id: 'volt1', name: ['Voltmeter 1', 'Voltmeter 1'] }, { id: 'ampere', name: ['Amperemeter', 'Amperemeter'] }, { id: 'thermo', name: ['Thermometer', 'Thermometer'], ab: 2 }, { id: 'volt2', name: ['Voltmeter 2', 'Voltmeter 2'] }],
    loesung: { reihe: 'ampere', par1: ['volt1', 'volt2'], par2: ['volt1', 'volt2'] },
    fehler: p => ([p.par1, p.par2].includes('ampere') ? SCHNELL : null),
  },

  auftrag: { zeichnen: ['Zeichne, wie die Teilspannung U₂ von der Spannung U am Netzgerät abhängt.', 'Zeichne: Spannung U nach rechts, Spannung U₂ nach oben.'] },
  messen: {
    x: 'U',
    groessen: [
      { id: 'U', aus: 'regler', name: ['Spannung am Netzgerät', 'Spannung am Netzgerät'], kopf: 'U in V', stellen: 0, grenzen: [0.5, 15] },
      { id: 'U1', aus: 'ablesen', name: ['Spannung an R₁', 'Spannung an R₁'], kopf: 'U₁ in V', stellen: 2, toleranz: 0.02, grenzen: [0.01, 15] },
      { id: 'U2', aus: 'ablesen', name: ['Spannung an R₂', 'Spannung an R₂'], kopf: 'U₂ in V', stellen: 2, toleranz: 0.02, grenzen: [0.01, 15] },
      { id: 'I', aus: 'ablesen', name: ['Stromstärke', 'Stromstärke'], kopf: 'I in mA', stellen: 1, toleranz: 0.1, grenzen: [0.1, 200] },
      { id: 'ort', aus: 'regler', name: ['Ort des Amperemeters', 'Ort vom Amperemeter'], kopf: 'A sitzt' },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [4, 10], vorschlag: [3, 6, 9, 12],
    ziele: werte => [[new Set(werte.map(w => w.ort)).size > 1, ['Amperemeter an mindestens zwei Stellen eingesetzt', 'Das Amperemeter war an 2 Stellen oder mehr']]],
    probe: [{ U: 3, ort: 'vor' }, { U: 6, ort: 'vor' }, { U: 9, ort: 'zwischen' }, { U: 12, ort: 'nach' }, { U: 4, ort: 'vor' }, { U: 10, ort: 'zwischen' }],
    anzeigen: z => [{ art: 'digital', name: ['Voltmeter an R₁', 'Voltmeter an R₁'], wert: z.r.U1, stellen: 2, einheit: 'V' }, { art: 'digital', name: ['Voltmeter an R₂', 'Voltmeter an R₂'], wert: z.r.U2, stellen: 2, einheit: 'V' }, { art: 'digital', name: ['Amperemeter', 'Amperemeter'], wert: z.r.I, stellen: 1, einheit: 'mA' }],
  },
  auswerten: {
    diagramm: { x: 'U', y: 'U2', rechts: { ende: 14, schritt: 1 }, oben: werte => achse(Math.max(...werte.map(w => w.U2)), 'U₂ in V'), linie: 'ursprung' },
    rechnungen(werte) {
      const w = werte.at(-1), a = zahl(w.U1, 2), b = zahl(w.U2, 2), bei = `bei U = ${String(w.U).replace('.', ',')} V`, summe = w.U1 + w.U2, mal = w.U2 / w.U1, R = w.U / (w.I / 1000);
      return [
        { id: 'summe', name: [`Beide Teilspannungen zusammen, ${bei}`, `U₁ und U₂ zusammen, ${bei}`], einheit: 'V', wert: summe, toleranz: 0.02,
          ansatz: { 1: [`U₁ + U₂ = ${a} V + ${b} V`, `Rechne: ${a} + ${b}`], 2: [`U₁ = ${a} V, U₂ = ${b} V`, `U₁ ist ${a} V. U₂ ist ${b} V.`] },
          fallen: fallen(summe, 0.03, [[Math.abs(w.U2 - w.U1), ['Du hast abgezogen. Gesucht ist die Summe.', 'Nicht minus. Rechne plus.']], [w.U1 * w.U2, ['Du hast malgenommen. Gesucht ist die Summe.', 'Nicht mal. Rechne plus.']]]) },
        { id: 'mal', name: [`U₂ ist wie viel Mal so groß wie U₁, ${bei}?`, `U₂ ist wie viel Mal so groß wie U₁, ${bei}?`], einheit: 'Mal', wert: mal, toleranz: { rel: 0.03 },
          ansatz: { 1: [`U₂ : U₁ = ${b} V : ${a} V`, `Rechne: ${b} : ${a}`], 2: ['Teile U₂ durch U₁.', 'Teile U₂ durch U₁.'] },
          fallen: fallen(mal, 0.03, [[1 / mal, ['Du hast falsch herum geteilt. Rechne U₂ : U₁.', 'Falsch herum! U₂ kommt zuerst.']], [w.U2 - w.U1, ['Du hast abgezogen. Gefragt ist, wie viel Mal so groß U₂ ist.', 'Nicht minus. Du musst teilen.']]]) },
        { id: 'rges', ab: 2, name: [`Gesamtwiderstand der Schaltung, ${bei}`, `Widerstand von beiden zusammen, ${bei}`], einheit: 'Ω', wert: R, toleranz: { rel: 0.02 },
          ansatz: { 2: [`R = U : I, mit I = ${zahl(w.I)} mA = ${zahl(w.I / 1000, 4)} A`, `R = U : I. Die Stromstärke ist ${zahl(w.I)} mA. Das sind ${zahl(w.I / 1000, 4)} A.`], 3: [`I = ${zahl(w.I)} mA. Achte auf die Einheit.`, `I ist ${zahl(w.I)} mA. Achte auf die Einheit.`] },
          fallen: fallen(R, 0.02, [[w.U / w.I, ['Du hast mA eingesetzt. Rechne zuerst in Ampere um: 1000 mA = 1 A.', 'Mache aus mA zuerst A. 1000 mA sind 1 A.']], [w.I / 1000 / w.U, ['Du hast falsch herum geteilt. Es gilt R = U : I.', 'Falsch herum! Rechne Volt durch Ampere.']]]) },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Welche Regel gilt für die Spannungen in der Reihenschaltung?', 'Was stimmt für die Spannungen?'], r: 'summe', t: ['Vergleiche U₁ + U₂ mit der Spannung am Netzgerät.', 'Rechne U₁ plus U₂. Vergleiche mit dem Netzgerät.'],
      a: [['summe', ['Die Teilspannungen ergeben zusammen die Spannung am Netzgerät', 'U₁ und U₂ sind zusammen so groß wie U.']], ['jeder', ['An jedem Widerstand liegt die volle Spannung des Netzgeräts', 'Jeder Widerstand hat die ganze Spannung.']], ['gleich', ['Beide Teilspannungen sind immer gleich groß', 'U₁ und U₂ sind immer gleich.']]] },
    { id: 'd2', f: ['An welchem der beiden Widerstände liegt die größere Spannung?', 'Wo ist die Spannung größer?'], r: 'gross', t: ['Lies ab, wie viel Ohm R₁ und R₂ haben, und vergleiche mit U₁ und U₂.', 'Wie viel Ohm hat R₁? Wie viel hat R₂? Vergleiche mit den Spannungen.'],
      a: [['erster', ['Immer am ersten, denn dort kommt der Strom zuerst an', 'Immer am ersten Widerstand.']], ['klein', ['Am kleineren Widerstand', 'Am kleineren Widerstand.']], ['gross', ['Am größeren Widerstand', 'Am größeren Widerstand.']]] },
    { id: 'd3', f: ['Du versetzt das Amperemeter bei gleicher Spannung. Was zeigt es an den drei Stellen?', 'Das Amperemeter kommt an 3 Stellen. Die Spannung bleibt gleich. Was zeigt es?'], r: 'gleich', t: ['Geh zurück zum Messen, lass die Spannung gleich und versetze nur das Amperemeter.', 'Geh zurück zum Messen. Ändere nur den Ort vom Amperemeter.'],
      a: [['weniger', ['Hinter jedem Widerstand etwas weniger, weil Strom verbraucht wird', 'Es wird immer weniger. Strom wird verbraucht.']], ['gleich', ['Überall dieselbe Stromstärke', 'Überall gleich viel.']], ['mitte', ['Zwischen den Widerständen am meisten', 'In der Mitte am meisten.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Die beiden Teilspannungen …', 'Die Stromstärke in der Reihenschaltung …']],
    2: [['Beschreibe die Regeln für Spannung und Stromstärke in der Reihenschaltung. Belege sie mit deinen Messwerten.', 'Was gilt für die Spannungen? Was gilt für den Strom? Nimm Zahlen von dir als Beispiel.'], []],
    3: [['Eine Lichterkette hat 20 gleiche Lampen in Reihe und wird an 230 V betrieben. Welche Spannung liegt an jeder Lampe? Was passiert, wenn eine Lampe herausgedreht wird? Begründe.', 'Eine Lichterkette hat 20 gleiche Lampen in Reihe. Zusammen haben sie 230 V. Wie viel Volt hat jede Lampe? Eine Lampe fehlt: Was passiert? Warum?'], []],
  },
  hilfen: {
    aufbauen: [['Durch das Amperemeter fließt der Strom hindurch. Ein Voltmeter vergleicht zwei Stellen, deshalb liegt es neben dem Widerstand.', 'Der Strom fließt durch das Amperemeter. Ein Voltmeter liegt neben dem Widerstand.']],
    messen: [['Stelle eine Spannung ein, lies alle drei Messgeräte ab und trage die Werte ein. Nimm danach eine andere Spannung.', 'Stelle die Spannung ein. Lies alle 3 Geräte ab. Schreibe die Zahlen auf.'], ['Lass die Spannung einmal gleich und versetze nur das Amperemeter. Beobachte seine Anzeige.', 'Lass die Spannung gleich. Ändere den Ort vom Amperemeter. Schau auf die Zahl.']],
    auswerten: [['Zähle die beiden Teilspannungen zusammen und vergleiche mit U.', 'Rechne U₁ plus U₂. Vergleiche mit U.'], ['1000 mA sind 1 A. Teile mA durch 1000, bevor du R = U : I rechnest.', '1000 mA sind 1 A. Teile zuerst durch 1000.']],
  },
  glossar: [
    GLOSSAR.reihe, GLOSSAR.volt, GLOSSAR.ampere,
    ['Teilspannung', ['Die Spannung an einem einzelnen Bauteil der Reihenschaltung.', 'So viel Volt hat ein Teil allein.'], '<path d="M4 20h16M42 20h16M80 20h16"/><path d="M20 11h22v18H20zM58 11h22v18H58z"/><path d="M18 44h26M56 44h26" stroke="#1746d1"/><path d="M18 39v10M44 39v10M56 39v10M82 39v10" stroke="#1746d1"/>'],
  ],
  mappe: {
    weg: ['Ich habe zwei Widerstände in Reihe an ein Netzgerät angeschlossen. Bei verschiedenen Spannungen habe ich die Teilspannungen und die Stromstärke gemessen.', 'Ich habe 2 Widerstände in Reihe angeschlossen. Ich habe an jedem Widerstand die Spannung gemessen. Ich habe auch die Stromstärke gemessen.'],
    echt: ['Wir haben zwei Widerstände in Reihe an ein Netzgerät angeschlossen. Bei verschiedenen Spannungen haben wir die Teilspannungen und die Stromstärke gemessen.', 'Wir haben 2 Widerstände in Reihe angeschlossen. Wir haben an jedem Widerstand die Spannung gemessen. Wir haben auch die Stromstärke gemessen.'],
    merke: ['In der Reihenschaltung ist die Stromstärke überall gleich. Die Teilspannungen ergeben zusammen die Gesamtspannung: U₁ + U₂ = U. Am größeren Widerstand liegt die größere Spannung.', 'Reihenschaltung: Der Strom ist überall gleich. Die Spannung teilt sich auf: U₁ + U₂ = U. Der größere Widerstand hat mehr Spannung.'],
  },

  kamera: { schraeg: [-0.1, 0.8, 16.2], oben: [0, 0.08, 15.5], vorn: [0, 1.2, 15], ziel: [0, 0.3, -0.7] },
  szene(k) {
    k.tisch(13.8, 8.8);
    k.platz('reihe', A_ORT.vor); k.platz('par1', V1_ORT); k.platz('par2', V2_ORT);
    const netz = netzgeraet(k, k.gruppe(NETZ_ORT)), R1 = widerstand(k, [X1, 0, ZL], 'R₁'), R2 = widerstand(k, [X2, 0, ZL], 'R₂');
    const gA = k.teil('ampere'), ampere = multimeter(k, gA, 'A', 'Amperemeter');
    const volt = { volt1: multimeter(k, k.teil('volt1'), 'V', 'Voltmeter 1'), volt2: multimeter(k, k.teil('volt2'), 'V', 'Voltmeter 2') };
    thermometer(k, k.teil('thermo'));
    const an = x => [x, 0.4, ZL], rueck = [[6.2, 0.07, -2.6], [6, 0.07, -3.8], [4.5, 0.07, -4], [-3, 0.07, -4], [-5.8, 0.07, -3.8], [-6.55, 0.07, -3], [-6.55, 0.07, -1.7], [-6.05, 0.07, -0.8], ...heraus(NETZ_ORT, -1).reverse()];
    // je Lücke: Kabel mit Amperemeter und das einfache Verbindungskabel
    const { vor, zwischen, nach } = A_ORT, kabel = {
      vor: [[weg(k, [...heraus(NETZ_ORT, 1), [-4, 0.07, -0.85], ...heraus(vor, -1).reverse()], ROT), weg(k, [...heraus(vor, 1), [-1.85, 0.15, -0.85], an(X1 - 0.65)], ROT)],
        [weg(k, [...heraus(NETZ_ORT, 1), [-3.6, 0.07, -0.55], [-2.2, 0.1, -0.35], an(X1 - 0.65)], ROT)]],
      zwischen: [[weg(k, [an(X1 + 0.65), [0.05, 0.15, -0.8], ...heraus(zwischen, -1).reverse()], ROT), weg(k, [...heraus(zwischen, 1), [1.75, 0.15, -0.8], an(X2 - 0.65)], ROT)],
        [weg(k, [an(X1 + 0.65), [0.3, 0.09, -0.3], [1.5, 0.09, -0.3], an(X2 - 0.65)], ROT)]],
      nach: [[weg(k, [an(X2 + 0.65), [3.75, 0.15, -0.8], ...heraus(nach, -1).reverse()], SCHWARZ), weg(k, [...heraus(nach, 1), [5.8, 0.07, -1.3], ...rueck], SCHWARZ)],
        [weg(k, [an(X2 + 0.65), [4, 0.09, -0.3], [5.5, 0.07, -0.7], [6.1, 0.07, -1.5], ...rueck], SCHWARZ)]],
    };
    const messkabel = (ort, x) => [-1, 1].map(s => weg(k, [...heraus(ort, s), [x + s * 1.15, 0.07, 3.2], [x + s * 1.2, 0.07, 2], [x + s * 1.1, 0.07, 0.6], [x + s * 0.85, 0.2, 0], an(x + s * 0.65)], GRUEN));
    const mess = { par1: messkabel(V1_ORT, X1), par2: messkabel(V2_ORT, X2) };
    return z => {
      const geraet = t => ['ampere', 'volt1', 'volt2'].includes(t), wo = z.r ? z.e.ort : 'vor';
      if (z.r) gA.position.set(...A_ORT[wo]);
      for (const l in kabel) { const mit = l === wo && geraet(z.plaetze.reihe); for (const o of kabel[l][0]) o.visible = mit; for (const o of kabel[l][1]) o.visible = !mit && !(l === 'vor' && wo === 'vor' && !z.r); }
      for (const p in mess) for (const o of mess[p]) o.visible = geraet(z.plaetze[p]);
      R1.wert(z.p.R1); R2.wert(z.p.R2);
      netz.zeige(z.r ? `${zahl(z.e.U)} V` : '– V');
      ampere.zeige(z.r ? `${zahl(z.r.I)} mA` : '– mA');
      for (const id in volt) volt[id].zeige(z.r ? `${zahl(z.plaetze.par1 === id ? z.r.U1 : z.r.U2, 2)} V` : '– V');
    };
  },
  plan(z) {
    const p = z.plaetze, T = { volt1: 'volt', volt2: 'volt', ampere: 'ampere' }, wo = z.r ? z.e.ort : 'vor', werte = z.r && !z.skizze;
    let s = zug('M260 60H70V120M70 200V240H140M340 60H530V120M530 200V240H460M220 240H260M340 240H380') + zeichen('quelle', { quelle: 'batterie' }, 300, 60) + text(300, 26, z.r ? `Netzgerät, U = ${zahl(z.e.U)} V` : 'Netzgerät', KLEIN) + text(274, 52, '+') + text(328, 52, '−');
    s += wo === 'vor' ? zeichen(p.reihe, T, 70, 160, { senkrecht: true }) : zug('M70 120V200');
    s += wo === 'zwischen' ? zeichen(p.reihe, T, 300, 240) : zug('M260 240H340');
    s += wo === 'nach' ? zeichen(p.reihe, T, 530, 160, { senkrecht: true }) : zug('M530 120V200');
    for (const [x, name, platz, wert] of [[180, `R₁ = ${z.p.R1} Ω`, p.par1, z.r?.U1], [420, `R₂ = ${z.p.R2} Ω`, p.par2, z.r?.U2]]) {
      s += zeichen('r', { r: 'widerstand' }, x, 240) + text(x, 214, name, KLEIN) + zug(`M${x - 50} 240V320H${x - 40}M${x + 50} 240V320H${x + 40}`) + punkt(x - 50, 240) + punkt(x + 50, 240) + zeichen(platz, T, x, 320);
      if (werte) s += text(x, 364, `U${x < 300 ? '₁' : '₂'} = ${zahl(wert, 2)} V`, KLEIN);
    }
    if (werte) { const [x, y, o] = { vor: [100, 166, { 'text-anchor': 'start' }], zwischen: [300, 290, {}], nach: [500, 166, { 'text-anchor': 'end' }] }[wo]; s += text(x, y, `I = ${zahl(z.r.I)} mA`, { ...KLEIN, ...o }); }
    return s;
  },
  status: z => [`${zahl(z.e.U, 0)} V am Netzgerät, Amperemeter ${ORT[z.e.ort][0]}.`, `Netzgerät: ${zahl(z.e.U, 0)} V. Amperemeter: ${ORT[z.e.ort][1]}.`],

  echt: {
    messen: { mindest: 4 },
    rechenauftrag: ['Berechne für zwei Messungen U₁ + U₂ und vergleiche mit U.', 'Rechne für 2 Messungen: U₁ plus U₂. Vergleiche mit U.'],
  },
  unterlagen: {
    material: [NETZ,
      { id: 'volt', name: 'Multimeter als Voltmeter', anzahl: 2, hinweis: 'Gleichspannung (DC), Messbereich 20 V. Mit nur einem Gerät nacheinander messen' },
      { id: 'ampere', name: 'Multimeter als Amperemeter', anzahl: 1, hinweis: 'Gleichstrom (DC), Messbereich 200 mA' },
      { id: 'widerstand', name: 'verschiedene Widerstände, zum Beispiel 100 Ω und 220 Ω', anzahl: 2, hinweis: 'mindestens 1 W belastbar' }, { id: 'kabel', name: 'Kabel', anzahl: 8 }],
    sicherheit: [...SICHER_NETZ, ['Stellt höchstens 12 V ein. Die Widerstände können warm werden, fasst sie während der Messung nicht an.', 'Höchstens 12 V. Die Widerstände können warm werden. Nicht anfassen!']],
    aufbauten: [{ auftrag: ['Schaltet zwei Widerstände in Reihe und messt an jedem die Spannung.', 'Baut 2 Widerstände in Reihe. Messt an jedem die Spannung.'], schritte: [
      ['Schaltet das Netzgerät aus und dreht den Regler auf 0.', 'Netzgerät aus. Regler auf 0.'],
      ['Baut den Stromkreis: Pluspol, Amperemeter, R₁, R₂, Minuspol.', 'Baut den Kreis mit 4 Kabeln: Plus, Amperemeter, R₁, R₂, Minus.'],
      ['Schließt ein Voltmeter an die beiden Seiten von R₁ an und das andere an die beiden Seiten von R₂.', 'Ein Voltmeter mit 2 Kabeln an R₁. Das andere Voltmeter mit 2 Kabeln an R₂.'],
      ['Stellt die Voltmeter auf 20 V Gleichspannung und das Amperemeter auf 200 mA Gleichstrom. Beim Amperemeter steckt ihr die Kabel in COM und mA.', 'Voltmeter: 20 V. Amperemeter: 200 mA. Beim Amperemeter: Kabel in COM und mA.'],
      ['Lasst den Aufbau prüfen. Schaltet erst dann das Netzgerät ein.', 'Zeigt den Aufbau eurer Lehrkraft. Dann Netzgerät an.'],
    ] }],
    durchfuehrung: [
      ['Stellt nacheinander mindestens vier Spannungen ein, zum Beispiel 3, 6, 9 und 12 V. Lest jedes Mal alle Messgeräte ab.', 'Stellt 3, 6, 9 und 12 V ein. Lest jedes Mal alle Geräte ab.'],
      ['Schaltet das Netzgerät aus und setzt das Amperemeter an eine andere Stelle im Kreis. Messt bei einer der Spannungen noch einmal.', 'Netzgerät aus. Das Amperemeter kommt an eine andere Stelle. Messt noch einmal bei gleicher Spannung.'],
      ['Dreht am Ende auf 0 zurück und schaltet das Netzgerät aus.', 'Am Ende: Regler auf 0. Netzgerät aus.'],
    ],
    fehler: [FEHLER_NULL, FEHLER_AMPERE, FEHLER_MINUS, [['U₁ und U₂ ergeben zusammen nicht genau U.', 'U₁ plus U₂ ist nicht genau U.'], ['Kleine Abweichungen kommen von den Messgeräten. Messt U auch mit dem Multimeter und nicht nur mit der Anzeige am Netzgerät.', 'Kleine Unterschiede sind normal. Messt U auch mit dem Voltmeter.']]],
    lehrkraft: {
      vorbereitung: ['Widerstände vorher nachmessen. Übliche Toleranz ist 5 %.', 'Belastung prüfen: P = R · I². Bei 100 Ω und 220 Ω an 12 V sind es zusammen 0,45 W, am 220-Ω-Widerstand 0,31 W. Kleine Bauteile mit 0,25 W sind dafür zu schwach.', 'Mit nur einem Voltmeter messen die Gruppen U₁ und U₂ nacheinander.', 'Sicherungen der Amperemeter prüfen und Ersatz bereitlegen.'],
      tabelle: { kopf: ['R₁ und R₂', 'I bei 6 V', 'U₁', 'U₂'], zeilen: PAARE.map(([a, b]) => { const I = 6 / (a + b); return [`${a} Ω und ${b} Ω`, `${zahl(1000 * I)} mA`, `${zahl(I * a, 2)} V`, `${zahl(I * b, 2)} V`]; }) },
      erwartung: ['U₁ + U₂ = U, und U₂ : U₁ = R₂ : R₁. Die Stromstärke ist an allen Stellen gleich.', 'Echte Voltmeter und Amperemeter verändern die Werte hier um weniger als 1 bis 2 %.'],
      typisch: ['Vorstellung, der Strom werde im ersten Widerstand teilweise verbraucht.', 'Erwartung, dass sich die Spannung immer halbiert.', 'mA nicht in A umgerechnet: R ist dann um den Faktor 1000 zu klein.'],
    },
  },
};
