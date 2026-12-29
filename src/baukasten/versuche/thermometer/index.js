// Thermometer eichen: Flüssigkeitsthermometer ohne Skala, daneben ein Lineal. Höhe der Säule über der blauen Marke in mm: h = h0 + k · T.
// Vereinfachung: Die Flüssigkeit dehnt sich zwischen 0 °C und 100 °C ganz gleichmäßig aus, Wasser siedet genau bei 100 °C (Normdruck).
import { achse } from '../../rechnen.js';
import { kasten, linie, pfad, text } from '../../zeichnen.js';
import { becher2, becherglas, blasen, dampf, eiswuerfel, glasthermometer, heizplatte, heizplatte2, leer2, stativ, stativ2, thermometer2 } from './waermemodelle.js';

const MM = 0.0145, KLEMME = 6.95, LAENGE = 6.1, NULL = -3.85; // 1 mm auf dem Tisch, Höhe der Klemme, Rohr unter der Klemme, blaue Marke unter der Klemme
const zahl = x => String(x).replace('.', ',');
const enden = werte => [werte[0], werte.at(-1)]; // kälteste und wärmste Messung
const bad = T => (T === 0 ? ['Eiswasser', 'Eiswasser'] : T === 100 ? ['Siedendes Wasser', 'Kochendes Wasser'] : [`Wasser mit ${T} °C`, `Wasser mit ${T} °C`]);

