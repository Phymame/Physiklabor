// Halbwertszeit: Ba-137m aus einem Cs/Ba-Generator, T = 2,55 min = 153 s. Der Startcode ändert nur die Zählrate am Anfang.
// Die Anzeige gibt die Impulse in 10 s an, der Nulleffekt ist schon abgezogen. Vereinfacht: Die Zählung gehört genau zum Zeitpunkt der Uhr.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { leer2, ohneTreffer, stoppuhr, stoppuhr2, thermometer2, zaehle, zaehler, zaehler2, zaehlrohr, zaehlrohr2 } from '../strahlung-abstand/modelle.js';

const T = 153;
const rund = x => String(+x.toFixed(1)).replace('.', ',');
// Ausgleichskurve N = N0 · e^(−l·t), kräftige Messwerte zählen mehr
function kurve(werte) {
  const w = werte.filter(q => q.N > 0), s = f => w.reduce((a, q) => a + q.N * f(q), 0), g = s(() => 1) || 1, mt = s(q => q.t) / g, my = s(q => Math.log(q.N)) / g;
  const l = -s(q => (q.t - mt) * (Math.log(q.N) - my)) / (s(q => (q.t - mt) ** 2) || 1);
  return { l: l > 1e-4 ? l : Math.LN2 / T, f: t => Math.exp(my - (l > 1e-4 ? l : Math.LN2 / T) * (t - mt)), log0: my + (l > 1e-4 ? l : Math.LN2 / T) * mt };
}
// Zeit, nach der die Messwerte zum ersten Mal auf die Hälfte gefallen sind, geradlinig zwischen zwei Messwerten
function halbNach(werte) {
  const ziel = werte[0].N / 2, i = werte.findIndex(w => w.N <= ziel);
  if (i < 1) return Math.max(1, werte.at(-1).t - werte[0].t);
  const a = werte[i - 1], b = werte[i];
  return a.t + (a.N - ziel) / (a.N - b.N || 1) * (b.t - a.t) - werte[0].t;
}
const haelfte = (w, was, dein = 'Dein') => ohneTreffer({ id: 'halb', name: [`${dein} erster Messwert ist ${rund(w.N)}. Wie groß ist die Hälfte davon?`, `${dein} erster Wert ist ${rund(w.N)}. Wie viel ist die Hälfte?`], einheit: was, wert: w.N / 2, toleranz: { abs: 0.6, rel: 0.01 },
  ansatz: { 1: [`${rund(w.N)} : 2`, `Rechne: ${rund(w.N)} : 2`], 2: ['Teile den ersten Messwert durch 2.', 'Teile den ersten Wert durch 2.'] }, fallen: [[w.N * 2, ['Du hast verdoppelt. Gesucht ist die Hälfte.', 'Das ist das Doppelte. Du brauchst die Hälfte.']]] });
const viertel = (w, was) => ohneTreffer({ id: 'zwei', ab: 2, name: ['Welcher Wert ist nach zwei Halbwertszeiten zu erwarten? Rechne mit deinem ersten Messwert.', '2 Halbwertszeiten sind um. Wie viel ist noch da? Nimm deinen ersten Wert.'], einheit: was, wert: w.N / 4, toleranz: { abs: 0.6, rel: 0.02 },
  ansatz: ['In jeder Halbwertszeit wird halbiert, was noch da ist.', 'Rechne: durch 2. Und noch einmal durch 2.'], fallen: [[0, ['Nach zwei Halbwertszeiten ist noch etwas da. Halbiere die Hälfte noch einmal.', 'Es ist noch etwas da. Teile die Hälfte noch einmal durch 2.']], [w.N / 2, ['Das ist der Wert nach einer Halbwertszeit. Halbiere noch einmal.', 'Das ist 1 Halbwertszeit. Teile noch einmal durch 2.']]] });

