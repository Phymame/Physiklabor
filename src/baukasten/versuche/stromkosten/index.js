// Stromkosten: Leistung P am Energiemessgerät ablesen, E = P · t in kWh, Kosten = E · Preis.
// Annahmen: 0,35 € je kWh, übliche Nutzungsdauer an einem Tag (Tabelle GERAET), jeder Tag im Jahr gleich.
// Vereinfacht: Die Leistung bleibt während der Nutzung gleich. Echte Geräte schwanken, Toaster und Wasserkocher schalten ab.
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';
import { KLEIN, ROT, fallen, multimeter, rund, weg, zahl, zug } from '../drahtdicke/geraete.js';

const PREIS = 0.35; // € je kWh
// Leistung in W, Nutzung in Stunden am Tag
const GERAET = {
  toaster: { name: 'Toaster', von: 'des Toasters', P: 900, t: 0.1, dauer: ['6 Minuten', '6 Minuten'], hoch: 2.35 },
  wasser: { name: 'Wasserkocher', von: 'des Wasserkochers', P: 2000, t: 0.1, dauer: ['6 Minuten', '6 Minuten'], hoch: 2.95 },
  tv: { name: 'Fernseher', von: 'des Fernsehers', P: 100, t: 3, dauer: ['3 Stunden', '3 Stunden'], hoch: 3.05 },
  router: { name: 'Router', von: 'des Routers', P: 10, t: 24, dauer: ['24 Stunden', '24 Stunden'], hoch: 2.3 },
  laptop: { name: 'Laptop', von: 'des Laptops', P: 45, t: 3, dauer: ['3 Stunden', '3 Stunden'], hoch: 2.45 },
  led: { name: 'LED-Lampe', von: 'der LED-Lampe', P: 9, t: 5, dauer: ['5 Stunden', '5 Stunden'], hoch: 3.05 },
};
const DOSE = [-3.6, 0, -0.6], TISCH = [2.4, 0, -0.2];

