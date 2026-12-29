// Modell einer Hochspannungsleitung mit Kleinspannung: 6 V ~ am Eingang, Fernleitung aus Widerstandsdraht (8 Ω), Lampe 6 V / etwa 0,5 A.
// Spannung auf der Fernleitung: 6 V (ohne Trafos), 12 V oder 24 V (mit Hoch- und Heruntertransformieren), nie über 25 V.
// Vereinfachungen: ideale Transformatoren (Übersetzung 1 : k und k : 1), Lampe mit Kennlinie I = I0 · (U / 6 V)^0,55, alles in Phase.
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';
import { HOLZ, MULTI, NETZ, SCHENKEL, SPULE, batterie, batterie2d, buchse, draht2d, fallenOhne, kern, leer, leitung, messer2d, multimeter, netz2d, netzgeraet, rundplatte, spule, spule2d, vorn, zahl } from '../generator/geraete.js';

const R = 8, U0 = 6, KLEIN = 0.56;
const strom = z => (z.r ? `${zahl(z.r.I, 3)} A` : '– A');

export default {
  titel: 'Hochspannungsleitung',
  frage: ['Warum überträgt man elektrische Energie mit hoher Spannung?', 'Strom kommt von weit her. Warum ist die Spannung der langen Leitung so hoch?'],
  parameter: zufall => ({ I0: zufall(0.46, 0.54, 0.01) }), // Stromstärke der Lampe bei 6 V
  regler: [
    { id: 'UL', name: ['Spannung auf der Fernleitung', 'Spannung auf der langen Leitung'], start: 6, wahl: [[6, ['6 V, ohne Trafos', '6 V, ohne Trafos']], [12, ['12 V, mit Trafos', '12 V, mit Trafos']], [24, ['24 V, mit Trafos', '24 V, mit Trafos']]] },
  ],
  rechne(e, p) {
    const k = e.UL / U0, lampe = U => p.I0 * (U / U0) ** 0.55;
    let von = 0, bis = U0; // Spannung an der Lampe: U + R / k² · I = 6 V
    for (let i = 0; i < 50; i++) { const U = (von + bis) / 2; if (U + R / k ** 2 * lampe(U) > U0) bis = U; else von = U; }
    const I = Math.round(1000 * lampe(von) / k) / 1000;
    return { k, I, hell: Math.min(1, (von * lampe(von) / (U0 * p.I0)) ** 0.7) };
  },

  vermutung: {
    frage: ['Eine lange Leitung versorgt eine Lampe. Bei welcher Spannung auf der Leitung geht am wenigsten Energie verloren?', 'Eine lange Leitung geht zu einer Lampe. Wann geht wenig Energie verloren?'],
    antworten: [['klein', ['Bei kleiner Spannung', 'Bei kleiner Spannung.']], ['egal', ['Die Spannung spielt keine Rolle', 'Die Spannung ist egal.']], ['gross', ['Bei großer Spannung', 'Bei großer Spannung.']]],
  },
  aufbau: {
    plaetze: [
      { id: 'kraftwerk', name: ['Am Anfang: das „Kraftwerk“', 'Am Anfang: das Kraftwerk'] }, { id: 'vor', name: ['Vor der Fernleitung', 'Vor der langen Leitung'] },
      { id: 'nach', name: ['Hinter der Fernleitung', 'Hinter der langen Leitung'] }, { id: 'haus', name: ['Am Ende: das „Haus“', 'Am Ende: das Haus'] },
    ],
    teile: [
      { id: 'runter', name: ['Trafo, der die Spannung verkleinert', 'Trafo: macht die Spannung klein'] }, { id: 'lampe', name: ['Lampe', 'Lampe'] }, { id: 'hoch', name: ['Trafo, der die Spannung vergrößert', 'Trafo: macht die Spannung groß'] },
      { id: 'netz', name: ['Netzgerät mit Wechselspannung', 'Netzgerät (Wechselspannung)'] }, { id: 'batterie', name: ['Batterie', 'Batterie'], ab: 2 },
    ],
    loesung: { kraftwerk: 'netz', vor: 'hoch', nach: 'runter', haus: 'lampe' },
    fehler: p => (p.kraftwerk === 'batterie' ? ['Eine Batterie liefert Gleichspannung. Transformatoren funktionieren nur mit Wechselspannung.', 'Die Batterie macht Gleichspannung. Ein Trafo braucht Wechselspannung.']
      : p.vor === 'runter' && p.nach === 'hoch' ? ['Die beiden Trafos sind vertauscht. Auf der Fernleitung soll die Spannung groß sein, an der Lampe wieder klein.', 'Die Trafos sind vertauscht. Lange Leitung: große Spannung. Lampe: kleine Spannung.'] : null),
  },
  messen: {
    x: 'UL',
    groessen: [
      { id: 'UL', aus: 'regler', name: ['Spannung auf der Fernleitung', 'Spannung der langen Leitung'], kopf: 'Leitung: U in V', stellen: 0 },
      { id: 'I', aus: 'ablesen', name: ['Stromstärke in der Fernleitung', 'Strom in der langen Leitung'], kopf: 'I in A', stellen: 3, toleranz: 0.003, grenzen: [0.005, 2] },
    ],
    mindest: 3, vorschlag: [6, 12, 24], probe: [{ UL: 6 }, { UL: 12 }, { UL: 24 }],
    anzeigen: z => [{ art: 'digital', name: ['Amperemeter in der Fernleitung', 'Amperemeter in der langen Leitung'], wert: z.r.I, stellen: 3, einheit: 'A' }],
  },
  auswerten: {
    rechnungen(werte) {
      const klein = werte[0], gross = werte.at(-1), P = w => R * w.I * w.I, tol = { rel: 0.03 };
      const eine = (id, w) => ({ id, name: [`Verlust in der Leitung bei ${w.UL} V: P = R · I · I, mit R = ${R} Ω`, `Leitung mit ${w.UL} V: Wie viel Watt gehen verloren? Rechne R mal I mal I. R ist ${R} Ω.`], einheit: 'W', wert: P(w), toleranz: tol,
        ansatz: { 1: [`P = ${R} Ω · ${zahl(w.I, 3)} A · ${zahl(w.I, 3)} A`, `Rechne: ${R} · ${zahl(w.I, 3)} · ${zahl(w.I, 3)}`], 2: [`P = R · I · I, mit I = ${zahl(w.I, 3)} A`, `P = R · I · I. I ist ${zahl(w.I, 3)} A.`], 3: [`I = ${zahl(w.I, 3)} A`, `I: ${zahl(w.I, 3)} A`] },
        fallen: fallenOhne(P(w), tol, [[R * w.I, ['Du hast nur einmal mit I malgenommen. Die Stromstärke kommt zweimal vor.', 'Nimm I zweimal mal.']], [w.UL * w.I, ['Das ist die Leistung am Anfang der Leitung (U · I). Gefragt ist der Verlust in der Leitung.', 'Du hast U mal I gerechnet. Rechne R mal I mal I.']], [R * 2 * w.I, ['I · I ist nicht 2 · I. Nimm die Stromstärke mit sich selbst mal.', 'I mal I ist nicht 2 mal I.']]]) });
      const mal = P(klein) / P(gross);
      return [eine('klein', klein), eine('gross', gross),
        { id: 'mal', ab: 2, name: [`Wie viel Mal so groß ist der Verlust bei ${klein.UL} V wie bei ${gross.UL} V?`, `Wie viel Mal so groß ist der Verlust bei ${klein.UL} V wie bei ${gross.UL} V?`], einheit: 'Mal', wert: mal, toleranz: { rel: 0.08 }, ansatz: ['Teile den großen Verlust durch den kleinen.', 'Teile: großer Verlust durch kleiner Verlust.'],
          fallen: fallenOhne(mal, { rel: 0.08 }, [[1 / mal, ['Du hast falsch herum geteilt.', 'Falsch herum! Der große Verlust kommt zuerst.']], [klein.I / gross.I, ['Du hast die Stromstärken verglichen. Gefragt sind die Verluste.', 'Nimm die Verluste in Watt. Nicht den Strom.']]]) }];
    },
  },
  deuten: [
    { id: 'd1', f: ['Warum geht bei hoher Spannung weniger Energie in der Leitung verloren?', 'Hohe Spannung auf der Leitung: Warum geht weniger verloren?'], r: 'strom', t: ['Vergleiche in deiner Tabelle die Stromstärken.', 'Schau in deine Tabelle: Wie groß ist der Strom?'], a: [['draht', ['Weil der Widerstand der Leitung kleiner wird', 'Der Widerstand der Leitung wird kleiner.']], ['strom', ['Weil in der Leitung ein kleinerer Strom fließt', 'In der Leitung fließt weniger Strom.']], ['schnell', ['Weil der Strom schneller am Ziel ist', 'Der Strom ist schneller da.']]] },
    { id: 'd2', f: ['Wo bleibt die Energie, die nicht bei der Lampe ankommt?', 'Ein Teil der Energie kommt nicht an. Wo ist sie?'], r: 'waerme', t: ['Was passiert mit einem Draht, durch den ein großer Strom fließt?', 'Durch einen Draht fließt viel Strom. Wie fühlt er sich an?'], a: [['weg', ['Sie verschwindet', 'Sie ist weg.']], ['speicher', ['Sie bleibt in der Leitung gespeichert', 'Sie ist in der Leitung gespeichert.']], ['waerme', ['Sie erwärmt die Leitung und die Luft darum', 'Die Leitung wird warm. Die Luft auch.']]] },
    { id: 'd3', f: ['Warum steht vor dem Haus wieder ein Transformator?', 'Warum gibt es vor dem Haus noch einen Trafo?'], r: 'sicher', t: ['Für welche Spannung ist die Lampe gebaut?', 'Wie viel Volt braucht die Lampe?'], a: [['sicher', ['Geräte im Haus brauchen eine kleinere Spannung', 'Die Geräte im Haus brauchen eine kleine Spannung.']], ['mehr', ['Er erzeugt zusätzliche Energie', 'Er macht noch mehr Energie.']], ['gleich', ['Er macht aus Wechselspannung Gleichspannung', 'Er macht Gleichspannung.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Bei hoher Spannung auf der Leitung ist der Strom …', 'Deshalb wird die Leitung …']],
    2: [['Erkläre, warum man die Spannung für die Fernleitung erst groß und vor dem Haus wieder klein macht.', 'Zuerst macht man die Spannung groß. Vor dem Haus macht man sie klein. Warum?'], []],
    3: [['Offshore-Windparks sind weit von den Städten entfernt. Erkläre mit deinen Werten, warum ihre Energie mit mehreren 100 000 V übertragen wird. Nenne auch einen Nachteil der hohen Spannung.', 'Windräder stehen im Meer. Die Städte sind weit weg. Warum nimmt man sehr hohe Spannung? Was ist daran schlecht?'], []],
  },
  hilfen: {
    aufbauen: [['Verfolge den Weg der Energie: Kraftwerk, Trafo, Fernleitung, Trafo, Haus.', 'Der Weg ist: Kraftwerk, Trafo, lange Leitung, Trafo, Haus.'], ['Auf der Fernleitung soll die Spannung groß sein. Die Lampe braucht wieder die kleine Spannung.', 'Zuerst die Spannung groß machen. Am Ende wieder klein.']],
    messen: [['Miss die Stromstärke bei allen drei Einstellungen und achte dabei auf die Lampe.', 'Stelle alle 3 Spannungen ein. Lies den Strom ab. Schau auf die Lampe.']],
    auswerten: [['Nimm die Stromstärke zuerst mit sich selbst mal und dann mal 8.', 'Rechne zuerst I mal I. Dann mal 8.']],
  },
  glossar: [
    ['Fernleitung', ['Lange Leitung vom Kraftwerk bis zur Stadt.', 'Eine sehr lange Leitung. Sie geht vom Kraftwerk zur Stadt.'], '<path d="M18 54l6-44 6 44M70 54l6-44 6 44M14 16h20M66 16h20"/><path d="M16 18q30 14 52 0M32 18q30 14 52 0" stroke-width="2"/>'],
    ['Transformator (Trafo)', ['Gerät, das Wechselspannung größer oder kleiner macht.', 'Er macht Wechselspannung größer oder kleiner.'], '<path d="M30 6h40v48H30zM40 16v28h20V16z" fill="#9aa2ab" fill-rule="evenodd"/><path d="M26 22h16M26 30h16M26 38h16M58 19h16M58 25h16M58 31h16M58 37h16M58 42h16" stroke="#b8692e" stroke-width="4"/>'],
    ['Verlustleistung', ['Der Teil der Leistung, der in der Leitung zu Wärme wird. P = R · I · I.', 'So viel geht in der Leitung als Wärme verloren. P = R · I · I.'], '<path d="M8 46h84"/><path d="M28 36q-8-8 0-15t0-14M50 36q-8-8 0-15t0-14M72 36q-8-8 0-15t0-14" stroke="#c01530"/>'],
  ],
  mappe: {
    weg: ['Ich habe am Modell einer Fernleitung die Stromstärke bei verschiedenen Spannungen gemessen und den Verlust in der Leitung berechnet.', 'Ich habe ein Modell von einer langen Leitung benutzt. Ich habe den Strom bei 3 Spannungen gemessen. Dann habe ich den Verlust berechnet.'],
    echt: ['Unsere Lehrkraft hat das Modell einer Fernleitung vorgeführt. Wir haben die Stromstärke bei verschiedenen Spannungen abgelesen und den Verlust in der Leitung berechnet.', 'Unsere Lehrkraft hat uns ein Modell von einer langen Leitung gezeigt. Wir haben den Strom abgelesen und den Verlust berechnet.'],
    merke: ['Bei hoher Spannung fließt für dieselbe Leistung ein kleinerer Strom. Dadurch wird in der Leitung viel weniger Energie zu Wärme. Transformatoren machen die Spannung vor der Fernleitung groß und danach wieder klein.', 'Hohe Spannung heißt: Es fließt weniger Strom. Die Leitung wird weniger warm. So geht weniger Energie verloren. Trafos machen die Spannung groß und am Ende wieder klein.'],
  },
  kamera: { schraeg: [-0.08, 0.8, 16], vorn: [0, 1.3, 15], ziel: [0, 1.2, 0.2] },
  szene(k) {
    k.tisch(14.4, 8.2);
    const HZ = -1.7, HX = 4.35, VX = 4.9, VZ = 1.7, MAST = 1.55, ARM = 0.75, OBEN = 2.75;
    k.platz('kraftwerk', [-VX, 0, VZ]); k.platz('vor', [-HX, 0, HZ]); k.platz('nach', [HX, 0, HZ]); k.platz('haus', [VX, 0, VZ]);
    const netz = netzgeraet(k, k.teil('netz')); batterie(k, k.teil('batterie'));
    const trafo = (id, farbe) => {
      const g = k.gruppe([0, 0, 0], k.teil(id)); g.scale.setScalar(KLEIN);
      kern(k, g); const sp = [spule(k, g, [-SCHENKEL, 0, 0], farbe[0]), spule(k, g, [SCHENKEL, 0, 0], farbe[1])];
      return (a, b) => { sp[0].stelle(a); sp[1].stelle(b); };
    };
    const hoch = trafo('hoch', [0x8f1a2c, 0x1746d1]), runter = trafo('runter', [0x1746d1, 0x8f1a2c]);
    // Lampe auf einem Brett mit zwei Buchsen
    const brett = k.teil('lampe'); rundplatte(k, 1.9, 1.9, 0.16, 0.12, HOLZ, [0, 0.08, 0], brett).rotation.x = Math.PI / 2;
    const lampe = k.lampe([0, 0.16, -0.15], brett, 1.35);
    k.box(1.5, 0.3, 0.16, 0x2b3550, [0, 0.3, 0.8], brett); buchse(k, [-0.45, 0.3, 0.9], brett, 0xffc400); buchse(k, [0.45, 0.3, 0.9], brett, 0xffc400);
    // Masten aus Gitterwerk mit Isolatoren
    const stahl = k.mat(0x8d97a5, { metalness: 0.5, roughness: 0.45 }), stab = (a, b, d = 0.035) => k.strahl(a, b, stahl, d, { leuchtet: false });
    for (const x of [-MAST, MAST]) {
      k.box(1, 0.1, 1, 0x9aa2ab, [x, 0.05, HZ]);
      const ecke = (sx, sz, y) => { const w = 0.36 * (1 - 0.8 * y / 3.1); return [x + sx * w, 0.1 + y, HZ + sz * w]; };
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) stab(ecke(sx, sz, 0), ecke(sx, sz, 3), 0.045);
      for (let i = 0; i < 4; i++) for (const s of [1, -1]) { stab(ecke(-1, s, i * 0.75), ecke(1, s, (i + 1) * 0.75)); stab(ecke(1, s, i * 0.75), ecke(-1, s, (i + 1) * 0.75)); stab(ecke(s, -1, i * 0.75), ecke(s, 1, (i + 1) * 0.75)); }
      stab([x, 3, HZ - ARM - 0.15], [x, 3, HZ + ARM + 0.15], 0.06);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.zylinder(0.09, 0.05, 0x7a3b1d, [x, 2.92 - i * 0.07, HZ + s * ARM]);
    }
    const konst = k.mat(0xb99a5b, { metalness: 0.5, roughness: 0.4 });
    for (const s of [-1, 1]) k.kabel([[-MAST, OBEN, HZ + s * ARM], [-MAST / 2, OBEN - 0.3, HZ + s * ARM], [0, OBEN - 0.4, HZ + s * ARM], [MAST / 2, OBEN - 0.3, HZ + s * ARM], [MAST, OBEN, HZ + s * ARM]], konst, 0.03);
    k.schild(`Fernleitung, R = ${R} Ω`, [0, 3.45, HZ], { hoehe: 0.4 });
    const ampere = multimeter(k, k.szene, 'Amperemeter', 'A ~', [-0.4, 0, 1.5]);
    // Leitungen
    const by = SPULE.buchseY * KLEIN, bz = HZ + SPULE.buchseZ * KLEIN, bx = SPULE.buchseX * KLEIN, sx = SCHENKEL * KLEIN, ROT = 0xc01530, BLAU = 0x1746d1;
    const q = [-VX, NETZ.y, VZ + NETZ.z], a = [-0.4, MULTI.y, 1.5 + MULTI.z], l = [VX, 0.3, VZ + 0.92];
    const vorne = ([x, y, z], w = 0.75) => [[x, y, z], [x, y - 0.03, z + 0.3], [x, 0.07, z + w]], tisch = (...p) => p.map(([x, z]) => [x, 0.07, z]);
    const HINTEN1 = [-MAST, OBEN, HZ - ARM], VORN1 = [-MAST, OBEN, HZ + ARM], HINTEN2 = [MAST, OBEN, HZ - ARM], VORN2 = [MAST, OBEN, HZ + ARM];
    leitung(k, [...vorne([a[0] + MULTI.x, a[1], a[2]], 0.6), ...tisch([0.75, 2.4], [0.85, 0.9]), [0.4, 0.3, 0.1], [-0.6, 1.3, -0.5], VORN1], ROT); // vom Amperemeter zur Fernleitung, immer gleich
    const mit = [
      leitung(k, [...vorne([q[0] - NETZ.x, q[1], q[2]], 0.95), ...tisch([-4.6, 3.6], [-3.2, 3.4], [-3.05, 1.2], [-4.2, 0.35], [-HX - sx - bx, 0]), ...vorne([-HX - sx - bx, by, bz], 0.7).reverse().slice(1)], ROT),
      leitung(k, [...vorne([q[0] + NETZ.x, q[1], q[2]], 0.6), ...tisch([-3.7, 2.9], [-3.5, 1.4], [-3.9, 0.7]), ...vorne([-HX - sx + bx, by, bz], 0.55).reverse()], BLAU),
      leitung(k, [...vorne([-HX + sx - bx, by, bz], 0.6), ...tisch([-3, 0.6], [-2.1, 2.2], [-1.6, 2.9]), ...vorne([a[0] - MULTI.x, a[1], a[2]], 0.6).reverse()], ROT),
      leitung(k, [[-HX + sx + bx, by, bz], [-HX + sx + bx + 0.05, by - 0.03, bz + 0.35], [-2.6, 0.5, -0.9], [-2.1, 1.4, -1.9], HINTEN1], BLAU),
      leitung(k, [VORN2, [2.1, 1.7, -0.7], [2.6, 0.7, -0.5], [HX - sx - bx, by - 0.05, bz + 0.45], [HX - sx - bx, by, bz]], ROT),
      leitung(k, [HINTEN2, [2, 1.9, -2.2], [2.45, 1, -1.5], [2.9, 0.4, -0.55], [HX - sx + bx, 0.2, bz + 0.6], [HX - sx + bx, by - 0.03, bz + 0.3], [HX - sx + bx, by, bz]], BLAU),
      leitung(k, [...vorne([HX + sx - bx, by, bz], 0.6), ...tisch([4.1, 0.35], [3.5, 1.2], [3.6, 3]), ...vorne([l[0] - 0.45, l[1], l[2]], 0.6).reverse()], ROT),
      leitung(k, [...vorne([HX + sx + bx, by, bz], 0.6), ...tisch([6.2, 0.4], [6.35, 1.6], [6.2, 3]), ...vorne([l[0] + 0.45, l[1], l[2]], 0.6).reverse()], BLAU),
    ], ohne = [
      leitung(k, [...vorne([q[0] + NETZ.x, q[1], q[2]], 0.6), ...tisch([-3.4, 3.3], [-2, 3.2]), ...vorne([a[0] - MULTI.x, a[1], a[2]], 0.6).reverse()], ROT),
      leitung(k, [...vorne([q[0] - NETZ.x, q[1], q[2]], 0.95), ...tisch([-4.6, 3.7], [-3.1, 3.7], [-2.75, 2.4], [-2.5, 0]), [-2.35, 0.8, -1.3], HINTEN1], BLAU),
      leitung(k, [VORN2, [2, 1.2, -0.5], ...tisch([2.4, 0.4], [3, 2.6], [3.7, 3.3]), ...vorne([l[0] - 0.45, l[1], l[2]], 0.6).reverse()], ROT),
      leitung(k, [HINTEN2, [2.2, 1.4, -1.9], ...tisch([2.6, -0.7], [3.3, 1.4], [3.4, 3.8]), ...tisch([4.9, 3.9]), ...vorne([l[0] + 0.45, l[1], l[2]], 0.8).reverse()], BLAU),
    ];
    return z => {
      const auf = z.aufgebaut, trafos = auf && z.e.UL > 6, n = z.e.UL > 6 ? 300 * z.e.UL / 6 : 1200;
      hoch(300, n); runter(n, 300);
      netz.zeige(auf ? '6,0 V' : '– V', 0.5);
      ampere.zeige(strom(z)); lampe.hell(z.r ? z.r.hell : 0);
      for (const g of mit) g.visible = trafos;
      for (const g of ohne) g.visible = auf && !trafos;
    };
  },
  plan(z) {
    const p = z.plaetze, mitT = z.r && z.r.k > 1, n = mitT ? 300 * z.r.k : 1200;
    const trafo = (x, a, b) => `<path d="M${x - 46} 98h92v104h-92zM${x - 22} 122v56h44v-56z" fill="#9aa2ab" fill-rule="evenodd" stroke="#141a2e" stroke-width="3"/>` + spule2d(x - 34, 150, 42, 46, Math.min(9, 2 + a / 170)) + spule2d(x + 34, 150, 42, 46, Math.min(9, 2 + b / 170)) + text(x - 34, 224, a, { 'font-size': 15 }) + text(x + 34, 224, b, { 'font-size': 15 });
    const hell = z.r ? z.r.hell : 0;
    const teil = (id, x, y) => ({ netz: () => netz2d(x, y, z.r ? '6,0 V ~' : '– V ~'), batterie: () => batterie2d(x, y), hoch: () => trafo(x, 300, n), runter: () => trafo(x, n, 300),
      lampe: () => (hell > 0 ? [0, 45, 135, 180, 225, 315].map(g => `<g transform="rotate(${g} ${x} ${y})">${linie(x, y - 32, x, y - 34 - 22 * hell, { stroke: '#e09a00', 'stroke-width': 1 + 4 * hell })}</g>`).join('') : '') + kreis(x, y, 26, { fill: z.r ? `rgb(255,${Math.round(240 - 45 * hell)},${Math.round(190 * (1 - hell))})` : '#fff' }) + pfad(`M${x - 18} ${y - 18}l36 36M${x + 18} ${y - 18}l-36 36`) }[id]());
    const mast = x => pfad(`M${x - 16} 236L${x - 4} 62M${x + 16} 236L${x + 4} 62M${x - 14} 210L${x + 11} 160L${x - 9} 130L${x + 6} 96M${x + 14} 210L${x - 11} 160L${x + 9} 130L${x - 6} 96M${x - 26} 78H${x + 26}`, { stroke: '#6d757e' }) + kreis(x - 24, 86, 5, { fill: '#7a3b1d' }) + kreis(x + 24, 86, 5, { fill: '#7a3b1d' });
    let s = pfad('M206 90Q290 140 354 90M254 90Q320 140 402 90', { stroke: '#b99a5b' }) + mast(230) + mast(378) + text(304, 32, `Fernleitung, R = ${R} Ω`);
    if (z.r) s += draht2d('M322 332V356H364V252H262L254 90'); // Amperemeter und vordere Leitung
    if (z.r && !mitT) s += draht2d('M48 332V372H278V332') + draht2d('M92 332V354H186L206 90', '#1746d1') + draht2d('M402 90L414 312H504') + draht2d('M354 90V56H590V312H556', '#1746d1');
    if (mitT) s += draht2d('M48 332V350H16V165H42') + draht2d('M92 332V362H6V136H42', '#1746d1') + draht2d('M152 165H170V362H278V332') + draht2d('M152 136H176L206 90', '#1746d1')
      + draht2d('M402 90L416 165H447') + draht2d('M354 90V56H428V136H447', '#1746d1') + draht2d('M557 165H570V248H484V312H504') + draht2d('M557 136H586V312H556', '#1746d1');
    s += p.vor ? teil(p.vor, p.vor === 'netz' ? 90 : 97, 150) : leer(97, 150);
    s += p.nach ? teil(p.nach, 502, 150) : leer(502, 150);
    s += p.kraftwerk ? teil(p.kraftwerk, 70, ['hoch', 'runter'].includes(p.kraftwerk) ? 150 : 312) : leer(70, 312);
    s += p.haus ? teil(p.haus, 530, ['hoch', 'runter'].includes(p.haus) ? 150 : 312) : leer(530, 312);
    return s + messer2d(300, 312, strom(z), 'Amperemeter');
  },
  status: z => (z.e.UL === 6 ? ['Die Fernleitung ist direkt angeschlossen, die Trafos sind abgeklemmt. Lies das Amperemeter ab und schau auf die Lampe.', 'Ohne Trafos. Lies das Amperemeter ab. Schau auf die Lampe.'] : [`Auf der Fernleitung sind ${z.e.UL} V. Lies das Amperemeter ab und schau auf die Lampe.`, `Die lange Leitung hat ${z.e.UL} V. Lies das Amperemeter ab. Schau auf die Lampe.`]),
  echt: {
    vorfuehrung: ['Diesen Versuch führt eure Lehrkraft vor. Ihr lest die Messgeräte ab und wertet aus.', 'Die Lehrkraft macht den Versuch. Ihr schaut zu und schreibt die Werte auf.'],
    rechenauftrag: [`Berechnet für die kleinste und die größte Spannung den Verlust in der Leitung: P = R · I · I, mit R = ${R} Ω.`, `Rechnet für die kleinste und die größte Spannung: ${R} mal I mal I.`],
  },
  unterlagen: {
    material: [
      { id: 'netz', name: 'Netzgerät für Wechselspannung', anzahl: 1, hinweis: 'fest auf 6 V ~ begrenzt', klasse: true }, { id: 'trafo', name: 'Aufbautransformator mit Spulen 300, 600 und 1200 Windungen', anzahl: 2, hinweis: 'gleiche Kerne, geschlossen und verspannt', klasse: true },
      { id: 'draht', name: 'Fernleitung aus Widerstandsdraht mit Masten und Abdeckung', anzahl: 1, hinweis: 'Hin- und Rückleitung zusammen 8 Ω, zum Beispiel zweimal 4 Ω', klasse: true }, { id: 'lampe', name: 'Glühlampe 6 V / 0,5 A mit Fassung', anzahl: 1, klasse: true },
      { id: 'mess', name: 'Amperemeter für Wechselstrom', anzahl: 1, hinweis: 'Messbereich 2 A ~', klasse: true }, { id: 'kabel', name: 'Sicherheits-Experimentierkabel', anzahl: 10, klasse: true },
    ],
    sicherheit: [
      ['Nur die Lehrkraft baut um und schaltet ein. Ihr bleibt an euren Plätzen und fasst nichts an.', 'Nur die Lehrkraft baut und schaltet. Ihr fasst nichts an.'],
      ['Das Modell läuft nur mit Kleinspannung. Auch auf der Fernleitung sind es höchstens 24 V. Das Modell wird nie an die Steckdose angeschlossen.', 'Das Modell hat nur wenig Spannung: höchstens 24 V. Es kommt nie an die Steckdose.'],
      ['Der Widerstandsdraht und die Lampe werden warm. Nicht berühren.', 'Der Draht und die Lampe werden warm. Nicht anfassen.'],
      ['Echte Hochspannungsleitungen sind lebensgefährlich, auch ohne Berührung. Haltet immer großen Abstand, auch mit Drachen und Drohnen.', 'Echte Hochspannung ist lebensgefährlich. Auch ohne Anfassen! Bleibt weit weg. Auch mit Drachen und Drohnen.'],
    ],
    aufbauten: [{ auftrag: ['Die Lehrkraft baut das Modell auf. Beschriftet in eurer Skizze die Teile.', 'Die Lehrkraft baut auf. Schreibt in die Skizze, wie die Teile heißen.'], schritte: [
      ['Das Netzgerät ist das Kraftwerk, die Lampe ist das Haus.', 'Das Netzgerät ist das Kraftwerk. Die Lampe ist das Haus.'], ['Zuerst verbindet die Fernleitung Netzgerät und Lampe direkt. Das Amperemeter ist in die Leitung eingebaut.', 'Zuerst ohne Trafos: Netzgerät, Leitung, Lampe. Das Amperemeter ist in der Leitung.'],
      ['Danach kommt vor die Leitung ein Trafo mit 300 und 1200 Windungen und hinter die Leitung derselbe Trafo umgekehrt.', 'Dann mit Trafos: vorne 300 zu 1200 Windungen, hinten 1200 zu 300.'],
    ] }],
    durchfuehrung: [
      ['Beobachtet die Lampe und lest die Stromstärke ab, wenn die Leitung direkt angeschlossen ist (6 V).', 'Zuerst ohne Trafos (6 V). Schaut auf die Lampe. Lest den Strom ab.'],
      ['Die Lehrkraft schaltet aus, baut die Trafos für 12 V ein (300 und 600 Windungen) und schaltet wieder ein. Lest wieder ab.', 'Jetzt mit Trafos für 12 V. Lest wieder ab.'],
      ['Wiederholt das mit den Trafos für 24 V (300 und 1200 Windungen).', 'Jetzt mit Trafos für 24 V. Lest wieder ab.'],
    ],
    fehler: [
      [['Die Lampe leuchtet auch mit Trafos kaum.', 'Die Lampe ist auch mit Trafos dunkel.'], ['Prüft, ob beide Eisenkerne geschlossen sind und der zweite Trafo umgekehrt angeschlossen ist.', 'Sind die Eisenkerne zu? Ist der zweite Trafo umgedreht?']],
      [['Mit und ohne Trafos ist kaum ein Unterschied zu sehen.', 'Die Lampe ist immer gleich hell.'], ['Der Widerstand der Leitung ist zu klein. Nehmt einen längeren oder dünneren Widerstandsdraht.', 'Der Draht der Leitung muss länger oder dünner sein.']],
    ],
    lehrkraft: {
      vorbereitung: [
        'Nur als Vorführung. Netzgerät auf 6 V ~ begrenzen, Übersetzung höchstens 1 : 4. Leerlaufspannung auf der Fernleitung ohne Lampe messen: Sie muss unter 25 V ~ bleiben, sonst die Eingangsspannung senken.',
        'Trafos nie umgekehrt an das Netzgerät legen und keine Spulen mit weniger als 300 oder mehr als 1200 Windungen verwenden.', 'Fernleitung mit durchsichtiger Abdeckung gegen Berühren schützen, Sicherheitskabel verwenden, nur im ausgeschalteten Zustand umbauen.', 'Vorher testen: Widerstand der Leitung und Lampe müssen zusammenpassen.',
      ],
      erwartung: ['Ohne Trafos leuchtet die Lampe schwach, mit 24 V fast normal hell.', 'Simulation: etwa 0,35 A, 0,23 A und 0,12 A. Verlust in der Leitung etwa 1,0 W, 0,4 W und 0,1 W.', 'Vereinfachung: Die Simulation rechnet mit verlustfreien Trafos. Echte Schultrafos brauchen auch im Leerlauf Strom und haben eigene Verluste. Die Stromstärken in der Leitung sinken deshalb weniger stark.', 'Der Verlust sinkt hier nicht auf ein Sechzehntel, sondern auf etwa ein Achtel, weil die Lampe mit Trafos heller leuchtet und mehr Leistung aufnimmt.'],
      typisch: ['„Hohe Spannung bedeutet auch großen Strom.“ Bei gleicher Leistung ist es umgekehrt.', 'Trafos werden für Energiequellen gehalten.', 'Bei P = R · I · I wird nur einmal mit I malgenommen.'],
    },
  },
};
