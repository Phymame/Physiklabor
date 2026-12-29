// Strahlung und Abstand: Zählrate Z = k : r². Vereinfacht: r ist der wirksame Abstand vom Präparat bis zur empfindlichen Stelle im Zählrohr,
// das Präparat ist punktförmig, Luft schwächt Gammastrahlung nicht. Nulleffekt fest 20 je Minute. Gezählt wird 1 Minute, mit zufälliger Schwankung.
import { achse } from '../../rechnen.js';
import { kasten, linie, pfeil, text } from '../../zeichnen.js';
import { lampe2, leer2, ohneTreffer, praeparat, praeparat2, zaehle, zaehler, zaehler2, zaehlrohr, zaehlrohr2 } from './modelle.js';

const M = 0.18, X0 = -4.2, NULL = 20; // 1 cm auf dem Tisch, Fenster des Zählrohrs, Nulleffekt
const paarVon = werte => { const a = werte.find(w => werte.some(q => q.r === 2 * w.r)) || werte[0]; return [a, werte.find(q => q.r === 2 * a.r) || werte.at(-1)]; };
const doppelt = werte => [[werte.some(w => werte.some(q => q.r === 2 * w.r)), ['Ein Abstand und genau der doppelte Abstand, zum Beispiel 10 cm und 20 cm', 'Ein Abstand und der doppelte Abstand (zum Beispiel 10 cm und 20 cm)']]];
const vergleich = (werte, y) => {
  const [nah, fern] = paarVon(werte), a = nah[y], b = Math.max(1, fern[y]);
  return ohneTreffer({ id: 'faktor', name: [`Wie viel Mal so groß ist die Zählrate bei ${nah.r} cm wie bei ${fern.r} cm? Rechne ohne Nulleffekt.`, `Zählrate ohne Nulleffekt: Wie viel Mal so groß ist sie bei ${nah.r} cm wie bei ${fern.r} cm?`], einheit: 'Mal', wert: a / b, toleranz: { rel: 0.04 },
    ansatz: { 1: [`Zählraten ohne Nulleffekt: ${a} : ${b}`, `Rechne: ${a} : ${b}`], 2: ['Teile die größere Zählrate durch die kleinere, beide ohne Nulleffekt.', 'Zuerst Nulleffekt abziehen. Dann teilen: große Zahl durch kleine Zahl.'], 3: ['Vergleiche die beiden Zählraten ohne Nulleffekt.', 'Vergleiche die 2 Zahlen ohne Nulleffekt.'] },
    fallen: [[b / a, ['Du hast falsch herum geteilt. Die größere Zählrate kommt zuerst.', 'Falsch herum! Die große Zahl kommt zuerst.']], [a - b, ['Du hast abgezogen. Gefragt ist, wie viel Mal so groß sie ist.', 'Nicht minus rechnen. Du musst teilen.']]] });
};