export default {
  titel: 'Stromkosten im Haushalt',
  frage: ['Welche Geräte im Haushalt verursachen die höchsten Stromkosten?', 'Welche Geräte zu Hause kosten viel Strom?'],
  parameter: zufall => ({ f: Object.fromEntries(Object.keys(GERAET).map(id => [id, zufall(0.95, 1.05, 0.01)])) }), // Unterschiede zwischen Geräten derselben Art
  regler: [{ id: 'geraet', name: ['Gerät am Messgerät', 'Welches Gerät?'], start: 'toaster', wahl: Object.entries(GERAET).map(([id, g]) => [id, [g.name, g.name]]) }],
  rechne(e, p) { const g = GERAET[e.geraet]; return { P: Math.round(10 * g.P * p.f[e.geraet]) / 10, t: g.t }; },

  vermutung: {
    frage: ['Welches dieser Geräte kostet im Jahr am meisten, wenn es wie üblich benutzt wird?', 'Welches Gerät kostet im Jahr am meisten?'],
    antworten: [['wasser', ['Der Wasserkocher, jeden Tag 6 Minuten', 'Der Wasserkocher. Er läuft 6 Minuten am Tag.']], ['tv', ['Der Fernseher, jeden Tag 3 Stunden', 'Der Fernseher. Er läuft 3 Stunden am Tag.']], ['router', ['Der Router, Tag und Nacht', 'Der Router. Er läuft Tag und Nacht.']]],
  },
  aufbau: {
    plaetze: [{ id: 'dose', name: ['In der Steckdose', 'In der Steckdose'] }, { id: 'tisch', name: ['Am Messgerät angeschlossen', 'Am Messgerät'] }],
    teile: [{ id: 'geraet', name: ['Haushaltsgerät', 'Haushaltsgerät'] }, { id: 'multi', name: ['Multimeter', 'Multimeter'] }, { id: 'messer', name: ['Energiemessgerät', 'Energiemessgerät'] }],
    loesung: { dose: 'messer', tisch: 'geraet' },
    fehler: p => (p.dose === 'multi' ? ['Lebensgefahr! Ein Multimeter gehört nie an die Steckdose. Nimm das Messgerät, das für 230 V gebaut ist.', 'Lebensgefahr! Ein Multimeter darf nie an die Steckdose. Nimm das Energiemessgerät.'] : p.dose === 'geraet' ? ['So läuft das Gerät, aber du misst nichts. Das Messgerät kommt zwischen Steckdose und Gerät.', 'So misst du nichts. Das Messgerät kommt zwischen Steckdose und Gerät.'] : null),
  },

  messen: {
    x: 'geraet',
    groessen: [
      { id: 'geraet', aus: 'regler', name: ['Gerät', 'Gerät'], kopf: 'Gerät' },
      { id: 'P', aus: 'ablesen', name: ['Leistung', 'Leistung'], kopf: 'P in W', stellen: 1, toleranz: { abs: 0.1, rel: 0.001 }, grenzen: [0.1, 3680] },
      { id: 't', aus: 'ablesen', name: ['Nutzung am Tag', 'Zeit am Tag'], kopf: 't in h', stellen: 1, toleranz: 0.01, grenzen: [0.01, 24] },
      { id: 'E', aus: 'rechnen', name: ['Energie am Tag', 'Energie am Tag'], kopf: 'E in kWh', stellen: 3, berechne: w => w.P / 1000 * w.t },
      { id: 'K', aus: 'rechnen', name: ['Kosten im Jahr', 'Kosten im Jahr'], kopf: '€ im Jahr', stellen: 2, berechne: w => w.E * 365 * PREIS },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, vorschlag: ['wasser', 'router', 'tv', 'toaster'],
    ziele: werte => [[['wasser', 'tv', 'router'].every(id => werte.some(w => w.geraet === id)), ['Wasserkocher, Fernseher und Router sind dabei', 'Wasserkocher, Fernseher und Router sind dabei']]],
    probe: ['wasser', 'router', 'tv', 'toaster', 'laptop', 'led'].map(geraet => ({ geraet })),
    anzeigen: z => [{ art: 'digital', name: ['Energiemessgerät', 'Energiemessgerät'], wert: z.r.P, stellen: 1, einheit: 'W' }, { art: 'digital', name: [`Nutzung am Tag: ${GERAET[z.e.geraet].dauer[0]}`, `Zeit am Tag: ${GERAET[z.e.geraet].dauer[1]}`], wert: z.r.t, stellen: 1, einheit: 'h' }],
  },
  auswerten: {
    rechnungen(werte) {
      const hol = (id, sonst) => werte.find(w => w.geraet === id) || sonst, a = hol('wasser', werte[0]), b = hol('router', werte.find(w => w.geraet !== a.geraet) || werte.at(-1));
      const eine = (id, w) => { const E = w.P / 1000 * w.t, kW = String(+(w.P / 1000).toFixed(4)).replace('.', ','), t = String(w.t).replace('.', ','), g = GERAET[w.geraet]; return { id, name: [`Energie ${g.von} an einem Tag`, `Energie ${g.von} an einem Tag`], einheit: 'kWh', wert: E, toleranz: { rel: 0.03 },
        ansatz: { 1: [`E = P · t = ${kW} kW · ${t} h`, `Rechne: ${kW} mal ${t}`], 2: [`E = P · t, mit P = ${zahl(w.P)} W = ${kW} kW und t = ${t} h`, `E = P · t. Die Leistung ist ${kW} kW. Die Zeit ist ${t} h.`], 3: [`P = ${zahl(w.P)} W, t = ${t} h. Gesucht sind kWh.`, `P ist ${zahl(w.P)} W. t ist ${t} h. Rechne in kWh.`] },
        fallen: fallen(E, 0.03, [[w.P * w.t, ['Das sind Wh. Rechne die Leistung zuerst in kW um: 1000 W = 1 kW.', 'Mache aus W zuerst kW. 1000 W sind 1 kW.']], [w.P / 1000 / w.t, ['Du hast geteilt. Es gilt E = P · t.', 'Nicht geteilt, sondern mal: Leistung mal Zeit.']]]) }; };
      const E = +(b.P / 1000 * b.t).toFixed(3), K = b.P / 1000 * b.t * 365 * PREIS, e = zahl(E, 3);
      return [eine('e1', a), eine('e2', b),
        { id: 'k', name: [`Stromkosten ${GERAET[b.geraet].von} in einem Jahr. Preis: 0,35 € je kWh`, `So viel kostet der Strom ${GERAET[b.geraet].von} in einem Jahr. 1 kWh kostet 0,35 €`], einheit: '€', wert: K, toleranz: { rel: 0.03 },
          ansatz: { 1: [`${e} kWh · 365 · 0,35 € je kWh`, `Rechne: ${e} mal 365 mal 0,35`], 2: ['Rechne zuerst die Energie für 365 Tage aus und dann den Preis.', 'Erst: Energie am Tag mal 365. Dann: mal 0,35.'], 3: ['Ein Jahr hat 365 Tage.', 'Ein Jahr hat 365 Tage.'] },
          fallen: fallen(K, 0.03, [[E * PREIS, ['Das sind die Kosten für einen Tag. Gefragt ist ein ganzes Jahr.', 'Das ist nur ein Tag. Rechne mal 365.']], [E * 365, ['Das ist die Energie im Jahr in kWh. Es fehlt noch der Preis.', 'Das sind kWh. Rechne noch mal 0,35.']], [K * 100, ['Das sind Cent. Gefragt ist nach Euro.', 'Das sind Cent. Rechne in Euro um.']]]) }];
    },
  },
  deuten: [
    { id: 'd1', f: ['Der Wasserkocher hat etwa 200-mal so viel Leistung wie der Router. Warum kostet der Router im Jahr trotzdem mehr?', 'Der Wasserkocher hat viel mehr Leistung als der Router. Warum kostet der Router im Jahr trotzdem mehr?'], r: 'zeit', t: ['Vergleiche in deiner Tabelle, wie viele Stunden am Tag die beiden Geräte laufen.', 'Schau in die Tabelle: Wie viele Stunden laufen die Geräte?'],
      a: [['preis', ['Der Strom für den Router hat einen höheren Preis', 'Der Strom für den Router ist teurer.']], ['zeit', ['Der Router läuft den ganzen Tag, der Wasserkocher nur wenige Minuten', 'Der Router läuft immer. Der Wasserkocher läuft nur kurz.']], ['alt', ['Der Router braucht nachts mehr Leistung als der Wasserkocher', 'Der Router braucht in der Nacht mehr Leistung.']]] },
    { id: 'd2', f: ['Wovon hängen die Stromkosten eines Geräts ab, wenn der Preis je kWh gleich bleibt?', 'Was ist wichtig für die Stromkosten?'], r: 'beide', t: ['In der Formel E = P · t stehen zwei Größen.', 'Denke an die Formel E = P · t.'],
      a: [['leistung', ['Nur von der Leistung', 'Nur die Leistung.']], ['groesse', ['Von der Größe des Geräts', 'Wie groß das Gerät ist.']], ['beide', ['Von der Leistung und von der Nutzungsdauer', 'Die Leistung und die Zeit.']]] },
    { id: 'd3', f: ['Was wird in Kilowattstunden (kWh) angegeben?', 'Was misst man in Kilowattstunden (kWh)?'], r: 'energie', t: ['Eine Kilowattstunde ist Leistung mal Zeit: 1 kW · 1 h.', 'kWh heißt: Kilowatt mal Stunde. Was hast du aus P und t berechnet?'],
      a: [['energie', ['Die Energie', 'Die Energie.']], ['leistung', ['Die Leistung', 'Die Leistung.']], ['zeit', ['Die Zeit', 'Die Zeit.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Die Stromkosten hängen ab von …', 'Am meisten kostet …, weil …']],
    2: [['Erkläre mit zwei deiner Geräte, warum Leistung und Nutzungsdauer beide wichtig sind. Nenne eine Idee zum Sparen.', 'Warum sind Leistung und Zeit wichtig? Nimm 2 Geräte als Beispiel. Wie kannst du Strom sparen?'], []],
    3: [['Eine Familie will im Jahr 20 € Strom sparen. Mache mit deinen Messwerten einen Vorschlag und rechne vor, ob er reicht. Welche Annahmen steckten in deiner Rechnung?', 'Eine Familie will im Jahr 20 € sparen. Was schlägst du vor? Rechne nach. Was hast du dabei nur angenommen?'], []],
  },
  hilfen: {
    aufbauen: [['Das Messgerät muss die Energie messen, die aus der Steckdose in das Gerät fließt. Es sitzt also dazwischen.', 'Zuerst Steckdose, dann Messgerät, dann Gerät.']],
    messen: [['Wähle ein Gerät, lies die Leistung in Watt am Messgerät ab und übernimm die Nutzungsdauer in Stunden.', 'Wähle ein Gerät. Schreibe Watt und Stunden auf.'], ['6 Minuten sind 0,1 Stunden.', '6 Minuten sind 0,1 Stunden.']],
    auswerten: [['Rechne die Leistung zuerst in Kilowatt um: Teile Watt durch 1000. Dann gilt E = P · t.', 'Teile Watt durch 1000. Dann rechne mal Stunden.'], ['Für die Kosten im Jahr: Energie am Tag mal 365 Tage mal 0,35 €.', 'Kosten im Jahr: Energie am Tag mal 365 mal 0,35.']],
  },
  glossar: [
    ['Energiemessgerät', ['Steckt zwischen Steckdose und Gerät und zeigt die Leistung an.', 'Es steckt zwischen Steckdose und Gerät. Es zeigt die Leistung.'], '<path d="M32 4h36v52H32z" fill="#fff"/><path d="M38 10h24v12H38z" fill="#dfe9d2"/><circle cx="50" cy="40" r="10"/>'],
    ['Leistung', ['Gibt an, wie viel Energie ein Gerät in jeder Sekunde umwandelt. Einheit Watt (W).', 'So viel Energie braucht ein Gerät in einer Sekunde. Man misst sie in Watt (W).'], '<path d="M54 6L30 34h16l-6 20 26-30H50z" fill="#ffc400"/>'],
    ['Kilowattstunde', ['Einheit der Energie, kurz kWh. So viel braucht ein Gerät mit 1000 W in einer Stunde.', 'Einheit für Energie. 1000 Watt laufen 1 Stunde: Das ist 1 kWh.'], '<path d="M36 10L20 32h12l-4 16 18-22H34z" fill="#ffc400"/><circle cx="70" cy="30" r="18"/><path d="M70 30V18M70 30l9 5"/>'],
  ],
  mappe: {
    weg: ['Ich habe mit einem Energiemessgerät die Leistung verschiedener Haushaltsgeräte abgelesen. Mit der täglichen Nutzungsdauer habe ich Energie und Stromkosten berechnet. Der Preis von 0,35 € je kWh ist eine Annahme.', 'Ich habe die Leistung von Haushaltsgeräten gemessen. Dann habe ich mit der Zeit die Energie und die Kosten berechnet. Der Preis ist angenommen: 0,35 € für 1 kWh.'],
    echt: ['Unsere Lehrkraft hat Haushaltsgeräte über ein Energiemessgerät angeschlossen. Wir haben die Leistung abgelesen und mit der täglichen Nutzungsdauer Energie und Stromkosten berechnet. Der Preis von 0,35 € je kWh ist eine Annahme.', 'Unsere Lehrkraft hat die Geräte angeschlossen. Wir haben die Leistung abgelesen. Dann haben wir die Energie und die Kosten berechnet. Der Preis ist angenommen: 0,35 € für 1 kWh.'],
    merke: ['Die elektrische Energie ist Leistung mal Zeit: E = P · t. Sie wird in kWh angegeben. Hohe Stromkosten entstehen durch große Leistung oder durch lange Nutzung.', 'Energie ist Leistung mal Zeit: E = P · t. Die Einheit ist kWh. Teuer wird es bei viel Leistung oder bei langer Zeit.'],
  },

  kamera: { schraeg: [-0.12, 1, 14], oben: [0, 0.08, 14], vorn: [0, 1.35, 13], ziel: [-0.3, 1.5, 0] },
  szene(k) {
    const { T } = k, WEISS = 0xf4f6fb, DUNKEL = 0x20242c;
    k.tisch(12, 6);
    k.platz('dose', [DOSE[0], 0.35, DOSE[2]], { marke: 1.1 }); k.platz('tisch', TISCH);
    // Tischsteckdose mit Topf und Zuleitung nach hinten
    rund(k, 1.9, 1.7, 0.34, 0.2, WEISS, [DOSE[0], 0.17, DOSE[2]], k.szene).rotation.x = -Math.PI / 2;
    k.zylinder(0.55, 0.02, 0xc9ced6, [DOSE[0], 0.35, DOSE[2]]); k.zylinder(0.5, 0.02, 0x9aa2ab, [DOSE[0], 0.355, DOSE[2]]); for (const x of [-0.2, 0.2]) k.zylinder(0.07, 0.02, 0x111111, [DOSE[0] + x, 0.362, DOSE[2]]);
    weg(k, [[DOSE[0], 0.17, DOSE[2] - 0.85], [DOSE[0], 0.08, DOSE[2] - 1.3], [DOSE[0] - 0.3, 0.07, -2.5], [DOSE[0] - 0.4, -0.05, -3.05], [DOSE[0] - 0.4, -1.6, -3.15]], WEISS);
    // Energiemessgerät: Anzeige oben, Steckdose unten
    const messer = k.teil('messer');
    rund(k, 1.6, 2.6, 0.8, 0.2, WEISS, [0, 1.35, 0], messer); rund(k, 1.34, 0.86, 0.06, 0.08, 0x3a4150, [0, 2.05, 0.4], messer);
    const feld = k.tafel(1.2, 0.68, (s, w, h, anzeige = '– W') => {
      s.fillStyle = '#dfe9d2'; s.fillRect(0, 0, w, h); s.fillStyle = '#10200f'; s.textAlign = 'center'; s.textBaseline = 'middle';
      s.font = `bold ${Math.round(h * 0.44)}px ${k.SCHRIFT}`; s.fillText(anzeige, w / 2, h * 0.42, w * 0.94); s.font = `bold ${Math.round(h * 0.2)}px ${k.SCHRIFT}`; s.fillText('Leistung', w / 2, h * 0.84);
    }, [0, 2.05, 0.44], messer, { px: 220 });
    feld.neu('– W');
    for (const x of [-0.4, 0, 0.4]) k.zylinder(0.09, 0.06, x ? 0x9aa2ab : ROT, [x, 1.47, 0.41], messer, { liegend: 'z' });
    k.ring(0.5, 0.05, 0xc9ced6, [0, 0.8, 0.41], messer); k.zylinder(0.48, 0.02, 0x9aa2ab, [0, 0.8, 0.41], messer, { liegend: 'z' }); for (const x of [-0.19, 0.19]) k.zylinder(0.07, 0.02, 0x111111, [x, 0.8, 0.425], messer, { liegend: 'z' });
    k.schild('Energiemessgerät', [0, 3, 0], { hoehe: 0.4, wohin: messer });
    multimeter(k, k.teil('multi'), 'V', 'Multimeter').zeige('– V');
    // Stecker im Messgerät mit Kabel zum Gerät
    const stecker = k.gruppe([DOSE[0], 1.15, DOSE[2] + 0.42]);
    k.zylinder(0.42, 0.22, DUNKEL, [0, 0, 0.11], stecker, { liegend: 'z' }); k.zylinder(0.36, 0.28, DUNKEL, [0, 0, 0.34], stecker, { liegend: 'z', r2: 0.2 }); k.zylinder(0.1, 0.25, DUNKEL, [0, 0, 0.56], stecker, { liegend: 'z' });
    k.kabel([[0, 0, 0.62], [0.05, -0.25, 1], [0.4, -0.95, 1.4], [1.5, -1.08, 1.75], [2.9, -1.08, 1.5], [3.8, -1.08, 0.9], [4.58, -1.03, 0.43]], DUNKEL, 0.055, stecker);
    // Haushaltsgeräte, Kabeleingang links bei x = −1,3
    const alle = k.teil('geraet'), m = Object.fromEntries(Object.keys(GERAET).map(id => [id, k.gruppe([0, 0, 0], alle)]));
    const stahl = k.mat(0xc3c9d2, { metalness: 0.45, roughness: 0.3 }), zuleitung = (g, x, y, z = 0) => k.kabel([[-1.42, 0.12, 0.45], [-1.25, 0.08, 0.38], [(-1.2 + x) / 2, 0.08, (0.35 + z) / 2], [x, y, z]], DUNKEL, 0.055, g);
    // Wasserkocher
    k.zylinder(0.85, 0.16, DUNKEL, [0, 0.08, 0], m.wasser); k.zylinder(0.78, 1.7, stahl, [0, 1.02, 0], m.wasser, { r2: 0.58 }); k.zylinder(0.8, 0.14, DUNKEL, [0, 0.24, 0], m.wasser, { r2: 0.78 });
    k.zylinder(0.6, 0.12, DUNKEL, [0, 1.92, 0], m.wasser, { r2: 0.5 }); k.zylinder(0.12, 0.14, DUNKEL, [0, 2.04, 0], m.wasser);
    const tuelle = k.zylinder(0.22, 0.4, stahl, [-0.62, 1.66, 0], m.wasser, { r2: 0.1 }); tuelle.rotation.z = 0.8;
    k.kabel([[0.5, 1.8, 0], [0.95, 1.85, 0], [1.2, 1.5, 0], [1.1, 0.95, 0], [0.7, 0.5, 0]], DUNKEL, 0.11, m.wasser); k.box(0.02, 0.9, 0.12, 0x9fd0f0, [-0.35, 1.05, 0.62], m.wasser).rotation.y = -0.5; k.zylinder(0.06, 0.04, 0xff3a20, [0.3, 0.12, 0.8], m.wasser, { liegend: 'z' }); zuleitung(m.wasser, -0.82, 0.08);
    // Toaster mit zwei Scheiben
    rund(k, 2, 1.25, 1.05, 0.28, 0xc01530, [0, 0.78, 0], m.toaster); k.box(1.9, 0.14, 0.95, DUNKEL, [0, 0.13, 0], m.toaster);
    for (const z of [-0.24, 0.24]) { k.box(1.35, 0.02, 0.26, DUNKEL, [0, 1.41, z], m.toaster); rund(k, 1.05, 0.7, 0.16, 0.16, 0xd9a35a, [0, 1.35, z], m.toaster); rund(k, 0.9, 0.55, 0.17, 0.12, 0xf0cf95, [0, 1.35, z], m.toaster); }
    k.box(0.1, 0.12, 0.34, DUNKEL, [1.05, 0.62, 0], m.toaster); k.zylinder(0.13, 0.08, DUNKEL, [0.62, 0.42, 0.55], m.toaster, { liegend: 'z' }); zuleitung(m.toaster, -0.95, 0.14);
    // Fernseher
    rund(k, 3.5, 2.05, 0.12, 0.05, 0x15181e, [0, 1.55, 0], m.tv); k.zylinder(0.08, 0.45, DUNKEL, [0, 0.35, -0.02], m.tv); rund(k, 1.5, 0.7, 0.08, 0.1, DUNKEL, [0, 0.06, 0], m.tv).rotation.x = -Math.PI / 2;
    k.tafel(3.3, 1.85, (s, w, h) => {
      const v = s.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#5db4f0'); v.addColorStop(0.6, '#cfeaff'); v.addColorStop(0.61, '#2b8fc4'); v.addColorStop(1, '#0d5c8a'); s.fillStyle = v; s.fillRect(0, 0, w, h);
      s.fillStyle = '#ffd84d'; s.beginPath(); s.arc(w * 0.78, h * 0.26, h * 0.1, 0, 7); s.fill(); s.fillStyle = '#fff'; s.beginPath(); s.moveTo(w * 0.35, h * 0.64); s.lineTo(w * 0.35, h * 0.2); s.lineTo(w * 0.52, h * 0.64); s.fill(); s.fillStyle = '#c01530'; s.beginPath(); s.moveTo(w * 0.24, h * 0.68); s.lineTo(w * 0.56, h * 0.68); s.lineTo(w * 0.5, h * 0.8); s.lineTo(w * 0.29, h * 0.8); s.fill();
    }, [0, 1.56, 0.075], m.tv).neu();
    k.kabel([[-1.42, 0.12, 0.45], [-1.2, 0.08, 0.2], [-1.1, 0.1, -0.35], [-0.6, 0.4, -0.35], [-0.3, 0.9, -0.12]], DUNKEL, 0.055, m.tv);
    // Router
    rund(k, 1.9, 0.42, 1.15, 0.08, 0x2b3038, [0, 0.26, 0], m.router); for (const x of [-0.75, 0, 0.75]) { k.zylinder(0.05, 1.15, 0x15181e, [x, 0.95, -0.5], m.router); k.zylinder(0.08, 0.2, 0x15181e, [x, 0.42, -0.52], m.router); }
    const gruen = k.mat(0x39d353, { emissive: 0x39d353, emissiveIntensity: 0 }); for (let i = 0; i < 5; i++) k.box(0.1, 0.05, 0.02, gruen, [-0.6 + i * 0.22, 0.27, 0.585], m.router); zuleitung(m.router, -0.92, 0.2);
    // Laptop
    rund(k, 2.3, 1.5, 0.12, 0.08, 0x9aa2ab, [0, 0.09, 0.15], m.laptop).rotation.x = -Math.PI / 2;
    k.tafel(2, 0.8, (s, w, h) => { s.fillStyle = '#9aa2ab'; s.fillRect(0, 0, w, h); s.fillStyle = '#22262e'; for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) s.fillRect(w * (0.02 + c * 0.081), h * (0.04 + r * 0.24), w * 0.068, h * 0.18); }, [0, 0.16, -0.05], m.laptop, { liegt: true }).neu();
    k.box(0.6, 0.01, 0.35, 0x7d8590, [0, 0.155, 0.62], m.laptop);
    const deckel = k.gruppe([0, 0.12, -0.6], m.laptop); deckel.rotation.x = -0.25; rund(k, 2.3, 1.5, 0.09, 0.08, 0x9aa2ab, [0, 0.75, 0], deckel);
    k.tafel(2.1, 1.3, (s, w, h) => { s.fillStyle = '#eaf1ff'; s.fillRect(0, 0, w, h); s.fillStyle = '#1746d1'; s.fillRect(0, 0, w, h * 0.14); s.fillStyle = '#9fb4d8'; for (let i = 0; i < 5; i++) s.fillRect(w * 0.07, h * (0.26 + i * 0.13), w * (i % 2 ? 0.4 : 0.5), h * 0.05); s.fillStyle = '#ffc400'; s.fillRect(w * 0.65, h * 0.27, w * 0.27, h * 0.5); }, [0, 0.76, 0.055], deckel).neu();
    k.kabel([[-1.42, 0.12, 0.45], [-1.35, 0.1, 0.1], [-1.3, 0.12, -0.15], [-1.1, 0.12, -0.2]], DUNKEL, 0.055, m.laptop);
    // LED-Lampe: Schreibtischlampe
    k.zylinder(0.65, 0.14, DUNKEL, [-0.4, 0.07, 0], m.led); k.kabel([[-0.4, 0.1, 0], [-0.45, 0.9, 0], [-0.4, 1.8, 0], [-0.1, 2.4, 0], [0.4, 2.45, 0]], DUNKEL, 0.07, m.led);
    const schirm = k.gruppe([0.6, 2.25, 0], m.led); schirm.rotation.z = 0.35; k.zylinder(0.62, 0.6, k.mat(0x1746d1, { side: T.DoubleSide }), [0, 0, 0], schirm, { r2: 0.2, offen: true }); k.zylinder(0.2, 0.1, 0x1746d1, [0, 0.32, 0], schirm);
    const leuchte = k.mat(0xfffbe8, { emissive: 0xffe08a, emissiveIntensity: 0 }); k.kugel(0.27, leuchte, [0, -0.12, 0], schirm);
    const kegel = new T.Mesh(new T.ConeGeometry(1.05, 1.85, 32, 1, true), new T.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false })); kegel.position.set(0.72, 1, 0); m.led.add(kegel); zuleitung(m.led, -1.02, 0.08);
    const schild = k.schild('', [0, 2, 0], { hoehe: 0.42, wohin: alle });
    return z => {
      const g = GERAET[z.e.geraet], an = !!z.r;
      stecker.visible = z.plaetze.dose === 'messer' && z.plaetze.tisch === 'geraet';
      for (const id in m) m[id].visible = id === z.e.geraet;
      schild.position.y = g.hoch; schild.text(an ? `${g.name}: ${String(g.t).replace('.', ',')} h am Tag` : g.name);
      gruen.emissiveIntensity = leuchte.emissiveIntensity = an ? 1 : 0; kegel.visible = an;
      feld.neu(an ? `${zahl(z.r.P)} W` : '– W');
    };
  },
  plan(z) {
    const p = z.plaetze, leer = (x, y) => kreis(x, y, 26, { 'stroke-dasharray': '5 4' }), g = GERAET[z.e.geraet];
    const messer = kasten(-55, -95, 110, 190, { rx: 14 }) + kasten(-47, -82, 94, 50, { fill: '#dfe9d2', rx: 4 }) + text(0, -50, z.r && !z.skizze ? `${zahl(z.r.P)} W` : '– W', { 'font-weight': 700 }) + kreis(0, 38, 34) + kreis(-12, 38, 3, { fill: '#141a2e' }) + kreis(12, 38, 3, { fill: '#141a2e' });
    const multi = kasten(-38, -60, 76, 120, { rx: 10, fill: '#1746d1' }) + kasten(-28, -50, 56, 32, { fill: '#dfe9d2' }) + kreis(0, 14, 18) + text(0, 21, 'V');
    const teil = { messer, multi, geraet: BILD[z.e.geraet] }, NAME = { messer: 'Energiemessgerät', multi: 'Multimeter', geraet: g.name };
    const setze = (id, x, y) => (id ? `<g transform="translate(${x} ${y})">${teil[id]}</g>` + text(x, y + 128, NAME[id]) : leer(x, y));
    let s = kasten(28, 122, 92, 92, { rx: 12 }) + kreis(74, 168, 32) + kreis(62, 168, 4, { fill: '#141a2e' }) + kreis(86, 168, 4, { fill: '#141a2e' }) + text(74, 250, 'Steckdose') + text(74, 272, '230 V', KLEIN);
    s += zug('M106 168H175');
    s += (z.r ? zug('M250 206C330 206 310 240 365 240H390') : '') + setze(p.dose, 230, 168) + setze(p.tisch, 470, 168);
    return z.r ? s + text(470, 326, `${String(g.t).replace('.', ',')} h am Tag`, KLEIN) + text(300, 362, 'Annahme: 1 kWh kostet 0,35 €', KLEIN) : s;
  },
  status: z => { const g = GERAET[z.e.geraet]; return [`${g.name}, Nutzung am Tag: ${g.dauer[0]}. Preis je kWh: 0,35 €.`, `${g.name}: ${g.dauer[1]} am Tag.`]; },

  echt: {
    vorfuehrung: ['Vorführung durch die Lehrkraft: Hier wird mit 230 V aus der Steckdose gearbeitet. Nur die Lehrkraft steckt Messgerät und Geräte ein und aus. Ihr lest ab und rechnet.', 'Das macht eure Lehrkraft vor. 230 V sind lebensgefährlich. Nur die Lehrkraft steckt ein und aus. Ihr lest ab und rechnet.'],
    messen: { mindest: 3, ziele: null },
    rechenauftrag: ['Berechne für jedes Gerät die Energie am Tag in kWh und die Kosten im Jahr. Annahme: 0,35 € je kWh.', 'Rechne für jedes Gerät: Energie am Tag in kWh. Dann mal 365 und mal 0,35 €.'],
  },
  unterlagen: {
    material: [
      { id: 'messer', name: 'Energiemessgerät für die Steckdose', anzahl: 1, klasse: true, hinweis: 'mit CE-Zeichen und Schutzkontakt, 230 V / 16 A, unbeschädigt' },
      { id: 'geraete', name: 'geprüfte Haushaltsgeräte mit intaktem Kabel', anzahl: 4, klasse: true, hinweis: 'zum Beispiel Wasserkocher, LED-Lampe, Laptop-Netzteil, Router' },
      { id: 'wasser', name: 'Wasser für den Wasserkocher', anzahl: 1, klasse: true, hinweis: 'vor dem Einstecken einfüllen' },
      { id: 'rechner', name: 'Taschenrechner', anzahl: 1 },
    ],
    sicherheit: [
      ['230 V sind lebensgefährlich. Nur die Lehrkraft steckt Messgerät und Geräte ein und aus. Ihr haltet Abstand.', '230 V sind lebensgefährlich! Nur die Lehrkraft steckt ein und aus. Haltet Abstand.'],
      ['Das Messgerät steckt nur zwischen Steckdose und einem unbeschädigten Gerät. Messgerät, Gerät und Steckdose werden nie geöffnet.', 'Das Messgerät steckt zwischen Steckdose und Gerät. Nichts ist kaputt. Nichts wird aufgemacht!'],
      ['Steckt nie ein Multimeter, Drähte oder andere Gegenstände in eine Steckdose, auch nicht zu Hause.', 'Steckt nie ein Multimeter oder Drähte in eine Steckdose. Auch nicht zu Hause!'],
      ['Alles bleibt trocken: keine nassen Hände, kein Wasser neben der Steckdose.', 'Alles bleibt trocken. Keine nassen Hände. Kein Wasser neben der Steckdose.'],
      ['Wasserkocher und Toaster werden heiß. Fasst sie nicht an.', 'Wasserkocher und Toaster werden heiß. Nicht anfassen!'],
    ],
    aufbauten: [{ auftrag: ['Die Lehrkraft baut auf, ihr schaut zu und vergleicht mit der Zeichnung.', 'Die Lehrkraft baut auf. Ihr schaut zu.'], schritte: [
      ['Die Lehrkraft prüft Messgerät, Geräte und Kabel auf Schäden.', 'Die Lehrkraft prüft: Ist alles heil?'],
      ['Die Lehrkraft steckt das Energiemessgerät in die Steckdose und stellt die Anzeige auf Watt.', 'Die Lehrkraft steckt das Messgerät in die Steckdose. Die Anzeige steht auf Watt.'],
      ['Die Lehrkraft steckt das ausgeschaltete Gerät in das Messgerät und schaltet es dann ein.', 'Das Gerät ist aus. Die Lehrkraft steckt es in das Messgerät. Dann macht sie es an.'],
    ] }],
    durchfuehrung: [
      ['Lest die Leistung in Watt ab, sobald die Anzeige ruhig ist.', 'Wartet kurz. Lest dann Watt ab.'],
      ['Überlegt, wie lange das Gerät bei euch zu Hause an einem Tag läuft. Schreibt die Zeit in Stunden auf: 6 Minuten sind 0,1 Stunden.', 'Wie lange läuft das Gerät bei euch am Tag? Schreibt die Stunden auf. 6 Minuten sind 0,1 Stunden.'],
      ['Die Lehrkraft schaltet das Gerät aus, zieht den Stecker und schließt das nächste an.', 'Die Lehrkraft macht das Gerät aus und zieht den Stecker. Dann kommt das nächste.'],
    ],
    fehler: [
      [['Die Anzeige zeigt 0 W, obwohl das Gerät läuft.', 'Da steht 0 W, aber das Gerät läuft.'], ['Sehr kleine Leistungen erkennen einfache Messgeräte nicht. Nehmt ein Gerät mit mehr Leistung.', 'Die Leistung ist zu klein für das Messgerät. Nehmt ein anderes Gerät.']],
      [['Die Leistung schwankt.', 'Die Zahl ändert sich immer.'], ['Laptop und Fernseher brauchen je nach Betrieb verschieden viel. Nehmt einen mittleren Wert.', 'Das ist normal. Nehmt einen Wert in der Mitte.']],
    ],
    lehrkraft: {
      vorbereitung: ['Nur als Vorführung. Vorab klären, ob private Geräte an der Schule betrieben werden dürfen. Es gelten die Regeln der Schule zur Prüfung elektrischer Geräte.', 'Messgerät direkt in die Steckdose stecken, nicht in eine Steckdosenleiste. Immer nur ein Gerät anschließen.', 'Wasserkocher vor dem Einstecken füllen und nur kurz laufen lassen. Den Toaster wegen Rauch und Rauchmeldern lieber nur in der Simulation nutzen.', 'Den Strompreis an den aktuellen Tarif anpassen. Die App rechnet fest mit 0,35 € je kWh.'],
      tabelle: { kopf: ['Gerät', 'Leistung', 'Nutzung am Tag', 'Kosten im Jahr'], zeilen: Object.values(GERAET).map(g => [g.name, `${g.P} W`, `${String(g.t).replace('.', ',')} h`, `${zahl(g.P / 1000 * g.t * 365 * PREIS, 0)} €`]) },
      erwartung: ['Der Fernseher kostet am meisten, danach der Router. Der Wasserkocher hat die größte Leistung, läuft aber nur kurz.', 'Leistungen und Zeiten sind typische Annahmen. Je nach Startcode weichen die Leistungen um bis zu 5 % ab. Bei anderer Nutzung ändert sich die Reihenfolge, das ist ein guter Gesprächsanlass.', 'In echt schwankt die Leistung. Wasserkocher und Toaster schalten nach Gebrauch ab.'],
      typisch: ['Leistung (kW) und Energie (kWh) werden verwechselt.', 'Wh und kWh werden verwechselt: Faktor 1000.', 'Vorstellung, Geräte mit großer Leistung seien immer die teuersten.', 'Minuten werden wie Dezimalstunden behandelt: 6 Minuten sind nicht 0,6 h.'],
    },
  },
};

