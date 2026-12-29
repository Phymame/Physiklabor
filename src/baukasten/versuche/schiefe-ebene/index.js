// Schiefe Ebene: Ein Wagen steht auf einer Rampe mit fester Höhe, ein Kraftmesser hält ihn parallel zur Rampe. F = G · h : l.
// Vereinfachungen: keine Reibung (leichte Rollen), Halten und gleichmäßiges Hochziehen brauchen dann dieselbe Kraft. Länge = Länge des Bretts.
// Längen in cm, Kräfte in N. Auf dem Tisch ist 1 cm = 0,07 Einheiten.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { fallenOhne, kraftmesser2D, kraftmesser3D, kraftmesserLaenge, kraftSkala, stoppuhr2D, stoppuhr3D, zahl } from '../hebel/kraftmesser.js';

const HOEHE = 20, START = 80, M = 0.07, H = HOEHE * M, DICK = 0.12, RECHTS = 4.4; // RECHTS: oberes Ende des Bretts
const MESSER = { max: 5, fein: 0.1, laenge: 0.92, hub: 0.5, r: 0.14 }, ACHSE = 0.36, WAGEN = 0.72; // ACHSE: Höhe der Zuglinie über dem Brett
const lage = l => { const w = Math.asin(HOEHE / l); return { w, x: RECHTS - l * M * Math.cos(w), lang: l * M }; };
// Abstand des Wagens (Haken vorn) vom oberen Ende des Bretts
const abOben = F => 0.16 + kraftmesserLaenge(MESSER, F) + 0.06;