export default {
  titel: 'Strahlung und Abstand',
  frage: ['Wie ändert sich die Strahlung mit dem Abstand?', 'Wie ändert der Abstand die Strahlung?'],
  parameter: zufall => ({ k: 100 * zufall(900, 1200, 20), saat: zufall(1, 99999, 1) }), // k: Zählrate mal Abstand im Quadrat
  regler: [{ id: 'r', name: ['Abstand Zählrohr bis Präparat', 'Abstand vom Zählrohr zum Präparat'], einheit: 'cm', min: 5, max: 50, schritt: 5, start: 35 }],
  rechne(e, p, zeit) {
    const N = zaehle(p.k / e.r ** 2 + NULL, `${p.saat}|${e.r}`);
    return { N, jetzt: Math.round(N * Math.min(1, zeit / 60)) };
  },
  lauf: { ende: () => 60, tempo: 20, knopf: ['1 Minute zählen', '1 Minute zählen'] },

  vermutung: {
    frage: ['Das Präparat wird doppelt so weit weg gestellt. Wie viel Strahlung kommt noch am Zählrohr an?', 'Der Abstand ist doppelt so groß. Wie viel Strahlung kommt noch an?'],
    antworten: [['halb', ['Etwa die Hälfte', 'Etwa die Hälfte.']], ['viertel', ['Etwa ein Viertel', 'Etwa ein Viertel.']], ['gleich', ['Etwa gleich viel', 'Etwa gleich viel.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Am Nullpunkt der Messschiene', 'Auf der Schiene bei 0'] }, { id: 'schiene', name: ['Verschiebbar auf der Schiene', 'Auf der Schiene, zum Schieben'] }, { id: 'hinten', name: ['Hinter der Schiene, mit Kabel', 'Hinter der Schiene'] }],
    teile: [{ id: 'zaehler', name: ['Zähler', 'Zähler'] }, { id: 'praeparat', name: ['Präparat in der Halterung', 'Präparat im Halter'] }, { id: 'zaehlrohr', name: ['Zählrohr', 'Zählrohr'] }, { id: 'lampe', name: ['Lampe', 'Lampe'], ab: 2 }],
    loesung: { links: 'zaehlrohr', schiene: 'praeparat', hinten: 'zaehler' },
    fehler: p => (p.links === 'praeparat' && p.schiene === 'zaehlrohr' ? ['Das Zählrohr hängt am Kabel und bleibt am Nullpunkt stehen. Verschoben wird das Präparat.', 'Das Zählrohr steht bei 0. Du schiebst das Präparat.'] : null),
  },
  messen: {
    x: 'r',
    groessen: [
      { id: 'r', aus: 'regler', name: ['Abstand', 'Abstand'], kopf: 'r in cm', stellen: 0, grenzen: [1, 200] },
      { id: 'N', aus: 'ablesen', name: ['Impulse in 1 Minute', 'Impulse in 1 Minute'], kopf: 'Impulse je Minute', stellen: 0, toleranz: 0.5, grenzen: [0, 100000] },
      { id: 'Z', aus: 'rechnen', name: ['Zählrate ohne Nulleffekt', 'Impulse ohne Nulleffekt'], kopf: 'Impulse je Minute ohne Nulleffekt', stellen: 0, berechne: w => Math.max(0, w.N - NULL) },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [10, 40], ziele: doppelt, vorschlag: [5, 10, 20, 30, 40],
    probe: [5, 10, 15, 20, 30, 40].map(r => ({ r })),
    anzeigen: z => [{ art: 'digital', name: ['Zähler: Impulse in 1 Minute', 'Zähler: Impulse in 1 Minute'], wert: z.r.jetzt, stellen: 0, einheit: '' }, { art: 'digital', name: ['Nulleffekt, vorher ohne Präparat gemessen', 'Nulleffekt: ohne Präparat gemessen'], wert: NULL, stellen: 0, einheit: 'je Minute' }],
  },
  auswerten: {
    diagramm: {
      x: 'r', y: 'Z', rechts: { ende: 50, schritt: 5 }, oben: werte => achse(Math.max(...werte.map(w => w.Z)), 'Impulse/min'),
      // Ausgleichskurve k : r² zwischen dem ersten und dem letzten Messwert
      linie: werte => { const k = werte.reduce((s, w) => s + w.Z, 0) / werte.reduce((s, w) => s + 1 / w.r ** 2, 0); return x => (x < werte[0].r || x > werte.at(-1).r ? NaN : k / x ** 2); },
    },
    rechnungen(werte) {
      const [w] = paarVon(werte);
      return [
        { id: 'null', name: [`Zählrate bei ${w.r} cm ohne Nulleffekt`, `Bei ${w.r} cm: Wie viele Impulse kommen vom Präparat?`], einheit: 'je Minute', wert: w.Z, toleranz: { abs: 0.5 },
          ansatz: { 1: [`${w.N} − ${NULL} (Nulleffekt)`, `Rechne: ${w.N} − ${NULL}. Die ${NULL} ist der Nulleffekt.`], 2: [`Gezählt: ${w.N}, Nulleffekt: ${NULL}`, `Gezählt: ${w.N}. Nulleffekt: ${NULL}.`] },
          fallen: [[w.N + NULL, ['Du hast den Nulleffekt addiert. Er muss abgezogen werden.', 'Nicht plus, sondern minus.']], [w.N, ['Das ist die Zählrate mit Nulleffekt. Ziehe ihn noch ab.', 'Der Nulleffekt ist noch dabei. Zieh ihn ab.']]] },
        vergleich(werte, 'Z'),
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Der Abstand wird verdoppelt. Was passiert mit der Zählrate ohne Nulleffekt?', 'Der Abstand ist doppelt so groß. Wie groß ist die Zählrate ohne Nulleffekt?'], r: 'viertel', t: ['Vergleiche in deiner Tabelle zwei kleine Abstände, zum Beispiel 5 cm mit 10 cm oder 10 cm mit 20 cm.', 'Schau auf 10 cm und 20 cm. Vergleiche die Zahlen.'], a: [['halb', ['Sie sinkt ungefähr auf die Hälfte', 'Ungefähr die Hälfte.']], ['viertel', ['Sie sinkt ungefähr auf ein Viertel', 'Ungefähr ein Viertel.']], ['gleich', ['Sie bleibt ungefähr gleich', 'Ungefähr gleich.']]] },
    { id: 'd2', f: ['Warum kommt weiter weg weniger Strahlung am Zählrohr an?', 'Weiter weg kommt weniger Strahlung an. Warum?'], r: 'verteilt', t: ['Denke an eine Taschenlampe: Wie groß ist der Lichtfleck nah an der Wand, wie groß weiter weg?', 'Denk an eine Taschenlampe. Du gehst von der Wand weg. Was macht der Lichtfleck?'], a: [['verteilt', ['Die Strahlung verteilt sich auf eine immer größere Fläche', 'Die Strahlung verteilt sich auf eine große Fläche.']], ['weniger', ['Das Präparat sendet weniger Strahlung aus, wenn es weiter weg steht', 'Das Präparat strahlt dort weniger.']], ['luft', ['Die Luft hält die Gammastrahlung nach wenigen Zentimetern auf', 'Die Luft stoppt die Gammastrahlung.']]] },
    { id: 'd3', f: ['Ohne Präparat zeigt der Zähler trotzdem einige Impulse an. Woher kommen sie?', 'Kein Präparat ist da. Der Zähler zählt trotzdem ein wenig. Warum?'], r: 'natur', t: ['Der Nulleffekt ist überall da, auch draußen und zu Hause.', 'Den Nulleffekt gibt es überall. Auch zu Hause.'], a: [['kaputt', ['Der Zähler ist defekt', 'Der Zähler ist kaputt.']], ['rest', ['Das Präparat hat den Tisch radioaktiv gemacht', 'Der Tisch ist jetzt radioaktiv.']], ['natur', ['Von der natürlichen Strahlung aus dem Weltall, dem Boden und den Wänden', 'Von der Natur: aus dem Weltall, aus dem Boden, aus den Wänden.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je größer der Abstand ist, …', 'Vor Strahlung schützt man sich, indem …']],
    2: [['Beschreibe, wie Abstand und Zählrate zusammenhängen, und erkläre, warum Abstand vor Strahlung schützt.', 'Wie hängen Abstand und Zählrate zusammen? Warum schützt Abstand?'], []],
    3: [['Eine Fachkraft greift ein Präparat mit einer 40 cm langen Zange statt mit einer 10 cm langen Pinzette. Begründe mit deinen Messwerten, wie stark die Strahlung an der Hand dadurch sinkt.', 'Die Zange ist 40 cm lang. Die Pinzette ist 10 cm lang. Wie viel weniger Strahlung trifft die Hand mit der Zange? Erkläre mit deinen Zahlen.'], []],
  },
  hilfen: {
    aufbauen: [['Das Zählrohr misst die Strahlung und gibt das Signal über ein Kabel weiter.', 'Das Zählrohr misst. Ein Kabel geht zum Zähler.'], ['Das Lineal beginnt bei 0 am Zählrohr. Verschoben wird das Teil, das strahlt.', 'Das Zählrohr steht bei 0. Du schiebst das Teil mit der Strahlung.']],
    messen: [['Stelle den Abstand ein, zähle 1 Minute und lies dann den Zähler ab.', 'Stelle den Abstand ein. Zähle 1 Minute. Lies den Zähler ab.'], ['Trage die Zahl ein, die der Zähler zeigt. Den Nulleffekt ziehst du später beim Rechnen ab.', 'Schreibe die Zahl vom Zähler auf. Den Nulleffekt ziehst du später ab.']],
    auswerten: [['Der Nulleffekt ist immer dabei. Ziehe ihn zuerst ab und teile danach.', 'Zuerst minus Nulleffekt. Dann teilen.']],
  },
  glossar: [
    ['Präparat', ['Kleine Menge eines radioaktiven Stoffs, fest in Metall eingeschlossen. Es sendet Strahlung aus.', 'Ein wenig radioaktiver Stoff in Metall. Er sendet Strahlung aus.'], '<path d="M10 22h20v16H10zM30 26h56v8H30z" fill="#c3c9d1"/>'],
    ['Zählrohr', ['Messgerät, das jedes Mal einen Impuls gibt, wenn Strahlung darin nachgewiesen wird.', 'Es merkt Strahlung. Dann gibt es ein Signal: einen Impuls.'], '<path d="M22 20h66v20H22z" fill="#c3c9d1"/><path d="M20 17v26" stroke-width="6"/>'],
    ['Zählrate', ['Zahl der Impulse in einer bestimmten Zeit, hier in 1 Minute.', 'So viele Impulse gibt es in 1 Minute.'], '<path d="M12 46V30M24 46V14M36 46V30M48 46V22M60 46V30M72 46V14M84 46V30"/>'],
    ['Nulleffekt', ['Zählrate ohne Präparat. Sie kommt von der natürlichen Strahlung in der Umgebung.', 'So viel zählt das Gerät ohne Präparat. Die Strahlung kommt aus der Natur.'], '<path d="M8 48h84M50 48V36" /><circle cx="24" cy="16" r="3"/><circle cx="74" cy="22" r="3"/>'],
  ],
  mappe: {
    weg: ['Ich habe den Abstand zwischen einem Präparat und einem Zählrohr verändert und jedes Mal 1 Minute lang die Impulse gezählt. Den Nulleffekt habe ich abgezogen.', 'Ich habe das Präparat verschoben. Ich habe jedes Mal 1 Minute gezählt. Dann habe ich den Nulleffekt abgezogen.'],
    echt: ['Unsere Lehrkraft hat ein Präparat in verschiedenen Abständen vor ein Zählrohr gestellt. Wir haben die Impulse abgelesen und den Nulleffekt abgezogen.', 'Unsere Lehrkraft hat das Präparat verschoben. Wir haben den Zähler abgelesen. Dann haben wir den Nulleffekt abgezogen.'],
    merke: ['Je größer der Abstand zum Präparat ist, desto weniger Strahlung kommt an. Bei doppeltem Abstand ist es nur noch etwa ein Viertel. Abstand schützt vor Strahlung.', 'Großer Abstand heißt: wenig Strahlung. Doppelter Abstand: Nur etwa ein Viertel kommt an. Abstand schützt.'],
  },
  kamera: { schraeg: [-0.12, 0.88, 15.4], vorn: [0, 1.35, 14], ziel: [-0.5, 0.75, -0.5] },
  szene(k) {
    k.tisch(14, 8);
    k.box(12.2, 0.12, 0.95, 0x8d95a1, [-0.1, 0.06, 0]); for (const z of [-0.42, 0.42]) k.box(12.2, 0.08, 0.1, 0x5b6472, [-0.1, 0.15, z]);
    k.lineal(50, M, [X0, 0.03, 1], undefined, { tiefe: 0.7 });
    k.platz('links', [X0, 0.12, 0]); k.platz('schiene', [X0 + 35 * M, 0.12, 0]); k.platz('hinten', [-1.2, 0, -3]);
    zaehlrohr(k, k.teil('zaehlrohr'));
    praeparat(k, k.teil('praeparat'));
    const geraet = zaehler(k, k.teil('zaehler'));
    k.lampe([0, 0, 0], k.teil('lampe'), 1.2);
    const kabel = k.kabel([[X0 - 2.2, 1.12, 0], [X0 - 2.5, 1.05, -0.15], [X0 - 2.55, 0.45, -0.9], [X0 - 2, 0.08, -2.2], [X0 - 0.6, 0.06, -3.1], [-3.1, 0.3, -3.05], [-2.6, 0.45, -3]], 0x20242c, 0.05);
    k.ziehbar(k.teil('praeparat'), 'r', { wert: x => (x - X0) / M, hoehe: 1 });
    return z => {
      kabel.visible = z.plaetze.links === 'zaehlrohr' && z.plaetze.hinten === 'zaehler';
      geraet.zeige(z.r ? z.r.jetzt : 0, 'Impulse|in 1 Minute');
      if (z.r) k.teil('praeparat').position.x = X0 + z.e.r * M;
    };
  },
  plan(z) {
    const p = z.plaetze, x = cm => 130 + cm * 7, Y = 230, U = 280, ort = { links: x(0), schiene: x(z.r ? z.e.r : 35), hinten: 150 };
    const bild = {
      zaehlrohr: a => zaehlrohr2(a, Y, U, a === x(0) ? -1 : 1), praeparat: a => praeparat2(a, Y, U, 1), lampe: a => lampe2(a, U),
    };
    let s = '';
    if (p.links === 'zaehlrohr' && p.hinten === 'zaehler') s += `<path d="M46 ${Y}H24V72H${ort.hinten}" stroke="#20242c" stroke-width="3" fill="none"/>`;
    s += linie(20, U + 4, 580, U + 4) + kasten(x(0) - 8, U + 6, 366, 34, { fill: '#ffd84d', 'stroke-width': 2 }) + Array.from({ length: 51 }, (_, i) => linie(x(i), U + 6, x(i), U + (i % 10 ? i % 5 ? 11 : 14 : 18), { 'stroke-width': 1.5 })).join('') + [0, 10, 20, 30, 40, 50].map(c => text(x(c), U + 34, c, { 'font-size': 15 })).join('');
    for (const id of ['links', 'schiene']) s += p[id] === 'zaehler' ? zaehler2(Math.min(400, ort[id] - 60), Y - 30, '–') : p[id] ? bild[p[id]](ort[id]) : leer2(ort[id], Y + 20);
    s += p.hinten === 'zaehler' ? zaehler2(ort.hinten, 35, z.r ? z.r.jetzt : '–', 'Impulse in 1 Minute') + (z.r ? text(ort.hinten + 210, 78, `Nulleffekt: ${NULL} je Minute`, { 'text-anchor': 'start' }) : '') : p.hinten ? `<g transform="translate(${ort.hinten + 40} -140)">${bild[p.hinten](1)}</g>` : leer2(ort.hinten + 60, 80);
    return z.r ? s + pfeil(x(0) + 3, 346, x(z.e.r), 346) + text(x(z.e.r / 2), 370, `r = ${z.e.r} cm`) : s;
  },
  status: z => (z.fertig ? ['1 Minute ist um. Lies den Zähler ab.', '1 Minute ist um. Lies den Zähler ab.'] : [`Präparat bei ${z.e.r} cm. Zähle 1 Minute lang. Im Zeitraffer dauert das 3 Sekunden.`, `Abstand: ${z.e.r} cm. Zähle 1 Minute. Hier geht es schneller.`]),
  echt: {
    vorfuehrung: ['Nur Vorführung: Diesen Versuch führt ausschließlich eine Lehrkraft mit Fachkunde im Strahlenschutz vor. Ihr fasst Präparat und Aufbau nicht an, sondern lest den Zähler ab.', 'Nur eure Lehrkraft macht diesen Versuch. Sie kennt sich mit Strahlenschutz aus. Ihr fasst nichts an. Ihr lest nur den Zähler ab.'],
    messen: {
      mindest: 4, groessen: [
        { id: 'r', aus: 'regler', name: ['Abstand', 'Abstand'], kopf: 'r in cm', stellen: 0, grenzen: [1, 200] },
        { id: 'N', aus: 'ablesen', name: ['Impulse je Minute, Nulleffekt schon abgezogen', 'Impulse je Minute ohne Nulleffekt'], kopf: 'Impulse je Minute ohne Nulleffekt', stellen: 0, toleranz: 0.5, grenzen: [0, 100000] },
      ],
    },
    auswerten: { diagramm: { x: 'r', y: 'N', rechts: werte => achse(Math.max(...werte.map(w => w.r)), 'r in cm'), oben: werte => achse(Math.max(...werte.map(w => w.N)), 'Impulse/min'), linie: 'kurve' }, rechnungen: werte => [vergleich(werte, 'N')] },
    rechenauftrag: ['Zieht zuerst überall den Nulleffekt ab. Teilt dann die Zählrate bei 10 cm durch die Zählrate bei 20 cm.', 'Zuerst: minus Nulleffekt. Dann: Zahl bei 10 cm durch Zahl bei 20 cm.'],
  },
  unterlagen: {
    material: [
      { id: 'praeparat', name: 'umschlossenes Schulpräparat für Gammastrahlung', anzahl: 1, klasse: true, hinweis: 'zum Beispiel Cs-137, nur für die Schule zugelassen oder genehmigt, nur für die Lehrkraft' },
      { id: 'zange', name: 'Greifzange für Präparate', anzahl: 1, klasse: true }, { id: 'rohr', name: 'Zählrohr mit Zähler', anzahl: 1, klasse: true, hinweis: 'Anzeige für alle sichtbar' },
      { id: 'schiene', name: 'Messschiene oder Lineal mit Haltern', anzahl: 1, klasse: true }, { id: 'uhr', name: 'Stoppuhr', anzahl: 1, klasse: true, hinweis: 'falls der Zähler nicht selbst nach 1 Minute stoppt' },
    ],
    sicherheit: [
      ['Nur die Lehrkraft mit Fachkunde im Strahlenschutz holt, benutzt und verschließt das Präparat.', 'Nur die Lehrkraft fasst das Präparat an.'],
      ['Haltet mindestens 2 m Abstand und bleibt an eurem Platz.', 'Bleibt 2 m weit weg. Bleibt am Platz.'],
      ['Das Präparat ist nur so lange draußen, wie gemessen wird. Danach kommt es sofort in den Schutzbehälter.', 'Das Präparat ist nur kurz draußen. Danach kommt es in den Schutzbehälter.'],
      ['Während des Versuchs wird nicht gegessen und nicht getrunken.', 'Nicht essen. Nicht trinken.'],
    ],
    aufbauten: [{ auftrag: ['Eure Lehrkraft baut auf. Ihr schaut aus dem Abstand zu.', 'Eure Lehrkraft baut auf. Ihr schaut zu.'], schritte: [
      ['Die Lehrkraft befestigt das Zählrohr am Nullpunkt der Messschiene und schließt den Zähler an.', 'Das Zählrohr steht bei 0. Ein Kabel geht zum Zähler.'],
      ['Zuerst bleibt das Präparat im Schutzbehälter. Ihr messt den Nulleffekt.', 'Das Präparat ist noch im Schutzbehälter. Ihr messt den Nulleffekt.'],
      ['Danach setzt die Lehrkraft das Präparat mit der Zange in den Halter.', 'Dann setzt die Lehrkraft das Präparat ein.'],
    ] }],
    durchfuehrung: [
      ['Lest die Impulse ohne Präparat ab, am besten 5 Minuten lang, und teilt durch 5. Das ist der Nulleffekt je Minute.', 'Zuerst ohne Präparat: Zählt 5 Minuten. Teilt durch 5. Das ist der Nulleffekt.'],
      ['Die Lehrkraft stellt das Präparat auf 10, 15, 20, 30 und 40 cm. Lest jedes Mal die Impulse in 1 Minute ab.', 'Die Lehrkraft stellt 10, 15, 20, 30 und 40 cm ein. Zählt jedes Mal 1 Minute.'],
      ['Zieht den Nulleffekt von jedem Wert ab und tragt das Ergebnis ein.', 'Rechnet: Zahl minus Nulleffekt. Schreibt das Ergebnis auf.'],
    ],
    fehler: [
      [['Zwei Messungen im gleichen Abstand ergeben verschiedene Zahlen.', 'Gleicher Abstand, aber andere Zahl.'], ['Das ist normal, denn radioaktiver Zerfall ist zufällig. Zählt länger und bildet den Mittelwert.', 'Das ist normal. Der Zufall spielt mit. Zählt länger.']],
      [['Weit weg ändert sich die Zählrate kaum noch.', 'Weit weg ist die Zahl fast immer gleich.'], ['Dort ist der Nulleffekt fast so groß wie die Zählrate des Präparats. Zieht ihn ab und zählt länger.', 'Zieht den Nulleffekt ab. Zählt länger.']],
    ],
    lehrkraft: {
      vorbereitung: ['Nur mit gültiger Fachkunde und nach den geltenden Vorgaben des Landes und der Schule zum Strahlenschutz. Im Zweifel vorher die für den Strahlenschutz beauftragte Person fragen, auch dazu, wer nicht teilnehmen darf.', 'Nur zugelassene oder genehmigte, unbeschädigte Schulpräparate verwenden. Entnahme und Rückgabe dokumentieren.', 'Abstand vom Präparat bis zur Mitte des empfindlichen Bereichs im Zählrohr messen. Das Fenster allein ist als Nullpunkt oft zu nah.', 'Statt des echten Versuchs reicht auch die Simulation oder ein Video.'],
      erwartung: ['Ohne Nulleffekt sinkt die Zählrate bei doppeltem Abstand ungefähr auf ein Viertel, bei dreifachem auf etwa ein Neuntel.', 'In der Simulation schwanken die Werte zufällig um etwa die Wurzel aus der Impulszahl. Dieselbe Einstellung zeigt dort immer denselben Wert, im echten Versuch nicht.', 'Vereinfachung: punktförmiges Präparat, keine Schwächung in der Luft, Nulleffekt fest 20 Impulse je Minute, Totzeit des Zählrohrs vernachlässigt.', 'Schulpräparate zählen oft deutlich weniger Impulse als die Simulation. Dann länger zählen.'],
      typisch: ['Doppelter Abstand wird mit halber Strahlung gleichgesetzt.', 'Der Nulleffekt wird vergessen. Dann scheint die Zählrate in großem Abstand zu langsam zu sinken.', 'Zufällige Schwankungen werden für Messfehler gehalten.'],
    },
  },
};
