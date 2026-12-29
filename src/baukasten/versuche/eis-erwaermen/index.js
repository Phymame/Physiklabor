// Eis erwärmen: 200 g Eis und Wasser im Becherglas auf einer Heizplatte mit Magnetrührer. Wärmebilanz mit fester Heizleistung 500 W (im Wasser) und Wärmeabgabe an den Raum (20 °C).
// Vereinfachung: Durch das Rühren ist die Temperatur überall gleich, die Heizplatte heizt sofort voll, die Verdunstung unter 100 °C fehlt, Wasser siedet genau bei 100 °C.
import { linie, pfad, text } from '../../zeichnen.js';
import { becher2, becherglas, blasen, dampf, eiswuerfel, glasthermometer, heizplatte, heizplatte2, leer2, stativ, stativ2, stoppuhr, thermometer2, uhr2, waage, waage2 } from '../thermometer/waermemodelle.js';

const P = 500, MASSE = 200, RAUM = 20, VERLUST = 0.6; // W, g, °C, W je °C
const C = MASSE * 4.19 + 80, SCHMELZ = 334, DAMPF = 2257, ENDE = 360; // J je °C (Wasser und Glas), J je g, J je g, s
const KLEMME = 6.2, LAENGE = 5.3;
const zahl = x => String(x).replace('.', ',');
const mitte = werte => { const m = werte.filter(w => w.t >= 90 && w.t <= 210); return m.length > 1 ? [m[0], m.at(-1)] : [werte[0], werte.at(-1)]; };