export default {
  titel: 'Schiefe Ebene',
  frage: ['Wie hängt die Zugkraft auf einer Rampe von der Länge der Rampe ab?', 'Eine Rampe ist kurz oder lang. Wie viel Kraft brauchst du zum Ziehen?'],
  parameter: zufall => ({ G: zufall(5, 9, 0.5) }),
  regler: [{ id: 'l', name: ['Länge der Rampe l', 'So lang ist die Rampe'], einheit: 'cm', min: 40, max: 140, schritt: 10, start: START }],
  rechne: (e, p) => ({ F: p.G * HOEHE / e.l }),

  vermutung: {
    frage: ['Ein Wagen soll 20 cm hoch. Du nimmst eine doppelt so lange Rampe. Wie viel Zugkraft brauchst du?', 'Der Wagen soll 20 cm hoch. Die Rampe ist jetzt doppelt so lang. Wie viel Kraft brauchst du?'],
    antworten: [['mehr', ['Mehr Kraft, denn der Weg ist länger', 'Mehr Kraft.']], ['gleich', ['Gleich viel Kraft, denn die Höhe ist gleich', 'Gleich viel Kraft.']], ['weniger', ['Weniger Kraft, denn die Rampe ist flacher', 'Weniger Kraft.']]],
  },
  aufbau: {
    plaetze: [{ id: 'brett', name: ['Auf dem Brett (soll leicht rollen)', 'Auf dem Brett (rollt leicht)'] }, { id: 'haken', name: ['Oben am Haken', 'Oben am Haken'] }],
    teile: [{ id: 'klotz', name: ['Holzklotz', 'Holzklotz'] }, { id: 'kraftmesser', name: ['Kraftmesser', 'Kraftmesser'] }, { id: 'wagen', name: ['Wagen mit Ladung', 'Wagen mit Ladung'] }, { id: 'uhr', name: ['Stoppuhr', 'Stoppuhr'], ab: 2 }],
    loesung: { brett: 'wagen', haken: 'kraftmesser' },
    fehler: p => (p.brett === 'klotz' ? ['Der Holzklotz rutscht schlecht. Du misst dann vor allem die Reibung.', 'Der Holzklotz rutscht schlecht. Er rollt nicht.'] : null),
  },
  messen: {
    x: 'l',
    groessen: [
      { id: 'l', aus: 'regler', name: ['Länge der Rampe', 'Länge der Rampe'], kopf: 'l in cm', stellen: 0, grenzen: [10, 500] },
      { id: 'F', aus: 'ablesen', name: ['Zugkraft', 'Zugkraft'], kopf: 'F in N', stellen: 1, toleranz: 0.1, grenzen: [0.05, 50] },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [50, 120], vorschlag: [40, 60, 90, 140],
    probe: [40, 50, 60, 80, 100, 140].map(l => ({ l })),
    anzeigen: z => [{ art: 'bild', name: ['Kraftmesser, vergrößert', 'Kraftmesser, groß'], svg: kraftSkala(z.r.F, MESSER), flaeche: '0 0 600 160' }],
  },
  auswerten: {
    diagramm: { x: 'l', y: 'F', rechts: werte => (werte.at(-1).l <= 140 ? { ende: 140, schritt: 20 } : achse(werte.at(-1).l, 'l in cm')), oben: werte => achse(Math.max(...werte.map(w => w.F)), 'F in N'), linie: 'kurve' },
    rechnungen(werte) {
      const kurz = werte[0], lang = werte.at(-1);
      const eine = (id, w, wort) => ({ id, name: [`Arbeit auf der ${wort} Rampe`, `Arbeit auf der ${wort} Rampe`], einheit: 'N·cm', wert: w.F * w.l, toleranz: { rel: 0.02 },
        ansatz: { 1: [`W = F · l = ${zahl(w.F)} N · ${w.l} cm`, `Rechne: ${zahl(w.F)} mal ${w.l}`], 2: [`W = F · l, mit F = ${zahl(w.F)} N und l = ${w.l} cm`, `Arbeit = Kraft mal Weg. F ist ${zahl(w.F)} N. Der Weg ist ${w.l} cm.`], 3: [`F = ${zahl(w.F)} N, l = ${w.l} cm`, `Kraft: ${zahl(w.F)} N. Weg: ${w.l} cm.`] },
        fallen: fallenOhne(w.F * w.l, 0.02, [[w.l / w.F, ['Du hast geteilt. Arbeit ist Kraft mal Weg.', 'Nicht teilen. Rechne Kraft mal Weg.']], [w.F / w.l, ['Du hast geteilt. Arbeit ist Kraft mal Weg.', 'Nicht teilen. Rechne Kraft mal Weg.']], [w.F * HOEHE, ['Du hast mit der Höhe gerechnet. Der Wagen fährt aber die ganze Rampe entlang.', 'Nicht die Höhe nehmen. Nimm die Länge der Rampe.']]]) });
      const f250 = lang.F * lang.l / 250;
      return [eine('kurz', kurz, 'kürzesten'), eine('lang', lang, 'längsten'),
        { id: 'weit', ab: 3, name: ['Welche Zugkraft brauchst du auf einer 250 cm langen Rampe mit gleicher Höhe? Rechne mit der Arbeit auf der längsten Rampe.', 'Die Rampe ist 250 cm lang und gleich hoch. Wie groß ist die Kraft? Nimm die Arbeit von der längsten Rampe.'], ansatz: ['Die Arbeit bleibt gleich: F = W : l', 'Die Arbeit bleibt gleich. Rechne: Arbeit durch Länge.'], einheit: 'N', wert: f250, toleranz: { abs: 0.02, rel: 0.04 },
          fallen: fallenOhne(f250, 0.06, [[lang.F * 250 / lang.l, ['Du hast mit wachsender Kraft gerechnet. Schau in dein Diagramm: Was macht die Kraft bei längerer Rampe?', 'Schau in dein Diagramm. Wird die Kraft größer oder kleiner?']]]) }];
    },
  },
  deuten: [
    { id: 'd1', f: ['Die Höhe bleibt gleich. Was gilt für die Zugkraft?', 'Die Höhe ist gleich. Was stimmt für die Kraft?'], r: 'lang', t: ['Schau in dein Diagramm: Wo liegen die kleinsten Kräfte?', 'Schau in dein Diagramm. Wo ist die Kraft am kleinsten?'],
      a: [['kurz', ['Je länger die Rampe ist, desto größer ist die Zugkraft', 'Lange Rampe: viel Kraft.']], ['lang', ['Je länger die Rampe ist, desto kleiner ist die Zugkraft', 'Lange Rampe: wenig Kraft.']], ['egal', ['Die Länge der Rampe spielt keine Rolle', 'Die Länge ist egal.']]] },
    { id: 'd2', f: ['Vergleiche die Arbeit auf der kurzen und auf der langen Rampe (ohne Reibung). Was stimmt?', 'Vergleiche die Arbeit auf beiden Rampen. Reibung zählt nicht. Was stimmt?'], r: 'gleich', t: ['Vergleiche deine beiden Ergebnisse. Rechne auch Gewichtskraft des Wagens mal Höhe: G · 20 cm. G kennst du aus dem Schritt „Messen“.', 'Vergleiche deine zwei Rechnungen. Rechne auch: Gewichtskraft vom Wagen mal 20 cm. Die Gewichtskraft kennst du vom Messen.'],
      a: [['gleich', ['Sie ist gleich groß, genauso wie beim senkrechten Hochheben', 'Sie ist gleich. Beim Hochheben ist sie auch gleich.']], ['weniger', ['Auf der langen Rampe ist sie kleiner, denn man zieht mit weniger Kraft', 'Auf der langen Rampe ist sie kleiner.']], ['mehr', ['Auf der langen Rampe ist sie größer, denn der Weg ist länger', 'Auf der langen Rampe ist sie größer.']]] },
    { id: 'd3', f: ['Warum führen Straßen im Gebirge oft in vielen Kurven nach oben?', 'Straßen am Berg haben oft viele Kurven. Warum?'], r: 'flach', t: ['Vergleiche den Weg in Kurven mit einem geraden Weg zum Gipfel. Welcher ist länger?', 'Welcher Weg ist länger: mit Kurven oder gerade nach oben?'],
      a: [['kuerzer', ['So ist der Weg nach oben kürzer', 'Der Weg ist kürzer.']], ['arbeit', ['So muss der Motor den Berg nicht hoch und spart die ganze Hubarbeit', 'Der Motor macht keine Arbeit.']], ['flach', ['So ist die Straße länger und flacher, und die Autos brauchen weniger Antriebskraft', 'Die Straße ist länger und flacher. Autos brauchen weniger Kraft.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je länger die Rampe ist, …', 'Die Arbeit ist auf beiden Rampen …']],
    2: [['Erkläre die Goldene Regel der Mechanik an der Rampe: Was spart man, was nicht?', 'Was spart eine lange Rampe? Was spart sie nicht? Erkläre.'], []],
    3: [['Eine Rampe für Rollstühle soll höchstens 6 % Steigung haben, also 6 cm Höhe auf 100 cm Länge. Berechne die Länge für eine 30 cm hohe Stufe und erkläre, warum die Rampe so lang sein muss.', 'Eine Rampe für Rollstühle: 100 cm lang, nur 6 cm hoch. Eine Stufe ist 30 cm hoch. Wie lang muss die Rampe sein? Warum so lang?'], []],
  },
  hilfen: {
    aufbauen: [['Auf dem Brett soll möglichst wenig Reibung sein.', 'Auf das Brett kommt etwas mit Rädern.'], ['Am Haken hängt das Gerät, mit dem du die Kraft misst.', 'Am Haken misst du die Kraft.']],
    messen: [['Lies am roten Zeiger ab. Ein kleiner Strich sind 0,1 N.', 'Schau auf den roten Strich. Ein kleiner Strich ist 0,1 N.'], ['Miss kurze und lange Rampen. Die Höhe bleibt immer 20 cm.', 'Nimm kurze und lange Rampen. Die Höhe ist immer 20 cm.']],
    auswerten: [['Suche zuerst die Länge auf der Achse nach rechts und gehe dann senkrecht nach oben.', 'Zuerst nach rechts zur Länge. Dann nach oben.'], ['Arbeit = Kraft mal Weg. Der Weg ist die Länge der Rampe: W = F · l.', 'Rechne Zugkraft mal Länge der Rampe.']],
  },
  glossar: [
    ['Rampe', ['Eine schräge Fläche, auch schiefe Ebene genannt.', 'Eine schräge Fläche. Sie heißt auch schiefe Ebene.'], '<path d="M8 52h84V14z"/>'],
    ['Zugkraft', ['Mit dieser Kraft zieht man den Wagen entlang der Rampe. Einheit: Newton (N).', 'So stark ziehst du am Wagen. Die Einheit ist Newton (N).'], '<path d="M8 54L92 26M22 34l18-6 4 12-18 6z"/><path d="M46 30l34-12M70 15l12 2-7 10" stroke="#c01530"/>'],
    ['Gewichtskraft', ['Mit dieser Kraft zieht die Erde den Wagen nach unten.', 'So stark zieht die Erde den Wagen nach unten.'], '<path d="M36 6h28v16H36z"/><path d="M50 22v30M43 43l7 10 7-10" stroke="#c01530"/>'],
    ['Arbeit', ['Kraft mal Weg, Formelzeichen W. Einheit: 100 N·cm = 1 Joule.', 'Kraft mal Weg. 100 N·cm sind 1 Joule.'], '<path d="M10 52h80M20 32h24v20H20z"/><path d="M48 42h36M75 35l10 7-10 7" stroke="#c01530"/>'],
  ],
  mappe: {
    weg: ['Ich habe einen Wagen auf verschieden lange Rampen gestellt, die alle 20 cm hoch waren. Jedes Mal habe ich die Zugkraft gemessen.', 'Ich habe einen Wagen auf eine Rampe gestellt. Die Rampe war kurz oder lang. Die Höhe war immer 20 cm. Ich habe jedes Mal die Zugkraft gemessen.'],
    echt: ['Wir haben einen Wagen auf verschieden lange Rampen gestellt, die alle gleich hoch waren. Jedes Mal haben wir die Zugkraft gemessen.', 'Wir haben einen Wagen auf eine Rampe gestellt. Die Rampe war kurz oder lang. Die Höhe war immer gleich. Wir haben jedes Mal die Zugkraft gemessen.'],
    merke: ['Bei gleicher Höhe braucht man auf einer längeren Rampe weniger Kraft, aber mehr Weg. Die Arbeit W = F · l bleibt ohne Reibung gleich (Goldene Regel der Mechanik).', 'Lange Rampe: weniger Kraft, aber mehr Weg. Die Arbeit bleibt gleich. Das ist die Goldene Regel der Mechanik.'],
  },

  kamera: { schraeg: [-0.05, 1.2, 13.6], oben: [0, 0.08, 13.5], vorn: [0, 1.5, 13], ziel: [0.1, 0.8, 0] },
  szene(k) {
    k.tisch(13.4, 5.4);
    const stahl = k.mat(0x8d96a3, { metalness: 0.5, roughness: 0.35 });
    // Bücherstapel, genau 20 cm hoch: Einband mit Seiten dazwischen
    [0x1746d1, 0xb84300, 0x2f7d4f, 0x7a3fb0, 0xc79a3a].forEach((farbe, i) => {
      const g = k.gruppe([RECHTS + 0.56 + [0, 0.05, 0.02, 0.07, 0][i], i * H / 5, [0.02, -0.05, 0.04, -0.03, 0][i]]), h = H / 5;
      k.box(1.06, 0.035, 1.75, farbe, [0, 0.018, 0], g); k.box(1.06, 0.035, 1.75, farbe, [0, h - 0.018, 0], g); k.box(0.04, h, 1.75, farbe, [-0.51, h / 2, 0], g); k.box(0.98, h - 0.07, 1.68, 0xf6f1e2, [0.02, h / 2, 0], g);
    });
    const hoehe = k.gruppe([RECHTS + 0.6, 0, 1.0]);
    k.pfeil([0, H / 2, 0], [0, H, 0], 0xc01530, 0.03, hoehe); k.pfeil([0, H / 2, 0], [0, 0, 0], 0xc01530, 0.03, hoehe); k.schild('h = 20 cm', [0, H + 0.5, -0.6], { hoehe: 0.38, wohin: hoehe });
    // Brett: Nullpunkt an der unteren Kante auf dem Tisch
    const rampe = k.gruppe([0, 0, 0]), brett = k.box(1, DICK, 1.5, 0xd9a860, [0, DICK / 2, 0], rampe), leisten = [-0.72, 0.72].map(z => k.box(1, 0.07, 0.05, 0xb98545, [0, DICK + 0.035, z], rampe));
    const stift = k.gruppe([0, 0, 0], rampe); k.zylinder(0.045, ACHSE + 0.1, stahl, [0, DICK + ACHSE / 2, 0], stift); k.kugel(0.065, stahl, [0, DICK + ACHSE + 0.07, 0], stift);
    const schildL = k.schild('l', [0, 0, 0], { hoehe: 0.42 }), s0 = lage(START);
    const auf = (l, lokal, quer = DICK) => [l.x + lokal * Math.cos(l.w) - quer * Math.sin(l.w), lokal * Math.sin(l.w) + quer * Math.cos(l.w), 0];
    const ORT = { brett: s0.lang - 3, haken: s0.lang - 0.75 }; // entlang des Bretts
    k.platz('brett', auf(s0, ORT.brett), { marke: 0.9 }); k.platz('haken', auf(s0, ORT.haken), { marke: 0.7 });
    // Wagen: Haken vorn bei x = 0, Räder auf y = 0
    const wagen = k.teil('wagen'), blau = 0x1746d1;
    k.box(WAGEN, 0.07, 0.62, blau, [-WAGEN / 2 - 0.04, 0.2, 0], wagen);
    for (const z of [-0.29, 0.29]) k.box(WAGEN, 0.18, 0.04, blau, [-WAGEN / 2 - 0.04, 0.32, z], wagen);
    for (const x of [-0.06, -WAGEN - 0.02]) k.box(0.04, 0.18, 0.62, blau, [x, 0.32, 0], wagen);
    for (const x of [-0.24, -0.56]) { k.zylinder(0.13, 0.24, k.mat(0xc79a3a, { metalness: 0.55, roughness: 0.35 }), [x, 0.36, 0], wagen); k.zylinder(0.05, 0.1, stahl, [x, 0.52, 0], wagen); }
    const raeder = [[-0.18, 0.36], [-0.62, 0.36], [-0.18, -0.36], [-0.62, -0.36]].map(([x, z]) => { const g = k.gruppe([x, 0.13, z], wagen); k.zylinder(0.13, 0.08, 0x222222, [0, 0, 0], g, { liegend: 'z' }); k.zylinder(0.06, 0.1, 0xdfe3ea, [0, 0, 0], g, { liegend: 'z' }); k.box(0.16, 0.03, 0.105, 0x8d96a3, [0, 0, 0], g); return g; });
    k.ring(0.055, 0.018, stahl, [0, ACHSE, 0], wagen);
    const klotz = k.teil('klotz'), holz = 0xb98545;
    k.box(0.95, 0.42, 0.6, holz, [-0.5, 0.21, 0], klotz); for (const z of [-0.12, 0.02, 0.15]) k.box(0.96, 0.01, 0.015, 0x8a5f2c, [-0.5, 0.421, z], klotz); k.ring(0.055, 0.018, stahl, [0.02, 0.24, 0], klotz);
    const messer = kraftmesser3D(k, k.teil('kraftmesser'), MESSER);
    stoppuhr3D(k, k.teil('uhr')); k.teil('uhr').scale.setScalar(0.8);
    return z => {
      const p = z.plaetze, l = lage(z.aufgebaut ? z.e.l : START), F = z.r ? z.r.F : 0;
      rampe.position.x = l.x; rampe.rotation.z = l.w;
      for (const o of [brett, ...leisten]) { o.scale.x = l.lang; o.position.x = l.lang / 2; }
      stift.position.x = l.lang - 0.09;
      schildL.text(`l = ${z.aufgebaut ? z.e.l : START} cm`); schildL.position.set((l.x + RECHTS) / 2 - 0.2, 0.18, 1.7);
      for (const ort of ['brett', 'haken']) {
        const t = p[ort]; if (!t) continue;
        k.teil(t).position.set(...auf(l, ORT[ort] + (t === 'wagen' || t === 'klotz' ? 0.45 : 0))); k.teil(t).rotation.z = l.w;
      }
      messer.setze(F);
      const dran = p.haken === 'kraftmesser';
      if (dran) k.teil('kraftmesser').position.set(...auf(l, l.lang - 0.13, DICK + ACHSE));
      messer.g.rotation.z = Math.PI / 2; messer.g.position.set(dran ? 0 : 0.7, dran ? 0 : 0.16, 0);
      if (dran && p.brett === 'wagen') { const ort = l.lang - abOben(F); k.teil('wagen').position.set(...auf(l, ort)); for (const r of raeder) r.rotation.z = -ort / 0.13; }
    };
  },
  plan(z) {
    const p = z.plaetze, T = 300, u = 52, l = lage(z.aufgebaut ? z.e.l : START), F = z.r ? z.r.F : 0, RX = 540, lang = l.lang * u, grad = l.w * 180 / Math.PI, x0 = RX - lang * Math.cos(l.w), dash = { 'stroke-dasharray': '5 4' }, d = DICK * u;
    let s = linie(10, T, 590, T) + [0, 1, 2, 3, 4].map(i => kasten(RX, T - (i + 1) * H * u / 5, 40, H * u / 5, { fill: ['#c9d6fa', '#f3d3bf', '#cfe6d6', '#e0d0ef', '#f1dfae'][i], 'stroke-width': 2 })).join('');
    s += linie(RX, T - H * u, 596, T - H * u, { 'stroke-width': 1.5, ...dash }) + pfeil(589, T - H * u / 2, 589, T - H * u, { farbe: '#c01530', dicke: 2 }) + pfeil(589, T - H * u / 2, 589, T, { farbe: '#c01530', dicke: 2 }) + text(592, T + 24, 'h = 20 cm', { 'text-anchor': 'end' });
    // Ab hier im Brett gemessen: x entlang des Bretts, y nach unten, Oberseite bei -d
    const y = -d - ACHSE * u, rad = (x, a) => kreis(x + a * u, -d - 0.12 * u, 0.12 * u, { 'stroke-width': 2, fill: '#5b6472' });
    const wagen = x => kasten(x - (WAGEN + 0.04) * u, -d - 0.42 * u, WAGEN * u, 0.26 * u, { fill: '#7f9cf0', 'stroke-width': 2 }) + kasten(x - 0.6 * u, -d - 0.6 * u, 0.4 * u, 0.18 * u, { fill: '#e2b95a', 'stroke-width': 2 }) + rad(x, -0.18) + rad(x, -0.62);
    const ding = (t, x) => (t === 'wagen' ? wagen(x + 18) : t === 'klotz' ? kasten(x - 24, -d - 24, 48, 24, { fill: '#d9a860', 'stroke-width': 2 }) : t === 'uhr' ? stoppuhr2D(x, -d - 25) : kraftmesser2D(x + 32, -d - 10, 180, 0, MESSER, u));
    let b = kasten(0, -d, lang, d, { fill: '#e9c48c', 'stroke-width': 2 }) + linie(lang - 5, -d, lang - 5, y - 4, { 'stroke-width': 4, stroke: '#7b8594' });
    const dran = p.haken === 'kraftmesser';
    b += !p.brett ? kreis(lang - 145, -d - 14, 13, dash) : dran && p.brett === 'wagen' ? wagen(lang - abOben(F) * u) : ding(p.brett, lang - 145);
    b += !p.haken ? kreis(lang - 36, -d - 14, 13, dash) : dran ? kraftmesser2D(lang - 0.13 * u, y, 180, F, MESSER, u) : ding(p.haken, lang - 36);
    if (z.r) b += pfeil(lang / 2, -78, lang, -78, { dicke: 2 }) + pfeil(lang / 2, -78, 0, -78, { dicke: 2 }) + text(lang / 2, -86, `l = ${z.e.l} cm`);
    s += `<g transform="translate(${x0.toFixed(1)} ${T}) rotate(${(-grad).toFixed(2)})">${b}</g>`;
    return s + (p.brett === 'wagen' ? text(20, 110, `Wagen mit Ladung: Gewichtskraft G = ${zahl(z.p.G)} N`, { 'text-anchor': 'start' }) : '');
  },
  status: z => [`Rampe: ${z.e.l} cm lang, 20 cm hoch. Gewichtskraft des Wagens G = ${zahl(z.p.G)} N. Der Kraftmesser hält den Wagen.`, `Die Rampe ist ${z.e.l} cm lang und 20 cm hoch. Gewichtskraft vom Wagen: ${zahl(z.p.G)} N.`],

  echt: {
    messen: { mindest: 4, spanne: undefined },
    rechenauftrag: ['Berechne für die kürzeste und die längste Rampe die Arbeit W = F · l. Vergleiche mit Gewichtskraft mal Höhe.', 'Rechne für die kürzeste und die längste Rampe: Kraft mal Länge. Vergleiche mit Gewichtskraft mal Höhe.'],
  },
  unterlagen: {
    material: [
      { id: 'brett', name: 'glattes Brett, etwa 1,20 bis 1,60 m', anzahl: 1 }, { id: 'wagen', name: 'leichtgängiger Wagen mit Ladung', anzahl: 1, hinweis: 'zusammen etwa 500 g' }, { id: 'buecher', name: 'Bücher oder Klötze, zusammen 20 cm hoch', anzahl: 1 },
      { id: 'kraftmesser', name: 'Kraftmesser 5 N', anzahl: 1, hinweis: 'für flache Rampen besser 1 N oder 2 N' }, { id: 'mass', name: 'Maßband', anzahl: 1 }, { id: 'schnur', name: 'kurze Schnur', anzahl: 1 },
    ],
    sicherheit: [
      ['Der Wagen kann herunterrollen. Haltet ihn fest und stellt unten eine weiche Tasche als Stopper hin.', 'Der Wagen kann wegrollen. Haltet ihn fest. Legt unten eine weiche Tasche hin.'],
      ['Sichert das Brett gegen Wegrutschen, zum Beispiel mit einer rutschfesten Unterlage.', 'Das Brett darf nicht rutschen. Legt eine Antirutschmatte darunter.'],
    ],
    aufbauten: [{ auftrag: ['Baut eine Rampe, die immer gleich hoch ist.', 'Baut eine Rampe. Sie ist immer gleich hoch.'], schritte: [
      ['Messt mit dem Kraftmesser die Gewichtskraft des Wagens und schreibt sie auf.', 'Hängt den Wagen an den Kraftmesser. Schreibt die Gewichtskraft auf.'],
      ['Stapelt die Bücher 20 cm hoch und legt das Brett an die obere Kante.', 'Stapelt die Bücher 20 cm hoch. Legt das Brett oben an.'],
      ['Messt die Länge der Rampe vom Tisch bis zur Kante der Bücher.', 'Messt die Rampe vom Tisch bis zur Kante der Bücher.'],
    ] }],
    durchfuehrung: [
      ['Legt den Kraftmesser parallel zur Rampe, stellt ihn auf 0 und hängt den Wagen an. Zieht ihn langsam und gleichmäßig hoch und lest die Kraft ab.', 'Legt den Kraftmesser auf die Rampe und stellt ihn auf 0. Hängt den Wagen an. Zieht langsam nach oben. Lest die Kraft ab.'],
      ['Verschiebt die Bücher unter dem Brett, zum Beispiel auf 40, 60, 80 und 120 cm Rampenlänge. Die Höhe bleibt gleich.', 'Schiebt die Bücher unter dem Brett. Die Rampe ist dann 40, 60, 80 und 120 cm lang. Die Höhe bleibt gleich.'],
    ],
    fehler: [
      [['Die Kraft ist beim Ziehen größer als beim Halten.', 'Beim Ziehen ist die Kraft größer als beim Halten.'], ['Das liegt an der Reibung. Messt beim langsamen Hochziehen und beim langsamen Ablassen und nehmt den Mittelwert.', 'Das ist die Reibung. Messt beim Ziehen nach oben und nach unten. Nehmt den Wert in der Mitte.']],
      [['Der Zeiger zittert.', 'Der Zeiger wackelt.'], ['Zieht langsamer und genau parallel zur Rampe.', 'Zieht langsamer und gerade an der Rampe entlang.']],
    ],
    lehrkraft: {
      vorbereitung: ['Wagen mit leichten Rollen wählen, Brett auf Unebenheiten prüfen.', 'Vereinfachung in der Simulation: keine Reibung. Halten und gleichmäßiges Ziehen brauchen dort dieselbe Kraft.', 'Der Kraftmesser muss in der schrägen Lage auf 0 gestellt werden.'],
      erwartung: ['F · l ist bei allen Rampen etwa gleich groß und entspricht G · h.', 'Mit Reibung ist die Kraft beim Hochziehen etwas größer, bei flachen Rampen fällt das stärker auf.'],
      typisch: ['Die Länge wird waagerecht auf dem Tisch statt entlang der Rampe gemessen.', 'Mit der Länge wird auch die Höhe verändert.', '„Weniger Kraft heißt weniger Arbeit.“'],
      tabelle: { kopf: ['l in cm', 'F in N', 'F · l in N·cm'], zeilen: [['40', '2,5', '100'], ['60', '1,7', '102'], ['80', '1,3', '104'], ['120', '0,8', '96']] },
    },
  },
};
