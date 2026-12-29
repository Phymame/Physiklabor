// Beschleunigte Bewegung: Ein Wagen rollt aus dem Stand eine geneigte Bahn (2 m) hinunter, s = ½ · a · t². Wege in cm.
// a = g · Höhe : Länge − Rollreibung. Die Reibung ist klein und konstant und hängt vom Startcode ab, Luftwiderstand und Drehung der Räder sind vernachlässigt.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfeil, text } from '../../zeichnen.js';
import { leer2, ohneTreffer, stoppuhr, stoppuhr2 } from '../strahlung-abstand/modelle.js';

const M = 0.055, L = 200, KLOTZ = 8, RE = 5.5, FUSS = 0.36; // 1 cm auf dem Tisch, Länge der Bahn, Höhe eines Klotzes in cm, unteres Ende der Bahn (Ort und Höhe)
const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',');

export default {
  titel: 'Beschleunigte Bewegung',
  frage: ['Wie hängen Weg und Zeit zusammen, wenn ein Wagen immer schneller wird?', 'Ein Wagen wird immer schneller. Wie weit kommt er in welcher Zeit?'],
  parameter: zufall => ({ reibung: zufall(4, 12, 0.5) }), // cm/s², um so viel ist a kleiner als ohne Reibung
  regler: [
    { id: 's', name: ['Lichtschranke bei Weg s', 'Die Lichtschranke steht bei'], einheit: 'cm', min: 20, max: 180, schritt: 10, start: 60 },
    { id: 'kloetze', ab: 2, name: ['Klötze unter der Bahn', 'So viele Klötze liegen unter der Bahn'], start: 1, wahl: [[1, ['1 Klotz', '1 Klotz']], [2, ['2 Klötze', '2 Klötze']]] },
  ],
  rechne(e, p, zeit) {
    const a = 981 * KLOTZ * e.kloetze / L - p.reibung, t = Math.sqrt(2 * e.s / a);
    return { a, t: Math.round(100 * t) / 100, ort: Math.min(L - 4, 0.5 * a * zeit * zeit), uhr: Math.min(zeit, t) };
  },
  lauf: { ende: (e, p) => Math.sqrt(2 * Math.min(L - 4, e.s + 16) / (981 * KLOTZ * e.kloetze / L - p.reibung)), tempo: 1, knopf: ['Wagen loslassen', 'Wagen loslassen'] },

  vermutung: {
    frage: ['Der Wagen rollt aus dem Stand los und wird immer schneller. Wie weit kommt er in der doppelten Zeit?', 'Der Wagen steht. Dann rollt er los und wird schneller. Die Zeit ist doppelt so lang. Wie weit kommt er?'],
    antworten: [['doppelt', ['Doppelt so weit', 'Doppelt so weit.']], ['mehr', ['Mehr als doppelt so weit', 'Mehr als doppelt so weit.']], ['gleich', ['Gleich weit', 'Gleich weit.']]],
  },
  aufbau: {
    plaetze: [{ id: 'start', name: ['Oben am Start der Bahn', 'Oben am Start'] }, { id: 'messpunkt', name: ['Am Messpunkt über der Bahn', 'Am Messpunkt'] }, { id: 'tisch', name: ['Neben der Bahn', 'Neben der Bahn'] }],
    teile: [{ id: 'schranke', name: ['Lichtschranke', 'Lichtschranke'] }, { id: 'uhr', name: ['Stoppuhr', 'Stoppuhr'] }, { id: 'wagen', name: ['Wagen ohne Motor', 'Wagen ohne Motor'] }, { id: 'klotz', name: ['Holzklotz', 'Holzklotz'], ab: 2 }],
    loesung: { start: 'wagen', messpunkt: 'schranke', tisch: 'uhr' },
  },
  messen: {
    x: 't',
    groessen: [
      { id: 't', aus: 'ablesen', name: ['Zeit', 'Zeit'], kopf: 't in s', stellen: 2, toleranz: 0.03, grenzen: [0.05, 60] },
      { id: 's', aus: 'regler', name: ['Weg', 'Weg'], kopf: 's in cm', stellen: 0, grenzen: [5, 2000] },
      { id: 'a', aus: 'rechnen', name: ['Beschleunigung', 'Beschleunigung'], kopf: 'a in cm/s²', stellen: 1, berechne: w => 2 * w.s / w.t ** 2 },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, gleich: ['kloetze'], gleichText: ['Immer gleich viele Klötze unter der Bahn', 'Die Zahl der Klötze blieb gleich'],
    probe: [20, 40, 80, 120, 160, 180].map(s => ({ s })),
    ziele: werte => [[werte.some(w => w.s <= 40) && werte.some(w => w.s >= 160), ['Ein Weg bis 40 cm und einer ab 160 cm', 'Ein kurzer Weg (bis 40 cm) und ein langer Weg (ab 160 cm)']]],
    anzeigen: z => [{ art: 'uhr', name: ['Stoppuhr', 'Stoppuhr'], wert: z.fertig ? z.r.t : z.r.uhr, stellen: 2, einheit: 's' }],
  },
  auswerten: {
    diagramm: { x: 't', y: 's', rechts: werte => achse(Math.max(...werte.map(w => w.t)), 't in s'), oben: { ende: 200, schritt: 20 },
      linie: werte => { const halb = werte.reduce((x, w) => x + w.s * w.t ** 2, 0) / werte.reduce((x, w) => x + w.t ** 4, 0); return t => halb * t * t; } }, // Parabel durch den Ursprung
    rechnungen(werte) {
      const kurz = werte[0], lang = werte.at(-1);
      const eine = (id, w, name) => { const t = zahl(w.t, 2); return ohneTreffer({ id, name: [`Beschleunigung auf dem ${name} Weg (${w.s} cm)`, `Beschleunigung auf dem ${name} Weg (${w.s} cm)`], einheit: 'cm/s²', wert: 2 * w.s / w.t ** 2, toleranz: { rel: 0.02 },
        ansatz: { 1: [`a = 2 · s : t² = 2 · ${w.s} cm : (${t} s · ${t} s)`, `Rechne: 2 · ${w.s} : ${t} : ${t}`], 2: [`a = 2 · s : t², mit s = ${w.s} cm und t = ${t} s`, `a = 2 · s : t². Der Weg ist ${w.s} cm. Die Zeit ist ${t} s.`], 3: [`Stelle s = ½ · a · t² um. s = ${w.s} cm, t = ${t} s`, `s = ½ · a · t². Rechne a aus. Weg: ${w.s} cm. Zeit: ${t} s.`] },
        fallen: [[w.s / w.t ** 2, ['Die 2 fehlt. Es gilt a = 2 · s : t².', 'Du hast die 2 vergessen: 2 · s : t².']], [2 * w.s / w.t, ['Du hast nur einmal durch die Zeit geteilt. Die Zeit wird quadriert.', 'Teile zweimal durch die Zeit.']], [w.s / w.t, ['Das ist die mittlere Geschwindigkeit. Gesucht ist die Beschleunigung a = 2 · s : t².', 'Das ist die Geschwindigkeit. Du brauchst a = 2 · s : t².']]] }); };
      return [eine('kurz', kurz, 'kürzesten'), eine('lang', lang, 'längsten'),
        ohneTreffer({ id: 'tempo', ab: 3, name: [`Wie schnell ist der Wagen nach ${zahl(lang.t, 2)} s? Nimm deine Beschleunigung vom längsten Weg.`, `Wie schnell ist der Wagen nach ${zahl(lang.t, 2)} s? Nimm a vom längsten Weg.`], einheit: 'cm/s', wert: 2 * lang.s / lang.t, toleranz: { rel: 0.03 }, ansatz: ['v = a · t', 'v = a · t'],
          fallen: [[lang.s / lang.t, ['Das ist die mittlere Geschwindigkeit. Am Ende ist der Wagen schneller.', 'Das ist der Durchschnitt. Am Ende ist der Wagen schneller.']]] })];
    },
  },
  deuten: [
    { id: 'd1', f: ['Der Wagen rollt aus dem Stand los. Wie weit kommt er in der doppelten Zeit?', 'Der Wagen startet aus dem Stand. Die Zeit ist doppelt so lang. Wie weit kommt er?'], r: 'vier', t: ['Lies an deiner Kurve ab: Wie weit ist er nach 1 s, wie weit nach 2 s?', 'Schau auf die Kurve. Wie weit ist er nach 1 s? Wie weit nach 2 s?'], a: [['doppelt', ['Etwa doppelt so weit', 'Etwa doppelt so weit.']], ['gleich', ['Etwa gleich weit', 'Etwa gleich weit.']], ['vier', ['Etwa viermal so weit', 'Etwa 4 Mal so weit.']]] },
    { id: 'd2', f: ['Woran erkennst du im Weg-Zeit-Diagramm, dass der Wagen schneller wird?', 'Schau auf dein Diagramm. Woran siehst du: Der Wagen wird schneller?'], r: 'steiler', t: ['Bei gleichbleibender Geschwindigkeit wäre es eine Gerade. Was ist hier anders?', 'Ein Wagen fährt immer gleich schnell. Dann ist die Linie gerade. Was ist hier anders?'], a: [['steiler', ['Die Kurve wird immer steiler', 'Die Kurve wird immer steiler.']], ['gerade', ['Die Punkte liegen auf einer Geraden durch den Ursprung', 'Die Punkte liegen auf einer geraden Linie.']], ['flacher', ['Die Kurve wird immer flacher', 'Die Kurve wird immer flacher.']]] },
    { id: 'd3', f: ['Du hast die Beschleunigung für zwei Wege berechnet. Was zeigt der Vergleich?', 'Du hast a für 2 Wege berechnet. Was siehst du?'], r: 'gleich', t: ['Vergleiche deine Ergebnisse. Kleine Unterschiede kommen vom Runden und Messen.', 'Vergleiche die 2 Ergebnisse. Kleine Unterschiede sind normal.'], a: [['lang', ['Die Beschleunigung wächst mit dem Weg', 'Langer Weg: viel größere Beschleunigung.']], ['gleich', ['Die Beschleunigung ist auf der ganzen Bahn etwa gleich', 'Die Beschleunigung ist etwa gleich.']], ['null', ['Es gibt keine Beschleunigung, weil der Wagen keinen Motor hat', 'Es gibt keine Beschleunigung. Der Wagen hat keinen Motor.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['In der doppelten Zeit …', 'Im Diagramm sieht man, dass …']],
    2: [['Vergleiche die beschleunigte Bewegung mit der gleichförmigen: Was ist bei Weg, Zeit und Diagramm anders?', 'Vergleiche: Ein Wagen fährt immer gleich schnell. Ein anderer wird schneller. Was ist im Diagramm anders?'], []],
    3: [['Ein Fahrrad rollt aus dem Stand einen Hang hinunter und schafft in 2 s einen Weg von 3 m. Sage voraus, wie weit es nach 4 s ist, und nenne einen Grund, warum es in Wirklichkeit etwas weniger ist.', 'Ein Fahrrad rollt einen Berg hinunter. Nach 2 s ist es 3 m weit. Wie weit ist es nach 4 s? Warum ist es in echt etwas weniger?'], []],
  },
  hilfen: {
    aufbauen: [['Der Wagen hat keinen Motor. Er muss oben losrollen.', 'Der Wagen hat keinen Motor. Er rollt von oben los.'], ['Die Uhr stoppt, wenn der Wagen durch das Licht rollt.', 'Der Wagen rollt durch die Lichtschranke. Dann stoppt die Uhr.']],
    messen: [['Stelle die Lichtschranke ein, lass den Wagen los und lies die Stoppuhr ab, wenn er durch ist.', 'Stelle den Weg ein. Lass den Wagen los. Lies dann die Uhr ab.'], ['Trage alle Stellen der Stoppuhr ein, zum Beispiel 1,25.', 'Schreibe alle Ziffern auf, zum Beispiel 1,25.']],
    auswerten: [['t² bedeutet t mal t. Rechne zuerst t · t und dann 2 · s geteilt durch das Ergebnis.', 't² heißt: t mal t. Rechne zuerst t mal t.']],
  },
  glossar: [
    ['Beschleunigung', ['Sie gibt an, um wie viel sich die Geschwindigkeit in jeder Sekunde ändert, Formelzeichen a.', 'So viel schneller wird etwas in 1 Sekunde. Das Zeichen ist a.'], '<path d="M8 30h12M28 30h20M56 30h34M82 22l9 8-9 8"/>'],
    ['aus dem Stand', ['Am Anfang ist die Geschwindigkeit 0.', 'Am Anfang steht der Wagen still.'], '<path d="M20 22h44v14H20zM8 50h84"/><circle cx="31" cy="42" r="7"/><circle cx="54" cy="42" r="7"/>'],
    ['t²', ['t Quadrat bedeutet t mal t.', 't mal t. Beispiel: 3² = 3 · 3 = 9.'], '<path d="M32 12h36v36H32zM44 12v36M56 12v36M32 24h36M32 36h36"/>'],
    ['Lichtschranke', ['Merkt, wenn etwas durch einen Lichtstrahl fährt, und stoppt die Uhr.', 'Der Wagen fährt durch Licht. Dann stoppt die Uhr.'], '<path d="M20 8v44M80 8v44"/><path d="M20 28h60" stroke="#c01530" stroke-dasharray="6 5"/>'],
  ],
  mappe: {
    weg: ['Ich habe einen Wagen aus dem Stand eine geneigte Bahn hinunterrollen lassen und mit einer Lichtschranke gemessen, wie lange er für verschiedene Wege braucht.', 'Ein Wagen ist eine schräge Bahn hinuntergerollt. Ich habe die Zeit für verschiedene Wege gemessen.'],
    echt: ['Wir haben einen Wagen aus dem Stand eine geneigte Bahn hinunterrollen lassen und gestoppt, wie lange er für verschiedene Wege braucht.', 'Ein Wagen ist eine schräge Bahn hinuntergerollt. Wir haben die Zeit für verschiedene Wege gestoppt.'],
    merke: ['Bei gleichbleibender Beschleunigung aus dem Stand gilt s = ½ · a · t². In der doppelten Zeit schafft der Wagen den vierfachen Weg. Das Weg-Zeit-Diagramm ist eine Kurve, die immer steiler wird.', 'Der Wagen wird immer schneller. Doppelte Zeit heißt: 4 Mal so weit. Die Kurve im Diagramm wird immer steiler. Es gilt s = ½ · a · t².'],
  },
  kamera: { schraeg: [-0.18, 1.08, 16.5], vorn: [0, 1.38, 14.5], ziel: [0, 0.7, 0] },
  szene(k) {
    k.tisch(13.6, 7.6);
    const S0 = Math.asin(KLOTZ / L), dreh = n => Math.asin(n * KLOTZ / L);
    // Punkt der Bahnoberfläche beim Weg s (cm), Bahn n Klötze hoch
    const ort = (s, n) => [RE - (L - s) * M * Math.cos(dreh(n)), FUSS + (L - s) * M * Math.sin(dreh(n)), -0.6];
    const bahn = k.gruppe([RE, FUSS, -0.6]), alu = k.mat(0xaab2bd, { metalness: 0.5, roughness: 0.4 });
    k.box(L * M + 1.6, 0.14, 1.9, alu, [-L * M / 2 - 0.5, -0.07, 0.15], bahn);
    for (const z of [-0.78, 0.5]) k.box(L * M + 1.6, 0.12, 0.08, 0x5b6472, [-L * M / 2 - 0.5, 0.05, z], bahn);
    k.lineal(L, M, [-L * M, 0.012, 0.82], bahn, { alle: 20, tiefe: 0.5 });
    k.box(0.18, 0.5, 1.1, 0xc01530, [0.2, 0.2, -0.15], bahn); // Prellbock
    k.box(0.4, FUSS - 0.14, 1.6, 0x2b2f38, [-0.3, -0.14 - (FUSS - 0.14) / 2 + 0.01, 0.1], bahn);
    const fuss = k.box(0.4, FUSS - 0.14, 1.6, 0x2b2f38, [-L * M - 0.2, -0.14 - (FUSS - 0.14) / 2 + 0.01, 0.1], bahn);
    fuss.rotation.z = S0;
    const holz = [0, 1].map(i => { const g = k.gruppe([RE - L * M - 0.2, i * KLOTZ * M, -0.5]); k.box(1, KLOTZ * M - 0.01, 1.9, i ? 0xc58f4e : 0xb67c3b, [0, KLOTZ * M / 2, 0], g); for (const x of [-0.25, 0.1]) k.box(0.03, 0.01, 1.9, 0x8f5f2b, [x, KLOTZ * M, 0], g); return g; });
    k.platz('start', ort(0, 1)); k.platz('messpunkt', ort(70, 1)); k.platz('tisch', [2.6, 0, 2.6]);
    const wagen = k.teil('wagen');
    k.box(1, 0.2, 0.62, 0x1746d1, [-0.5, 0.3, 0], wagen); k.zylinder(0.36, 0.3, 0x1746d1, [-0.58, 0.54, 0], wagen, { r2: 0.24, ecken: 4 }).rotation.y = Math.PI / 4; k.box(0.12, 0.12, 0.62, 0xffc400, [-0.03, 0.28, 0], wagen);
    const raeder = [[-0.2, 0.34], [-0.8, 0.34], [-0.2, -0.34], [-0.8, -0.34]].map(([x, z]) => { const g = k.gruppe([x, 0.17, z], wagen); k.zylinder(0.17, 0.1, 0x222222, [0, 0, 0], g, { liegend: 'z' }); k.box(0.24, 0.05, 0.12, 0xffffff, [0, 0, 0], g); return g; });
    const schranke = k.teil('schranke');
    for (const z of [-0.9, 0.58]) { k.box(0.16, 1.5, 0.12, 0x222222, [0, 0.75, z], schranke); k.zylinder(0.07, 0.06, 0xc01530, [0, 0.45, z + (z < 0 ? 0.08 : -0.08)], schranke, { liegend: 'z' }); }
    k.box(0.22, 0.16, 1.62, 0x222222, [0, 1.5, -0.16], schranke);
    const licht = k.strahl([0, 0.45, -0.84], [0, 0.45, 0.52], 0xff2020, 0.025, { wohin: schranke });
    const uhr = stoppuhr(k, k.teil('uhr'));
    const klotz = k.teil('klotz'); k.box(1, 0.44, 0.8, 0xb67c3b, [0, 0.22, 0], klotz);
    k.ziehbar(schranke, 's', { wert: x => (x - RE) / M + L, hoehe: 0.8 });
    return z => {
      const n = z.e.kloetze, w = dreh(n);
      bahn.rotation.z = -w; holz[1].visible = n === 2;
      for (const [platz, s] of [['start', z.r ? z.r.ort : 0], ['messpunkt', z.r ? z.e.s : 70]]) if (z.plaetze[platz]) { const g = k.teil(z.plaetze[platz]); g.position.set(...ort(s, n)); g.rotation.z = -w; }
      uhr.zeige(z.r ? `${zahl(z.fertig ? z.r.t : z.r.uhr, 2)} s` : '– s');
      if (!z.r) return;
      for (const r of raeder) r.rotation.z = -z.r.ort * M / 0.17;
      licht.visible = !(z.r.ort >= z.e.s && z.r.ort - 1 / M <= z.e.s);
    };
  },
  plan(z) {
    const p = z.plaetze, n = z.e.kloetze, X = 540, Y = 296, w = Math.asin(n * KLOTZ / L), g = w * 180 / Math.PI, x = s => X - (L - s) * 2.3 * Math.cos(w), y = s => Y - (L - s) * 2.3 * Math.sin(w);
    const auf = (s, bild) => `<g transform="translate(${x(s).toFixed(1)} ${y(s).toFixed(1)}) rotate(${g.toFixed(2)})">${bild}</g>`, s0 = z.r ? z.e.s : 70;
    const bild = {
      wagen: kasten(-42, -28, 42, 18, { fill: '#1746d1' }) + kasten(-34, -40, 20, 12, { fill: '#1746d1' }) + kreis(-33, -8, 7) + kreis(-10, -8, 7),
      schranke: kasten(-5, -80, 10, 80, { fill: '#c01530' }) + text(0, -90, 'Lichtschranke'), uhr: stoppuhr2(0, -44, '–'), klotz: kasten(-22, -20, 44, 20, { fill: '#c58f4e' }),
    };
    let s = linie(20, 318, 580, 318);
    for (let i = 0; i < n; i++) s += kasten(x(0) - 32, 318 - 18.4 * (i + 1), 44, 18.4, { fill: '#c58f4e', 'stroke-width': 2 });
    s += linie(X - 6, Y + 4, X - 6, 318, { 'stroke-width': 6 });
    s += auf(L, kasten(-L * 2.3 - 46, 0, L * 2.3 + 56, 6, { fill: '#aab2bd', 'stroke-width': 2 }) + kasten(6, -22, 8, 22, { fill: '#c01530', 'stroke-width': 2 }));
    for (const c of [0, 40, 80, 120, 160, 200]) s += linie(x(c), 318, x(c), 328, { 'stroke-width': 2 }) + text(x(c), 346, c);
    s += text(300, 370, 's in cm');
    s += p.messpunkt ? auf(s0, bild[p.messpunkt]) : leer2(x(s0), y(s0) - 16);
    s += p.start ? auf(z.r?.ort || 0, bild[p.start]) : leer2(x(0), y(0) - 16);
    s += p.tisch === 'uhr' ? stoppuhr2(420, 70, z.r ? `${zahl(z.fertig ? z.r.t : z.r.uhr, 2)} s` : '– s') + text(420, 128, 'Stoppuhr') : p.tisch ? `<g transform="translate(420 110)">${bild[p.tisch]}</g>` : leer2(420, 70);
    if (z.r) { const yp = Math.min(y(s0), y(0)) - 118; s += pfeil(x(0), Math.max(24, yp), x(s0), Math.max(24, yp)) + text((x(0) + x(s0)) / 2, Math.max(24, yp) - 8, `s = ${s0} cm`); }
    return s;
  },
  status: z => (z.fertig ? ['Der Wagen ist durch die Lichtschranke gerollt. Lies die Stoppuhr ab.', 'Der Wagen ist durch. Lies die Uhr ab.'] : [`Lichtschranke bei ${z.e.s} cm. Lass den Wagen los.`, `Die Lichtschranke steht bei ${z.e.s} cm. Lass den Wagen los.`]),
  echt: {
    messen: { gleich: [], mindest: 5, ziele: () => [] },
    rechenauftrag: ['Berechnet für den kürzesten und den längsten Weg die Beschleunigung: a = 2 · s : t².', 'Rechnet für den kürzesten und den längsten Weg: 2 mal Weg, durch Zeit, noch einmal durch Zeit.'],
  },
  unterlagen: {
    material: [
      { id: 'wagen', name: 'leicht rollender Wagen oder große Murmel', anzahl: 1, hinweis: 'zum Beispiel Experimentierwagen oder Spielzeugauto ohne Motor' }, { id: 'bahn', name: 'glattes Brett oder Schiene, etwa 2 m lang', anzahl: 1, hinweis: 'für eine Murmel mit Rinne, zum Beispiel ein Kabelkanal' },
      { id: 'klotz', name: 'Klotz oder Bücher, etwa 8 cm hoch', anzahl: 1 }, { id: 'mass', name: 'Maßband', anzahl: 1 }, { id: 'uhr', name: 'Stoppuhr', anzahl: 1, hinweis: 'oder Lichtschranke mit Zeitmesser' }, { id: 'stopp', name: 'weicher Stopper für das Ende der Bahn', anzahl: 1, hinweis: 'zum Beispiel ein Schwamm oder ein Karton' },
    ],
    sicherheit: [['Baut die Bahn auf dem Boden auf oder sichert sie so, dass sie nicht vom Tisch rutschen kann.', 'Baut die Bahn auf dem Boden auf. Sie darf nicht rutschen.'], ['Fangt den Wagen am Ende mit einem weichen Stopper ab. Es liegen keine Murmeln auf dem Boden, auf denen jemand ausrutschen kann.', 'Am Ende liegt ein weicher Stopper. Hebt Murmeln sofort auf.']],
    aufbauten: [{ auftrag: ['Baut eine flach geneigte Bahn von 2 m Länge.', 'Baut eine schräge Bahn. Sie ist 2 m lang.'], schritte: [
      ['Legt ein Ende der Bahn auf den Klotz. Das andere Ende liegt auf dem Boden.', 'Ein Ende liegt auf dem Klotz. Das andere Ende liegt auf dem Boden.'], ['Markiert den Start oben und Messpunkte bei 40, 80, 120, 160 und 180 cm.', 'Macht oben einen Strich für den Start. Macht Striche bei 40, 80, 120, 160 und 180 cm.'],
      ['Legt den weichen Stopper an das untere Ende.', 'Legt den Stopper unten hin.']] }],
    durchfuehrung: [
      ['Haltet den Wagen am Start fest. Lasst ihn los, ohne ihn anzuschieben, und startet gleichzeitig die Stoppuhr.', 'Haltet den Wagen fest. Lasst ihn los. Schiebt nicht. Startet sofort die Uhr.'], ['Stoppt die Zeit am Messpunkt. Messt jeden Weg dreimal und nehmt den Mittelwert.', 'Stoppt am Strich. Messt 3 Mal. Nehmt den Mittelwert.'], ['Wiederholt das für alle Messpunkte. Die Neigung bleibt gleich.', 'Macht das für jeden Strich. Der Klotz bleibt gleich.'],
    ],
    fehler: [[['Die Zeiten für denselben Weg sind sehr verschieden.', 'Die Zeiten sind sehr verschieden.'], ['Macht die Bahn flacher, dann dauert die Fahrt länger. Dieselbe Person lässt los und stoppt.', 'Macht die Bahn flacher. Eine Person lässt los und stoppt.']], [['Der Wagen rollt nicht von allein los.', 'Der Wagen rollt nicht los.'], ['Legt etwas mehr unter oder nehmt einen Wagen, der leichter rollt.', 'Macht die Bahn steiler. Oder nehmt einen anderen Wagen.']]],
    lehrkraft: {
      vorbereitung: ['Bahn vorher testen: Bei 8 cm Höhe auf 2 m dauert die Fahrt über 180 cm etwa 3 s.', 'Alternative: Fahrbahn mit Zuggewicht oder eine Videoanalyse.'],
      erwartung: ['Die Punkte liegen auf einer Kurve, die immer steiler wird. In doppelter Zeit wird etwa der vierfache Weg zurückgelegt.', 'Simulation: a etwa 27 bis 35 cm/s² bei einem Klotz und 66 bis 75 cm/s² bei zwei Klötzen. Der Startcode verändert die Rollreibung.', 'Eine Murmel hat eine kleinere Beschleunigung als ein Wagen, weil auch ihre Drehung Energie braucht: a ist dann höchstens etwa fünf Siebtel von g mal Höhe durch Länge.', 'Mit Handstoppung sind bei kurzen Wegen große Abweichungen normal. a wird dort oft zu klein oder zu groß.'],
      typisch: ['Weg und Zeit werden auch hier für proportional gehalten.', 'Mittlere Geschwindigkeit s : t und Endgeschwindigkeit werden verwechselt.', 'Der Wagen wird beim Loslassen angeschoben.'],
    },
  },
};