export default {
  titel: 'Eis erwärmen',
  frage: ['Wie ändert sich die Temperatur, wenn man Eis erwärmt, bis das Wasser siedet?', 'Du machst Eis immer wärmer, bis das Wasser kocht. Was zeigt das Thermometer?'],
  parameter: zufall => ({ eis: zufall(90, 120, 5) }), // g Eis am Anfang, der Rest ist Wasser von 0 °C
  regler: [],
  rechne(e, p, zeit) {
    const schmelzen = p.eis * SCHMELZ / (P + VERLUST * RAUM), ziel = RAUM + P / VERLUST, tau = C / VERLUST, sieden = schmelzen - tau * Math.log(1 - 100 / ziel);
    const T = zeit <= schmelzen ? 0 : zeit >= sieden ? 100 : ziel * (1 - Math.exp(-(zeit - schmelzen) / tau));
    return { T, eis: Math.max(0, 1 - zeit / schmelzen), siedet: zeit >= sieden, dampf: Math.max(0, zeit - sieden) * (P - VERLUST * 80) / DAMPF }; // dampf: g verdampft
  },
  lauf: { ende: () => ENDE, tempo: 30, knopf: ['Heizplatte einschalten', 'Heizplatte an'], jederzeit: true },

  vermutung: {
    frage: ['Im Becherglas schwimmt noch Eis, die Heizplatte ist an. Was macht die Temperatur, während das Eis schmilzt?', 'Die Heizplatte ist an. Das Eis schmilzt. Was macht die Temperatur?'],
    antworten: [['steigt', ['Sie steigt gleichmäßig', 'Sie steigt immer weiter.']], ['bleibt', ['Sie bleibt gleich', 'Sie bleibt gleich.']], ['sinkt', ['Sie sinkt', 'Sie sinkt.']]],
  },
  aufbau: {
    plaetze: [{ id: 'halter', name: ['Klemme am Stativ', 'Klemme am Stativ'] }, { id: 'platte', name: ['Auf der Heizplatte', 'Auf der Heizplatte'] }, { id: 'tisch', name: ['Vorne auf dem Tisch', 'Vorne auf dem Tisch'] }],
    teile: [
      { id: 'uhr', name: ['Stoppuhr', 'Stoppuhr'] }, { id: 'becher', name: ['Becherglas mit Eis und Wasser', 'Glas mit Eis und Wasser'] },
      { id: 'waage', name: ['Waage', 'Waage'], ab: 2 }, { id: 'thermo', name: ['Thermometer', 'Thermometer'] },
    ],
    loesung: { halter: 'thermo', platte: 'becher', tisch: 'uhr' },
    fehler: p => (p.tisch === 'waage' ? ['Die Masse brauchst du hier nicht. Du willst wissen, wie sich die Temperatur mit der Zeit ändert.', 'Du musst hier nichts wiegen. Du misst Temperatur und Zeit.'] : null),
  },
  messen: {
    x: 't',
    groessen: [
      { id: 't', aus: 'zeit', name: ['Zeit', 'Zeit'], kopf: 't in s', stellen: 0, grenzen: [0, 3600] },
      { id: 'T', aus: 'ablesen', name: ['Temperatur', 'Temperatur'], kopf: 'T in °C', stellen: 0, toleranz: 2, grenzen: [0, 102] },
    ],
    mindest: { 1: 6, 2: 7, 3: 8 },
    probe: [0, 30, 60, 100, 150, 200, 290, 360].map(zeit => ({ zeit })),
    ziele(werte) {
      const zwischen = (a, b) => werte.filter(w => w.t >= a && w.t <= b), m = zwischen(90, 210);
      return [
        [zwischen(0, 61).length > 1, ['Zwei Werte in der ersten Minute (bis 60 s)', 'Zwei Werte am Anfang (bis 60 s)']],
        [m.length > 1 && m.at(-1).t - m[0].t >= 60, ['Zwei Werte zwischen 90 s und 210 s, mindestens 60 s auseinander', 'Zwei Werte von 90 s bis 210 s. Dazwischen liegen 60 s oder mehr.']],
        [zwischen(280, ENDE).length > 1, ['Zwei Werte am Ende (ab 280 s)', 'Zwei Werte am Ende (ab 280 s)']],
      ];
    },
    anzeigen: z => [{ art: 'thermometer', name: ['Thermometer', 'Thermometer'], wert: z.r.T, min: 0, max: 110, strich: 2, zahl: 10, einheit: '°C' }, { art: 'uhr', name: ['Stoppuhr', 'Stoppuhr'], wert: z.zeit, stellen: 0, einheit: 's' }],
  },
  auswerten: {
    diagramm: { x: 't', y: 'T', rechts: { ende: 360, schritt: 30 }, oben: { ende: 120, schritt: 10 }, linie: 'kurve' },
    rechnungen(werte) {
      const [a, b] = mitte(werte).map(w => ({ t: Math.round(w.t), T: w.T })), dt = b.t - a.t || 1, dT = b.T - a.T, wert = dT / dt * 60;
      const fallen = [[dT / dt, ['Das ist der Anstieg je Sekunde. Eine Minute hat 60 Sekunden.', 'Das ist nur 1 Sekunde. Nimm noch mal 60.']], [b.T / b.t * 60, ['Rechne mit den Unterschieden: Ziehe zuerst die Temperaturen und die Zeiten voneinander ab.', 'Ziehe zuerst ab: Temperatur minus Temperatur und Zeit minus Zeit.']], [dT, ['Das ist der ganze Unterschied. Rechne noch auf eine Minute um.', 'Das ist der ganze Unterschied. Gefragt ist 1 Minute.']]];
      return [{ id: 'anstieg', name: [`Um wie viel Grad steigt die Temperatur zwischen ${a.t} s und ${b.t} s in einer Minute?`, `Schau auf die Zeit von ${a.t} s bis ${b.t} s. Wie viel Grad wärmer wird es in 1 Minute?`], einheit: '°C je Minute', wert, toleranz: { rel: 0.03, abs: 0.3 },
        ansatz: { 1: [`(${zahl(b.T)} °C − ${zahl(a.T)} °C) : ${dt} s · 60 s`, `Rechne: ${zahl(b.T)} − ${zahl(a.T)}. Teile durch ${dt}. Nimm mal 60.`], 2: [`Teile den Temperaturunterschied durch die ${dt} s dazwischen und rechne auf 60 s um.`, `Wie viel Grad sind es mehr? Teile durch ${dt}. Nimm dann mal 60.`], 3: ['Temperaturunterschied durch Zeitunterschied, umgerechnet auf 60 s', 'Unterschied der Temperatur geteilt durch Unterschied der Zeit. Dann mal 60.'] },
        fallen: fallen.filter(([w]) => Math.abs(w - wert) > Math.max(0.3, 0.03 * Math.abs(wert))) }];
    },
  },
  deuten: [
    { id: 'd1', f: ['An zwei Stellen verläuft dein Diagramm waagerecht. Was passiert dort im Becherglas?', 'An 2 Stellen ist die Linie im Diagramm ganz flach. Was passiert dort im Glas?'], r: 'zustand', t: ['Lass den Versuch noch einmal laufen und schau zu diesen Zeiten ins Becherglas.', 'Starte noch einmal. Was siehst du dann im Glas?'], a: [['aus', ['Die Heizplatte schaltet sich kurz aus', 'Die Heizplatte ist kurz aus.']], ['zustand', ['Zuerst schmilzt das Eis, am Ende siedet das Wasser', 'Zuerst schmilzt das Eis. Am Ende kocht das Wasser.']], ['kaputt', ['Das Thermometer reagiert dort zu langsam', 'Das Thermometer ist zu langsam.']]] },
    { id: 'd2', f: ['Die Heizplatte liefert auch während des Schmelzens Energie. Wohin geht diese Energie?', 'Die Heizplatte ist an. Das Eis schmilzt, aber es wird nicht wärmer. Wofür ist die Energie da?'], r: 'schmelzen', t: ['Was ist am Ende dieser Zeit im Becherglas anders als am Anfang?', 'Was ist danach anders im Glas?'], a: [['schmelzen', ['Sie wird gebraucht, um das Eis zu Wasser zu machen', 'Sie macht aus dem Eis Wasser.']], ['weg', ['Sie verschwindet', 'Sie ist weg.']], ['kaelte', ['Das Eis gibt genauso viel Kälte ab', 'Das Eis gibt Kälte ab.']]] },
    { id: 'd3', f: ['Das Nudelwasser siedet schon. Du stellst den Herd höher. Was passiert?', 'Das Wasser für die Nudeln kocht schon. Du stellst den Herd höher. Was passiert?'], r: 'schneller', t: ['Schau in dein Diagramm: Wie hoch steigt die Temperatur am Ende?', 'Schau in dein Diagramm. Wie warm ist es am Ende?'], a: [['heisser', ['Das Wasser wird viel heißer als 100 °C', 'Das Wasser wird viel heißer als 100 °C.']], ['nichts', ['Es ändert sich gar nichts', 'Alles bleibt gleich.']], ['schneller', ['Das Wasser bleibt bei etwa 100 °C, aber es verdampft schneller', 'Es bleibt bei etwa 100 °C. Es wird aber schneller zu Dampf.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Solange noch Eis im Wasser ist, …', 'Wenn das Wasser siedet, …']],
    2: [['Beschreibe den Verlauf der Temperatur vom Eis bis zum siedenden Wasser und erkläre die waagerechten Abschnitte.', 'Beschreibe dein Diagramm vom Eis bis zum kochenden Wasser. Warum ist die Linie an 2 Stellen flach?'], []],
    3: [['Ein Getränk mit Eiswürfeln bleibt an einem heißen Tag lange kalt. Erkläre das mit deinem Diagramm und mit der Energie.', 'Es ist heiß. In deinem Getränk sind Eiswürfel. Es bleibt lange kalt. Warum? Denke an die Energie.'], []],
  },
  hilfen: {
    aufbauen: [['Eis und Wasser sollen warm werden. Das Thermometer muss ins Wasser reichen.', 'Eis und Wasser sollen warm werden. Das Thermometer hängt im Wasser.'], ['Du misst zwei Dinge gleichzeitig: Temperatur und Zeit.', 'Du misst die Temperatur und die Zeit.']],
    messen: [['Schalte die Heizplatte ein und tippe auf „Pause“, wenn du ablesen willst. Danach läuft der Versuch weiter.', 'Heizplatte an. Tippe auf „Pause“. Lies ab. Dann weiter.'], ['Du darfst schon vor dem Einschalten bei 0 s messen.', 'Miss auch schon am Anfang, bei 0 s.'], ['Hast du eine Zeit verpasst? Tippe auf „Zurücksetzen“ und starte noch einmal. Deine Messwerte bleiben stehen.', 'Zeit verpasst? Tippe auf „Zurücksetzen“. Deine Werte bleiben da.']],
    auswerten: [['Suche die Zeit auf der Achse nach rechts und gehe dann senkrecht nach oben bis zur Temperatur.', 'Zuerst nach rechts zur Zeit. Dann nach oben zur Temperatur.'], ['Rechne erst aus, wie viel Grad es in einer Sekunde sind.', 'Wie viel Grad sind es in 1 Sekunde? Rechne das zuerst.']],
  },
  glossar: [
    ['schmelzen', ['Aus Eis wird flüssiges Wasser.', 'Eis wird zu Wasser.'], '<rect x="16" y="12" width="26" height="26" rx="5" fill="#dff2ff"/><path d="M50 26h18M61 19l8 7-8 7M76 46q8-14 12 0a6 6 0 0 1-12 0z"/><path d="M10 46q18 8 40 0"/>'],
    ['sieden', ['Wasser wird im Inneren zu Dampf, es bilden sich Blasen.', 'Das Wasser kocht. Du siehst viele Blasen.'], '<path d="M24 14v38h52V14"/><path d="M24 26h52"/><circle cx="40" cy="42" r="4"/><circle cx="54" cy="36" r="5"/><circle cx="64" cy="45" r="3"/>'],
    ['Energie', ['Die Heizplatte gibt Energie ab. Damit kann Wasser wärmer werden oder Eis schmelzen.', 'Die Heizplatte gibt Energie ab. Damit wird Wasser warm oder Eis schmilzt.'], '<path d="M20 50h60M34 42q-6-8 0-16t0-16M50 42q-6-8 0-16t0-16M66 42q-6-8 0-16t0-16" stroke="#b84300"/>'],
  ],
  mappe: {
    weg: ['Ich habe eine Mischung aus Eis und Wasser unter Rühren erwärmt, bis das Wasser gesiedet hat, und dabei Zeit und Temperatur gemessen.', 'Ich habe Eis und Wasser erwärmt, bis das Wasser gekocht hat. Ich habe die Zeit und die Temperatur gemessen.'],
    echt: ['Wir haben gemessen, wie sich die Temperatur ändert, während eine Mischung aus Eis und Wasser unter Rühren erwärmt wird, bis das Wasser siedet.', 'Eis und Wasser wurden warm gemacht, bis das Wasser gekocht hat. Wir haben die Zeit und die Temperatur gemessen.'],
    merke: ['Solange Eis schmilzt, bleibt die Temperatur bei 0 °C. Solange Wasser siedet, bleibt sie bei 100 °C. Die Energie wird dann gebraucht, um den Aggregatzustand zu ändern.', 'Das Eis schmilzt: Es bleibt bei 0 °C. Das Wasser kocht: Es bleibt bei 100 °C. Die Energie macht aus Eis Wasser und aus Wasser Dampf.'],
  },

  kamera: { schraeg: [-0.12, 1.2, 16.8], oben: [0, 0.3, 16], vorn: [0, 1.42, 15], ziel: [0.3, 3.3, 0] },
  szene(k) {
    k.tisch(10.6, 6.6);
    const ofen = heizplatte(k, [0, 0, -0.3]);
    const st = stativ(k, undefined, { hoehe: 6.5, klemme: KLEMME, dx: 2.8 }); st.position.set(-2.8, 0, -0.3);
    k.platz('halter', [0, KLEMME, -0.3], { marke: 0.7 }); k.platz('platte', [0, 0.6, -0.3]); k.platz('tisch', [3, 0, 1.6]);
    const becher = k.teil('becher'), glas = becherglas(k, becher, { r: 1.05, h: 2.6, strich: 0.55, voll: 4 }), VOLL = 1.1; // 200 ml
    glas.wasser(VOLL);
    const eis = eiswuerfel(k, becher, { r: 1.05, n: 8, a: 0.5 }), bl = blasen(k, becher, { r: 0.85 }), nebel = dampf(k, [0, 1.5, 0], becher, { hoch: 2.2 });
    const ruehrer = k.zylinder(0.07, 0.6, 0xffffff, [0, 0.14, 0], becher, { liegend: 'x' });
    const haenge = k.gruppe([0, 0, 0], k.teil('thermo'));
    const thermo = glasthermometer(k, [0, -LAENGE, 0], haenge, { laenge: LAENGE + 0.2, skala: { von: 0, bis: 110, unten: 2.35, oben: 5 } });
    const uhr = stoppuhr(k, k.teil('uhr')); waage(k, k.teil('waage'));
    return z => {
      const p = z.plaetze, r = z.r, haengt = p.halter === 'thermo';
      haenge.rotation.z = haengt ? 0 : Math.PI / 2; haenge.position.set(haengt ? 0 : -LAENGE / 2, haengt ? 0 : 0.16, 0);
      for (const id of ['becher', 'uhr', 'waage']) if (p.halter === id) k.teil(id).position.set(-2.8, 0, 1.7); // passt nicht in die Klemme, steht daneben
      uhr.zeige(`${Math.round(r ? z.zeit : 0)} s`);
      thermo.temperatur(r ? r.T : haengt && p.platte === 'becher' ? 0 : 20);
      const an = !!r && z.zeit > 0, hoehe = VOLL * (1 - (r?.dampf || 0) / MASSE);
      ofen.an(an);
      glas.wasser(hoehe);
      eis.setze(r ? r.eis : 1, hoehe + 0.06, r ? z.zeit : 0);
      bl.setze(!r ? 0 : r.siedet ? 1 : Math.max(0, (r.T - 80) / 60), hoehe, z.zeit);
      nebel.setze(!r ? 0 : r.siedet ? 1 : Math.max(0, (r.T - 50) / 90), z.zeit);
      ruehrer.rotation.set(0, z.zeit * 0.9, Math.PI / 2);
    };
  },
  plan(z) {
    const p = z.plaetze, r = z.r, an = !!r && z.zeit > 0, y = T => 205 - T * 1.55;
    let s = linie(20, 366, 580, 366) + stativ2(110, 366, 350, 22, 250) + heizplatte2(250, 366, 150, an);
    const teile = {
      becher: (x, yb) => becher2(x, yb, 116, 96, 52 * (1 - (r?.dampf || 0) / MASSE), { eis: r ? r.eis : 1, blasen: !r ? 0 : r.siedet ? 1 : Math.max(0, (r.T - 80) / 60) }),
      thermo: (x, yb, haengt) => (haengt ? thermometer2(x, 308, 14, y(r ? r.T : 0)) + [0, 20, 40, 60, 80, 100].map(T => linie(x + 6, y(T), x + 18, y(T), { 'stroke-width': 2 }) + text(x + 22, y(T) + 5, T, { 'text-anchor': 'start', 'font-size': 15 })).join('') + text(x + 56, y(100) + 5, '°C', { 'text-anchor': 'start', 'font-size': 15 })
        : `<g transform="translate(${x} ${yb - 14}) rotate(90)">${thermometer2(0, 50, -50, 5)}</g>`),
      uhr: (x, yb) => uhr2(x, yb, `${Math.round(r ? z.zeit : 0)} s`), waage: (x, yb) => waage2(x, yb),
    };
    if (p.platte) s += teile[p.platte](250, 324); else s += leer2(250, 306);
    if (p.halter) s += p.halter === 'thermo' ? teile.thermo(250, 0, true) : teile[p.halter](p.halter === 'becher' ? 80 : 60, 366); else s += leer2(250, 22);
    if (p.tisch) s += teile[p.tisch](480, 366); else s += leer2(480, 346);
    if (r && r.siedet) for (const x of [206, 229]) s += pfad(`M${x} 222q-10 -12 0 -24t0 -24`, { stroke: '#6d757e', 'stroke-width': 2.5 });
    if (r) s += text(350, 110, r.eis > 0 ? 'Eis und Wasser' : r.siedet ? 'Wasser mit Blasen' : 'nur noch Wasser', { 'text-anchor': 'start' }) + text(350, 134, an ? 'Heizplatte ist an' : 'Heizplatte ist aus', { 'text-anchor': 'start', 'font-size': 15 });
    return s;
  },
  status: z => (z.zeit === 0 ? ['Eis und Wasser sind gut gemischt. Miss schon jetzt und schalte dann die Heizplatte ein.', 'Miss zuerst. Dann mach die Heizplatte an.']
    : z.r.eis > 0 ? ['Im Wasser schwimmt noch Eis. Halte an, um abzulesen.', 'Es ist noch Eis da. Tippe auf „Pause“ und lies ab.']
      : z.r.siedet ? ['Im Wasser steigen viele Blasen auf. Lies das Thermometer ab.', 'Du siehst viele Blasen. Lies das Thermometer ab.']
        : ['Das Eis ist geschmolzen. Halte an, um abzulesen.', 'Das Eis ist weg. Tippe auf „Pause“ und lies ab.']),
  gefahr: z => (z.r.T >= 60 ? ['Heißes Wasser und Dampf: Verbrühungsgefahr.', 'Achtung, heiß! Du kannst dich verbrennen.'] : null),

  echt: {
    messen: { mindest: 8, ziele: null },
    auswerten: { diagramm: { x: 't', y: 'T', rechts: { ende: 360, schritt: 30 }, oben: { ende: 120, schritt: 10 }, linie: 'kurve' } },
    vorfuehrung: ['Die Lehrkraft erwärmt das Becherglas. Ihr lest Temperatur und Zeit ab und schreibt mit. Selbst erwärmt ihr Wasser höchstens bis 60 °C.', 'Die Lehrkraft macht das Wasser heiß. Ihr lest ab und schreibt auf.'],
  },
  unterlagen: {
    material: [
      { id: 'platte', name: 'Heizplatte, möglichst mit Magnetrührer', anzahl: 1, klasse: true, hinweis: 'nur Lehrkraft' }, { id: 'becher', name: 'Becherglas aus hitzefestem Glas, 400 ml', anzahl: 1, klasse: true },
      { id: 'eis', name: 'zerstoßenes Eis, etwa 100 g, und 100 ml kaltes Wasser', anzahl: 1, klasse: true }, { id: 'thermo', name: 'Thermometer bis 110 °C, am besten digital mit großer Anzeige', anzahl: 1, klasse: true },
      { id: 'stativ', name: 'Stativ mit Klemme', anzahl: 1, klasse: true }, { id: 'uhr', name: 'Stoppuhr', anzahl: 1 },
    ],
    sicherheit: [
      ['Die Lehrkraft erwärmt das Wasser. Haltet Abstand: Siedendes Wasser, Dampf und die Heizplatte verursachen Verbrennungen.', 'Nur die Lehrkraft arbeitet mit der Heizplatte. Bleibt weg. Wasser, Dampf und Platte sind sehr heiß.'],
      ['Die Heizplatte bleibt nach dem Ausschalten lange heiß. Niemand fasst Platte oder Becherglas an.', 'Die Platte ist aus, aber noch lange heiß. Nicht anfassen!'],
      ['Tragt am Versuchstisch eine Schutzbrille.', 'Am Versuchstisch tragt ihr eine Schutzbrille.'],
    ],
    aufbauten: [{ auftrag: ['Schaut zu, wie die Lehrkraft Eis und Wasser auf die Heizplatte stellt, und legt eine Tabelle für Zeit und Temperatur an.', 'Die Lehrkraft baut auf. Ihr macht eine Tabelle: Zeit und Temperatur.'], schritte: [
      ['Etwa 100 g zerstoßenes Eis und 100 ml kaltes Wasser kommen in das Becherglas.', 'In das Glas kommen 100 g Eis und 100 ml kaltes Wasser.'],
      ['Das Thermometer hängt am Stativ im Wasser und berührt den Boden nicht.', 'Das Thermometer hängt im Wasser. Es berührt den Boden nicht.'],
      ['Eine Person liest die Zeit vor, eine liest die Temperatur ab, eine schreibt.', 'Teilt euch auf: Zeit, Temperatur, Schreiben.']] }],
    durchfuehrung: [
      ['Rührt das Eiswasser um und lest die Temperatur ab, bevor die Heizplatte eingeschaltet wird.', 'Zuerst umrühren. Lest die Temperatur ab. Die Heizplatte ist noch aus.'],
      ['Die Lehrkraft schaltet die Heizplatte ein. Lest alle 30 s die Temperatur ab. Dabei wird ständig gerührt.', 'Die Heizplatte geht an. Lest alle 30 Sekunden ab. Es wird immer gerührt.'],
      ['Messt weiter, bis das Wasser 2 Minuten lang gesiedet hat. Notiert auch, wann das letzte Eis verschwindet und wann es siedet.', 'Messt weiter, bis das Wasser 2 Minuten gekocht hat. Schreibt auf: Wann ist das Eis weg? Wann kocht das Wasser?'],
    ],
    fehler: [
      [['Die Temperatur steigt, obwohl noch Eis da ist.', 'Es ist noch Eis da, aber die Temperatur steigt.'], ['Rührt kräftiger und nehmt kleinere Eisstücke. Das Thermometer darf den heißen Boden nicht berühren.', 'Rührt mehr. Nehmt kleine Eisstücke. Das Thermometer berührt den Boden nicht.']],
      [['Es dauert sehr lange, bis das Wasser siedet.', 'Es dauert sehr lange, bis das Wasser kocht.'], ['Nehmt weniger Wasser oder heizt die Platte vor dem Versuch vor.', 'Nehmt weniger Wasser. Macht die Platte vorher warm.']],
    ],
    lehrkraft: {
      vorbereitung: ['Vorher ausprobieren: Viele Heizplatten brauchen einige Minuten, bis sie heiß sind. Platte vorheizen, dann das Becherglas aufstellen.', 'Eis zerstoßen und kurz antauen lassen. Eis direkt aus dem Gefrierfach hat etwa −18 °C.', 'Beim Sieden einen Siedestein oder den Rührfisch im Glas lassen, damit das Wasser nicht spritzt.'],
      erwartung: ['Die Temperatur bleibt bei etwa 0 °C bis 2 °C, steigt dann fast gleichmäßig und bleibt bei etwa 99 °C bis 101 °C stehen.', 'Rechnung der Simulation: 500 W kommen im Wasser an, 200 g Eis und Wasser. Schmelzen etwa 1 min, Erwärmen bis zum Sieden etwa 3 min.', 'Im echten Versuch dauert alles meist deutlich länger, und der Knick am Ende des Schmelzens ist runder, weil nicht überall die gleiche Temperatur herrscht.', 'Das Kabel der Heizplatte darf die heiße Platte nicht berühren.'],
      typisch: ['„Wenn man heizt, muss es immer wärmer werden.“ Wärme und Temperatur werden gleichgesetzt.', '„Eis gibt Kälte ab.“ Es gibt nur Energie, die ins Eis hineingeht.', 'Die Blasen beim Sieden werden für Luft gehalten. Sie bestehen aus Wasserdampf.'],
    },
  },
};
