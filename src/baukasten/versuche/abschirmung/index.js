// Abschirmung: Alpha-, Beta- und Gammastrahlung durch Papier, 5 mm Aluminium und 1 cm Blei. Anteile gerundet, Größenordnung wie Am-241 (nur Alpha),
// Sr-90 und Cs-137 (Schwächung in Blei etwa 1,2 je cm). Alle Zählraten in Impulsen je Minute, Nulleffekt 20 ist immer dabei.
import { kasten, linie, text } from '../../zeichnen.js';
import { lampe2, leer2, praeparat, praeparat2, zaehle, zaehler, zaehler2, zaehlrohr, zaehlrohr2 } from '../strahlung-abstand/modelle.js';

const NULL = 20;
const DURCH = { alpha: { ohne: 1, papier: 0, alu: 0, blei: 0 }, beta: { ohne: 1, papier: 0.96, alu: 0.004, blei: 0.004 }, gamma: { ohne: 1, papier: 1, alu: 0.92, blei: 0.32 } };
const NAME = { ohne: ['ohne Material', 'ohne Material'], papier: ['mit Papier', 'mit Papier'], alu: ['mit Aluminium', 'mit Aluminium'], blei: ['mit Blei', 'mit Blei'] };
const ZEICHEN = { alpha: 'α', beta: 'β', gamma: 'γ' };