// Zeichnungen der Geräte um (0, 0), Kabeleingang links unten bei (−80, 72)
const BILD = {
  wasser: zug('M-80 72H-46') + pfad('M-46 78H46', { 'stroke-width': 8 }) + pfad('M-34 -62H34L46 72H-46z', { fill: '#c9ced6' }) + pfad('M38 -50C88 -54 88 44 45 44', { 'stroke-width': 8 }) + pfad('M-36 -40L-60 -52M-34 -62h68') + pfad('M-12 -62v-10h24v10'),
  toaster: zug('M-80 72H-60') + pfad('M-34 -28v-22q0 -12 14 -12h40q14 0 14 12v22', { fill: '#f0cf95' }) + kasten(-62, -28, 124, 106, { rx: 24, fill: '#c01530' }) + linie(62, 10, 78, 10, { 'stroke-width': 8 }) + kreis(34, 44, 9),
  tv: zug('M-80 72H-60') + kasten(-90, -64, 180, 116, { rx: 6, fill: '#15181e' }) + kasten(-82, -56, 164, 100, { fill: '#9fd0f0', 'stroke-width': 1 }) + pfad('M-20 28V-34L22 28z', { fill: '#fff', 'stroke-width': 2 }) + linie(0, 52, 0, 74) + linie(-60, 76, 50, 76, { 'stroke-width': 7 }),
  router: zug('M-80 72H-70V40') + linie(-54, -50, -54, 20, { 'stroke-width': 6 }) + linie(0, -50, 0, 20, { 'stroke-width': 6 }) + linie(54, -50, 54, 20, { 'stroke-width': 6 }) + kasten(-74, 16, 148, 48, { rx: 8, fill: '#2b3038' }) + [-46, -26, -6, 14].map(x => kasten(x, 36, 10, 6, { fill: '#39d353', 'stroke-width': 1 })).join(''),
  laptop: zug('M-80 72H-70') + kasten(-62, -46, 124, 88, { rx: 6, fill: '#9aa2ab' }) + kasten(-54, -38, 108, 72, { fill: '#eaf1ff', 'stroke-width': 1 }) + pfad('M-62 42H62L82 74H-82z', { fill: '#c9ced6' }) + linie(-50, 54, 50, 54, { 'stroke-width': 5, 'stroke-dasharray': '7 4' }),
  led: zug('M-80 72H-56') + pfad('M-54 76H10', { 'stroke-width': 10 }) + pfad('M-22 72V-30Q-22 -58 14 -58', { 'stroke-width': 6 }) + pfad('M14 -72L62 -34L10 -20z', { fill: '#1746d1' }) + kreis(36, -22, 11, { fill: '#ffc400' }),
};
