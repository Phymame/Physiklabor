// Gleichförmige Bewegung: Ein Wagen fährt mit fester Geschwindigkeit, eine Lichtschranke stoppt die Zeit. Wege in cm.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfeil, text } from '../../zeichnen.js';

const M = 0.055, LINKS = -5.5; // 1 cm auf dem Tisch
const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',');

export default {
  titel: 'Gleichförmige Bewegung',
  frage: ['Woran erkennt man, dass sich ein Wagen mit gleichbleibender Geschwindigkeit bewegt?', 'Ein Wagen fährt immer gleich schnell. Woran siehst du das?'],
  parameter: zufall => ({ v: zufall(28, 46, 1) }), // cm/s in Stufe 1
  regler: [
    { id: 's', name: ['Lichtschranke bei Weg s', 'Die Lichtschranke steht bei'], einheit: 'cm', min: 20, max: 180, schritt: 10, start: 40 },
    { id: 'stufe', ab: 2, name: ['Motorstufe', 'Motor'], start: 1, wahl: [[1, ['Stufe 1', 'Stufe 1']], [2, ['Stufe 2', 'Stufe 2']]] },
  ],
  rechne(e, p, zeit) {
    const v = p.v * (e.stufe === 2 ? 1.5 : 1);
    return { v, t: Math.round(100 * e.s / v) / 100, ort: Math.min(200, v * zeit), uhr: Math.min(zeit, e.s / v) };
  },
  lauf: { ende: (e, p) => Math.min(200, e.s + 15) / (p.v * (e.stufe === 2 ? 1.5 : 1)), tempo: 1, knopf: ['Wagen starten', 'Wagen starten'] },

  vermutung: {
    frage: ['Der Wagen fährt gleichmäßig. Er soll den doppelten Weg fahren. Wie lange braucht er?', 'Der Weg ist doppelt so lang. Wie lange fährt der Wagen?'],
    antworten: [['doppelt', ['Doppelt so lange', 'Doppelt so lange.']], ['gleich', ['Gleich lange', 'Gleich lange.']], ['mehr', ['Mehr als doppelt so lange', 'Mehr als doppelt so lange.']]],
  },
  aufbau: {
    plaetze: [{ id: 'start', name: ['Am Start der Bahn', 'Am Start'] }, { id: 'messpunkt', name: ['Am Messpunkt über der Bahn', 'Am Messpunkt'] }, { id: 'tisch', name: ['Neben der Bahn, mit Kabel', 'Neben der Bahn'] }],
    teile: [{ id: 'schranke', name: ['Lichtschranke', 'Lichtschranke'] }, { id: 'uhr', name: ['Stoppuhr', 'Stoppuhr'] }, { id: 'wagen', name: ['Wagen mit Motor', 'Wagen mit Motor'] }, { id: 'waage', name: ['Waage', 'Waage'], ab: 2 }],
    loesung: { start: 'wagen', messpunkt: 'schranke', tisch: 'uhr' },
  },
  messen: {
    x: 't',
    groessen: [
      { id: 't', aus: 'ablesen', name: ['Zeit', 'Zeit'], kopf: 't in s', stellen: 2, toleranz: 0.03, grenzen: [0.05, 120] },
      { id: 's', aus: 'regler', name: ['Weg', 'Weg'], kopf: 's in cm', stellen: 0, grenzen: [5, 2000] },
      { id: 'v', aus: 'rechnen', name: ['Geschwindigkeit', 'Geschwindigkeit'], kopf: 'v in cm/s', stellen: 1, berechne: w => w.s / w.t },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, gleich: ['stufe'], gleichText: ['Immer dieselbe Motorstufe', 'Der Motor blieb gleich'],
    probe: [40, 60, 90, 120, 150, 180].map(s => ({ s })),
    ziele: werte => [[werte.some(w => w.s <= 60) && werte.some(w => w.s >= 140), ['Ein Weg bis 60 cm und einer ab 140 cm', 'Ein kurzer Weg (bis 60 cm) und ein langer Weg (ab 140 cm)']]],
    anzeigen: z => [{ art: 'uhr', name: ['Stoppuhr', 'Stoppuhr'], wert: z.fertig ? z.r.t : z.r.uhr, stellen: 2, einheit: 's' }],
  },
  auswerten: {
    diagramm: { x: 't', y: 's', rechts: werte => achse(Math.max(...werte.map(w => w.t)), 't in s'), oben: { ende: 200, schritt: 20 }, linie: 'ursprung' },
    rechnungen(werte) {
      const kurz = werte[0], lang = werte.at(-1);
      const eine = (id, w, name) => ({ id, name: [`Geschwindigkeit auf dem ${name} Weg`, `Geschwindigkeit auf dem ${name} Weg`], einheit: 'cm/s', wert: w.s / w.t, toleranz: { rel: 0.02 },
        ansatz: { 1: [`v = s : t = ${w.s} cm : ${zahl(w.t, 2)} s`, `Rechne: ${w.s} : ${zahl(w.t, 2)}`], 2: [`v = s : t, mit s = ${w.s} cm und t = ${zahl(w.t, 2)} s`, `v = s : t. Der Weg ist ${w.s} cm. Die Zeit ist ${zahl(w.t, 2)} s.`], 3: [`s = ${w.s} cm, t = ${zahl(w.t, 2)} s`, `Weg: ${w.s} cm. Zeit: ${zahl(w.t, 2)} s.`] },
        fallen: [[w.t / w.s, ['Du hast Zeit durch Weg geteilt. Geschwindigkeit ist Weg durch Zeit.', 'Falsch herum! Rechne Weg durch Zeit.']], [w.s * w.t, ['Du hast malgenommen. Geschwindigkeit ist Weg durch Zeit.', 'Nicht mal, sondern geteilt: Weg durch Zeit.']]] });
      return [eine('kurz', kurz, 'kurzen'), eine('lang', lang, 'langen'),
        { id: 'kmh', ab: 3, name: ['Rechne die Geschwindigkeit auf dem langen Weg in km/h um', 'Wie viel km/h sind das?'], ansatz: ['1 m/s = 3,6 km/h', '1 m/s sind 3,6 km/h.'], einheit: 'km/h', wert: lang.s / lang.t / 100 * 3.6, toleranz: { rel: 0.03 }, fallen: [[lang.s / lang.t * 3.6, ['Du hast cm/s eingesetzt. Rechne zuerst in m/s um.', 'Rechne zuerst cm in m um.']]] }];
    },
  },
  deuten: [
    { id: 'd1', f: ['Wie sieht das Weg-Zeit-Diagramm einer gleichförmigen Bewegung aus?', 'Wie sieht dein Diagramm aus?'], r: 'gerade', t: ['Schau, wie deine Punkte liegen.', 'Schau auf deine Punkte. Liegen sie auf einer Linie?'], a: [['gerade', ['Eine Gerade durch den Ursprung', 'Eine gerade Linie. Sie beginnt bei 0.']], ['kurve', ['Eine Kurve, die immer steiler wird', 'Eine Kurve. Sie wird steiler.']], ['waagerecht', ['Eine waagerechte Linie', 'Eine Linie ganz waagerecht.']]] },
    { id: 'd2', f: ['Ein zweiter Wagen ist schneller. Wie liegt seine Gerade im Diagramm?', 'Ein anderer Wagen ist schneller. Wie ist seine Linie?'], r: 'steiler', t: ['Der schnellere Wagen kommt in derselben Zeit weiter.', 'Schneller heißt: gleiche Zeit, mehr Weg.'], a: [['steiler', ['Sie ist steiler', 'Sie ist steiler.']], ['flacher', ['Sie ist flacher', 'Sie ist flacher.']], ['gleich', ['Sie ist genauso steil', 'Sie ist gleich.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Bei doppeltem Weg …', 'Die Geschwindigkeit berechnet man, indem …']],
    2: [['Erkläre, woran man im Diagramm und an der Rechnung eine gleichförmige Bewegung erkennt.', 'Woran erkennst du: Der Wagen fährt immer gleich schnell?'], []],
    3: [['Ein Auto fährt mit Tempomat 90 km/h. Beschreibe sein Weg-Zeit-Diagramm und sage voraus, wie weit es in 20 Minuten kommt.', 'Ein Auto fährt immer 90 km/h. Wie sieht das Diagramm aus? Wie weit kommt es in 20 Minuten?'], []],
  },
  hilfen: {
    aufbauen: [['Die Uhr bekommt ihr Signal von dem Gerät, durch das der Wagen fährt.', 'Der Wagen fährt durch die Lichtschranke. Dann stoppt die Uhr.']],
    messen: [['Stelle die Lichtschranke ein, starte den Wagen und lies die Stoppuhr ab, wenn er durch ist.', 'Stelle den Weg ein. Starte den Wagen. Lies dann die Uhr ab.'], ['Trage alle Stellen der Stoppuhr ein, zum Beispiel 1,25.', 'Schreibe alle Ziffern auf, zum Beispiel 1,25.']],
    auswerten: [['v = s : t. Setze den Weg in cm und die Zeit in s ein.', 'Teile den Weg durch die Zeit.']],
  },
  glossar: [
    ['gleichförmig', ['Die Geschwindigkeit ändert sich nicht.', 'Immer gleich schnell.'], '<path d="M10 40h80M22 40v-8M42 40v-8M62 40v-8M82 40v-8"/>'],
    ['Geschwindigkeit', ['Weg geteilt durch die Zeit, Formelzeichen v.', 'Sie sagt, wie schnell etwas ist. Rechne Weg durch Zeit.'], '<path d="M12 44L84 12M70 10l16 2-8 13"/>'],
    ['Lichtschranke', ['Merkt, wenn etwas durch einen Lichtstrahl fährt, und stoppt die Uhr.', 'Der Wagen fährt durch Licht. Dann stoppt die Uhr.'], '<path d="M20 8v44M80 8v44"/><path d="M20 28h60" stroke="#c01530" stroke-dasharray="6 5"/>'],
  ],
  mappe: {
    weg: ['Ich habe einen Wagen mit Motor gleichmäßig fahren lassen und mit einer Lichtschranke gemessen, wie lange er für verschiedene Wege braucht.', 'Ein Wagen mit Motor ist gefahren. Ich habe die Zeit für verschiedene Wege gemessen.'],
    echt: ['Wir haben einen Wagen mit Motor gleichmäßig fahren lassen und gestoppt, wie lange er für verschiedene Wege braucht.', 'Ein Wagen mit Motor ist gefahren. Wir haben die Zeit für verschiedene Wege gestoppt.'],
    merke: ['Bei einer gleichförmigen Bewegung sind Weg und Zeit proportional. Das Weg-Zeit-Diagramm ist eine Gerade durch den Ursprung, und v = s : t bleibt gleich.', 'Gleichförmig heißt: immer gleich schnell. Doppelter Weg braucht doppelte Zeit. Das Diagramm ist eine gerade Linie. v = s : t bleibt gleich.'],
  },
  kamera: { schraeg: [-0.3, 0.95, 16.5], vorn: [0, 1.35, 13], ziel: [0, 0.5, 0] },
  szene(k) {
    k.tisch(13.4, 7);
    k.box(200 * M + 1.4, 0.18, 1.3, 0x5b6472, [0, 0.09, -0.6]);
    k.lineal(200, M, [LINKS, 0.02, 0.6], undefined, { alle: 20, tiefe: 0.55 });
    k.platz('start', [LINKS, 0.18, -0.6]); k.platz('messpunkt', [LINKS + 60 * M, 0.18, -0.6]); k.platz('tisch', [3.6, 0, 2.2]);
    const wagen = k.teil('wagen');
    k.box(1, 0.35, 0.7, 0x1746d1, [-0.5, 0.35, 0], wagen); k.box(0.5, 0.28, 0.55, 0xf4f6fb, [-0.6, 0.66, 0], wagen);
    const raeder = [[-0.2, 0.36], [-0.8, 0.36], [-0.2, -0.36], [-0.8, -0.36]].map(([x, z]) => { const g = k.gruppe([x, 0.17, z], wagen); k.zylinder(0.17, 0.1, 0x222222, [0, 0, 0], g, { liegend: 'z' }); k.box(0.24, 0.05, 0.12, 0xffffff, [0, 0, 0], g); return g; });
    const schranke = k.teil('schranke');
    for (const z of [-0.75, 0.75]) k.box(0.16, 1.5, 0.12, 0x222222, [0, 0.75, z], schranke);
    k.box(0.16, 0.14, 1.62, 0x222222, [0, 1.5, 0], schranke);
    const licht = k.strahl([0, 0.45, -0.7], [0, 0.45, 0.7], 0xff2020, 0.025, { wohin: schranke });
    const uhr = k.messgeraet('Stoppuhr', [0, 0, 0], k.teil('uhr'), 0x222222);
    const waage = k.teil('waage'); k.box(1.4, 0.3, 1.2, 0xf4f6fb, [0, 0.15, 0], waage); k.box(1.2, 0.06, 1, 0x9aa2ab, [0, 0.36, 0], waage);
    k.ziehbar(schranke, 's', { wert: x => (x - LINKS) / M });
    return z => {
      uhr.zeige(z.r ? `${zahl(z.fertig ? z.r.t : z.r.uhr, 2)} s` : '– s');
      if (!z.r) return;
      schranke.position.x = LINKS + z.e.s * M;
      wagen.position.x = LINKS + z.r.ort * M;
      for (const r of raeder) r.rotation.z = -z.r.ort * M / 0.17;
      licht.visible = !(z.r.ort >= z.e.s && z.r.ort - 1 / M <= z.e.s);
    };
  },
  plan(z) {
    const x = cm => 60 + cm * 2.4, p = z.plaetze, s0 = z.r ? z.e.s : 60;
    let s = linie(30, 240, 570, 240) + [0, 40, 80, 120, 160, 200].map(c => linie(x(c), 240, x(c), 252, { 'stroke-width': 2 }) + text(x(c), 272, c)).join('') + text(300, 300, 's in cm');
    if (p.start) s += p.start === 'wagen' ? kasten(x(z.r?.ort || 0) - 40, 205, 40, 24, { fill: '#1746d1' }) + kreis(x(z.r?.ort || 0) - 32, 232, 7) + kreis(x(z.r?.ort || 0) - 9, 232, 7) : kasten(x(0) - 30, 200, 40, 36);
    else s += kreis(x(0), 225, 12, { 'stroke-dasharray': '5 4' });
    if (p.messpunkt) s += p.messpunkt === 'schranke' ? kasten(x(s0) - 5, 150, 10, 90, { fill: '#c01530' }) + text(x(s0), 140, 'Lichtschranke') : kasten(x(s0) - 20, 170, 40, 40);
    else s += kreis(x(s0), 200, 12, { 'stroke-dasharray': '5 4' });
    if (p.tisch) s += p.tisch === 'uhr' ? kasten(250, 40, 130, 56, { rx: 8 }) + text(315, 76, z.r ? `${zahl(z.fertig ? z.r.t : z.r.uhr, 2)} s` : '– s', { 'font-size': 24 }) + text(315, 30, 'Stoppuhr') : kasten(250, 40, 130, 56);
    else s += kreis(315, 68, 12, { 'stroke-dasharray': '5 4' });
    return z.r ? s + pfeil(x(0), 325, x(s0), 325) + text((x(0) + x(s0)) / 2, 348, `s = ${s0} cm`) : s;
  },
  status: z => (z.fertig ? [`Der Wagen ist durch die Lichtschranke gefahren. Lies die Stoppuhr ab.`, 'Der Wagen ist durch. Lies die Uhr ab.'] : [`Lichtschranke bei ${z.e.s} cm. Starte den Wagen.`, `Die Lichtschranke steht bei ${z.e.s} cm. Starte den Wagen.`]),
  echt: {
    messen: { gleich: [], mindest: 5 },
    rechenauftrag: ['Berechne für den kürzesten und den längsten Weg die Geschwindigkeit: v = s : t.', 'Rechne für den kürzesten und den längsten Weg: Weg durch Zeit.'],
  },
  unterlagen: {
    material: [
      { id: 'wagen', name: 'Fahrzeug mit Motor, das gleichmäßig fährt', anzahl: 1, hinweis: 'zum Beispiel batteriebetriebenes Spielzeugauto, möglichst langsam' },
      { id: 'mass', name: 'Maßband', anzahl: 1, hinweis: 'mindestens 2 m' }, { id: 'uhr', name: 'Stoppuhr', anzahl: 1, hinweis: 'oder Lichtschranke mit Zeitmesser' }, { id: 'band', name: 'Klebeband für die Markierungen', anzahl: 1 },
    ],
    sicherheit: [['Lasst das Fahrzeug auf dem Boden fahren, nicht auf dem Tisch. Haltet die Bahn frei, damit niemand stolpert.', 'Das Auto fährt auf dem Boden. Niemand steht auf der Bahn.']],
    aufbauten: [{ auftrag: ['Baut eine gerade Messstrecke von 2 m.', 'Baut eine gerade Strecke. Sie ist 2 m lang.'], schritte: [
      ['Klebt das Maßband gerade auf den Boden.', 'Klebt das Maßband gerade auf den Boden.'], ['Markiert den Start bei 0 cm und Messpunkte bei 40, 80, 120, 160 und 200 cm.', 'Macht Striche bei 0, 40, 80, 120, 160 und 200 cm.'],
      ['Setzt das Fahrzeug etwa 20 cm vor den Start, damit es beim Start schon gleichmäßig fährt.', 'Das Auto steht 20 cm vor dem Start.']] }],
    durchfuehrung: [
      ['Startet das Fahrzeug. Drückt auf die Stoppuhr, wenn es den Start überfährt, und noch einmal am ersten Messpunkt.', 'Auto an. Am Start: Stoppuhr an. Am ersten Strich: Stoppuhr aus.'],
      ['Wiederholt das für jeden Messpunkt. Messt jede Zeit am besten dreimal und nehmt den Mittelwert.', 'Macht das für jeden Strich. Messt 3 Mal. Nehmt den Wert in der Mitte.'],
    ],
    fehler: [[['Die Werte liegen nicht auf einer Geraden.', 'Die Punkte liegen nicht auf einer Linie.'], ['Bei kurzen Zeiten fällt die Reaktionszeit stark ins Gewicht. Nehmt längere Wege oder ein langsameres Fahrzeug.', 'Kurze Zeiten sind schwer zu stoppen. Nehmt längere Wege.']], [['Das Fahrzeug fährt eine Kurve.', 'Das Auto fährt schief.'], ['Stellt die Lenkung gerade oder lasst es an einer Leiste entlangfahren.', 'Lasst das Auto an einer Leiste fahren.']]],
    lehrkraft: {
      vorbereitung: ['Fahrzeuge testen: Sie sollen auf 2 m gleichmäßig und möglichst langsam fahren.', 'Batterien prüfen. Schwache Batterien machen das Fahrzeug langsamer.'],
      erwartung: ['Die Punkte liegen ungefähr auf einer Geraden durch den Ursprung.', 'Mit Handstoppung sind Abweichungen von etwa 0,2 s je Messung normal.'],
      typisch: ['Weg-Zeit-Diagramm wird als Bild der Bahn gedeutet.', 'Start und Stopp werden vom stehenden Fahrzeug aus gemessen, der Anlauf verfälscht die Zeit.'],
    },
  },
};
