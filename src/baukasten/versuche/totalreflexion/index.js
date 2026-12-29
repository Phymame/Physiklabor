// Totalreflexion: Licht läuft im Körper (Acrylglas n = 1,49, Wasser n = 1,33) auf die flache Grenzfläche zur Luft.
// Grenzwinkel: sin g = 1 / n, also 42,2° und 48,8°. Helligkeit nach Fresnel für unpolarisiertes Licht.
// Vereinfachungen: unendlich dünner Strahl, keine Farbzerlegung, die Wand der Wasserschale wird vernachlässigt.
import { linie, pfad, text } from '../../zeichnen.js';
import { deckkraft } from '../brechung/geraete.js';
import { FARBEN, N, grad, grenzflaeche, plan, szene } from '../brechung/halbkoerper.js';

const KOERPER = { rund: 180, flach: 0 }; // Drehung gegenüber „flache Seite zum Licht“
const stoff = z => (z.e.stoff === 'wasser' ? 'Wasser' : 'Acrylglas');

export default {
  titel: 'Totalreflexion',
  frage: ['Wann kommt Licht aus dem Acrylglas nicht mehr heraus?', 'Licht ist im Acrylglas. Wann kommt es nicht mehr heraus?'],
  parameter: zufall => ({ farbe: Math.floor(zufall(0, 3)) }), // Farbe des Lichts
  regler: [
    { id: 'a', name: ['Winkel zum Lot im Körper', 'Winkel im Körper, zum Lot gemessen'], einheit: '°', min: 0, max: 80, schritt: 2, start: 10 },
    { id: 'stoff', name: ['Halbrunder Körper aus', 'Der Körper ist aus'], start: 'acryl', wahl: [['acryl', ['Acrylglas', 'Acrylglas']], ['wasser', ['Wasser in einer Schale', 'Wasser in einer Schale']]] },
  ],
  rechne(e) {
    const g = grenzflaeche(e.a, N[e.stoff], 1);
    return { g: g.winkel, R: g.R, durch: g.winkel === null ? null : e.a - g.winkel, zurueck: e.a < 4 ? null : 180 + 2 * e.a };
  },

  vermutung: {
    frage: ['Ein Lichtstrahl trifft im Acrylglas immer schräger auf die flache Seite. Was passiert bei großen Winkeln?', 'Licht im Acrylglas trifft sehr schräg auf die flache Seite. Was passiert?'],
    antworten: [['raus', ['Es kommt immer Licht in die Luft', 'Es kommt immer Licht heraus.']], ['spiegel', ['Alles Licht wird ins Acrylglas zurückgeworfen', 'Alles Licht geht zurück ins Acrylglas.']], ['weg', ['Das Licht verschwindet im Acrylglas', 'Das Licht verschwindet.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz ganz links', 'Platz ganz links'] }, { id: 'vorn', name: ['Platz vor der Scheibe', 'Platz vor der Scheibe'] }, { id: 'mitte', name: ['Mitte der Scheibe', 'Mitte der Scheibe'] }],
    teile: [{ id: 'blende', name: ['Blende mit Spalt', 'Blende mit Spalt'] }, { id: 'rund', name: ['Körper, runde Seite zur Lichtbox', 'Körper, runde Seite zur Lichtbox'] }, { id: 'flach', name: ['Körper, flache Seite zur Lichtbox', 'Körper, flache Seite zur Lichtbox'] }, { id: 'lichtbox', name: ['Lichtbox', 'Lichtbox'] }, { id: 'linse', name: ['Linse', 'Linse'], ab: 2 }, { id: 'spiegel', name: ['Spiegel', 'Spiegel'], ab: 3 }],
    loesung: { links: 'lichtbox', vorn: 'blende', mitte: 'rund' },
    fehler: p => (p.mitte === 'flach' ? ['Das Licht soll zuerst ungebrochen in den Körper kommen und dann von innen auf die flache Seite treffen. Dreh den Körper um.', 'Das Licht muss von innen auf die flache Seite treffen. Dreh den Körper um.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'klein', name: ['Acrylglas, Winkel im Körper 20°', 'Acrylglas, Winkel im Körper 20°'], einstellung: { a: 20, stoff: 'acryl' } },
      { id: 'knapp', name: ['Acrylglas, Winkel im Körper 40°', 'Acrylglas, Winkel im Körper 40°'], einstellung: { a: 40, stoff: 'acryl' } },
      { id: 'mehr', name: ['Acrylglas, Winkel im Körper 44°', 'Acrylglas, Winkel im Körper 44°'], einstellung: { a: 44, stoff: 'acryl' } },
      { id: 'gross', name: ['Acrylglas, Winkel im Körper 60°', 'Acrylglas, Winkel im Körper 60°'], einstellung: { a: 60, stoff: 'acryl' } },
      { id: 'wasser1', ab: 2, name: ['Wasser, Winkel im Körper 44°', 'Wasser, Winkel im Körper 44°'], einstellung: { a: 44, stoff: 'wasser' } },
      { id: 'wasser2', ab: 3, name: ['Wasser, Winkel im Körper 60°', 'Wasser, Winkel im Körper 60°'], einstellung: { a: 60, stoff: 'wasser' } },
    ],
    felder: [
      { id: 'luft', name: ['Welcher Strahl läuft hinter der flachen Seite in der Luft weiter?', 'Kommt Licht in die Luft? Wo läuft der Strahl?'], wahl: [['hin', ['Einer, der näher am Lot liegt als im Körper', 'Ja. Er ist näher am Lot als im Körper.']], ['weg', ['Einer, der weiter vom Lot weg liegt als im Körper', 'Ja. Er ist weiter weg vom Lot als im Körper.']], ['kein', ['Keiner', 'Nein, kein Licht.']]] },
      { id: 'hell', name: ['Wie hell ist der zurückgeworfene Strahl im Körper?', 'Wie hell ist der Strahl, der zurückgeht?'], wahl: [['schwach', ['Schwächer als der ankommende Strahl', 'Schwächer als der Strahl, der ankommt.']], ['gleich', ['Genauso hell wie der ankommende Strahl', 'Genauso hell wie der Strahl, der ankommt.']], ['kein', ['Es gibt keinen zurückgeworfenen Strahl', 'Es gibt keinen.']]] },
    ],
    soll: r => ({ luft: r.g === null ? 'kein' : 'weg', hell: r.R === 1 ? 'gleich' : 'schwach' }),
    sollEcht: f => ({ klein: { luft: 'weg', hell: 'schwach' }, gross: { luft: 'kein' }, wasser1: { luft: 'weg' }, wasser2: { luft: 'kein' } }[f.id] || {}),
    anzeigen: z => [{ art: 'bild', name: ['Flache Seite vergrößert, die Luft ist oben', 'Die flache Seite groß. Oben ist Luft.'], flaeche: '0 0 600 330', svg: nah(z) }],
  },
  deuten: [
    { id: 'd1', f: ['Wann wird das Licht vollständig zurückgeworfen?', 'Wann geht alles Licht zurück?'], r: 'gross', t: ['Vergleiche die Fälle, in denen kein Strahl in die Luft lief. Wie waren dort die Winkel?', 'Schau auf die Fälle ohne Licht in der Luft. Wie groß war der Winkel?'],
      a: [['immer', ['Bei jedem Winkel', 'Bei jedem Winkel.']], ['klein', ['Wenn der Winkel zum Lot im Körper klein genug ist', 'Wenn der Winkel im Körper klein ist.']], ['gross', ['Wenn der Winkel zum Lot im Körper groß genug ist', 'Wenn der Winkel im Körper groß genug ist.']]] },
    { id: 'd2', f: ['Kann es auch Totalreflexion geben, wenn Licht von Luft auf Acrylglas trifft?', 'Licht kommt aus der Luft und trifft auf Acrylglas. Gibt es da Totalreflexion?'], r: 'nein', t: ['Denk an den Versuch zur Brechung: In welche Richtung knickt Licht beim Eintritt ins Acrylglas?', 'Denk an die Brechung. Wohin knickt Licht, wenn es ins Acrylglas geht?'],
      a: [['nein', ['Nein, es wird zum Lot hin gebrochen und kommt immer hinein', 'Nein. Es knickt zum Lot hin. Ein Teil kommt immer hinein.']], ['ja', ['Ja, bei großen Winkeln genauso', 'Ja, bei großen Winkeln auch.']], ['senkrecht', ['Ja, aber nur bei 0°', 'Ja, aber nur bei 0°.']]] },
    { id: 'd3', f: ['Warum bleibt das Licht in einer gebogenen Glasfaser?', 'Eine Glasfaser ist gebogen. Warum bleibt das Licht darin?'], r: 'total', t: ['Das Licht läuft fast entlang der Faser. Wie groß ist dann der Winkel zum Lot auf der Wand?', 'Das Licht trifft sehr schräg auf die Wand. Was passiert bei großen Winkeln?'],
      a: [['farbe', ['Weil die Faser außen verspiegelt ist', 'Die Faser hat außen einen Spiegel.']], ['total', ['Weil es immer wieder so schräg auf die Wand trifft, dass es vollständig zurückgeworfen wird', 'Es trifft sehr schräg auf die Wand. Alles Licht geht zurück in die Faser.']], ['biegt', ['Weil Licht in Glas von selbst um die Kurve läuft', 'Licht geht in Glas von selbst um die Kurve.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Bei kleinen Winkeln …', 'Ab einem bestimmten Winkel …']],
    2: [['Suche mit dem Regler den Winkel, ab dem kein Licht mehr in die Luft kommt. Beschreibe, wie sich beide Strahlen bis dorthin verändern.', 'Ab welchem Winkel kommt kein Licht mehr heraus? Wie ändern sich die 2 Strahlen bis dahin?'], []],
    3: [['Bestimme mit dem Regler den Grenzwinkel von Acrylglas und Wasser und erkläre, wie eine Glasfaser Licht um Kurven leitet.', 'Suche den Grenzwinkel von Acrylglas und von Wasser. Erkläre auch: Wie kommt Licht in einer Glasfaser um die Kurve?'], []],
  },
  hilfen: {
    aufbauen: [['Das Licht soll von innen auf die flache Seite treffen. Durch welche Seite muss es dann hinein?', 'Das Licht soll innen auf die flache Seite treffen. Wo muss es hinein?'], ['Lichtbox, Blende, Körper: Die runde Seite zeigt zur Lichtbox.', 'Zuerst die Lichtbox, dann die Blende, dann der Körper. Die runde Seite zeigt zur Lichtbox.']],
    beobachten: [['Die gestrichelte Linie ist das Lot. Vergleiche: Wie weit ist der Strahl im Körper davon weg, wie weit in der Luft?', 'Die gestrichelte Linie ist das Lot. Wo ist der Strahl weiter weg vom Lot?'], ['Vergleiche die Helligkeit des Strahls vor und nach der flachen Seite. Blasse Strahlen sind schwach.', 'Ein blasser Strahl ist schwach. Vergleiche die Strahlen.']],
  },
  glossar: [
    ['Totalreflexion', ['An der Grenzfläche wird alles Licht zurückgeworfen, nichts tritt aus.', 'Alles Licht geht zurück. Kein Licht kommt heraus.'], '<path d="M6 24h88v32H6z" fill="#cfeaf5"/><path d="M12 52L50 24L88 52" stroke="#d0141e" stroke-width="5"/>'],
    ['Grenzwinkel', ['Ab diesem Winkel zum Lot gibt es Totalreflexion.', 'Ab diesem Winkel kommt kein Licht mehr heraus.'], '<path d="M6 30h88v26H6z" fill="#cfeaf5"/><path d="M50 4v52" stroke-dasharray="5 4"/><path d="M24 54L50 30H92" stroke="#d0141e" stroke-width="4"/>'],
    ['Lot', ['Gedachte Linie, die senkrecht auf der Oberfläche steht. Von ihr aus misst man die Winkel.', 'Eine Linie genau senkrecht zur Fläche. Hier beginnt der Winkel bei 0°.'], '<path d="M50 6v48" stroke-width="6"/><path d="M12 30h76" stroke-dasharray="6 5"/><path d="M50 22h-8v8"/>'],
  ],
  mappe: {
    weg: ['Ich habe Licht durch die runde Seite in einen halbrunden Körper aus Acrylglas geleitet. Es traf von innen auf die flache Seite. Ich habe den Winkel verändert und beide Strahlen beobachtet.', 'Ich habe Licht durch die runde Seite in Acrylglas geleitet. Es traf von innen auf die flache Seite. Ich habe den Winkel verändert und auf die Strahlen geschaut.'],
    echt: ['Wir haben Licht durch die runde Seite in einen halbrunden Körper aus Acrylglas geleitet. Es traf von innen auf die flache Seite. Wir haben den Winkel verändert und beide Strahlen beobachtet.', 'Wir haben Licht durch die runde Seite in Acrylglas geleitet. Es traf von innen auf die flache Seite. Wir haben den Winkel verändert und auf die Strahlen geschaut.'],
    merke: ['Geht Licht schräg von Acrylglas in Luft, wird es vom Lot weg gebrochen. Ist der Winkel im Acrylglas größer als der Grenzwinkel (etwa 42°), wird alles Licht zurückgeworfen: Totalreflexion. So leiten Glasfasern Licht.', 'Licht geht schräg von Acrylglas in Luft. Dann knickt es weg vom Lot. Ist der Winkel im Acrylglas größer als etwa 42°, geht alles Licht zurück. Das heißt Totalreflexion. So funktioniert eine Glasfaser.'],
  },
  kamera: { schraeg: [0, 0.6, 13.4], oben: [0, 0.06, 13.4], vorn: [0, 1.15, 13], ziel: [-0.55, 0, 0.1] },
  szene: k => szene(k, KOERPER),
  plan: z => plan(z, KOERPER),
  status: z => [`${stoff(z)}, Winkel im Körper: ${z.e.a}°`, `${stoff(z)}, Winkel im Körper: ${z.e.a}°`],

  unterlagen: {
    material: [
      { id: 'lichtbox', name: 'Lichtbox (Strahlenbox) mit Blende für einen Spalt', anzahl: 1, hinweis: 'LED mit Batterie oder 12 V vom Netzgerät, kein Laser' },
      { id: 'koerper', name: 'halbrunder Körper aus Acrylglas', anzahl: 1 },
      { id: 'scheibe', name: 'Winkelscheibe', anzahl: 1, hinweis: 'optische Scheibe oder ausgedruckter Vollkreis mit 1°-Teilung' },
      { id: 'schale', name: 'halbrunde Schale für Wasser', anzahl: 1, hinweis: 'nur für den Vergleich ab Niveau 2' },
      { id: 'faser', name: 'Lichtleiter oder Glasfaserlampe zum Anschauen', anzahl: 1, klasse: true },
    ],
    sicherheit: [
      ['Schaut nicht direkt in die Lichtbox und leuchtet niemandem in die Augen. Der zurückgeworfene Strahl ist genauso hell. Benutzt keinen Laser.', 'Nicht in das Licht schauen. Leuchtet niemandem in die Augen. Auch das gespiegelte Licht ist hell. Benutzt keinen Laser.'],
      ['Eine Lichtbox mit Halogenlampe wird heiß. Schaltet sie in Pausen aus.', 'Die Lichtbox kann heiß werden. Schaltet sie in Pausen aus.'],
      ['Haltet Wasser von Lichtbox und Netzgerät fern. Wischt verschüttetes Wasser sofort auf.', 'Kein Wasser an die Lichtbox und das Netzgerät. Wischt Wasser sofort weg.'],
      ['Räumt Taschen aus dem Weg, bevor der Raum dunkel wird.', 'Räumt die Taschen weg. Dann macht das Licht aus.'],
    ],
    aufbauten: [{ auftrag: ['Leitet das Licht durch die runde Seite genau auf die Mitte der flachen Seite.', 'Das Licht geht durch die runde Seite. Es trifft die Mitte der flachen Seite.'], schritte: [
      ['Legt den Körper so auf die Winkelscheibe, dass die flache Seite auf der Linie von 90° zu 90° liegt und ihre Mitte auf dem Mittelpunkt.', 'Die flache Seite liegt auf der Linie von 90° zu 90°. Ihre Mitte liegt auf dem Mittelpunkt.'],
      ['Dreht die Scheibe so, dass die runde Seite zur Lichtbox zeigt.', 'Dreht die Scheibe. Die runde Seite zeigt zur Lichtbox.'],
      ['Stellt die Lichtbox mit der Blende so auf, dass der Strahl entlang der Linie bei 0° läuft.', 'Stellt die Lichtbox mit der Blende davor. Der Strahl liegt auf der Linie bei 0°.'],
    ] }],
    durchfuehrung: [
      ['Prüft bei 0°: Der Strahl muss ohne Knick durch den Körper laufen.', 'Stellt 0° ein. Der Strahl geht ohne Knick durch.'],
      ['Dreht die Scheibe langsam auf 20°, 40°, 44° und 60°. Beobachtet den Strahl in der Luft und den zurückgeworfenen Strahl.', 'Dreht langsam auf 20°, 40°, 44° und 60°. Schaut auf den Strahl in der Luft und auf den Strahl, der zurückgeht.'],
      ['Schaut zum Schluss in das Ende eines Lichtleiters, in den nur Tageslicht oder eine schwache LED scheint.', 'Schaut zum Schluss einen Lichtleiter an. Nehmt nur Tageslicht oder eine schwache LED.'],
    ],
    fehler: [
      [['Der Strahl knickt schon beim Eintritt in die runde Seite.', 'Der Strahl knickt schon an der runden Seite.'], ['Er zielt nicht auf den Mittelpunkt. Rückt Körper und Lichtbox zurecht.', 'Er trifft nicht die Mitte. Schiebt Körper und Lichtbox zurecht.']],
      [['Bei 40° ist der Strahl in der Luft kaum zu sehen.', 'Bei 40° seht ihr den Strahl in der Luft schlecht.'], ['Er läuft sehr flach und oft farbig an der Fläche entlang. Dunkelt den Raum besser ab und geht auf 38° zurück.', 'Macht den Raum dunkler. Stellt 38° ein.']],
    ],
    lehrkraft: {
      vorbereitung: ['Raum abdunkeln.', 'Den Fall 40° vorher testen: Je nach Kunststoff oder Glas liegt der Grenzwinkel zwischen 41° und 43°.', 'In der Simulation ist der Strahl ideal dünn, die Farbzerlegung nahe dem Grenzwinkel fehlt.'],
      erwartung: ['Acrylglas: Bei 20° läuft der Strahl in der Luft unter etwa 31°, bei 40° unter etwa 73°. Ab etwa 42° tritt kein Licht mehr aus.', 'Wasser: Grenzwinkel etwa 49°. Bei 44° tritt der Strahl noch unter etwa 68° aus.', 'Zurückgeworfener Anteil im Modell: 4 % bei 20°, etwa 22 % bei 40°, 100 % ab dem Grenzwinkel.'],
      typisch: ['Totalreflexion wird auch für den Übergang von Luft in Glas erwartet.', 'Der schwache zurückgeworfene Strahl bei kleinen Winkeln wird übersehen.'],
    },
  },
};

// Lehrbuchansicht: Grenzfläche waagerecht, Licht kommt von unten links
function nah(z) {
  const X = 300, Y = 170, ort = (w, l) => [X + Math.sin(w * grad) * l, Y - Math.cos(w * grad) * l].map(q => q.toFixed(1)), farbe = FARBEN[z.p.farbe][0];
  const strahl = (w, l, anteil) => linie(X, Y, ...ort(w, l), { stroke: farbe, 'stroke-width': 7, 'stroke-opacity': deckkraft(anteil).toFixed(2) });
  let s = '<rect width="600" height="330" fill="#fff"/>' + pfad('M40 170H560V330H40z', { fill: z.e.stoff === 'wasser' ? '#b5d6f7' : '#dff1f8', stroke: 'none' }) + linie(40, Y, 560, Y);
  s += linie(X, 8, X, 322, { 'stroke-dasharray': '10 8', 'stroke-width': 2 }) + text(X + 24, 26, 'Lot', { 'font-size': 20 }) + text(48, 158, 'Luft', { 'font-size': 22, 'text-anchor': 'start' }) + text(48, 198, stoff(z), { 'font-size': 22, 'text-anchor': 'start' });
  s += strahl(180 + z.e.a, 150, 1);
  if (z.r.zurueck !== null) s += strahl(180 - z.e.a, 150, z.r.R);
  if (z.r.g !== null) s += strahl(z.r.g, 150, 1 - z.r.R);
  return s;
}