export default {
  titel: 'Abschirmung',
  frage: ['Welches Material hält welche Strahlung auf?', 'Welches Material stoppt welche Strahlung?'],
  parameter: zufall => ({ alpha: zufall(900, 1300, 20), beta: zufall(1600, 2200, 20), gamma: zufall(1000, 1400, 20), saat: zufall(1, 99999, 1) }),
  regler: [
    { id: 'strahler', name: ['Welche Strahlung sendet das Präparat aus?', 'Welche Strahlung kommt aus dem Präparat?'], start: 'alpha', wahl: [['alpha', ['Alpha (α)', 'Alpha (α)']], ['beta', ['Beta (β)', 'Beta (β)']], ['gamma', ['Gamma (γ)', 'Gamma (γ)']]] },
    { id: 'material', name: ['Was steckt im Halter?', 'Was ist im Halter?'], start: 'ohne', wahl: [['ohne', ['nichts', 'nichts']], ['papier', ['1 Blatt Papier', '1 Blatt Papier']], ['alu', ['Aluminium, 5 mm', 'Aluminium, 5 mm dick']], ['blei', ['Blei, 1 cm', 'Blei, 1 cm dick']]] },
  ],
  rechne(e, p) {
    const rate = m => zaehle(p[e.strahler] * DURCH[e.strahler][m] + NULL, `${p.saat}|${e.strahler}|${m}`);
    return { ohne: rate('ohne'), mit: rate(e.material), anteil: DURCH[e.strahler][e.material] };
  },
  vermutung: {
    frage: ['Welche Strahlung lässt sich am schwersten aufhalten?', 'Welche Strahlung ist am schwersten zu stoppen?'],
    antworten: [['alpha', ['Alphastrahlung', 'Alpha-Strahlung.']], ['beta', ['Betastrahlung', 'Beta-Strahlung.']], ['gamma', ['Gammastrahlung', 'Gamma-Strahlung.']], ['gleich', ['Alle gleich schwer', 'Alle gleich.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz links', 'Platz links'] }, { id: 'mitte', name: ['Platz in der Mitte', 'Platz in der Mitte'] }, { id: 'rechts', name: ['Platz rechts', 'Platz rechts'] }, { id: 'hinten', name: ['Platz hinten, mit Kabel nach rechts', 'Platz hinten'] }],
    teile: [{ id: 'zaehlrohr', name: ['Zählrohr', 'Zählrohr'] }, { id: 'halter', name: ['Halter für das Material', 'Halter für das Material'] }, { id: 'zaehler', name: ['Zähler', 'Zähler'] }, { id: 'praeparat', name: ['Präparat', 'Präparat'] }, { id: 'lampe', name: ['Lampe', 'Lampe'], ab: 2 }],
    loesung: { links: 'praeparat', mitte: 'halter', rechts: 'zaehlrohr', hinten: 'zaehler' },
    fehler: p => (p.links === 'zaehlrohr' && p.rechts === 'praeparat' ? ['Das Kabel vom Zähler geht nach rechts. Deshalb gehört das Zählrohr nach rechts.', 'Das Kabel geht nach rechts. Rechts steht das Zählrohr.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'alphapapier', name: ['Alphastrahlung und Papier', 'Alpha-Strahlung und Papier'], einstellung: { strahler: 'alpha', material: 'papier' } },
      { id: 'betapapier', name: ['Betastrahlung und Papier', 'Beta-Strahlung und Papier'], einstellung: { strahler: 'beta', material: 'papier' } },
      { id: 'betaalu', name: ['Betastrahlung und Aluminium', 'Beta-Strahlung und Aluminium'], einstellung: { strahler: 'beta', material: 'alu' } },
      { id: 'gammaalu', ab: 2, name: ['Gammastrahlung und Aluminium', 'Gamma-Strahlung und Aluminium'], einstellung: { strahler: 'gamma', material: 'alu' } },
      { id: 'gammablei', name: ['Gammastrahlung und Blei', 'Gamma-Strahlung und Blei'], einstellung: { strahler: 'gamma', material: 'blei' } },
      { id: 'betablei', ab: 3, name: ['Betastrahlung und Blei', 'Beta-Strahlung und Blei'], einstellung: { strahler: 'beta', material: 'blei' } },
    ],
    felder: [{ id: 'durch', name: ['Wie viel Strahlung kommt durch das Material? Vergleiche mit „ohne Material“.', 'Wie viel Strahlung kommt durch? Vergleiche mit „ohne Material“.'], wahl: [
      ['viel', ['fast alles (mehr als drei Viertel)', 'fast alles (mehr als drei Viertel)']], ['teil', ['ein Teil (zwischen einem Zehntel und drei Vierteln)', 'ein Teil (deutlich weniger, aber nicht fast nichts)']], ['nichts', ['fast nichts (weniger als ein Zehntel)', 'fast nichts (weniger als ein Zehntel)']]] }],
    soll: r => ({ durch: r.anteil > 0.75 ? 'viel' : r.anteil < 0.1 ? 'nichts' : 'teil' }),
    sollEcht: f => ({ alphapapier: { durch: 'nichts' }, betapapier: { durch: 'viel' }, betaalu: { durch: 'nichts' } }[f.id] || {}),
    anzeigen: z => [
      { art: 'digital', name: ['Ohne Material, Impulse je Minute', 'Ohne Material: Impulse in 1 Minute'], wert: z.r.ohne, stellen: 0, einheit: '' },
      ...(z.e.material === 'ohne' ? [] : [{ art: 'digital', name: [`Jetzt ${NAME[z.e.material][0]}, Impulse je Minute`, `Jetzt ${NAME[z.e.material][1]}: Impulse in 1 Minute`], wert: z.r.mit, stellen: 0, einheit: '' }]),
    ],
  },
  deuten: [
    { id: 'd1', f: ['Welche Strahlung wird schon von einem Blatt Papier aufgehalten?', 'Welche Strahlung stoppt schon ein Blatt Papier?'], r: 'alpha', t: ['Bei welchem Präparat ist die Zählrate mit Papier fast ganz verschwunden?', 'Schau auf die Zahlen mit Papier. Wo ist die Zahl ganz klein?'], a: [['gamma', ['Gammastrahlung', 'Gamma-Strahlung.']], ['beta', ['Betastrahlung', 'Beta-Strahlung.']], ['alpha', ['Alphastrahlung', 'Alpha-Strahlung.']]] },
    { id: 'd2', f: ['Was macht 1 cm Blei mit Gammastrahlung?', 'Was macht 1 cm Blei mit Gamma-Strahlung?'], r: 'schwach', t: ['Vergleiche die beiden Zählraten: Ist mit Blei noch mehr als der Nulleffekt (etwa 20) da?', 'Vergleiche: ohne Blei und mit Blei. Ohne Präparat zählt das Gerät etwa 20.'], a: [['stopp', ['Es hält sie vollständig auf', 'Blei stoppt sie ganz.']], ['schwach', ['Es schwächt sie, ein Teil kommt noch durch', 'Blei macht sie schwächer. Ein Teil kommt durch.']], ['nichts', ['Es hat keine Wirkung', 'Blei macht nichts.']]] },
    { id: 'd3', f: ['Das Papier hat Alphastrahlung aufgehalten. Danach wird das Präparat weggeräumt. Strahlt das Papier jetzt selbst?', 'Das Papier hat Alpha-Strahlung gestoppt. Das Präparat ist jetzt weg. Strahlt das Papier selbst?'], r: 'nein', t: ['Denke an ein Blatt vor einer Lampe: Leuchtet es weiter, wenn die Lampe aus ist?', 'Eine Lampe leuchtet auf ein Blatt. Dann geht die Lampe aus. Leuchtet das Blatt weiter?'], a: [['nein', ['Nein, bestrahltes Papier wird davon nicht radioaktiv', 'Nein. Das Papier ist nicht radioaktiv.']], ['ja', ['Ja, es hat die Strahlung gespeichert', 'Ja. Die Strahlung ist im Papier.']], ['kurz', ['Ja, aber nur für einige Minuten', 'Ja, ein paar Minuten lang.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Alphastrahlung wird von …', 'Gammastrahlung kann man …']],
    2: [['Vergleiche, wie sich Alpha-, Beta- und Gammastrahlung abschirmen lassen.', 'Vergleiche Alpha, Beta und Gamma: Was stoppt sie?'], []],
    3: [['Beim Röntgen trägt man eine Schürze mit Blei. Röntgenstrahlung ist der Gammastrahlung ähnlich, hat aber weniger Energie. Erkläre, wozu die Schürze dient und warum sie nicht aus Papier ist.', 'Beim Röntgen trägst du eine Schürze mit Blei. Röntgen-Strahlung ist ähnlich wie Gamma-Strahlung. Wozu ist die Schürze da? Warum ist sie nicht aus Papier?'], []],
  },
  hilfen: {
    aufbauen: [['Die Strahlung geht vom Präparat durch das Material zum Zählrohr.', 'Zuerst das Präparat, dann das Material, dann das Zählrohr.'], ['Das Kabel verbindet das Zählrohr mit dem Zähler.', 'Ein Kabel geht vom Zählrohr zum Zähler.']],
    beobachten: [['Stelle zuerst das Präparat ein und dann das Material. Vergleiche die beiden Zahlen.', 'Stelle die Strahlung ein. Stelle das Material ein. Vergleiche die 2 Zahlen.'], ['Ein Zehntel findest du, wenn du bei der Zahl ohne Material die letzte Ziffer weglässt. Etwa 20 Impulse kommen immer aus der Umgebung.', 'Ein Zehntel: Lass bei der Zahl ohne Material die letzte Ziffer weg. Etwa 20 Impulse kommen immer aus der Natur.']],
  },
  glossar: [
    ['Alphastrahlung', ['Schnelle, schwere Teilchen aus dem Atomkern: je 2 Protonen und 2 Neutronen.', 'Kleine Teilchen aus dem Atomkern. Sie sind schwer.'], '<circle cx="40" cy="24" r="9" fill="#c01530"/><circle cx="56" cy="24" r="9" fill="#9aa2ab"/><circle cx="40" cy="39" r="9" fill="#9aa2ab"/><circle cx="56" cy="39" r="9" fill="#c01530"/>'],
    ['Betastrahlung', ['Schnelle Elektronen, die beim Zerfall aus dem Atomkern kommen.', 'Schnelle, sehr leichte Teilchen. Sie heißen Elektronen.'], '<circle cx="30" cy="30" r="6" fill="#1746d1"/><path d="M42 30h44M78 23l9 7-9 7"/>'],
    ['Gammastrahlung', ['Energiereiche Strahlung ohne Teilchen mit Masse, ähnlich wie Licht, aber unsichtbar.', 'Ähnlich wie Licht. Sie ist unsichtbar und hat viel Energie.'], '<path d="M8 30q6-18 12 0t12 0 12 0 12 0 12 0 12 0h12"/>'],
    ['Abschirmung', ['Material zwischen Strahlungsquelle und Mensch, das Strahlung aufhält oder schwächt.', 'Ein Material hält Strahlung auf oder macht sie schwächer.'], '<path d="M8 30h32M32 23l9 7-9 7"/><path d="M50 8h14v44H50z" fill="#5b6472"/>'],
  ],
  mappe: {
    weg: ['Ich habe verschiedene Materialien zwischen ein Präparat und ein Zählrohr gestellt und die Zählrate mit und ohne Material verglichen.', 'Ich habe Papier, Aluminium und Blei vor das Präparat gestellt. Ich habe die Zahlen mit und ohne Material verglichen.'],
    echt: ['Unsere Lehrkraft hat verschiedene Materialien zwischen ein Präparat und ein Zählrohr gestellt. Wir haben die Zählrate mit und ohne Material verglichen.', 'Unsere Lehrkraft hat Papier, Aluminium und Blei vor das Präparat gestellt. Wir haben die Zahlen verglichen.'],
    merke: ['Alphastrahlung wird schon von Papier aufgehalten, Betastrahlung von einigen Millimetern Aluminium. Gammastrahlung wird durch Blei nur geschwächt.', 'Papier stoppt Alpha-Strahlung. Ein paar Millimeter Aluminium stoppen Beta-Strahlung. Blei macht Gamma-Strahlung nur schwächer.'],
  },
  kamera: { schraeg: [-0.35, 0.95, 12.8], vorn: [0, 1.35, 13], ziel: [0.1, 0.7, -0.7] },
  szene(k) {
    k.tisch(13, 8);
    k.platz('links', [-2.45, 0, 0.6]); k.platz('mitte', [0, 0, 0.6], { marke: 0.9 }); k.platz('rechts', [2.85, 0, 0.6]); k.platz('hinten', [-2.3, 0, -2.8]);
    const schild = praeparat(k, k.gruppe([0.85, 0, 0], k.teil('praeparat')), { dir: -1, r: 0.32, hoehe: 1.3 });
    zaehlrohr(k, k.gruppe([-1.65, 0, 0], k.teil('zaehlrohr')), { dir: 1, r: 0.42, lang: 3, hoehe: 1.3 });
    const geraet = zaehler(k, k.teil('zaehler'));
    k.lampe([0, 0, 0], k.teil('lampe'), 1.3);
    const halter = k.teil('halter');
    k.box(1.1, 0.14, 1.7, 0x2b2f38, [0, 0.07, 0], halter);
    for (const z of [-0.98, 0.98]) { k.box(0.9, 0.5, 0.12, 0x5b6472, [0, 0.3, z * 0.8], halter); }
    const stoff = {
      papier: k.gruppe([0, 0, 0], halter), alu: k.gruppe([0, 0, 0], halter), blei: k.gruppe([0, 0, 0], halter),
    };
    k.box(0.025, 2.2, 1.4, k.mat(0xffffff, { roughness: 1 }), [0, 1.24, 0], stoff.papier); for (const z of [-0.45, 0.45]) k.box(0.2, 0.2, 0.12, 0xc01530, [0, 0.24, z], stoff.papier); // Klammern
    k.box(0.25, 2, 1.4, k.mat(0xcfd6df, { metalness: 0.7, roughness: 0.3 }), [0, 1.14, 0], stoff.alu);
    k.box(0.5, 2, 1.4, k.mat(0x59616e, { metalness: 0.25, roughness: 0.8 }), [0, 1.14, 0], stoff.blei);
    const namen = { papier: 'Papier', alu: 'Aluminium', blei: 'Blei' };
    for (const m in stoff) k.schild(namen[m], [0, 2.55, 0], { hoehe: 0.36, wohin: stoff[m], farbe: '#141a2e', grund: '#ffffff' });
    // Kabel hinter dem Zähler herum zur Buchse an seiner linken Seite
    const kabel = k.kabel([[4.4, 1.3, 0.6], [4.8, 1.2, 0.45], [4.9, 0.4, -0.6], [4.2, 0.06, -2.4], [2, 0.06, -3.6], [-2, 0.06, -3.7], [-4.1, 0.08, -3.65], [-4.6, 0.25, -3.1], [-4.2, 0.45, -2.8], [-3.7, 0.45, -2.8]], 0x20242c, 0.055);
    return z => {
      kabel.visible = z.plaetze.rechts === 'zaehlrohr' && z.plaetze.hinten === 'zaehler';
      for (const m in stoff) stoff[m].visible = z.e.material === m;
      schild.text(`Präparat ${ZEICHEN[z.e.strahler]}`);
      geraet.zeige(z.r ? z.r.mit : '–');
    };
  },
  plan(z) {
    const p = z.plaetze, Y = 250, U = 320, X = { links: 210, mitte: 290, rechts: 380 };
    const dick = { papier: [4, '#fff'], alu: [14, '#c3c9d1'], blei: [28, '#5b6472'] }[z.e.material];
    const bild = {
      praeparat: x => praeparat2(x, Y, U, -1, `Präparat ${ZEICHEN[z.e.strahler]}`), zaehlrohr: x => zaehlrohr2(x, Y, U, 1), lampe: x => lampe2(x, U),
      halter: x => kasten(x - 24, U - 16, 48, 16, { fill: '#2b2f38' }) + (dick ? kasten(x - dick[0] / 2, Y - 50, dick[0], U - Y + 38, { fill: dick[1], 'stroke-width': 2 }) + text(x, Y - 62, { papier: 'Papier', alu: 'Aluminium', blei: 'Blei' }[z.e.material]) : ''),
      zaehler: x => zaehler2(x - 95, Y - 10, '–'),
    };
    let s = '';
    if (p.rechts === 'zaehlrohr' && p.hinten === 'zaehler') s += `<path d="M464 ${Y}H510V80H385" stroke="#20242c" stroke-width="3" fill="none"/>`;
    s += linie(30, U + 4, 570, U + 4);
    for (const id of ['links', 'mitte', 'rechts']) s += p[id] ? bild[p[id]](X[id]) : leer2(X[id], U - 20);
    return s + (p.hinten === 'zaehler' ? zaehler2(195, 40, z.r ? z.r.mit : '–') : p.hinten ? `<g transform="translate(0 -210)">${bild[p.hinten](290)}</g>` : leer2(290, 80));
  },
  status: z => [`Präparat ${ZEICHEN[z.e.strahler]}, ${NAME[z.e.material][0]}. Lies den Zähler ab.`, `Präparat ${ZEICHEN[z.e.strahler]}, ${NAME[z.e.material][1]}. Schau auf den Zähler.`],
  echt: {
    vorfuehrung: ['Nur Vorführung: Diesen Versuch führt ausschließlich eine Lehrkraft mit Fachkunde im Strahlenschutz vor. Ihr fasst Präparate, Materialien und Aufbau nicht an, sondern lest den Zähler ab.', 'Nur eure Lehrkraft macht diesen Versuch. Sie kennt sich mit Strahlenschutz aus. Ihr fasst nichts an. Ihr lest nur den Zähler ab.'],
  },
  unterlagen: {
    material: [
      { id: 'quellen', name: 'umschlossene Schulpräparate für Alpha-, Beta- und Gammastrahlung', anzahl: 1, klasse: true, hinweis: 'ein Satz, nur für die Schule zugelassen oder genehmigt, nur für die Lehrkraft' }, { id: 'zange', name: 'Greifzange für Präparate', anzahl: 1, klasse: true },
      { id: 'rohr', name: 'Zählrohr mit dünnem Fenster und Zähler', anzahl: 1, klasse: true, hinweis: 'Alphastrahlung kommt nur durch ein sehr dünnes Fenster' }, { id: 'papier', name: 'Blatt Papier', anzahl: 1, klasse: true },
      { id: 'alu', name: 'Aluminiumplatte, 5 mm dick', anzahl: 1, klasse: true }, { id: 'blei', name: 'Bleiplatte, 1 cm dick', anzahl: 1, klasse: true, hinweis: 'lackiert oder in Folie, nur die Lehrkraft fasst sie an' },
    ],
    sicherheit: [
      ['Nur die Lehrkraft mit Fachkunde im Strahlenschutz holt, benutzt und verschließt die Präparate.', 'Nur die Lehrkraft fasst die Präparate an.'],
      ['Haltet mindestens 2 m Abstand und bleibt an eurem Platz.', 'Bleibt 2 m weit weg. Bleibt am Platz.'],
      ['Es ist immer nur ein Präparat draußen und nur so lange, wie gemessen wird.', 'Nur ein Präparat ist draußen. Es ist nur kurz draußen.'],
      ['Blei ist giftig. Nur die Lehrkraft fasst es mit Handschuhen an und wäscht sich danach die Hände.', 'Blei ist giftig. Fasst es nicht an.'],
      ['Während des Versuchs wird nicht gegessen und nicht getrunken.', 'Nicht essen. Nicht trinken.'],
    ],
    aufbauten: [{ auftrag: ['Eure Lehrkraft baut auf. Ihr schaut aus dem Abstand zu.', 'Eure Lehrkraft baut auf. Ihr schaut zu.'], schritte: [
      ['Die Lehrkraft stellt Halter und Zählrohr dicht hintereinander auf und schließt den Zähler an.', 'Der Halter steht vor dem Zählrohr. Ein Kabel geht zum Zähler.'],
      ['Die Lehrkraft setzt das Präparat mit der Zange ein, etwa 2 bis 3 cm vor dem Zählrohr.', 'Das Präparat steht 2 bis 3 cm vor dem Zählrohr.'],
    ] }],
    durchfuehrung: [
      ['Lest zuerst die Impulse in 1 Minute ohne Material ab und notiert sie.', 'Zuerst ohne Material: Lest den Zähler nach 1 Minute ab.'],
      ['Die Lehrkraft schiebt das Material in den Halter. Lest wieder die Impulse in 1 Minute ab, ohne den Abstand zu ändern.', 'Jetzt mit Material: Lest wieder nach 1 Minute ab. Der Abstand bleibt gleich.'],
      ['Vergleicht beide Zahlen und tragt ein, wie viel durchkommt.', 'Vergleicht die 2 Zahlen. Wie viel kommt durch?'],
    ],
    fehler: [
      [['Bei Alphastrahlung zählt das Gerät auch ohne Papier fast nichts.', 'Alpha-Strahlung: Der Zähler zählt fast nichts.'], ['Alphastrahlung kommt in Luft nur wenige Zentimeter weit. Die Lehrkraft verkleinert den Abstand oder nimmt ein Zählrohr mit dünnerem Fenster.', 'Luft stoppt Alpha-Strahlung nach wenigen Zentimetern. Das Präparat muss näher ran.']],
      [['Mit Papier zählt das Gerät bei Alphastrahlung immer noch mehr als den Nulleffekt.', 'Mit Papier zählt das Gerät noch zu viel.'], ['Viele Alphapräparate senden zusätzlich etwas Gammastrahlung aus. Sie geht durch das Papier.', 'Viele Präparate senden auch Gamma-Strahlung aus. Sie geht durch Papier.']],
    ],
    lehrkraft: {
      vorbereitung: ['Nur mit gültiger Fachkunde und nach den geltenden Vorgaben des Landes und der Schule zum Strahlenschutz. Im Zweifel vorher die für den Strahlenschutz beauftragte Person fragen, auch dazu, wer nicht teilnehmen darf.', 'Nur zugelassene oder genehmigte, unbeschädigte Schulpräparate verwenden. Entnahme und Rückgabe dokumentieren.', 'Vorher prüfen, ob das Zählrohr Alphastrahlung überhaupt anzeigt.', 'Statt des echten Versuchs reicht auch die Simulation oder ein Video.'],
      erwartung: ['Alpha: schon ein Blatt Papier hält fast alles auf. Beta: Papier lässt fast alles durch, 5 mm Aluminium halten fast alles auf. Gamma: Aluminium schwächt kaum, 1 cm Blei lässt bei Cs-137 noch etwa ein Drittel durch.', 'Vereinfachung der Simulation: Jedes Präparat sendet nur eine Strahlungsart aus. Der Nulleffekt (etwa 20 je Minute) ist in allen Anzeigen enthalten.', 'Bremsstrahlung: Betastrahler werden in der Praxis zuerst mit leichten Stoffen wie Aluminium oder Kunststoff abgeschirmt, weil in Blei Röntgenstrahlung entsteht.'],
      typisch: ['Vorstellung, Blei halte jede Strahlung vollständig auf.', 'Bestrahlte Stoffe werden für radioaktiv gehalten. Bestrahlung und Verunreinigung mit radioaktiven Stoffen unterscheiden.', 'Zahlen, die nur zufällig etwas schwanken, werden als Wirkung des Materials gedeutet.'],
    },
  },
};