export default {
  titel: 'Halbwertszeit',
  frage: ['Wie schnell nimmt die Strahlung eines Präparats ab?', 'Die Strahlung wird schwächer. Wie schnell geht das?'],
  parameter: zufall => ({ N0: zufall(680, 900, 10), saat: zufall(1, 99999, 1) }),
  regler: [],
  rechne: (e, p, zeit) => ({ N: zaehle(p.N0 * 2 ** (-zeit / T), `${p.saat}|${Math.floor(zeit / 10)}`) }),
  lauf: { ende: () => 600, tempo: 50, knopf: ['Uhr starten', 'Uhr starten'], jederzeit: true },

  vermutung: {
    frage: ['Nach einer bestimmten Zeit ist nur noch die Hälfte der Strahlung da. Wie viel ist nach der doppelten Zeit noch da?', 'Nach einiger Zeit ist noch die Hälfte da. Dann wartest du noch einmal so lange. Wie viel ist noch da?'],
    antworten: [['nichts', ['Nichts mehr', 'Nichts mehr.']], ['viertel', ['Noch ein Viertel', 'Ein Viertel.']], ['halb', ['Immer noch die Hälfte', 'Immer noch die Hälfte.']]],
  },
  aufbau: {
    plaetze: [{ id: 'mitte', name: ['Vor dem Zählrohr', 'Vor dem Zählrohr'] }, { id: 'links', name: ['Links, mit Kabel', 'Links, mit Kabel'] }, { id: 'hinten', name: ['Hinten, mit Kabel', 'Hinten, mit Kabel'] }, { id: 'rechts', name: ['Rechts, ohne Kabel', 'Rechts, ohne Kabel'] }],
    teile: [{ id: 'uhr', name: ['Stoppuhr', 'Stoppuhr'] }, { id: 'zaehlrohr', name: ['Zählrohr', 'Zählrohr'] }, { id: 'glas', name: ['Reagenzglas mit Präparat', 'Glas mit Präparat'] }, { id: 'zaehler', name: ['Zähler', 'Zähler'] }, { id: 'thermometer', name: ['Thermometer', 'Thermometer'], ab: 2 }],
    loesung: { mitte: 'glas', links: 'zaehlrohr', hinten: 'zaehler', rechts: 'uhr' },
  },
  messen: {
    x: 't',
    groessen: [
      { id: 't', aus: 'zeit', name: ['Zeit', 'Zeit'], kopf: 't in s', stellen: 0 },
      { id: 'N', aus: 'ablesen', name: ['Impulse in 10 s', 'Impulse in 10 Sekunden'], kopf: 'Impulse in 10 s', stellen: 0, toleranz: 0.5 },
    ],
    mindest: { 1: 5, 2: 6, 3: 7 }, spanne: [20, 450],
    probe: [0, 60, 120, 180, 300, 420, 540].map(zeit => ({ zeit })),
    anzeigen: z => [{ art: 'uhr', name: ['Stoppuhr', 'Stoppuhr'], wert: z.zeit, stellen: 0, einheit: 's' }, { art: 'digital', name: ['Zähler: Impulse in 10 s, Nulleffekt schon abgezogen', 'Zähler: Impulse in 10 Sekunden'], wert: z.r.N, stellen: 0, einheit: '' }],
  },
  auswerten: {
    diagramm: { x: 't', y: 'N', rechts: { ende: 600, schritt: 60 }, oben: werte => achse(Math.max(...werte.map(w => w.N)), 'Impulse in 10 s'), linie: werte => { const { f } = kurve(werte); return x => (x < werte[0].t || x > werte.at(-1).t ? NaN : f(x)); } },
    rechnungen(werte) {
      const w = werte[0], { l, log0 } = kurve(werte), dauer = Math.max(20, (log0 - Math.log(Math.max(1, w.N) / 2)) / l - w.t), lang = werte.at(-1).t;
      return [haelfte(w, 'Impulse'),
        ohneTreffer({ id: 'zeit', name: ['Nach wie vielen Sekunden ist die Zählrate auf diese Hälfte gesunken? Lies im Diagramm an der Kurve ab. Das ist die Halbwertszeit.', 'Wann ist nur noch die Hälfte da? Lies an der Kurve ab. Diese Zeit heißt Halbwertszeit.'], einheit: 's', wert: dauer, toleranz: { abs: 25 },
          ansatz: { 1: [`Suche ${rund(w.N / 2)} an der Achse nach oben, gehe waagerecht zur Kurve und dann senkrecht nach unten.`, `Suche ${rund(w.N / 2)} auf der Achse nach oben. Geh nach rechts zur Kurve. Geh dann nach unten.`], 2: ['Gehe von der Hälfte waagerecht zur Kurve und dann senkrecht nach unten zur Zeit.', 'Geh von der Hälfte nach rechts zur Kurve. Dann nach unten zur Zeit.'] },
          fallen: [[lang / 2, ['Das ist die Hälfte deiner Messdauer. Gesucht ist die Zeit bis zur halben Zählrate.', 'Das ist die halbe Zeit. Du suchst die halbe Zählrate.']], [2 * dauer, ['Das passt eher zu einem Viertel. Suche die Hälfte.', 'Da ist nur noch ein Viertel da. Suche die Hälfte.']]] }),
        viertel(w, 'Impulse')];
    },
  },
  deuten: [
    { id: 'd1', f: ['Was ist nach zwei Halbwertszeiten?', '2 Halbwertszeiten sind um. Wie viel ist noch da?'], r: 'viertel', t: ['In jeder Halbwertszeit halbiert sich das, was noch da ist.', 'Zuerst die Hälfte. Dann die Hälfte von der Hälfte.'], a: [['nichts', ['Es ist nichts mehr da', 'Nichts mehr.']], ['viertel', ['Es ist noch etwa ein Viertel da', 'Etwa ein Viertel.']], ['halb', ['Es ist noch etwa die Hälfte da', 'Etwa die Hälfte.']]] },
    { id: 'd2', f: ['Am Anfang sind doppelt so viele Atomkerne da. Was gilt für die Halbwertszeit?', 'Am Anfang sind doppelt so viele Atomkerne da. Wie lang ist die Halbwertszeit?'], r: 'gleich', t: ['Es kommt darauf an, wann die Hälfte zerfallen ist. Ein einzelner Kern merkt nicht, wie viele andere da sind.', 'Jeder Kern zerfällt für sich allein. Die anderen Kerne sind ihm egal.'], a: [['gleich', ['Sie bleibt gleich', 'Sie bleibt gleich.']], ['doppelt', ['Sie ist doppelt so lang', 'Doppelt so lang.']], ['halb', ['Sie ist halb so lang', 'Halb so lang.']]] },
    { id: 'd3', f: ['Kann man vorhersagen, wann ein bestimmter einzelner Atomkern zerfällt?', 'Du schaust auf einen einzigen Atomkern. Weißt du, wann er zerfällt?'], r: 'zufall', t: ['Vergleiche mit einem Würfel: Weißt du vorher, wann genau dieser Würfel eine 6 zeigt?', 'Denk an einen Würfel. Weißt du vorher, wann die 6 kommt?'], a: [['ja', ['Ja, genau nach einer Halbwertszeit', 'Ja. Nach einer Halbwertszeit.']], ['alt', ['Ja, die ältesten Kerne zerfallen zuerst', 'Ja. Alte Kerne zerfallen zuerst.']], ['zufall', ['Nein, das ist Zufall. Nur für sehr viele Kerne gilt eine Regel', 'Nein, das ist Zufall. Eine Regel gibt es nur für sehr viele Kerne.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Nach einer Halbwertszeit …', 'Nach zwei Halbwertszeiten …']],
    2: [['Erkläre mit deinem Diagramm, was man unter der Halbwertszeit versteht.', 'Was ist die Halbwertszeit? Erkläre es mit deinem Diagramm.'], []],
    3: [['Cäsium-137 hat eine Halbwertszeit von etwa 30 Jahren. Erkläre, wie viel davon nach 90 Jahren noch da ist und warum man radioaktiven Abfall so lange sicher lagern muss.', 'Cäsium-137 hat eine Halbwertszeit von etwa 30 Jahren. Wie viel ist nach 90 Jahren noch da? Warum muss man radioaktiven Müll so lange sicher lagern?'], []],
  },
  hilfen: {
    aufbauen: [['Das Zählrohr braucht ein Kabel zum Zähler. Das Präparat steht direkt vor dem Zählrohr.', 'Vom Zählrohr geht ein Kabel zum Zähler. Das Glas steht vor dem Zählrohr.']],
    messen: [['Miss schon vor dem Start den ersten Wert bei 0 s. Starte dann die Uhr und tippe auf „Pause“, wenn du ablesen möchtest.', 'Lies zuerst bei 0 s ab. Dann starte die Uhr. Tippe auf „Pause“ und lies ab.'], ['Die Zeit übernimmt die App von der Stoppuhr. Du trägst nur die Impulse ein. Miss am Anfang öfter, denn dort ändert sich viel.', 'Du schreibst nur die Impulse auf. Die Zeit kommt von allein dazu. Miss am Anfang oft.']],
    auswerten: [['Beginne auf der Achse nach oben bei der Hälfte deines ersten Messwerts.', 'Suche die Hälfte auf der Achse nach oben. Dann geh zur Kurve.']],
  },
  glossar: [
    ['Halbwertszeit', ['Zeit, nach der nur noch die Hälfte der radioaktiven Atomkerne da ist.', 'Nach dieser Zeit ist nur noch die Hälfte da.'], '<path d="M12 6v46h80"/><path d="M12 10C30 34 50 44 90 50" stroke="#0b6e4f"/><path d="M12 30h16v22" stroke="#b84300" stroke-dasharray="4 4"/>'],
    ['Zerfall', ['Ein Atomkern wandelt sich von selbst um und sendet dabei Strahlung aus.', 'Ein Atomkern ändert sich von allein. Dabei sendet er Strahlung aus.'], '<circle cx="34" cy="30" r="16" fill="#ffc400"/><path d="M56 30h34M82 23l9 7-9 7"/>'],
    ['Präparat', ['Radioaktive Probe. Hier ist es eine Flüssigkeit mit Barium-137m, die schnell schwächer strahlt.', 'Ein radioaktiver Stoff. Hier ist er eine Flüssigkeit im Glas.'], '<path d="M40 6v36a10 10 0 0 0 20 0V6"/><path d="M41 28h18v14a9 9 0 0 1-18 0z" fill="#8fd0e8"/>'],
  ],
  mappe: {
    weg: ['Ich habe 10 Minuten lang beobachtet, wie die Zählrate eines Präparats sinkt, und aus meinem Diagramm die Halbwertszeit abgelesen.', 'Ich habe 10 Minuten lang gemessen. Die Zahl am Zähler wurde kleiner. Im Diagramm habe ich die Halbwertszeit abgelesen.'],
    echt: ['Wir haben den radioaktiven Zerfall mit Würfeln nachgespielt. Nach jedem Wurf haben wir alle Sechsen weggenommen und die übrigen Würfel gezählt.', 'Wir haben mit Würfeln gespielt. Jeder Würfel war ein Atomkern. Wir haben alle Sechsen weggenommen. Dann haben wir gezählt.'],
    merke: ['Nach jeder Halbwertszeit ist nur noch die Hälfte der radioaktiven Atomkerne da: erst die Hälfte, dann ein Viertel, dann ein Achtel. Wann ein einzelner Kern zerfällt, ist Zufall.', 'Nach jeder Halbwertszeit ist nur noch die Hälfte da: die Hälfte, ein Viertel, ein Achtel. Bei einem einzelnen Kern ist es Zufall.'],
  },
  kamera: { schraeg: [-0.12, 0.95, 13], vorn: [0, 1.35, 12], ziel: [-0.5, 1, -0.6] },
  szene(k) {
    k.tisch(12, 7.8);
    k.platz('links', [-2.44, 0, 0.6]); k.platz('mitte', [-0.3, 0, 0.6], { marke: 0.9 }); k.platz('hinten', [-2.5, 0, -2.7]); k.platz('rechts', [2.6, 0, 0.2]);
    zaehlrohr(k, k.gruppe([1.54, 0, 0], k.teil('zaehlrohr')), { r: 0.4, lang: 2.8, hoehe: 1.25 });
    const geraet = zaehler(k, k.teil('zaehler')), uhr = stoppuhr(k, k.teil('uhr')), glas = k.teil('glas');
    // Reagenzglas in einem Holzständer
    const holz = 0xb98a52;
    k.box(1.1, 0.16, 1.1, holz, [0, 0.08, 0], glas); for (const x of [-0.46, 0.46]) k.box(0.12, 1, 0.3, holz, [x, 0.6, -0.35], glas);
    k.box(1.04, 0.1, 0.3, holz, [0, 0.72, -0.35], glas); k.ring(0.27, 0.04, holz, [0, 0.72, 0], glas).rotation.x = Math.PI / 2;
    const wasser = k.mat(0x7cc4e0, { transparent: true, opacity: 0.85 }), klar = k.mat(0xd7ecf6, { transparent: true, opacity: 0.35, roughness: 0.1, side: k.T.DoubleSide });
    k.zylinder(0.19, 1, wasser, [0, 0.92, 0], glas); k.kugel(0.19, wasser, [0, 0.42, 0], glas);
    k.zylinder(0.23, 1.75, klar, [0, 1.29, 0], glas, { offen: true }); k.kugel(0.23, klar, [0, 0.42, 0], glas); k.ring(0.24, 0.03, klar, [0, 2.16, 0], glas).rotation.x = Math.PI / 2;
    k.zylinder(0.22, 0.24, 0xc01530, [0, 2.22, 0], glas, { r2: 0.25 }); // Stopfen
    k.schild('Präparat', [0, 2.68, 0], { hoehe: 0.36, wohin: glas });
    const th = k.teil('thermometer'); k.zylinder(0.35, 0.1, 0x2b2f38, [0, 0.05, 0], th); k.kugel(0.17, 0xd7263d, [0, 0.27, 0], th); k.zylinder(0.09, 1.7, klar, [0, 1.2, 0], th); k.zylinder(0.045, 0.9, 0xd7263d, [0, 0.8, 0], th);
    const kabel = k.kabel([[-3.88, 1.25, 0.6], [-4.35, 1.15, 0.45], [-4.75, 0.5, -0.4], [-4.85, 0.12, -1.6], [-4.5, 0.35, -2.55], [-3.9, 0.45, -2.7]], 0x20242c, 0.055);
    return z => {
      kabel.visible = z.plaetze.links === 'zaehlrohr' && z.plaetze.hinten === 'zaehler';
      geraet.zeige(z.r ? z.r.N : '–', 'Impulse|in 10 s');
      uhr.zeige(z.r ? `${Math.floor(z.zeit)} s` : '– s');
    };
  },
  plan(z) {
    const p = z.plaetze, Y = 250, U = 330, X = { links: 240, mitte: 275, rechts: 480 };
    const bild = {
      zaehlrohr: x => zaehlrohr2(x, Y, U, -1), uhr: x => stoppuhr2(x, U - 40, z.r ? `${Math.floor(z.zeit)} s` : '– s') + text(x, U - 96, 'Stoppuhr'), thermometer: x => thermometer2(x, U), zaehler: x => zaehler2(x - 95, U - 74, '–', 'Impulse in 10 s'),
      glas: x => pfad(`M${x - 12} ${Y - 40}V${Y + 28}a12 12 0 0 0 24 0V${Y - 40}`, { fill: '#fff' }) + pfad(`M${x - 11} ${Y - 14}V${Y + 28}a11 11 0 0 0 22 0V${Y - 14}z`, { fill: '#8fd0e8', 'stroke-width': 1.5 }) + kasten(x - 13, Y - 50, 26, 12, { fill: '#c01530' }) + kasten(x - 28, U - 46, 56, 46, { fill: '#c79a5f' }) + text(x + 18, Y - 58, 'Präparat'),
    };
    let s = '';
    if (p.links === 'zaehlrohr' && p.hinten === 'zaehler') s += `<path d="M156 ${Y}H110V80H205" stroke="#20242c" stroke-width="3" fill="none"/>`;
    s += linie(30, U + 4, 570, U + 4);
    for (const id of ['links', 'mitte', 'rechts']) s += p[id] ? bild[p[id]](X[id]) : leer2(X[id] - (id === 'links' ? 60 : 0), U - 20);
    return s + (p.hinten === 'zaehler' ? zaehler2(205, 40, z.r ? z.r.N : '–', 'Impulse in 10 s') : p.hinten ? `<g transform="translate(0 -220)">${bild[p.hinten](300)}</g>` : leer2(300, 80));
  },
  status: z => (z.fertig ? ['10 Minuten sind um. Mit „Uhr starten“ beginnt ein neuer Durchgang.', '10 Minuten sind um. Du kannst neu starten.'] : z.zeit ? ['Tippe auf „Pause“ und lies den Zähler ab.', 'Tippe auf „Pause“. Lies den Zähler ab.'] : ['Lies den Zähler schon bei 0 s ab. Starte dann die Uhr. Im Zeitraffer dauern 10 Minuten nur 12 Sekunden.', 'Lies bei 0 s ab. Dann starte die Uhr. Hier geht die Zeit schneller.']),
  echt: {
    vorfuehrung: ['Mit radioaktiven Stoffen experimentiert ihr nicht selbst. Ihr spielt den Zerfall mit Würfeln nach: Jeder Würfel steht für einen Atomkern, jeder Wurf für eine feste Zeit. Zeigt ein Würfel eine 6, ist der Kern zerfallen.', 'Ihr arbeitet nicht mit radioaktiven Stoffen. Ihr nehmt Würfel. Ein Würfel ist ein Atomkern. Die 6 heißt: Der Kern ist zerfallen.'],
    plan: wuerfelplan,
    messen: {
      mindest: 7, ziele: werte => [[werte.some(w => w.t === 0), ['Der Startwert bei Wurf 0: alle Würfel', 'Wurf 0: So viele Würfel habt ihr am Anfang']]],
      groessen: [{ id: 't', aus: 'zeit', name: ['Nummer des Wurfs', 'Nummer vom Wurf'], kopf: 'Wurf Nr.', stellen: 0, grenzen: [0, 1000] }, { id: 'N', aus: 'ablesen', name: ['Zahl der übrigen Würfel', 'So viele Würfel sind noch da'], kopf: 'übrige Würfel', stellen: 0, toleranz: 0.5, grenzen: [0, 1000] }],
    },
    auswerten: {
      diagramm: { x: 't', y: 'N', rechts: werte => achse(Math.max(...werte.map(w => w.t)), 'Wurf Nr.'), oben: werte => achse(Math.max(...werte.map(w => w.N)), 'übrige Würfel'), linie: 'kurve' },
      rechnungen: werte => [haelfte(werte[0], 'Würfel', 'Euer'), ohneTreffer({ id: 'zeit', name: ['Nach wie vielen Würfen war nur noch die Hälfte der Würfel da? Lest im Diagramm an der Kurve ab. Das ist die Halbwertszeit in eurem Modell.', 'Nach wie vielen Würfen war nur noch die Hälfte da? Lest an der Kurve ab. Das ist eure Halbwertszeit.'], einheit: 'Würfe', wert: halbNach(werte), toleranz: { abs: 0.6, rel: 0.12 },
        ansatz: ['Geht von der Hälfte waagerecht zur Kurve und dann senkrecht nach unten. Eine Stelle nach dem Komma ist erlaubt.', 'Geht von der Hälfte nach rechts zur Kurve. Dann nach unten.'], fallen: [[werte.at(-1).t / 2, ['Das ist die Hälfte eurer Würfe. Gesucht ist, wann die Hälfte der Würfel übrig war.', 'Das ist die Hälfte der Würfe. Ihr sucht die Hälfte der Würfel.']]] })],
    },
    rechenauftrag: ['Berechnet die Hälfte der Würfel vom Anfang. Lest im Diagramm ab, nach wie vielen Würfen nur noch so viele da waren.', 'Rechnet: Würfel am Anfang durch 2. Nach wie vielen Würfen waren noch so viele da?'],
  },
  unterlagen: {
    material: [{ id: 'wuerfel', name: 'kleine Spielwürfel', anzahl: 100, hinweis: 'mindestens 60, sonst schwanken die Werte stark' }, { id: 'becher', name: 'großer Becher oder Karton zum Schütteln', anzahl: 1 }, { id: 'schale', name: 'Schale für die „zerfallenen“ Würfel', anzahl: 1 }],
    sicherheit: [['Radioaktive Stoffe gehören nicht in Schülerhand. Ihr benutzt nur Würfel.', 'Ihr nehmt nur Würfel. Ihr fasst keine radioaktiven Stoffe an.'], ['Würfelt in einem Karton oder Deckel und hebt heruntergefallene Würfel sofort auf, damit niemand ausrutscht.', 'Würfelt in einem Karton. Hebt Würfel vom Boden sofort auf.']],
    aufbauten: [{ auftrag: ['Bereitet das Würfelmodell für den Zerfall vor.', 'Macht alles für das Würfelspiel bereit.'], schritte: [['Zählt alle Würfel. Diese Zahl gehört zu Wurf 0.', 'Zählt alle Würfel. Das ist Wurf 0.'], ['Füllt sie in den Becher und stellt Karton und Schale bereit.', 'Alle Würfel kommen in den Becher. Stellt Karton und Schale hin.'], ['Verteilt die Aufgaben: würfeln, Sechsen aussortieren, zählen, aufschreiben.', 'Wer würfelt? Wer zählt? Wer schreibt?']] }],
    durchfuehrung: [['Würfelt mit allen Würfeln gleichzeitig. Nehmt jede 6 heraus und legt sie in die Schale. Diese Kerne sind zerfallen.', 'Würfelt mit allen Würfeln. Nehmt jede 6 weg. Diese Kerne sind zerfallen.'], ['Zählt die übrigen Würfel und tragt die Nummer des Wurfs und die Anzahl ein.', 'Zählt die Würfel, die noch da sind. Schreibt auf: Nummer vom Wurf und Anzahl.'], ['Würfelt mit den übrigen Würfeln weiter, etwa 12 Würfe lang.', 'Würfelt mit dem Rest weiter. Macht das 12 Mal.']],
    fehler: [[['Die Punkte liegen nicht auf einer glatten Kurve.', 'Die Kurve ist nicht glatt.'], ['Das ist normal, denn Würfeln ist Zufall. Legt die Werte mehrerer Gruppen zusammen, dann wird die Kurve glatter.', 'Das ist normal. Würfeln ist Zufall. Zählt die Würfel von mehreren Gruppen zusammen.']], [['In einem Wurf fällt keine einzige 6.', 'Keine 6 ist dabei.'], ['Auch dieser Wurf zählt. Tragt dieselbe Anzahl noch einmal ein.', 'Der Wurf zählt auch. Schreibt die Zahl noch einmal auf.']]],
    lehrkraft: {
      vorbereitung: ['Würfel zählen und auf Gruppen verteilen. Bei wenigen Würfeln Klassenwerte addieren.', 'Alternative: den Zerfall von Schaum bei alkoholfreiem Malzbier messen (Schaumhöhe alle 15 s). Auch er folgt ungefähr einer solchen Kurve.', 'Den Versuch mit einem Cs/Ba-Generator nur als Vorführung durch eine Lehrkraft mit Fachkunde im Strahlenschutz und nach den geltenden Vorgaben des Landes und der Schule zeigen.'],
      erwartung: ['Würfelmodell: Je Wurf bleibt im Mittel ein Anteil von fünf Sechsteln übrig. Die Halbwertszeit liegt bei etwa 3,8 Würfen, nach 12 Würfen ist noch etwa ein Neuntel da.', 'Simulation: Barium-137m mit einer Halbwertszeit von 2,55 Minuten (153 s). Aus den Messwerten ergeben sich wegen der zufälligen Schwankung etwa 130 bis 175 s.', 'Der Nulleffekt ist in der Simulation bereits abgezogen. Die 10 Minuten laufen im Zeitraffer ab.'],
      typisch: ['Vorstellung, nach zwei Halbwertszeiten sei alles zerfallen.', 'Die Halbwertszeit wird als halbe Lebensdauer des Stoffs gedeutet.', 'Grenze des Modells: Echte Kerne zerfallen ständig und nicht im Takt, und es sind unvorstellbar viele.'],
      tabelle: { kopf: ['Wurf Nr.', 'zu erwartende Würfel von 100'], zeilen: [['0', '100'], ['2', '69'], ['4', '48'], ['6', '33'], ['8', '23'], ['10', '16'], ['12', '11']] },
    },
  },
};

// Echter Versuch: Würfelmodell statt Präparat
function wuerfelplan() {
  const AUGEN = { 1: [[0, 0]], 2: [[-9, -9], [9, 9]], 3: [[-9, -9], [0, 0], [9, 9]], 4: [[-9, -9], [9, -9], [-9, 9], [9, 9]], 5: [[-9, -9], [9, -9], [0, 0], [-9, 9], [9, 9]], 6: [[-9, -10], [-9, 0], [-9, 10], [9, -10], [9, 0], [9, 10]] };
  const wuerfel = (x, y, n) => kasten(x - 18, y - 18, 36, 36, { rx: 6, fill: n === 6 ? '#ffd9d9' : '#fff' }) + AUGEN[n].map(([a, b]) => kreis(x + a, y + b, 2.5, { fill: '#141a2e', 'stroke-width': 2 })).join('');
  return pfad('M30 130H110L98 230H42z', { fill: '#c98a4b' }) + text(70, 262, 'Becher')
    + kasten(150, 80, 240, 200, { rx: 10, fill: '#f3ead9' }) + [[185, 120, 3], [245, 115, 1], [310, 125, 5], [360, 170, 2], [200, 185, 4], [265, 190, 3], [330, 235, 1], [190, 245, 5], [255, 248, 2]].map(w => wuerfel(...w)).join('') + text(270, 310, 'übrige Würfel zählen')
    + pfeil(398, 180, 446, 180) + pfad('M450 130H580L566 230H464z', { fill: '#eef1f8' }) + wuerfel(490, 165, 6) + wuerfel(540, 165, 6) + wuerfel(515, 206, 6) + text(515, 262, 'jede 6 kommt') + text(515, 284, 'in die Schale');
}