export default {
  titel: 'Thermometer eichen',
  frage: ['Wie bekommt ein Thermometer seine Skala?', 'Ein Thermometer hat Striche und Zahlen. Wie findet man die richtigen Stellen?'],
  parameter: zufall => ({ h0: zufall(20, 40, 1), k: zufall(1.6, 2, 0.05) }), // mm über der Marke bei 0 °C, mm je °C
  regler: [{ id: 'T', name: ['Temperatur des Wassers', 'So warm ist das Wasser'], einheit: '°C', min: 0, max: 100, schritt: 10, start: 20 }],
  rechne: (e, p) => ({ h: Math.round(p.h0 + p.k * e.T) }),

  vermutung: {
    frage: ['Du erwärmst das Wasser von 20 °C auf 40 °C und dann von 40 °C auf 60 °C. Wie weit steigt die rote Säule?', 'Das Wasser wird 20 Grad wärmer. Dann wird es noch einmal 20 Grad wärmer. Wie weit steigt die rote Säule?'],
    antworten: [['gleich', ['Beide Male um das gleiche Stück', 'Beide Male gleich weit.']], ['mehr', ['Beim zweiten Mal um ein größeres Stück', 'Beim zweiten Mal weiter.']], ['weniger', ['Beim zweiten Mal um ein kleineres Stück', 'Beim zweiten Mal nicht so weit.']]],
  },
  aufbau: {
    plaetze: [{ id: 'halter', name: ['Klemme am Stativ', 'Klemme am Stativ'] }, { id: 'platte', name: ['Auf der Heizplatte', 'Auf der Heizplatte'] }, { id: 'tisch', name: ['Vorne auf dem Tisch', 'Vorne auf dem Tisch'] }],
    teile: [
      { id: 'digital', name: ['Vergleichsthermometer', 'Digitales Thermometer'] }, { id: 'rohr', name: ['Thermometer ohne Skala mit Lineal', 'Thermometer ohne Striche mit Lineal'] },
      { id: 'becher', name: ['Becherglas mit Wasser', 'Glas mit Wasser'] }, { id: 'fertig', name: ['Thermometer mit Skala', 'Thermometer mit Strichen'], ab: 2 },
    ],
    loesung: { halter: 'rohr', platte: 'becher', tisch: 'digital' },
    fehler: p => (p.halter === 'fertig' ? ['Dieses Thermometer hat schon eine Skala. Du willst selbst eine herstellen.', 'Dieses Thermometer hat schon Striche. Du willst die Striche selbst finden.'] : null),
  },
  messen: {
    x: 'T',
    groessen: [
      { id: 'T', aus: 'regler', name: ['Temperatur', 'Temperatur'], kopf: 'T in °C', stellen: 0, grenzen: [0, 101] },
      { id: 'h', aus: 'ablesen', name: ['Höhe der Säule', 'Höhe der roten Säule'], kopf: 'h in mm', stellen: 0, toleranz: 1, grenzen: [0, 400] },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, vorschlag: [0, 100, 20, 60],
    probe: [0, 20, 40, 60, 80, 100].map(T => ({ T })),
    ziele: werte => [[werte.some(w => w.T === 0) && werte.some(w => w.T === 100), ['Eiswasser (0 °C) und siedendes Wasser (100 °C)', 'Eiswasser (0 °C) und kochendes Wasser (100 °C)']]],
    anzeigen: z => { const min = Math.max(0, Math.floor((z.r.h - 15) / 10) * 10); return [{ art: 'lineal', name: ['Lineal am Thermometer, vergrößerter Ausschnitt', 'Ein Stück vom Lineal, ganz groß'], wert: z.r.h, min, max: min + 50, strich: 1, zahl: 10, einheit: 'mm' }]; },
  },
  auswerten: {
    diagramm: { x: 'T', y: 'h', rechts: { ende: 100, schritt: 10 }, oben: werte => achse(Math.max(...werte.map(w => w.h)), 'h in mm'), linie: 'gerade' },
    rechnungen(werte) {
      const [a, b] = enden(werte), dT = b.T - a.T || 1, dh = b.h - a.h, je = dh / dT, hoch = Math.round(a.h + 0.37 * dh);
      return [
        { id: 'grad', name: ['Wie viele Millimeter steigt die Säule je Grad Celsius?', 'Es wird 1 Grad wärmer. Wie viele Millimeter steigt die Säule?'], einheit: 'mm je °C', wert: je, toleranz: { rel: 0.03 },
          ansatz: { 1: [`(${zahl(b.h)} mm − ${zahl(a.h)} mm) : ${zahl(dT)}`, `Rechne zuerst: ${zahl(b.h)} − ${zahl(a.h)}. Teile dann durch ${zahl(dT)}.`], 2: [`Teile den Abstand zwischen der Säule bei ${zahl(a.T)} °C und bei ${zahl(b.T)} °C durch die Zahl der Grade.`, `Wie weit ist es von ${zahl(a.T)} °C bis ${zahl(b.T)} °C? Teile diese Strecke durch die Zahl der Grade.`], 3: [`Nutze deine Messwerte bei ${zahl(a.T)} °C und ${zahl(b.T)} °C.`, `Nimm deine Werte bei ${zahl(a.T)} °C und ${zahl(b.T)} °C.`] },
          fallen: [[b.h / dT, [`Die Säule beginnt bei ${zahl(a.T)} °C nicht bei 0 mm. Ziehe diese Höhe zuerst ab.`, `Bei ${zahl(a.T)} °C ist die Säule schon ${zahl(a.h)} mm hoch. Ziehe das zuerst ab.`]], [dT / dh, ['Du hast Grad durch Millimeter geteilt. Gesucht sind Millimeter je Grad.', 'Falsch herum! Teile die Millimeter durch die Grade.']]] },
        { id: 'strich', ab: 2, name: [`In welcher Höhe liegt der Strich für ${zahl(a.T + dT / 2)} °C, genau in der Mitte?`, `Der Strich für ${zahl(a.T + dT / 2)} °C liegt genau in der Mitte. Wie hoch ist er?`], einheit: 'mm', wert: (a.h + b.h) / 2, toleranz: { abs: 2 },
          ansatz: [`Die Mitte zwischen ${zahl(a.h)} mm und ${zahl(b.h)} mm`, `Rechne: ${zahl(a.h)} + ${zahl(b.h)}. Teile dann durch 2.`],
          fallen: [[dh / 2, [`Das ist der halbe Abstand. Die Höhe bei ${zahl(a.T)} °C kommt noch dazu.`, `Das ist erst die halbe Strecke. Dazu kommen noch ${zahl(a.h)} mm.`]]] },
        { id: 'fremd', ab: 3, name: [`Im Badewasser steht die Säule bei ${zahl(hoch)} mm. Wie warm ist das Wasser?`, `Im Badewasser ist die Säule ${zahl(hoch)} mm hoch. Wie warm ist es?`], einheit: '°C', wert: (hoch - a.h) / je + a.T, toleranz: { abs: 1.5 },
          ansatz: ['Wie viele Millimeter liegt die Säule über der Höhe bei 0 °C? Teile durch die Millimeter je Grad.', 'Wie viele Millimeter sind es mehr als bei 0 °C? Teile durch die Millimeter für 1 Grad.'],
          fallen: [[hoch / je, ['Du hast vergessen, die Höhe bei 0 °C abzuziehen.', 'Ziehe zuerst die Höhe bei 0 °C ab.']]] },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Mit welchen zwei Temperaturen legt man die Celsius-Skala fest?', 'Welche 2 Temperaturen braucht man für die Skala?'], r: 'fix', t: ['Diese Temperaturen kann jeder überall mit Wasser herstellen.', 'Du brauchst dafür nur Wasser. Wo bleibt die Temperatur immer gleich?'], a: [['koerper', ['Zimmertemperatur und Körpertemperatur', 'So warm wie im Zimmer und so warm wie dein Körper.']], ['fix', ['Schmelzendes Eis und siedendes Wasser', 'Schmelzendes Eis und kochendes Wasser.']], ['wetter', ['Die kälteste und die wärmste Temperatur des Tages', 'Am Tag am kältesten und am wärmsten.']]] },
    { id: 'd2', f: ['Warum steigt die rote Säule, wenn es wärmer wird?', 'Es wird wärmer. Warum steigt die rote Säule?'], r: 'dehnt', t: ['Im Thermometer ist immer gleich viel Flüssigkeit eingeschlossen.', 'Das Thermometer ist zu. Es kommt nichts hinein.'], a: [['dehnt', ['Die Flüssigkeit dehnt sich beim Erwärmen aus', 'Die Flüssigkeit braucht mehr Platz.']], ['neu', ['Es dringt Wasser aus dem Becherglas in das Rohr ein', 'Es kommt Wasser aus dem Glas in das Rohr.']], ['leicht', ['Wärme steigt nach oben und zieht die Flüssigkeit mit', 'Die Wärme zieht die Flüssigkeit nach oben.']]] },
    { id: 'd3', f: ['Warum darf man den Abstand zwischen 0 °C und 100 °C in 100 gleiche Teile teilen?', 'Die Striche haben alle den gleichen Abstand. Warum ist das richtig?'], r: 'gleich', t: ['Schau in dein Diagramm: Wie liegen die Punkte?', 'Schau in dein Diagramm. Wie liegen die Punkte?'], a: [['schoen', ['Weil man es dann besser ablesen kann', 'Man kann es dann besser lesen.']], ['wasser', ['Weil immer gleich viel Wasser im Becherglas ist', 'Im Glas ist immer gleich viel Wasser.']], ['gleich', ['Weil die Säule für jedes Grad um das gleiche Stück steigt', 'Die Säule steigt für jedes Grad gleich weit.']]] },
  ],
  offen: {
    1: [['Schreibe auf, wie ein Thermometer seine Skala bekommt. Nutze die Satzanfänge.', 'Wie bekommt ein Thermometer seine Striche? Tippe auf einen Satzanfang und schreibe weiter.'], ['Zuerst stellt man das Thermometer in …', 'Den Abstand zwischen den beiden Strichen …']],
    2: [['Beschreibe Schritt für Schritt, wie man ein Thermometer ohne Skala eicht.', 'Ein Thermometer hat keine Striche. Was musst du tun? Schreibe alle Schritte auf.'], []],
    3: [['Ein Thermometer soll auch −10 °C anzeigen. Erkläre, wie du den Strich dafür findest, ohne so kaltes Wasser zu haben.', 'Du brauchst einen Strich für −10 °C. So kaltes Wasser hast du nicht. Wie findest du den Strich?'], []],
  },
  hilfen: {
    aufbauen: [['Die rote Flüssigkeit muss ins Wasser reichen. Das Wasser soll später heiß werden.', 'Das Thermometer hängt im Wasser. Das Wasser wird später heiß.'], ['Das Vergleichsthermometer zeigt dir auf dem Tisch, wie warm das Wasser ist.', 'Das digitale Thermometer steht auf dem Tisch.']],
    messen: [['Stelle das Wasser ein und lies am Lineal ab, wo die rote Säule endet.', 'Stelle das Wasser ein. Wo endet die rote Säule? Lies am Lineal ab.'], ['Jeder kleine Strich am Lineal ist ein Millimeter.', 'Ein kleiner Strich ist 1 Millimeter.']],
    auswerten: [['Gehe auf der Achse nach rechts bis zur Temperatur und dann senkrecht nach oben bis zur Höhe.', 'Zuerst nach rechts zur Temperatur. Dann nach oben zur Höhe.'], ['Rechne zuerst aus, wie weit die beiden äußeren Striche auseinanderliegen.', 'Wie weit ist es vom untersten bis zum obersten Strich? Rechne das zuerst.']],
  },
  glossar: [
    ['Skala', ['Striche und Zahlen, an denen man einen Messwert abliest.', 'Striche mit Zahlen. Dort liest du ab.'], '<path d="M30 6v48M30 10h26M30 20h14M30 30h26M30 40h14M30 50h26"/>'],
    ['eichen', ['Einem Messgerät mit bekannten Werten die richtige Skala geben.', 'Du suchst die richtigen Stellen für die Striche.'], '<path d="M20 6v48M20 12h20M20 48h20"/><path d="M52 12h32M52 48h32" stroke="#b84300" stroke-dasharray="6 5"/>'],
    ['Fixpunkt', ['Temperatur, die immer gleich ist, zum Beispiel die von schmelzendem Eis.', 'Diese Temperatur ist immer gleich. Ein Beispiel ist schmelzendes Eis.'], '<rect x="16" y="20" width="24" height="24" rx="4" fill="#dff2ff"/><path d="M56 14v34M56 48h28"/><circle cx="56" cy="32" r="5" fill="#b84300"/>'],
    ['sieden', ['Wasser wird im Inneren zu Dampf, es bilden sich Blasen.', 'Das Wasser kocht. Du siehst viele Blasen.'], '<path d="M24 14v38h52V14" /><path d="M24 26h52"/><circle cx="40" cy="42" r="4"/><circle cx="54" cy="36" r="5"/><circle cx="64" cy="45" r="3"/>'],
  ],
  mappe: {
    weg: ['Ich habe ein Thermometer ohne Skala in Eiswasser, in warmes und in siedendes Wasser gestellt und jedes Mal die Höhe der Säule am Lineal abgelesen.', 'Ich habe ein Thermometer ohne Striche in kaltes, warmes und kochendes Wasser gestellt. Ich habe jedes Mal die rote Säule gemessen.'],
    echt: ['Wir haben ein Thermometer ohne Skala in Eiswasser und in warmes Wasser gestellt und jedes Mal die Höhe der Säule gemessen. Den Wert in siedendem Wasser hat die Lehrkraft vorgeführt.', 'Wir haben ein Thermometer ohne Striche in Eiswasser und in warmes Wasser gestellt. Wir haben jedes Mal die Säule gemessen. Das kochende Wasser hat die Lehrkraft gezeigt.'],
    merke: ['Die Celsius-Skala hat zwei Fixpunkte: schmelzendes Eis (0 °C) und siedendes Wasser (100 °C). Der Abstand dazwischen wird in 100 gleiche Teile geteilt, weil sich die Flüssigkeit gleichmäßig ausdehnt.', 'Schmelzendes Eis hat 0 °C. Kochendes Wasser hat 100 °C. Den Abstand dazwischen teilt man in 100 gleiche Teile. Ein Teil ist 1 Grad.'],
  },

  kamera: { schraeg: [-0.12, 1.24, 18], oben: [0, 0.3, 17], vorn: [0, 1.42, 15.5], ziel: [0.3, 3.75, 0] },
  szene(k) {
    k.tisch(10.6, 6.6);
    const ofen = heizplatte(k, [0, 0, -0.3]), T0 = [0, 0.6, -0.3];
    const st = stativ(k, undefined, { hoehe: 7.3, klemme: KLEMME, dx: 2.8 }); st.position.set(-2.8, 0, -0.3);
    k.platz('halter', [0, KLEMME, -0.3], { marke: 0.7 }); k.platz('platte', T0); k.platz('tisch', [3, 0, 1.9]);
    // Becherglas
    const becher = k.teil('becher'), glas = becherglas(k, becher, { r: 1, h: 2.35, strich: 0.5, voll: 3 });
    glas.wasser(1.55);
    const eis = eiswuerfel(k, becher, { n: 6, a: 0.46 }), bl = blasen(k, becher), nebel = dampf(k, [0, 1.8, 0], becher);
    // Thermometer ohne Skala mit Lineal, hängt an der Klemme (Ursprung), liegt sonst auf dem Tisch
    const haenge = { rohr: k.gruppe([0, 0, 0], k.teil('rohr')), fertig: k.gruppe([0, 0, 0], k.teil('fertig')) };
    const rohr = glasthermometer(k, [0, -LAENGE, 0], haenge.rohr, { laenge: LAENGE + 0.2 });
    const marke = k.ring(0.13, 0.03, 0x1746d1, [0, NULL, 0], haenge.rohr); marke.rotation.x = Math.PI / 2;
    const lang = 250 * MM;
    k.box(0.72, lang + 0.24, 0.05, 0xf0c730, [0.52, NULL + lang / 2, -0.03], haenge.rohr);
    k.tafel(0.72, lang + 0.24, (c, b, h) => {
      c.fillStyle = '#ffd84d'; c.fillRect(0, 0, b, h); c.fillStyle = '#1a1a1a'; c.font = `bold 30px ${k.SCHRIFT}`; c.textBaseline = 'middle';
      for (let mm = 0; mm <= 250; mm += 5) { const y = h - (0.12 + mm * MM) * h / (lang + 0.24), gross = mm % 50 === 0; c.fillRect(0, y - 1, mm % 10 ? 10 : gross ? 30 : 18, gross ? 4 : 2); if (gross) c.fillText(mm, 36, y); }
    }, [0.52, NULL + lang / 2, 0.001], haenge.rohr).neu();
    for (const y of [NULL + 0.02, NULL + lang - 0.02]) k.box(0.7, 0.1, 0.16, 0x2f3b52, [0.22, y - (y < -1 ? 0.12 : -0.12), -0.08], haenge.rohr); // Halter zwischen Rohr und Lineal, hinter den Zahlen
    const fertig = glasthermometer(k, [0, -LAENGE, 0], haenge.fertig, { laenge: LAENGE + 0.2, skala: { von: -10, bis: 110, unten: 1.6, oben: 5.6 } }); fertig.temperatur(20);
    // Vergleichsthermometer mit Fühler
    const digital = k.teil('digital'), anzeige = k.messgeraet('Wasser', [0, 0, 0], digital, 0x2f3b52);
    k.zylinder(0.1, 0.16, 0x222222, [-0.85, 1.36, 0], digital);
    const fuehler = k.gruppe([0, 0, 0], digital), [bx, , bz] = [-3, 0, -2.2]; // Becherglas vom Gerät aus gesehen
    k.strahl([bx + 0.58, 0.95, bz + 0.45], [bx + 0.86, 3.45, bz + 0.62], 0xb9c0c8, 0.045, { leuchtet: false, wohin: fuehler });
    k.strahl([bx + 0.86, 3.45, bz + 0.62], [bx + 0.93, 4.05, bz + 0.66], 0x222222, 0.09, { leuchtet: false, wohin: fuehler });
    k.kabel([[bx + 0.93, 4.05, bz + 0.66], [bx + 1.2, 4.45, bz + 0.85], [bx + 1.75, 3.9, bz + 1.2], [-0.92, 2.4, -0.4], [-0.85, 1.44, 0]], 0x222222, 0.045, fuehler);
    return z => {
      const p = z.plaetze, T = z.e.T;
      for (const id of ['rohr', 'fertig']) { const g = haenge[id], haengt = p.halter === id; g.rotation.z = haengt ? 0 : Math.PI / 2; g.position.set(haengt ? 0 : -LAENGE / 2, haengt ? 0 : 0.16, 0); }
      for (const id of ['becher', 'digital']) if (p.halter === id) k.teil(id).position.set(-2.8, 0, 1.9); // passt nicht in die Klemme, steht daneben
      fuehler.visible = z.aufgebaut;
      anzeige.zeige(z.r ? `${T} °C` : '– °C');
      ofen.an(!!z.r && T > 20);
      rohr.hoch(LAENGE + NULL + (z.r ? z.r.h : z.p.h0 + 20 * z.p.k) * MM);
      eis.setze(z.r && T === 0 ? 1 : 0, 1.6); bl.setze(z.r && T === 100 ? 1 : 0, 1.6); nebel.setze(z.r ? Math.max(0, (T - 40) / 60) : 0);
    };
  },
  plan(z) {
    const p = z.plaetze, T = z.r ? z.e.T : 20, h = z.r ? z.r.h : z.p.h0 + 20 * z.p.k, y0 = 238, mm = 0.84, da = !!z.r;
    let s = linie(20, 366, 580, 366) + stativ2(110, 366, 350, 20, 250) + heizplatte2(250, 366, 160, da && T > 20);
    const teile = {
      becher: (x, y) => becher2(x, y, 130, 82, 56, { eis: da && T === 0 ? 1 : 0, blasen: da && T === 100 ? 1 : 0 }),
      digital: (x, y) => kasten(x - 62, y - 56, 124, 56, { rx: 8, fill: '#e9eefb' }) + kasten(x - 50, y - 46, 100, 36, { fill: '#dfe9d2', 'stroke-width': 2 }) + text(x, y - 21, da ? `${T} °C` : '– °C', { 'font-size': 21 }),
      rohr: (x, y, haengt) => (haengt ? thermometer2(x, 308, 14, y0 - h * mm) + kasten(x + 8, y0 - 250 * mm - 6, 46, 250 * mm + 12, { fill: '#ffd84d', 'stroke-width': 2 })
        + Array.from({ length: 26 }, (_, i) => linie(x + 8, y0 - i * 10 * mm, x + (i % 5 ? 15 : 21), y0 - i * 10 * mm, { 'stroke-width': i % 5 ? 1.5 : 2.5 }) + (i % 5 ? '' : text(x + 37, y0 - i * 10 * mm + 5, i * 10, { 'font-size': 15 }))).join('') + linie(x - 12, y0, x + 6, y0, { stroke: '#1746d1', 'stroke-width': 4 }) + text(x + 60, 60, 'mm', { 'text-anchor': 'start', 'font-size': 15 })
        : `<g transform="translate(${x} ${y - 14}) rotate(90)">${thermometer2(0, 50, -50, 5) + kasten(-22, -40, 14, 90, { fill: '#ffd84d', 'stroke-width': 2 })}</g>`),
      fertig: (x, y, haengt) => (haengt ? thermometer2(x, 308, 14, 200) + [0, 1, 2, 3, 4, 5].map(i => linie(x + 6, 230 - i * 38, x + 16, 230 - i * 38, { 'stroke-width': 2 }) + text(x + 20, 235 - i * 38, i * 20, { 'text-anchor': 'start', 'font-size': 15 })).join('') : `<g transform="translate(${x} ${y - 14}) rotate(90)">${thermometer2(0, 50, -50, 5)}</g>`),
    };
    if (p.platte) s += teile[p.platte](250, 324); else s += leer2(250, 306);
    if (p.halter) s += p.halter === 'rohr' || p.halter === 'fertig' ? teile[p.halter](250, 0, true) : teile[p.halter](90, 366); else s += leer2(250, 20);
    if (p.tisch) s += teile[p.tisch](500, 366); else s += leer2(500, 346);
    if (da) s += linie(307, 302, 313, 212, { stroke: '#6d757e', 'stroke-width': 4 }) + pfad('M313 212C320 150 400 180 420 240S440 290 460 310', { 'stroke-width': 2.5 }) + text(370, 105, bad(T)[0], { 'text-anchor': 'start' }) + text(370, 130, 'Rote Säule am Lineal ablesen', { 'text-anchor': 'start', 'font-size': 15 });
    return s;
  },
  status: z => [`${bad(z.e.T)[0]}: Lies die Höhe der Säule ab.`, `${bad(z.e.T)[1]}: Lies die rote Säule ab.`],
  gefahr: z => (z.e.T >= 60 ? ['Heißes Wasser und Dampf: Verbrühungsgefahr.', 'Achtung, heiß! Du kannst dich verbrennen.'] : null),

  echt: {
    messen: { mindest: 4, ziele: null },
    vorfuehrung: ['Siedendes Wasser (100 °C) führt nur die Lehrkraft vor. Ihr messt in Eiswasser und in Wasser bis höchstens 60 °C und übernehmt den Wert für 100 °C.', 'Kochendes Wasser zeigt nur die Lehrkraft. Ihr messt in Eiswasser und in warmem Wasser bis 60 °C.'],
    rechenauftrag: ['Teilt den Abstand zwischen der kältesten und der wärmsten Messung durch den Temperaturunterschied. So erhaltet ihr die Millimeter je Grad.', 'Wie weit ist es vom untersten bis zum obersten Strich? Teilt durch die Zahl der Grade.'],
  },
  unterlagen: {
    material: [
      { id: 'thermo', name: 'Flüssigkeitsthermometer ohne Skala', anzahl: 1, hinweis: 'oder ein Laborthermometer bis 110 °C, Skala mit Papierstreifen verdeckt, kein Quecksilber' },
      { id: 'lineal', name: 'Lineal mit Millimetern', anzahl: 1 }, { id: 'digital', name: 'Digitales Vergleichsthermometer', anzahl: 1 },
      { id: 'becher', name: 'Bechergläser, 250 ml', anzahl: 3, hinweis: 'für Eiswasser und warmes Wasser' }, { id: 'stift', name: 'Folienstift oder schmale Klebestreifen', anzahl: 1 },
      { id: 'eis', name: 'Eiswürfel, etwas zerstoßen', anzahl: 6 }, { id: 'stativ', name: 'Stativ mit Klemme', anzahl: 1 }, { id: 'sieden', name: 'Heizplatte mit siedendem Wasser', anzahl: 1, klasse: true, hinweis: 'nur Lehrkraft' },
    ],
    sicherheit: [
      ['Siedendes Wasser gehört nur in die Hände der Lehrkraft. Haltet Abstand vom Dampf.', 'Nur die Lehrkraft arbeitet mit kochendem Wasser. Bleibt weg vom Dampf.'],
      ['Euer warmes Wasser hat höchstens 60 °C. Auch daran kann man sich verbrühen: Stellt es sicher ab und tragt es nicht herum.', 'Euer Wasser hat höchstens 60 °C. Auch das ist heiß. Tragt es nicht herum.'],
      ['Das Thermometer ist aus Glas und rollt leicht vom Tisch. Klemmt es nur leicht ein. Zerbrochenes Glas hebt nur die Lehrkraft auf.', 'Das Thermometer ist aus Glas. Es darf nicht vom Tisch rollen. Ist es kaputt? Nicht anfassen. Ruft die Lehrkraft.'],
    ],
    aufbauten: [{ auftrag: ['Befestigt das Thermometer ohne Skala so am Stativ, dass es in ein Becherglas reicht.', 'Das Thermometer hängt am Stativ. Es reicht in das Glas mit Wasser.'], schritte: [
      ['Klebt einen Streifen als Marke unten an das Rohr. Von dort messt ihr immer.', 'Klebt eine Marke unten an das Rohr. Dort fängt ihr immer an zu messen.'],
      ['Klemmt das Thermometer leicht fest. Die Kugel soll ganz im Wasser sein und das Glas nicht berühren.', 'Klemmt das Thermometer leicht fest. Die Kugel ist ganz im Wasser. Sie berührt das Glas nicht.'],
      ['Stellt das Vergleichsthermometer in dasselbe Wasser.', 'Das digitale Thermometer kommt in das gleiche Wasser.']] }],
    durchfuehrung: [
      ['Stellt das Thermometer in Eiswasser. Rührt um und wartet, bis sich die Säule nicht mehr bewegt. Messt ihre Höhe über der Marke.', 'Thermometer in das Eiswasser. Rührt um. Wartet, bis die Säule still steht. Messt von der Marke bis zum Ende.'],
      ['Wiederholt das mit warmem Wasser, zum Beispiel mit 20 °C, 40 °C und 60 °C.', 'Macht das auch mit Wasser von 20 °C, 40 °C und 60 °C.'],
      ['Übernehmt den Wert für siedendes Wasser von der Lehrkraft.', 'Den Wert für kochendes Wasser sagt euch die Lehrkraft.'],
    ],
    fehler: [
      [['Die Säule bewegt sich beim Ablesen noch.', 'Die rote Säule bewegt sich noch.'], ['Wartet ein bis zwei Minuten und rührt dabei um.', 'Wartet 1 bis 2 Minuten. Rührt um.']],
      [['Im Eiswasser zeigt das Vergleichsthermometer mehr als 1 °C.', 'Das Eiswasser ist wärmer als 1 °C.'], ['Nehmt mehr zerstoßenes Eis und weniger Wasser und rührt gut um.', 'Nehmt mehr Eis und weniger Wasser. Rührt gut um.']],
    ],
    lehrkraft: {
      vorbereitung: ['Thermometer mit gefärbtem Petroleum verwenden. Alkoholthermometer sind für siedendes Wasser oft nicht zugelassen, Quecksilberthermometer sind verboten.', 'Eiswasser mit viel zerstoßenem Eis ansetzen. Warmes Wasser mit höchstens 60 °C aus dem Wasserkocher mischen.', 'Den Wert für siedendes Wasser vorführen, dabei die Schutzbrille tragen.', 'Streng genommen heißt das Festlegen der Skala „kalibrieren“. Im Unterricht ist „eichen“ üblich.'],
      erwartung: ['Die Punkte liegen auf einer Geraden, die nicht durch den Ursprung geht.', 'Übliche Laborthermometer: etwa 1,5 mm bis 2 mm je °C.', 'Wasser siedet je nach Luftdruck bei etwa 99 °C bis 101 °C. Die Simulation rechnet mit genau 100 °C und einer völlig gleichmäßigen Ausdehnung.'],
      typisch: ['Die Höhe bei 0 °C wird nicht abgezogen: „100 °C sind 200 mm, also 2 mm je Grad.“', 'Vorstellung, die Skala beginne dort, wo die Flüssigkeit anfängt.', 'Die Kugel ist nicht ganz im Wasser oder die Säule steht noch nicht still.'],
      tabelle: { kopf: ['T in °C', 'h in mm (Beispiel)'], zeilen: [['0', '30'], ['20', '66'], ['40', '102'], ['60', '138'], ['100', '210']] },
    },
  },
};
