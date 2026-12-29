// Brechung: Brechungsgesetz n1 sin a = n2 sin b, Acrylglas n = 1,49, Wasser n = 1,33, Luft n = 1. Helligkeit nach Fresnel.
// Vereinfachungen: unendlich dünner Strahl, keine Farbzerlegung, die Wand der Wasserschale wird vernachlässigt.
// Der Strahl trifft genau auf die Mitte der flachen Seite. Er läuft deshalb entlang des Radius und verlässt die runde Seite ohne Knick.
import { linie, text } from '../../zeichnen.js';
import { nurFalsche, zahl } from './geraete.js';
import { FARBEN, N, grad, grenzflaeche, plan, szene } from './halbkoerper.js';

const KOERPER = { koerper: 0 };
const stoffname = z => (z.e.stoff === 'wasser' ? ['Wasser', 'Wasser'] : ['Acrylglas', 'Acrylglas']);

export default {
  titel: 'Brechung',
  frage: ['Wie ändert Licht seine Richtung, wenn es schräg von Luft in Acrylglas geht?', 'Licht geht schräg von Luft in Acrylglas. Wie geht es weiter?'],
  parameter: zufall => ({ farbe: Math.floor(zufall(0, 3)) }), // Farbe des Lichts
  regler: [
    { id: 'a', name: ['Einfallswinkel α, gemessen zum Lot', 'Winkel α in der Luft, zum Lot gemessen'], einheit: '°', min: 0, max: 80, schritt: 5, start: 10 },
    { id: 'stoff', ab: 2, name: ['Halbrunder Körper aus', 'Der Körper ist aus'], start: 'acryl', wahl: [['acryl', ['Acrylglas', 'Acrylglas']], ['wasser', ['Wasser in einer Schale', 'Wasser in einer Schale']]] },
  ],
  rechne(e) {
    const g = grenzflaeche(e.a, 1, N[e.stoff]);
    return { b: g.winkel, R: g.R, durch: e.a - g.winkel, zurueck: e.a < 5 ? null : 180 + 2 * e.a };
  },

  vermutung: {
    frage: ['Ein Lichtstrahl trifft schräg auf die flache Seite des Acrylglases. Wie läuft er im Acrylglas weiter?', 'Licht trifft schräg auf Acrylglas. Wie geht es im Acrylglas weiter?'],
    antworten: [['gerade', ['Geradeaus, ohne Knick', 'Geradeaus, ohne Knick.']], ['hin', ['Mit einem Knick, näher am Lot', 'Mit Knick. Der Strahl ist dann näher am Lot.']], ['weg', ['Mit einem Knick, weiter weg vom Lot', 'Mit Knick. Der Strahl ist dann weiter weg vom Lot.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz ganz links', 'Platz ganz links'] }, { id: 'vorn', name: ['Platz vor der Scheibe', 'Platz vor der Scheibe'] }, { id: 'mitte', name: ['Mitte der Scheibe', 'Mitte der Scheibe'] }],
    teile: [{ id: 'koerper', name: ['Halbrunder Körper', 'Halbrunder Körper'] }, { id: 'lichtbox', name: ['Lichtbox', 'Lichtbox'] }, { id: 'linse', name: ['Linse', 'Linse'], ab: 2 }, { id: 'blende', name: ['Blende mit Spalt', 'Blende mit Spalt'] }, { id: 'spiegel', name: ['Spiegel', 'Spiegel'], ab: 3 }],
    loesung: { links: 'lichtbox', vorn: 'blende', mitte: 'koerper' },
    fehler: p => (p.links === 'blende' && p.vorn === 'lichtbox' ? ['Die Blende steht hinter der Lichtbox. So kann sie keinen schmalen Strahl formen.', 'Die Blende steht hinter der Lichtbox. Das Licht muss durch den Spalt gehen.'] : null),
  },
  messen: {
    x: 'a',
    groessen: [
      { id: 'a', aus: 'regler', name: ['Einfallswinkel α', 'Winkel α in der Luft'], kopf: 'α in °', stellen: 0, grenzen: [0, 89] },
      { id: 'b', aus: 'ablesen', name: ['Brechungswinkel β', 'Winkel β im Körper'], kopf: 'β in °', stellen: 0, toleranz: 2, grenzen: [0, 60] },
    ],
    mindest: { 1: 5, 2: 5, 3: 6 }, spanne: [20, 60], gleich: ['stoff'], gleichText: ['Immer derselbe Stoff', 'Immer der gleiche Stoff'],
    vorschlag: [0, 20, 40, 60, 80],
    probe: [0, 20, 30, 45, 60, 80].map(a => ({ a })),
    anzeigen: z => [{ art: 'bild', name: ['Winkelscheibe vergrößert: Brechungswinkel β im Körper', 'Skala groß: Winkel β im Körper'], flaeche: '0 455 600 185', svg: lupe(z) }],
  },
  auswerten: {
    diagramm: { x: 'a', y: 'b', rechts: { ende: 90, schritt: 10 }, oben: { ende: 60, schritt: 10 }, linie: 'kurve' },
    rechnungen(werte) {
      const schraeg = werte.filter(w => w.a > 0);
      if (!schraeg.length) return [];
      const eine = (id, w) => ({ id, name: [`Um wie viel Grad ändert der Strahl bei ${zahl(w.a)}° Einfallswinkel seine Richtung?`, `Winkel in der Luft ${zahl(w.a)}°: Wie viel Grad macht der Knick?`], einheit: '°', wert: w.a - w.b, toleranz: 0.6,
        ansatz: { 1: [`Einfallswinkel minus Brechungswinkel: ${zahl(w.a)}° − ${zahl(w.b)}°`, `Rechne: ${zahl(w.a)} − ${zahl(w.b)}`], 2: ['Ziehe den Brechungswinkel vom Einfallswinkel ab.', 'Rechne: Winkel in der Luft minus Winkel im Körper.'], 3: ['Ohne Brechung wären beide Winkel gleich groß.', 'Ohne Knick sind beide Winkel gleich groß.'] },
        fallen: nurFalsche(w.a - w.b, 0.6, [[w.b, ['Das ist der Brechungswinkel. Gefragt ist der Unterschied zum Einfallswinkel.', 'Das ist der Winkel im Körper. Rechne den Unterschied aus.']], [w.a + w.b, ['Du hast addiert. Gesucht ist der Unterschied der beiden Winkel.', 'Nicht plus. Rechne minus.']]]) });
      return schraeg.length > 1 ? [eine('klein', schraeg[0]), eine('gross', schraeg.at(-1))] : [eine('klein', schraeg[0])];
    },
  },
  deuten: [
    { id: 'd1', f: ['Was geschieht, wenn Licht schräg von Luft in Acrylglas geht?', 'Licht geht schräg von Luft in Acrylglas. Was stimmt?'], r: 'hin', t: ['Vergleiche in deiner Tabelle die beiden Winkel einer Zeile.', 'Schau in deine Tabelle. Welcher Winkel ist kleiner?'],
      a: [['weg', ['Es wird vom Lot weg gebrochen', 'Es knickt weg vom Lot.']], ['hin', ['Es wird zum Lot hin gebrochen', 'Es knickt zum Lot hin.']], ['gerade', ['Es läuft immer geradeaus weiter', 'Es geht immer geradeaus weiter.']]] },
    { id: 'd2', f: ['Bei welchem Einfallswinkel geht das Licht ohne Knick ins Acrylglas?', 'Bei welchem Winkel gibt es keinen Knick?'], r: 'null', t: ['Lass das Licht genau entlang des Lots auf die flache Seite treffen.', 'Stelle verschiedene Winkel ein. Wann läuft der Strahl geradeaus?'],
      a: [['null', ['Bei 0°, also senkrecht zur flachen Seite', 'Bei 0°. Das Licht trifft senkrecht auf.']], ['halb', ['Bei 45°', 'Bei 45°.']], ['nie', ['Bei keinem, es gibt immer einen Knick', 'Nie. Es gibt immer einen Knick.']]] },
    { id: 'd3', f: ['Warum hat der Strahl an der runden Seite keinen Knick?', 'An der runden Seite gibt es keinen Knick. Warum?'], r: 'senkrecht', t: ['Der Strahl kommt aus der Mitte des Halbkreises. Wie trifft er auf den Rand?', 'Der Strahl kommt aus der Mitte vom Kreis. Wie trifft er auf den Rand?'],
      a: [['rund', ['Runde Flächen brechen Licht nie', 'Runde Flächen machen nie einen Knick.']], ['schwach', ['Das Licht ist dort schon zu schwach', 'Das Licht ist dort zu schwach.']], ['senkrecht', ['Er trifft dort senkrecht auf die Oberfläche', 'Er trifft dort senkrecht auf.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Geht Licht schräg von Luft in Acrylglas, dann …', 'Je größer der Einfallswinkel ist, desto …']],
    2: [['Beschreibe mit den Wörtern Einfallswinkel, Brechungswinkel und Lot, was an der flachen Seite geschieht.', 'Was passiert an der flachen Seite? Benutze die Wörter Lot, Einfallswinkel und Brechungswinkel.'], []],
    3: [['Vergleiche Acrylglas und Wasser: Welcher Stoff bricht das Licht stärker? Begründe mit Messwerten oder mit der Ansicht.', 'Vergleiche Acrylglas und Wasser. Wo ist der Knick größer? Woran siehst du das?'], []],
  },
  hilfen: {
    aufbauen: [['Aus der Lichtbox kommt ein breites Lichtbündel. Was macht daraus einen schmalen Strahl?', 'Aus der Lichtbox kommt breites Licht. Welches Teil macht es schmal?'], ['Das Licht geht zuerst durch den Spalt der Blende und trifft dann auf den Körper.', 'Zuerst die Lichtbox, dann die Blende, dann der Körper.']],
    messen: [['Das Lot ist die gestrichelte Linie. Dort steht die 0. Lies ab, wo der Strahl unter dem Körper die Skala trifft.', 'Das Lot ist die gestrichelte Linie bei 0. Wo trifft der Strahl die Skala?'], ['Der schwache Strahl in der Luft wird an der flachen Seite gespiegelt. Er gehört nicht zum Brechungswinkel.', 'Der schwache Strahl in der Luft ist gespiegeltes Licht. Miss den Strahl im Körper.'], ['Jeder kleine Strich ist 1°, jede Zahl steht nach 10°.', 'Ein kleiner Strich ist 1°. Zähle ab der nächsten Zahl.']],
    auswerten: [['Der Brechungswinkel sagt, wie weit der Strahl noch vom Lot entfernt ist. Der Knick ist der Unterschied der Winkel.', 'Der Knick ist der Unterschied. Rechne den großen Winkel minus den kleinen Winkel.']],
  },
  glossar: [
    ['Lot', ['Gedachte Linie, die senkrecht auf der Oberfläche steht. Von ihr aus misst man die Winkel.', 'Eine Linie genau senkrecht zur Fläche. Hier beginnt der Winkel bei 0°.'], '<path d="M50 6v48" stroke-width="6"/><path d="M12 30h76" stroke-dasharray="6 5"/><path d="M50 22h-8v8"/>'],
    ['Einfallswinkel', ['Winkel zwischen dem ankommenden Strahl und dem Lot, Formelzeichen α (Alpha).', 'Der Winkel in der Luft: zwischen Strahl und Lot. Zeichen: α (Alpha)'], '<path d="M50 6v48" stroke-width="6"/><path d="M8 30h84" stroke-dasharray="6 5"/><path d="M12 8L50 30" stroke="#d0141e"/><path d="M26 30a24 24 0 0 1 4 -12"/>'],
    ['Brechungswinkel', ['Winkel zwischen dem gebrochenen Strahl und dem Lot, Formelzeichen β (Beta).', 'Der Winkel im Körper: zwischen Strahl und Lot. Zeichen: β (Beta)'], '<path d="M50 4h42v52H50z" fill="#cfeaf5"/><path d="M8 30h84" stroke-dasharray="6 5"/><path d="M12 8L50 30L90 44" stroke="#d0141e"/>'],
    ['Brechung', ['Licht ändert an der Grenze zwischen zwei Stoffen seine Richtung.', 'Licht macht einen Knick. Das passiert an der Grenze von zwei Stoffen.'], '<path d="M50 4h42v52H50z" fill="#cfeaf5"/><path d="M12 8L50 30L90 44" stroke="#d0141e" stroke-width="5"/>'],
  ],
  mappe: {
    weg: ['Ich habe einen schmalen Lichtstrahl auf die Mitte der flachen Seite eines halbrunden Körpers gerichtet. Für verschiedene Einfallswinkel habe ich den Brechungswinkel an der Winkelscheibe abgelesen.', 'Ich habe Licht auf einen halbrunden Körper gerichtet. Ich habe den Winkel in der Luft verändert. Dann habe ich den Winkel im Körper abgelesen.'],
    echt: ['Wir haben einen schmalen Lichtstrahl auf die Mitte der flachen Seite eines halbrunden Körpers gerichtet. Für verschiedene Einfallswinkel haben wir den Brechungswinkel an der Winkelscheibe abgelesen.', 'Wir haben Licht auf einen halbrunden Körper gerichtet. Wir haben den Winkel in der Luft verändert. Dann haben wir den Winkel im Körper abgelesen.'],
    merke: ['Geht Licht schräg von Luft in Acrylglas oder Wasser, wird es zum Lot hin gebrochen. Der Brechungswinkel ist kleiner als der Einfallswinkel. Trifft das Licht senkrecht auf, wird es nicht gebrochen.', 'Licht geht schräg von Luft in Acrylglas oder Wasser. Dann knickt es zum Lot hin. Der Winkel im Körper ist kleiner. Trifft Licht senkrecht auf, gibt es keinen Knick.'],
  },
  kamera: { schraeg: [0, 0.6, 13.4], oben: [0, 0.06, 13.4], vorn: [0, 1.15, 13], ziel: [-0.55, 0, 0.1] },
  szene: k => szene(k, KOERPER),
  plan: z => plan(z, KOERPER),
  status: z => [`${stoffname(z)[0]}, Einfallswinkel ${z.e.a}°`, `${stoffname(z)[1]}, Winkel in der Luft: ${z.e.a}°`],

  echt: {
    messen: { gleich: [] },
    rechenauftrag: ['Berechne für den kleinsten und den größten Einfallswinkel (ohne 0°), um wie viel Grad der Strahl seine Richtung ändert: Einfallswinkel minus Brechungswinkel.', 'Nimm den kleinsten und den größten Winkel (nicht 0°). Rechne: Winkel in der Luft minus Winkel im Körper.'],
  },
  unterlagen: {
    material: [
      { id: 'lichtbox', name: 'Lichtbox (Strahlenbox) mit Blende für einen Spalt', anzahl: 1, hinweis: 'LED mit Batterie oder 12 V vom Netzgerät, kein Laser' },
      { id: 'koerper', name: 'halbrunder Körper aus Acrylglas', anzahl: 1 },
      { id: 'scheibe', name: 'Winkelscheibe', anzahl: 1, hinweis: 'optische Scheibe oder ausgedruckter Vollkreis mit 1°-Teilung' },
      { id: 'schale', name: 'halbrunde Schale für Wasser', anzahl: 1, hinweis: 'nur für den Vergleich ab Niveau 2' },
    ],
    sicherheit: [
      ['Schaut nicht direkt in die Lichtbox und leuchtet niemandem in die Augen. Benutzt keinen Laser.', 'Nicht in das Licht schauen. Leuchtet niemandem in die Augen. Benutzt keinen Laser.'],
      ['Eine Lichtbox mit Halogenlampe wird heiß. Fasst nur am Gehäuse unten an und schaltet sie in Pausen aus.', 'Die Lichtbox kann heiß werden. Schaltet sie in Pausen aus.'],
      ['Haltet Wasser von Lichtbox und Netzgerät fern. Wischt verschüttetes Wasser sofort auf.', 'Kein Wasser an die Lichtbox und das Netzgerät. Wischt Wasser sofort weg.'],
      ['Räumt Taschen aus dem Weg, bevor der Raum dunkel wird.', 'Räumt die Taschen weg. Dann macht das Licht aus.'],
    ],
    aufbauten: [{ auftrag: ['Richtet den Lichtstrahl genau auf die Mitte der Winkelscheibe.', 'Der Strahl geht genau in die Mitte der Scheibe.'], schritte: [
      ['Legt die Winkelscheibe flach auf den Tisch.', 'Legt die Winkelscheibe auf den Tisch.'],
      ['Legt den Körper so auf die Scheibe, dass die flache Seite auf der Linie von 90° zu 90° liegt und ihre Mitte genau auf dem Mittelpunkt.', 'Die flache Seite liegt auf der Linie von 90° zu 90°. Die Mitte der flachen Seite liegt auf dem Mittelpunkt.'],
      ['Stellt die Lichtbox mit der Blende so auf, dass ein schmaler Strahl entlang der Linie bei 0° auf die flache Seite trifft.', 'Stellt die Lichtbox mit der Blende davor. Der Strahl liegt auf der Linie bei 0°.'],
    ] }],
    durchfuehrung: [
      ['Prüft zuerst bei 0°: Der Strahl muss ohne Knick durch den Körper laufen. Schiebt den Körper sonst zurecht.', 'Stellt 0° ein. Der Strahl geht ohne Knick durch. Wenn nicht: Schiebt den Körper zurecht.'],
      ['Dreht die Scheibe mit dem Körper auf 20°, 40°, 60° und 80° Einfallswinkel. Der Strahl trifft weiter auf den Mittelpunkt.', 'Dreht die Scheibe auf 20°, 40°, 60° und 80°. Der Strahl trifft immer die Mitte.'],
      ['Lest jedes Mal ab, bei welchem Winkel der Strahl hinter der runden Seite über die Skala läuft.', 'Lest jedes Mal den Winkel hinter der runden Seite ab.'],
    ],
    fehler: [
      [['Der Strahl knickt schon bei 0° oder an der runden Seite.', 'Der Strahl hat bei 0° einen Knick.'], ['Der Strahl trifft nicht genau auf die Mitte. Rückt den Körper und die Lichtbox zurecht.', 'Der Strahl trifft nicht die Mitte. Schiebt Körper und Lichtbox zurecht.']],
      [['Es sind zwei Strahlen zu sehen.', 'Ihr seht zwei Strahlen.'], ['Der schwächere wird an der flachen Seite gespiegelt. Messt den Strahl, der durch den Körper geht.', 'Ein Strahl wird gespiegelt. Messt den Strahl im Körper.']],
    ],
    lehrkraft: {
      vorbereitung: ['Raum leicht abdunkeln.', 'Lichtboxen testen: Ein schmaler, paralleler Strahl liest sich am besten ab.', 'In der Simulation ist der Strahl ideal dünn und die Wand der Wasserschale wird vernachlässigt.'],
      erwartung: ['Acrylglas (n = 1,49): 20° → 13°, 40° → 26°, 60° → 36°, 80° → 41°.', 'Wasser (n = 1,33): 20° → 15°, 40° → 29°, 60° → 41°, 80° → 48°.', 'Abweichungen von 1° bis 2° sind normal. Das Brechungsgesetz mit dem Sinus wird nicht verlangt.'],
      typisch: ['Winkel werden zur flachen Seite statt zum Lot gemessen.', 'Die Kurve im Diagramm wird für eine Gerade durch den Ursprung gehalten. Für kleine Winkel stimmt das fast, für große nicht.'],
      tabelle: { kopf: ['Einfallswinkel', 'Acrylglas', 'Wasser'], zeilen: [['0°', '0°', '0°'], ['20°', '13°', '15°'], ['40°', '26°', '29°'], ['60°', '36°', '41°'], ['80°', '41°', '48°']] },
    },
  },
};

// Ausschnitt der Winkelscheibe: Der Mittelpunkt liegt weit oben, die Skala läuft von 0° links nach rechts
function lupe(z) {
  const R = 590, ort = (w, l) => [300 + Math.sin((w - 26) * grad) * l, Math.cos((w - 26) * grad) * l].map(q => q.toFixed(1)), strich = (w, l1, l2, o) => linie(...ort(w, l1), ...ort(w, l2), o);
  let s = '<rect y="455" width="600" height="185" fill="#fff"/>';
  for (let w = 0; w <= 54; w++) s += strich(w, R, R - (w % 10 ? (w % 5 ? 14 : 22) : 32), { 'stroke-width': w % 10 ? 1.5 : 3 });
  for (let w = 0; w <= 50; w += 10) { const [x, y] = ort(w, R + 24); s += text(x, +y + 8, `${w}°`, { 'font-size': 24 }); }
  s += strich(0, 380, R - 32, { 'stroke-dasharray': '10 8', 'stroke-width': 2 }) + text(24, 500, 'Lot', { 'font-size': 20 });
  return s + strich(z.r.b, 380, R, { stroke: FARBEN[z.p.farbe][0], 'stroke-width': 4 });
}
