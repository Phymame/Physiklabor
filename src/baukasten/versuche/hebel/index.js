// Zweiseitiger Hebel: links hängt ein festes Gewicht, rechts zieht ein Kraftmesser senkrecht nach unten, bis der Hebel waagerecht ist.
// Vereinfachungen: Der Hebel ist ohne Lasten ausgeglichen, keine Reibung am Drehpunkt, Kraftmesser vorher auf 0 gestellt, 100 g entsprechen 1 N.
// Längen in cm, Kräfte in N. Auf dem Tisch ist 1 cm = 0,16 Einheiten.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { fallenOhne, gewichte2D, gewichte3D, kraftmesser2D, kraftmesser3D, kraftmesserLaenge, kraftSkala, stoppuhr2D, stoppuhr3D, zahl } from './kraftmesser.js';

const M = 0.16, H = 4.7, KIPP = 0.2; // Maßstab, Höhe des Drehpunkts, Neigung ohne Kraftmesser
const LINKS = [[2, 14], [2, 16], [2, 18], [2, 20], [3, 10], [3, 12], [4, 8], [4, 10]]; // Kraft und Hebelarm links
const MESSER = { max: 5, fein: 0.1, laenge: 1.7, hub: 0.95, r: 0.2 };

export default {
  titel: 'Hebel',
  frage: ['Wann ist ein Hebel im Gleichgewicht?', 'Wann bleibt ein Hebel waagerecht?'],
  parameter(zufall) { const [F, a] = LINKS[Math.min(LINKS.length - 1, Math.floor(zufall(0, LINKS.length)))]; return { F, a }; },
  regler: [{ id: 'a', name: ['Hebelarm rechts a', 'Hebelarm rechts a'], einheit: 'cm', min: 8, max: 30, schritt: 2, start: 20 }],
  rechne: (e, p) => ({ F: p.F * p.a / e.a }),

  vermutung: {
    frage: ['Links hängt ein Gewicht. Rechts ziehst du nach unten, bis der Hebel waagerecht ist. Jetzt ziehst du doppelt so weit weg vom Drehpunkt. Wie viel Kraft brauchst du?', 'Links hängt ein Gewicht. Du ziehst rechts. Jetzt ziehst du doppelt so weit weg von der Mitte. Wie viel Kraft brauchst du?'],
    antworten: [['gleich', ['Gleich viel Kraft', 'Gleich viel Kraft.']], ['halb', ['Halb so viel Kraft', 'Halb so viel Kraft.']], ['doppelt', ['Doppelt so viel Kraft', 'Doppelt so viel Kraft.']]],
  },
  aufbau: {
    plaetze: [{ id: 'drehpunkt', name: ['Am Drehpunkt', 'Am Drehpunkt'] }, { id: 'links', name: ['Links am Hebel', 'Links am Hebel'] }, { id: 'rechts', name: ['Rechts, zum Messen', 'Rechts, zum Messen'] }],
    teile: [{ id: 'kraftmesser', name: ['Kraftmesser', 'Kraftmesser'] }, { id: 'stange', name: ['Hebelstange', 'Hebelstange'] }, { id: 'uhr', name: ['Stoppuhr', 'Stoppuhr'], ab: 2 }, { id: 'gewicht', name: ['Gewichtsstücke', 'Gewichte'] }],
    loesung: { drehpunkt: 'stange', links: 'gewicht', rechts: 'kraftmesser' },
  },
  messen: {
    x: 'a',
    groessen: [
      { id: 'a', aus: 'regler', name: ['Hebelarm rechts', 'Hebelarm rechts'], kopf: 'a in cm', stellen: 0, grenzen: [2, 100] },
      { id: 'F', aus: 'ablesen', name: ['Kraft rechts', 'Kraft rechts'], kopf: 'F in N', stellen: 1, toleranz: 0.1, grenzen: [0.05, 20] },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, vorschlag: [10, 14, 20, 30],
    probe: [8, 10, 14, 20, 24, 30].map(a => ({ a })),
    ziele: werte => [[werte.some(w => w.a <= 10) && werte.some(w => w.a >= 26), ['Ein Hebelarm bis 10 cm und einer ab 26 cm', 'Ein kurzer Hebelarm (bis 10 cm) und ein langer (ab 26 cm)']]],
    anzeigen: z => [{ art: 'bild', name: ['Kraftmesser, vergrößert', 'Kraftmesser, groß'], svg: kraftSkala(z.r.F, MESSER), flaeche: '0 0 600 160' }],
  },
  auswerten: {
    diagramm: { x: 'a', y: 'F', rechts: werte => (werte.at(-1).a <= 30 ? { ende: 30, schritt: 5 } : achse(werte.at(-1).a, 'a in cm')), oben: werte => achse(Math.max(...werte.map(w => w.F)), 'F in N'), linie: 'kurve' },
    rechnungen(werte) {
      const nah = werte[0], fern = werte.at(-1);
      const eine = (id, w, wort) => ({ id, name: [`Drehmoment rechts beim ${wort} Hebelarm`, `Drehmoment rechts beim ${wort} Hebelarm`], einheit: 'N·cm', wert: w.F * w.a, toleranz: { rel: 0.02 },
        ansatz: { 1: [`Drehmoment = F · a = ${zahl(w.F)} N · ${w.a} cm`, `Rechne: ${zahl(w.F)} mal ${w.a}`], 2: [`Drehmoment = F · a, mit F = ${zahl(w.F)} N und a = ${w.a} cm`, `Drehmoment = Kraft mal Hebelarm. F ist ${zahl(w.F)} N. a ist ${w.a} cm.`], 3: [`F = ${zahl(w.F)} N, a = ${w.a} cm`, `Kraft: ${zahl(w.F)} N. Hebelarm: ${w.a} cm.`] },
        fallen: fallenOhne(w.F * w.a, 0.02, [[w.a / w.F, ['Du hast geteilt. Drehmoment ist Kraft mal Hebelarm.', 'Nicht teilen. Rechne Kraft mal Hebelarm.']], [w.F / w.a, ['Du hast geteilt. Drehmoment ist Kraft mal Hebelarm.', 'Nicht teilen. Rechne Kraft mal Hebelarm.']], [w.F + w.a, ['Du hast addiert. Drehmoment ist Kraft mal Hebelarm.', 'Nicht plus. Rechne Kraft mal Hebelarm.']]]) });
      const f50 = fern.F * fern.a / 50;
      return [eine('kurz', nah, 'kürzesten'), eine('lang', fern, 'längsten'),
        { id: 'weit', ab: 3, name: ['Welche Kraft brauchst du bei einem Hebelarm von 50 cm? Rechne mit dem Drehmoment beim längsten Hebelarm.', 'Der Hebelarm ist 50 cm. Wie groß ist die Kraft? Nimm das Drehmoment vom längsten Hebelarm.'], ansatz: ['Das Drehmoment bleibt gleich: F = Drehmoment : a', 'Das Drehmoment bleibt gleich. Rechne: Drehmoment durch Hebelarm.'], einheit: 'N', wert: f50, toleranz: { abs: 0.03, rel: 0.04 },
          fallen: fallenOhne(f50, 0.06, [[fern.F * 50 / fern.a, ['Du hast mit wachsender Kraft gerechnet. Schau in dein Diagramm: Was macht die Kraft bei längerem Hebelarm?', 'Schau in dein Diagramm. Wird die Kraft größer oder kleiner?']]]) }];
    },
  },
  deuten: [
    { id: 'd1', f: ['Rechne auch für die linke Seite Kraft mal Hebelarm und vergleiche mit rechts. Wann ist der Hebel im Gleichgewicht?', 'Rechne auch links: Kraft mal Hebelarm. Wann ist der Hebel waagerecht?'], r: 'moment', t: ['Kraft und Hebelarm der linken Seite kennst du aus dem Schritt „Messen“. Vergleiche mit deinen beiden Rechnungen.', 'Kraft und Hebelarm von links kennst du vom Messen. Schau dort noch einmal nach. Vergleiche mit deiner Rechnung.'],
      a: [['kraft', ['Wenn links und rechts die gleiche Kraft wirkt', 'Wenn die Kräfte gleich sind.']], ['moment', ['Wenn Kraft mal Hebelarm links und rechts gleich groß ist', 'Wenn Kraft mal Hebelarm auf beiden Seiten gleich ist.']], ['arm', ['Wenn die Hebelarme links und rechts gleich lang sind', 'Wenn die Hebelarme gleich lang sind.']]] },
    { id: 'd2', f: ['Du verdreifachst den Hebelarm rechts. Welche Kraft brauchst du dann für das Gleichgewicht?', 'Der Hebelarm rechts wird 3 Mal so lang. Wie viel Kraft brauchst du?'], r: 'drittel', t: ['Das Drehmoment rechts muss gleich bleiben. Rechne mit einem Beispiel aus deiner Tabelle.', 'Kraft mal Hebelarm bleibt gleich. Rechne ein Beispiel.'],
      a: [['dreifach', ['Die dreifache Kraft', '3 Mal so viel Kraft.']], ['gleich', ['Die gleiche Kraft', 'Gleich viel Kraft.']], ['drittel', ['Ein Drittel der Kraft', 'Ein Drittel der Kraft.']]] },
    { id: 'd3', f: ['Du schneidest dicke Pappe mit einer Schere. Wo muss die Pappe liegen, damit du am wenigsten Kraft brauchst?', 'Du schneidest dicke Pappe mit der Schere. Wo geht es am leichtesten?'], r: 'nah', t: ['Die Schraube der Schere ist der Drehpunkt. Wann ist das Drehmoment der Pappe klein?', 'Die Schraube ist der Drehpunkt. Wann ist Kraft mal Hebelarm bei der Pappe klein?'],
      a: [['nah', ['Nah an der Schraube der Schere', 'Nah an der Schraube.']], ['spitze', ['Vorn an der Spitze der Schere', 'Vorn an der Spitze.']], ['egal', ['Das ist überall gleich', 'Das ist egal.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je länger der Hebelarm ist, …', 'Der Hebel ist im Gleichgewicht, wenn …']],
    2: [['Erkläre mit dem Drehmoment, wann ein Hebel im Gleichgewicht ist. Nenne ein Beispiel aus dem Alltag.', 'Wann bleibt ein Hebel waagerecht? Erkläre es mit Kraft mal Hebelarm. Nenne ein Beispiel.'], []],
    3: [['Auf einer Wippe sitzt ein Kind mit 30 kg 2 m vom Drehpunkt entfernt. Erkläre mit einer Rechnung, wo sich eine Person mit 60 kg hinsetzen muss.', 'Ein Kind mit 30 kg sitzt auf einer Wippe. Es sitzt 2 m weit weg von der Mitte. Wo muss eine Person mit 60 kg sitzen? Rechne und erkläre.'], []],
  },
  hilfen: {
    aufbauen: [['Zuerst kommt die Stange an den Drehpunkt. Links hängt etwas, das nach unten zieht.', 'Die Stange kommt in die Mitte. Links hängt etwas Schweres.'], ['Rechts willst du eine Kraft messen.', 'Rechts misst du die Kraft.']],
    messen: [['Lies am roten Zeiger ab. Ein kleiner Strich sind 0,1 N.', 'Schau auf den roten Strich. Ein kleiner Strich ist 0,1 N.'], ['Verändere den Hebelarm in großen Schritten. Du kannst den Fuß des Kraftmessers auch ziehen.', 'Nimm kurze und lange Hebelarme. Du kannst den Fuß auch ziehen.']],
    auswerten: [['Suche zuerst den Hebelarm auf der Achse nach rechts und gehe dann senkrecht nach oben.', 'Zuerst nach rechts zum Hebelarm. Dann nach oben.'], ['Drehmoment = Kraft mal Hebelarm, F · a.', 'Rechne Kraft mal Hebelarm.']],
  },
  glossar: [
    ['Hebelarm', ['Abstand vom Drehpunkt bis zu der Stelle, an der die Kraft senkrecht zum Hebel zieht.', 'So weit ist es vom Drehpunkt bis zur Kraft.'], '<path d="M8 22h84M50 22v30M38 54h24M80 22v26M75 42l5 7 5-7"/><path d="M50 10h30M56 6l-6 4 6 4M74 6l6 4-6 4" stroke="#c01530"/>'],
    ['Drehpunkt', ['Um diesen Punkt dreht sich der Hebel.', 'Hier dreht sich der Hebel.'], '<path d="M10 30l80-14M50 23v30M38 55h24"/><circle cx="50" cy="23" r="6" fill="#c01530"/>'],
    ['Drehmoment', ['Kraft mal Hebelarm. Es sagt, wie stark eine Kraft den Hebel dreht. Einheit: N·cm.', 'Kraft mal Hebelarm. So stark dreht die Kraft den Hebel.'], '<path d="M10 40h70M80 40v16M75 50l5 7 5-7"/><path d="M30 14a34 34 0 0 1 44 12M64 25l11 3 2-11" stroke="#c01530"/>'],
    ['Gleichgewicht', ['Der Hebel dreht sich nicht und bleibt waagerecht.', 'Der Hebel bleibt waagerecht. Er kippt nicht.'], '<path d="M8 20h84M50 20v32M38 54h24M22 20v12M78 20v12"/><circle cx="22" cy="38" r="6"/><circle cx="78" cy="38" r="6"/>'],
  ],
  mappe: {
    weg: ['Ich habe links ein festes Gewicht an einen Hebel gehängt. Rechts habe ich den Hebelarm verändert und jedes Mal die Kraft gemessen, bei der der Hebel waagerecht ist.', 'Links hing immer das gleiche Gewicht. Rechts habe ich den Hebelarm verändert. Ich habe jedes Mal die Kraft gemessen. Der Hebel war dabei waagerecht.'],
    echt: ['Wir haben links ein festes Gewicht an einen Hebel gehängt. Rechts haben wir den Hebelarm verändert und jedes Mal die Kraft gemessen, bei der der Hebel waagerecht ist.', 'Links hing immer das gleiche Gewicht. Rechts haben wir den Hebelarm verändert. Wir haben jedes Mal die Kraft gemessen. Der Hebel war dabei waagerecht.'],
    merke: ['Ein Hebel ist im Gleichgewicht, wenn das Drehmoment (Kraft mal Hebelarm) links und rechts gleich groß ist. Bei doppeltem Hebelarm genügt die halbe Kraft.', 'Ein Hebel ist im Gleichgewicht, wenn Kraft mal Hebelarm auf beiden Seiten gleich ist. Doppelter Hebelarm: halbe Kraft.'],
  },

  kamera: { schraeg: [-0.03, 1.3, 13], oben: [0, 0.1, 13], vorn: [0, 1.5, 13], ziel: [0, 3.2, 0] },
  szene(k) {
    k.tisch(13, 6.4);
    const stahl = k.mat(0x8d96a3, { metalness: 0.5, roughness: 0.35 });
    k.box(1, 0.22, 2.4, 0x2b3240, [0, 0.11, -0.2]); k.zylinder(0.09, H + 0.3, stahl, [0, (H + 0.3) / 2 + 0.1, -0.35]); k.zylinder(0.05, 0.75, stahl, [0, H, -0.05], undefined, { liegend: 'z' });
    k.platz('drehpunkt', [0, H, 0]); k.platz('links', [-2.4, 0, 0.1]); k.platz('rechts', [20 * M, 0, 0.1]);
    // Hebelstange mit Löchern alle 2 cm
    const stange = k.gruppe([0, 0, 0], k.teil('stange')), l = 62 * M;
    k.box(l, 0.44, 0.1, 0xd9a860, [0, 0, 0], stange);
    k.tafel(l, 0.44, (s, w, h) => {
      s.fillStyle = '#e9c48c'; s.fillRect(0, 0, w, h); s.fillStyle = '#1a1a1a'; s.font = `bold ${Math.round(h * 0.42)}px ${k.SCHRIFT}`; s.textAlign = 'center';
      for (let i = -30; i <= 30; i += 2) { if (!i) continue; const x = w / 2 + i * w / 62; s.beginPath(); s.arc(x, h * 0.72, h * 0.09, 0, 7); s.fill(); if (i % 10 === 0) s.fillText(Math.abs(i), x, h * 0.45); else s.fillRect(x - 1, 0, 2, h * 0.16); }
    }, [0, 0, 0.055], stange, { px: 200 }).neu();
    k.zylinder(0.13, 0.12, 0xc01530, [0, 0, 0.08], stange, { liegend: 'z' });
    // Gewicht links
    const gewicht = k.teil('gewicht'), stapel = gewichte3D(k, gewicht, { r: 0.46, dicke: 0.24, hoch: 1.4, viele: 4 }), fadenL = k.strahl([0, 1.4, 0], [0, 2, 0], 0x333333, 0.018, { wohin: gewicht });
    // Kraftmesser rechts, mit einstellbarer Schnur am schweren Fuß
    const rechts = k.teil('kraftmesser'), messer = kraftmesser3D(k, rechts, MESSER), fuss = k.gruppe([0, 0, 0], rechts), fadenR = k.strahl([0, 0, 0], [0, 1, 0], 0x333333, 0.018, { wohin: rechts }), unten = k.strahl([0, 0, 0], [0, 1, 0], 0x333333, 0.018, { wohin: rechts });
    k.zylinder(0.46, 0.24, 0x2b3240, [0, 0.12, 0], fuss); k.ring(0.08, 0.022, stahl, [0, 0.31, 0], fuss);
    k.ziehbar(rechts, 'a', { wert: x => x / M, hoehe: 0.2 });
    stoppuhr3D(k, k.teil('uhr'));
    return z => {
      const p = z.plaetze, ort = { drehpunkt: [0, 0, 1.6], links: [-2.4, 0, 0.1], rechts: [20 * M, 0, 0.1] }, wo = teil => Object.keys(p).find(q => p[q] === teil);
      for (const id of ['stange', 'gewicht', 'kraftmesser', 'uhr']) if (wo(id)) k.teil(id).position.set(...ort[wo(id)]);
      const steht = p.drehpunkt === 'stange', haengt = steht && p.links === 'gewicht', zieht = steht && p.rechts === 'kraftmesser', kipp = haengt && !zieht ? KIPP : 0, aR = z.aufgebaut ? z.e.a : 20;
      if (steht) k.teil('stange').position.set(0, H, 0); else if (wo('stange')) k.teil('stange').position.set(0, 0.06, 2.6);
      stange.rotation.set(steht ? 0 : -Math.PI / 2, 0, kipp); stange.position.z = 0.02;
      stapel.zeige(z.p.F); fadenL.visible = haengt;
      if (haengt) { // Aufhängung im Loch, 0,1 unter der Mitte der Stange
        const x = -z.p.a * M * Math.cos(kipp) + 0.1 * Math.sin(kipp), y = H - z.p.a * M * Math.sin(kipp) - 0.1 * Math.cos(kipp);
        gewicht.position.set(x, y - 2.3, 0.1); fadenL.setze([0, 1.38, 0], [0, 2.3, 0]);
      }
      const F = z.r ? z.r.F : 0; messer.setze(F);
      fuss.visible = fadenR.visible = unten.visible = zieht;
      if (zieht) {
        const y = H - 0.6, u = y - kraftmesserLaenge(MESSER, F) + 0.06;
        rechts.position.x = aR * M; messer.g.rotation.set(0, 0, 0); messer.g.position.set(0, u, 0);
        fadenR.setze([0, y - 0.06, 0], [0, H - 0.1, 0]); unten.setze([0, 0.36, 0], [0, u + 0.03, 0]);
      } else { messer.g.rotation.set(0, 0, -Math.PI / 2); messer.g.position.set(-1.2, 0.2, 0); }
    };
  },
  plan(z) {
    const m = 8, X = cm => 300 + cm * m, y = 100, T = 345, p = z.plaetze, steht = p.drehpunkt === 'stange', aR = z.aufgebaut ? z.e.a : 20, F = z.r ? z.r.F : 0, dash = { 'stroke-dasharray': '5 4' };
    const haengt = steht && p.links === 'gewicht', zieht = steht && p.rechts === 'kraftmesser', kipp = haengt && !zieht ? KIPP / 2 : 0;
    let s = linie(20, T, 580, T) + kasten(272, T - 14, 56, 14, { fill: '#5b6472' }) + linie(300, T - 14, 300, y, { 'stroke-width': 6, stroke: '#7b8594' });
    const stange = () => kasten(X(-31), -12, 62 * m, 24, { fill: '#e9c48c' }) + Array.from({ length: 31 }, (_, i) => 2 * i - 30).filter(c => c).map(c => kreis(X(c), 4, 2.4, { fill: '#141a2e', stroke: 'none' })).join('') + [-30, -20, -10, 10, 20, 30].map(c => text(X(c), -18, Math.abs(c), { 'font-size': 15 })).join('');
    if (steht) s += `<g transform="rotate(${(-kipp * 180 / Math.PI).toFixed(2)} 300 ${y}) translate(0 ${y})">${stange()}</g>` + kreis(300, y, 7, { fill: '#c01530' });
    const ding = (t, x) => (t === 'stange' ? `<g transform="translate(0 ${T - 14})">${stange()}</g>` : t === 'gewicht' ? gewichte2D(x, T - 2, z.p.F, { h: 13 }) : t === 'uhr' ? stoppuhr2D(x, T - 26) : kraftmesser2D(x - 55, T - 14, 0, 0, MESSER, 40));
    if (!p.drehpunkt) s += kreis(300, y, 13, dash); else if (!steht) s += ding(p.drehpunkt, 380);
    if (!p.links) s += kreis(160, haengt ? 0 : T - 14, 13, dash);
    else if (haengt) { const x = 300 - z.p.a * m, o = y + 4 + z.p.a * m * Math.sin(kipp); s += linie(x, o, x, o + 62, { 'stroke-width': 2 }) + gewichte2D(x, o + 130, z.p.F, { h: 13 }) + text(x, o + 152, `F = ${z.p.F} N`); } else s += ding(p.links, 160);
    if (!p.rechts) s += kreis(460, T - 14, 13, dash);
    else if (zieht) {
      const x = X(aR), u = 48, o = y + 34, r = o + kraftmesserLaenge(MESSER, F) * u - 3;
      s += linie(x, y + 4, x, o + 3, { 'stroke-width': 2 }) + kraftmesser2D(x, r, 90, F, MESSER, u) + linie(x, r - 3, x, T - 20, { 'stroke-width': 2 }) + pfad(`M${x - 26} ${T}v-14h52v14z`, { fill: '#5b6472' }) + kreis(x, T - 18, 4, { 'stroke-width': 2 });
    } else s += ding(p.rechts, 460);
    if (z.r) s += pfeil(294, 52, X(-z.p.a), 52, { dicke: 2 }) + pfeil(306, 52, X(aR), 52, { dicke: 2 }) + linie(300, 40, 300, 88, { 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }) + text(290, 38, `a = ${z.p.a} cm`, { 'text-anchor': 'end' }) + text(310, 38, `a = ${aR} cm`, { 'text-anchor': 'start' });
    return s;
  },
  status: z => [`Links: Kraft ${z.p.F} N, Hebelarm ${z.p.a} cm. Rechts: Hebelarm ${z.e.a} cm. Der Hebel ist waagerecht.`, `Links: Kraft ${z.p.F} N, Hebelarm ${z.p.a} cm. Rechts: Hebelarm ${z.e.a} cm. Der Hebel ist waagerecht.`],

  echt: {
    messen: { mindest: 4, ziele: () => [] },
    rechenauftrag: ['Berechne das Drehmoment F · a für die linke Seite und für zwei Messungen auf der rechten Seite. Vergleiche.', 'Rechne Kraft mal Hebelarm: einmal links und zweimal rechts. Vergleiche.'],
  },
  unterlagen: {
    material: [
      { id: 'hebel', name: 'Hebelstange mit Löchern oder Haken und Skala', anzahl: 1, hinweis: 'in der Mitte drehbar gelagert' }, { id: 'stativ', name: 'Stativ mit schwerem Fuß und Achse', anzahl: 1 },
      { id: 'gewicht', name: 'Gewichtsstücke je 100 g mit Haken', anzahl: 4 }, { id: 'kraftmesser', name: 'Kraftmesser 5 N', anzahl: 1 }, { id: 'lineal', name: 'Lineal', anzahl: 1 },
    ],
    sicherheit: [
      ['Der Hebel kann zurückschlagen. Haltet das Gesicht weg und lasst den Kraftmesser langsam los.', 'Der Hebel kann schnell hochgehen. Kopf weg! Lasst den Kraftmesser langsam los.'],
      ['Gewichtsstücke können herunterfallen. Legt eine weiche Unterlage darunter und haltet Hände und Füße weg.', 'Gewichte können fallen. Legt etwas Weiches darunter. Hände und Füße weg!'],
    ],
    aufbauten: [{ auftrag: ['Baut den Hebel auf und hängt links ein festes Gewicht an.', 'Baut den Hebel auf. Links hängt ein Gewicht.'], schritte: [
      ['Setzt die Hebelstange in der Mitte auf die Achse am Stativ. Ohne Gewichte muss sie waagerecht stehen.', 'Steckt die Stange in der Mitte auf das Stativ. Sie muss waagerecht sein.'],
      ['Hängt links 300 g in 10 cm Abstand vom Drehpunkt an. 100 g ziehen mit etwa 1 N.', 'Hängt links 300 g an. Der Abstand zum Drehpunkt ist 10 cm. 100 g sind etwa 1 N.'],
      ['Haltet den Kraftmesser mit dem Haken nach oben und stellt ihn auf 0. Hängt ihn dann rechts ein.', 'Haltet den Kraftmesser mit dem Haken nach oben. Stellt ihn auf 0. Hängt ihn dann rechts ein.'],
    ] }],
    durchfuehrung: [
      ['Zieht rechts bei 10 cm senkrecht nach unten, bis der Hebel waagerecht ist. Lest die Kraft ab.', 'Zieht rechts bei 10 cm gerade nach unten. Der Hebel muss waagerecht sein. Lest die Kraft ab.'],
      ['Wiederholt das mit anderen Hebelarmen, zum Beispiel 15, 20 und 30 cm. Links bleibt alles gleich.', 'Nehmt rechts andere Hebelarme: 15, 20 und 30 cm. Links bleibt alles gleich.'],
    ],
    fehler: [
      [['Der Hebel steht schon ohne Gewichte schief.', 'Der Hebel ist ohne Gewichte schief.'], ['Gleicht ihn mit etwas Knete auf der leichteren Seite aus.', 'Klebt etwas Knete auf die leichte Seite.']],
      [['Die Drehmomente links und rechts sind verschieden.', 'Links und rechts sind nicht gleich.'], ['Messt den Hebelarm vom Drehpunkt aus und zieht genau senkrecht nach unten.', 'Messt vom Drehpunkt aus. Zieht gerade nach unten.']],
    ],
    lehrkraft: {
      vorbereitung: ['Hebel ohne Last ausgleichen.', 'Kraftmesser passend wählen: 300 g bei 10 cm ergeben bei 6 cm schon 5 N.', 'Vereinfachung in der Simulation: 100 g entsprechen 1 N, keine Reibung, Hebel ausgeglichen, Eigengewicht des Kraftmessers durch die Nullstellung berücksichtigt.'],
      erwartung: ['F · a ist rechts bei allen Messungen ungefähr gleich und so groß wie links.', 'Mit Ablesefehlern sind Abweichungen bis etwa 10 % normal, vor allem bei kleinen Kräften.'],
      typisch: ['Der Hebelarm wird vom Ende der Stange statt vom Drehpunkt gemessen.', 'Gleichgewicht wird mit „gleiche Kräfte“ verwechselt.', 'Es wird schräg gezogen. Dann ist der wirksame Hebelarm kürzer.'],
      tabelle: { kopf: ['a in cm', 'F in N', 'F · a in N·cm'], zeilen: [['10', '3,0', '30'], ['15', '2,0', '30'], ['20', '1,5', '30'], ['30', '1,0', '30']] },
    },
  },
};
