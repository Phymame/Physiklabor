// Leistung: fünf Kleingeräte an ihrer Nennspannung (höchstens 12 V). U und I messen, P = U · I.
// Vereinfacht: Jedes Gerät läuft genau an seiner Nennspannung und hat dort eine feste Stromstärke, Messgeräte sind ideal.
import { linie, pfad, text } from '../../zeichnen.js';
import { FEHLER_AMPERE, FEHLER_MINUS, FEHLER_NULL, GLOSSAR, GRUEN, KLEIN, NETZ, ROT, SCHNELL, SCHWARZ, SICHER_NETZ, fallen, heraus, klemme, multimeter, netzgeraet, punkt, rund, thermometer, weg, zahl, zeichen, zug } from '../drahtdicke/geraete.js';

// Nennspannung in V, Stromstärke in A, Wesfall für die Rechenaufgabe
const GERAET = {
  lampe: { name: 'Glühlampe', von: 'der Glühlampe', U: 6, I: 0.4 },
  led: { name: 'LED-Leiste', von: 'der LED-Leiste', U: 12, I: 0.1 },
  motor: { name: 'Motor', von: 'des Motors', U: 6, I: 0.3 },
  summer: { name: 'Summer', von: 'des Summers', U: 12, I: 0.02 },
  heiz: { name: 'Heizfolie', von: 'der Heizfolie', U: 5, I: 1 },
};
const QUELLE = [-4.9, 0, -2.2], A_ORT = [-1.5, 0, -2.2], V_ORT = [3, 0, 2.6], PX = 3, PZ = -0.7;
const LED = (x, y) => linie(x - 40, y, x - 13, y) + linie(x + 13, y, x + 40, y) + pfad(`M${x - 13} ${y - 15}V${y + 15}L${x + 13} ${y}z`, { fill: '#fff' }) + linie(x + 13, y - 15, x + 13, y + 15) + pfad(`M${x - 4} ${y - 18}l12 -14m-9 2l9 -2l-1 9M${x + 10} ${y - 18}l12 -14m-9 2l9 -2l-1 9`, { 'stroke-width': 2 });
const SUMMER = (x, y) => linie(x - 40, y, x - 12, y) + linie(x + 12, y, x + 40, y) + pfad(`M${x - 20} ${y - 14}H${x + 20}A20 20 0 0 1 ${x - 20} ${y - 14}z`, { fill: '#fff' }) + linie(x - 12, y, x - 12, y - 1) + linie(x + 12, y, x + 12, y - 1);

export default {
  titel: 'Leistung messen',
  frage: ['Welches Gerät braucht die größte elektrische Leistung?', 'Welches Gerät braucht am meisten Leistung?'],
  parameter: zufall => ({ f: Object.fromEntries(Object.keys(GERAET).map(id => [id, zufall(0.92, 1.08, 0.02)])) }), // Unterschiede zwischen einzelnen Geräten
  regler: [{ id: 'geraet', name: ['Gerät auf der Anschlussplatte', 'Welches Gerät?'], start: 'lampe', wahl: Object.entries(GERAET).map(([id, g]) => [id, [g.name, g.name]]) }],
  rechne(e, p) { const g = GERAET[e.geraet], I = Math.round(1000 * g.I * p.f[e.geraet]) / 1000; return { U: g.U, I, P: g.U * I }; },

  vermutung: {
    frage: ['Welches Gerät braucht wohl die größte Leistung?', 'Was glaubst du: Welches Gerät braucht am meisten Leistung?'],
    antworten: Object.entries(GERAET).map(([id, g]) => [id, [`${g.name}, ${g.U} V`, `${g.name}, ${g.U} V`]]),
  },
  aufbau: {
    plaetze: [{ id: 'quelle', name: ['Platz für die Energiequelle', 'Hier kommt der Strom her'] }, { id: 'reihe', name: ['In Reihe zum Gerät', 'In Reihe zum Gerät'] }, { id: 'parallel', name: ['Parallel zum Gerät', 'Parallel zum Gerät'] }],
    teile: [{ id: 'volt', name: ['Voltmeter', 'Voltmeter'] }, { id: 'thermo', name: ['Thermometer', 'Thermometer'], ab: 2 }, { id: 'netz', name: ['Netzgerät', 'Netzgerät'] }, { id: 'ampere', name: ['Amperemeter', 'Amperemeter'] }],
    loesung: { quelle: 'netz', reihe: 'ampere', parallel: 'volt' },
    fehler: p => (p.parallel === 'ampere' ? SCHNELL : null),
  },

  messen: {
    x: 'geraet',
    groessen: [
      { id: 'geraet', aus: 'regler', name: ['Gerät', 'Gerät'], kopf: 'Gerät' },
      { id: 'U', aus: 'ablesen', name: ['Spannung', 'Spannung'], kopf: 'U in V', stellen: 1, toleranz: 0.05, grenzen: [0.5, 12.5] },
      { id: 'I', aus: 'ablesen', name: ['Stromstärke', 'Stromstärke'], kopf: 'I in A', stellen: 3, toleranz: { abs: 0.001, rel: 0.01 }, grenzen: [0.001, 3] },
      { id: 'P', aus: 'rechnen', name: ['Leistung', 'Leistung'], kopf: 'P in W', stellen: 2, berechne: w => w.U * w.I },
    ],
    mindest: 5, vorschlag: Object.keys(GERAET),
    probe: Object.keys(GERAET).map(geraet => ({ geraet })),
    anzeigen: z => [{ art: 'digital', name: ['Voltmeter', 'Voltmeter'], wert: z.r.U, stellen: 1, einheit: 'V' }, { art: 'digital', name: ['Amperemeter', 'Amperemeter'], wert: z.r.I, stellen: 3, einheit: 'A' }],
  },
  auswerten: {
    rechnungen(werte) {
      const hol = (id, sonst) => werte.find(w => w.geraet === id) || sonst, a = hol('heiz', werte[0]), b = hol('summer', werte.find(w => w.geraet !== a.geraet) || werte.at(-1));
      const eine = (id, w) => { const P = w.U * w.I, U = zahl(w.U), I = zahl(w.I, 3), g = GERAET[w.geraet]; return { id, name: [`Leistung ${g.von}`, `Leistung ${g.von}`], einheit: 'W', wert: P, toleranz: { abs: 0.005, rel: 0.02 },
        ansatz: { 1: [`P = U · I = ${U} V · ${I} A`, `Rechne: ${U} mal ${I}`], 2: [`P = U · I, mit U = ${U} V und I = ${I} A`, `P = U · I. Die Spannung ist ${U} V. Die Stromstärke ist ${I} A.`], 3: [`U = ${U} V, I = ${I} A`, `U ist ${U} V. I ist ${I} A.`] },
        fallen: fallen(P, 0.02, [[w.U / w.I, ['Du hast geteilt. So berechnet man den Widerstand. Es gilt P = U · I.', 'Nicht geteilt, sondern mal: Volt mal Ampere.']], [w.U + w.I, ['Du hast zusammengezählt. Es gilt P = U · I.', 'Nicht plus, sondern mal: Volt mal Ampere.']]]) }; };
      return [eine('p1', a), eine('p2', b),
        { id: 'strom', ab: 3, name: ['Auf einem Gerät steht „12 V / 3 W“. Welche Stromstärke fließt darin?', 'Auf einem Gerät steht „12 V / 3 W“. Wie viel Ampere fließen?'], ansatz: ['Stelle P = U · I nach I um.', 'P = U · I. Rechne rückwärts.'], einheit: 'A', wert: 0.25, toleranz: 0.005,
          fallen: [[36, ['Du hast malgenommen. Es gilt I = P : U.', 'Nicht mal, sondern geteilt: Watt durch Volt.']], [4, ['Du hast falsch herum geteilt. Es gilt I = P : U.', 'Falsch herum! Rechne Watt durch Volt.']]] }];
    },
  },
  deuten: [
    { id: 'd1', f: ['Welches der fünf Geräte braucht die größte Leistung?', 'Welches Gerät braucht am meisten Leistung?'], r: 'heiz', t: ['Berechne U · I für jedes Gerät und vergleiche. In der Tabelle unter deiner Rechnung stehen alle Leistungen.', 'Geh zurück zu „Auswerten“. In der Tabelle steht P für jedes Gerät. Suche die größte Zahl.'],
      a: [['led', ['Die LED-Leiste', 'Die LED-Leiste.']], ['heiz', ['Die Heizfolie', 'Die Heizfolie.']], ['summer', ['Der Summer', 'Der Summer.']], ['lampe', ['Die Glühlampe', 'Die Glühlampe.']]] },
    { id: 'd2', f: ['Der Summer läuft mit 12 V, die Heizfolie nur mit 5 V. Wovon hängt die Leistung ab?', 'Der Summer hat 12 V. Die Heizfolie hat 5 V. Was ist wichtig für die Leistung?'], r: 'beide', t: ['Vergleiche bei Summer und Heizfolie nicht nur die Spannung, sondern auch die Stromstärke.', 'Vergleiche Volt und Ampere: beim Summer und bei der Heizfolie.'],
      a: [['spannung', ['Nur von der Spannung', 'Nur die Spannung.']], ['groesse', ['Von der Größe des Geräts', 'Wie groß das Gerät ist.']], ['beide', ['Von Spannung und Stromstärke zusammen', 'Spannung und Stromstärke zusammen.']]] },
    { id: 'd3', f: ['Ein Gerät hat die Leistung 5 W. Was sagt das aus?', 'Ein Gerät hat 5 W. Was heißt das?'], r: 'energie', t: ['Leistung hat mit Energie und Zeit zu tun.', 'Leistung hat etwas mit Energie und Zeit zu tun.'],
      a: [['energie', ['Es wandelt in jeder Sekunde 5 J Energie um', 'Es wandelt in jeder Sekunde 5 J Energie um.']], ['ampere', ['Es fließen 5 A durch das Gerät', 'Es fließen 5 A.']], ['dauer', ['Es läuft 5 Stunden lang', 'Es läuft 5 Stunden.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Die größte Leistung braucht …', 'Die Leistung berechnet man, indem …']],
    2: [['Erkläre mit zwei deiner Geräte, warum die Spannung allein nichts über die Leistung aussagt.', 'Reicht die Spannung, um die Leistung zu kennen? Nimm 2 Geräte als Beispiel.'], []],
    3: [['Eine LED-Lampe mit 8 W leuchtet etwa so hell wie eine Glühlampe mit 60 W. Erkläre, was in der Glühlampe mit dem Rest der Energie passiert, und bewerte beide Lampen.', 'Eine LED-Lampe hat 8 W. Eine Glühlampe hat 60 W. Beide sind gleich hell. Wo bleibt bei der Glühlampe die Energie? Welche Lampe ist besser?'], []],
  },
  hilfen: {
    aufbauen: [['Eine Energiequelle treibt den Strom an. Er fließt durch das Amperemeter und das Gerät. Das Voltmeter liegt neben dem Gerät.', 'Eine Quelle liefert den Strom. Er fließt durch das Amperemeter. Das Voltmeter liegt neben dem Gerät.']],
    messen: [['Wähle ein Gerät, lies Spannung und Stromstärke ab und trage beide Werte ein. Miss alle fünf Geräte.', 'Wähle ein Gerät. Lies Volt und Ampere ab. Schreibe beide Zahlen auf. Miss alle 5 Geräte.'], ['Das Netzgerät ist für jedes Gerät auf die richtige Spannung eingestellt. Sie steht auch auf dem Gerät.', 'Das Netzgerät stellt für jedes Gerät die richtige Spannung ein.']],
    auswerten: [['Die Leistung ist P = U · I. Volt mal Ampere ergibt Watt.', 'Rechne: Volt mal Ampere. Das Ergebnis hat die Einheit Watt.']],
  },
  glossar: [
    ['Leistung', ['Gibt an, wie viel Energie ein Gerät in jeder Sekunde umwandelt. Einheit Watt (W).', 'So viel Energie braucht ein Gerät in einer Sekunde. Man misst sie in Watt (W).'], '<path d="M54 6L30 34h16l-6 20 26-30H50z" fill="#ffc400"/>'],
    ['Nennspannung', ['Die Spannung, für die ein Gerät gebaut ist. Sie steht auf dem Gerät.', 'Diese Spannung braucht das Gerät. Sie steht auf dem Gerät.'], '<path d="M14 14h72v32H14z" fill="#fff"/><path d="M26 24l6 14 6-14M50 24v14M62 24v14M74 24v14"/>'],
    GLOSSAR.volt, GLOSSAR.ampere,
  ],
  mappe: {
    weg: ['Ich habe fünf Geräte mit ihrer Nennspannung betrieben, Spannung und Stromstärke gemessen und daraus die Leistung berechnet.', 'Ich habe 5 Geräte angeschlossen. Ich habe Volt und Ampere gemessen. Dann habe ich die Leistung berechnet.'],
    echt: ['Wir haben mehrere Geräte mit ihrer Nennspannung betrieben, Spannung und Stromstärke gemessen und daraus die Leistung berechnet.', 'Wir haben mehrere Geräte angeschlossen. Wir haben Volt und Ampere gemessen. Dann haben wir die Leistung berechnet.'],
    merke: ['Die elektrische Leistung ist Spannung mal Stromstärke: P = U · I. Sie wird in Watt (W) angegeben. Erst beide Größen zusammen zeigen, wie viel Leistung ein Gerät braucht.', 'Leistung ist Spannung mal Stromstärke: P = U · I. Die Einheit ist Watt (W). Du brauchst immer beide Zahlen.'],
  },

  kamera: { schraeg: [-0.1, 0.84, 15.4], oben: [0, 0.08, 15], vorn: [0, 1.2, 14.5], ziel: [-0.1, 0.4, -0.5] },
  szene(k) {
    const { T } = k;
    k.tisch(13.4, 8.6);
    k.platz('quelle', QUELLE); k.platz('reihe', A_ORT); k.platz('parallel', V_ORT);
    const netz = netzgeraet(k, k.teil('netz')), ampere = multimeter(k, k.teil('ampere'), 'A', 'Amperemeter'), volt = multimeter(k, k.teil('volt'), 'V', 'Voltmeter');
    thermometer(k, k.teil('thermo'));
    // Anschlussplatte mit zwei Klemmen, darauf das gewählte Gerät
    rund(k, 4, 2, 0.14, 0.12, 0xf4f6fb, [PX, 0.07, PZ], k.szene).rotation.x = -Math.PI / 2;
    klemme(k, [PX - 1.7, 0.12, PZ + 0.3], ROT); klemme(k, [PX + 1.7, 0.12, PZ + 0.3], SCHWARZ);
    const m = Object.fromEntries(Object.keys(GERAET).map(id => [id, k.gruppe([PX, 0.14, PZ])]));
    const metall = k.mat(0xc9ced6, { metalness: 0.5, roughness: 0.35 });
    // zwei Anschlussdrähte vom Gerät zu den Klemmen
    const draehte = (g, x, y, z = 0) => { for (const s of [-1, 1]) k.kabel([[s * x, y, z], [s * (x + 0.25), 0.08, z + 0.1], [s * 1.35, 0.06, 0.25], [s * 1.68, 0.2, 0.3]], s < 0 ? ROT : SCHWARZ, 0.035, g); };
    // Glühlampe in Fassung
    k.zylinder(0.55, 0.16, 0x2b3038, [0, 0.08, 0], m.lampe); const birne = k.lampe([0, 0.12, 0], m.lampe, 1.15); draehte(m.lampe, 0.5, 0.12);
    // LED-Leiste: Aluminiumprofil mit sechs LEDs
    rund(k, 2.1, 0.5, 0.16, 0.06, metall, [0, 0.36, 0], m.led).rotation.x = -0.9; for (const x of [-0.8, 0.8]) k.box(0.1, 0.3, 0.4, 0x2b3038, [x, 0.15, -0.05], m.led);
    const ledMat = k.mat(0xffffff, { emissive: 0xfff4c8, emissiveIntensity: 0 });
    for (let i = 0; i < 6; i++) { const o = k.kugel(0.13, ledMat, [-0.8 + i * 0.32, 0.41, 0.08], m.led); o.scale.set(1, 0.7, 1); }
    draehte(m.led, 0.95, 0.3);
    // Motor mit Luftschraube
    k.box(0.9, 0.18, 0.9, 0x2b3038, [0, 0.09, -0.3], m.motor); k.box(0.3, 0.45, 0.3, 0x2b3038, [0, 0.35, -0.35], m.motor);
    const kopf = k.gruppe([0, 0.85, -0.3], m.motor); kopf.rotation.x = -0.45;
    k.zylinder(0.4, 0.9, metall, [0, 0, -0.1], kopf, { liegend: 'z' }); k.zylinder(0.3, 0.1, 0x2b3038, [0, 0, 0.38], kopf, { liegend: 'z' });
    k.zylinder(0.04, 0.4, 0x888888, [0, 0, 0.5], kopf, { liegend: 'z' }); k.zylinder(0.1, 0.14, ROT, [0, 0, 0.68], kopf, { liegend: 'z' });
    for (let i = 0; i < 3; i++) { const b = k.gruppe([0, 0, 0.68], kopf); b.rotation.z = i * 2 * Math.PI / 3 + 0.3; const f = k.kugel(0.2, 0x1746d1, [0, 0.33, 0], b); f.scale.set(0.65, 1.35, 0.12); f.rotation.y = 0.5; }
    const dreht = new T.Mesh(new T.CircleGeometry(0.62, 40), new T.MeshBasicMaterial({ color: 0x7f9fe8, transparent: true, opacity: 0.4, side: T.DoubleSide })); dreht.position.set(0, 0, 0.74); kopf.add(dreht);
    draehte(m.motor, 0.45, 0.12, -0.2);
    // Summer: schwarze Dose mit Schallöffnung
    k.zylinder(0.62, 0.55, 0x1c1f26, [0, 0.28, 0], m.summer); k.zylinder(0.5, 0.04, 0x2f3540, [0, 0.57, 0], m.summer); k.zylinder(0.13, 0.02, 0x000000, [0, 0.6, 0], m.summer);
    const plus = k.tafel(0.4, 0.16, (s, w, h) => { s.fillStyle = '#1c1f26'; s.fillRect(0, 0, w, h); s.fillStyle = '#fff'; s.font = `bold 20px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText('12 V', w / 2, h / 2 + 1); }, [0, 0.3, 0.63], m.summer); plus.neu();
    const schall = [0.35, 0.55, 0.75].map((r, i) => { const o = new T.Mesh(new T.TorusGeometry(r, 0.03, 8, 32, Math.PI * 0.6), k.mat(0x1746d1)); o.position.set(0, 0.62 + i * 0.03, 0); o.rotation.z = Math.PI * 0.2; m.summer.add(o); return o; });
    draehte(m.summer, 0.6, 0.12);
    // Heizfolie: Folie mit schlangenförmiger Leiterbahn auf einer Keramikfliese
    rund(k, 2.1, 1.5, 0.12, 0.05, 0xd9dde3, [0, 0.06, -0.1], m.heiz).rotation.x = -Math.PI / 2;
    k.tafel(1.8, 1.2, (s, w, h) => {
      s.fillStyle = '#e08a1e'; s.fillRect(0, 0, w, h); s.strokeStyle = '#7a3d08'; s.lineWidth = h * 0.045; s.lineJoin = 'round'; s.beginPath(); s.moveTo(w * 0.06, h * 0.94);
      for (let i = 0; i < 8; i++) { const x = w * (0.06 + i * 0.11); s.lineTo(x, i % 2 ? h * 0.9 : h * 0.1); s.lineTo(x + w * 0.11, i % 2 ? h * 0.9 : h * 0.1); }
      s.lineTo(w * 0.94, h * 0.94); s.stroke();
    }, [0, 0.135, -0.1], m.heiz, { liegt: true }).neu();
    draehte(m.heiz, 0.86, 0.17, 0.42);
    const schild = k.schild('', [PX, 1.9, PZ - 0.2], { hoehe: 0.42 });
    // Kabel
    const l = [PX - 1.7, 0.45, PZ + 0.3], r = [PX + 1.7, 0.45, PZ + 0.3];
    const zurueck = weg(k, [r, [5.2, 0.12, -0.6], [5.7, 0.07, -1.6], [5.5, 0.07, -3.2], [4, 0.07, -3.7], [-2.5, 0.07, -3.8], [-5.5, 0.07, -3.7], [-6.35, 0.07, -3], [-6.35, 0.07, -1.7], [-5.85, 0.07, -0.8], ...heraus(QUELLE, -1).reverse()], SCHWARZ);
    const hin = weg(k, [...heraus(QUELLE, 1), [-3.3, 0.07, -0.75], ...heraus(A_ORT, -1).reverse()], ROT), weiter = weg(k, [...heraus(A_ORT, 1), [-0.3, 0.07, -0.75], [0.7, 0.09, -0.45], l], ROT);
    const mess = [-1, 1].map(s => weg(k, [...heraus(V_ORT, s), [PX + s * 1.25, 0.07, 3.4], [PX + s * 1.75, 0.07, 2.2], [PX + s * 2, 0.07, 0.7], [PX + s * 1.95, 0.25, 0], s < 0 ? l : r], GRUEN));
    return z => {
      const g = GERAET[z.e.geraet], p = z.plaetze, da = t => ['netz', 'ampere', 'volt'].includes(t), an = !!z.r;
      zurueck.visible = da(p.quelle); hin.visible = da(p.quelle) && da(p.reihe); weiter.visible = da(p.reihe); for (const o of mess) o.visible = da(p.parallel);
      for (const id in m) m[id].visible = id === z.e.geraet;
      schild.text(`${g.name}, ${g.U} V`);
      schild.position.y = { lampe: 2.2, led: 1.35, motor: 2.25, summer: 1.95, heiz: 1.2 }[z.e.geraet];
      birne.hell(an && z.e.geraet === 'lampe' ? 0.9 : 0); ledMat.emissiveIntensity = an ? 1 : 0; dreht.visible = an; for (const o of schall) o.visible = an;
      netz.zeige(an ? `${zahl(z.r.U)} V` : '– V'); volt.zeige(an ? `${zahl(z.r.U)} V` : '– V'); ampere.zeige(an ? `${zahl(z.r.I, 3)} A` : '– A');
    };
  },
  plan(z) {
    const p = z.plaetze, T = { volt: 'volt', ampere: 'ampere', netz: 'batterie' }, g = GERAET[z.e.geraet], werte = z.r && !z.skizze, id = z.e.geraet;
    let s = zug('M260 60H100V110M100 190V240H240M320 240H480V60H340M190 240V325H240M320 325H370V240') + punkt(190, 240) + punkt(370, 240);
    s += zeichen(p.quelle, T, 300, 60) + zeichen(p.reihe, T, 100, 150, { senkrecht: true }) + zeichen(p.parallel, T, 280, 325);
    if (p.quelle === 'netz') s += text(300, 26, werte ? `Netzgerät, ${zahl(z.r.U)} V` : 'Netzgerät', KLEIN) + text(274, 52, '+') + text(328, 52, '−');
    s += id === 'led' ? LED(280, 240) : id === 'summer' ? SUMMER(280, 240) : zeichen('g', { g: { lampe: 'lampe', motor: 'motor', heiz: 'widerstand' }[id] }, 280, 240);
    s += text(280, 196, `${g.name}, ${g.U} V`);
    if (werte) s += text(130, 156, `I = ${zahl(z.r.I, 3)} A`, { ...KLEIN, 'text-anchor': 'start' }) + text(280, 368, `U = ${zahl(z.r.U)} V`, KLEIN);
    return s;
  },
  status: z => { const g = GERAET[z.e.geraet]; return [`${g.name} an ${g.U} V. Lies Spannung und Stromstärke ab.`, `${g.name}: ${g.U} V. Lies beide Geräte ab.`]; },

  echt: {
    messen: { mindest: 3 },
    rechenauftrag: ['Berechne für jedes Gerät die Leistung P = U · I.', 'Rechne für jedes Gerät: Volt mal Ampere.'],
  },
  unterlagen: {
    material: [{ ...NETZ, hinweis: 'Gleichspannung (DC), 0 bis 12 V, mindestens 1,5 A' },
      { id: 'volt', name: 'Multimeter als Voltmeter', anzahl: 1, hinweis: 'Gleichspannung (DC), Messbereich 20 V' },
      { id: 'ampere', name: 'Multimeter als Amperemeter', anzahl: 1, hinweis: 'Gleichstrom (DC), Messbereich 10 A' },
      { id: 'lampe', name: 'Glühlampe mit Fassung, 6 V / 2,4 W', anzahl: 1 }, { id: 'led', name: 'LED-Leiste für 12 V', anzahl: 1, hinweis: 'mit eingebautem Vorwiderstand' }, { id: 'motor', name: 'Gleichstrommotor 6 V mit weicher Luftschraube', anzahl: 1 },
      { id: 'summer', name: 'Summer 12 V', anzahl: 1 }, { id: 'heiz', name: 'Heizfolie 5 V, etwa 5 W', anzahl: 1, hinweis: 'auf einer Fliese, höchstens handwarm bis 50 °C' }, { id: 'kabel', name: 'Kabel', anzahl: 5 }],
    sicherheit: [...SICHER_NETZ,
      ['Stellt für jedes Gerät höchstens die Spannung ein, die darauf steht. Dreht vor jedem Wechsel auf 0.', 'Nicht mehr Volt, als auf dem Gerät steht. Vor jedem Wechsel: Regler auf 0.'],
      ['Glühlampe und Heizfolie werden heiß. Fasst sie nicht an und legt nichts darauf.', 'Glühlampe und Heizfolie werden heiß. Nicht anfassen! Nichts darauf legen!'],
      ['Haltet Finger und Haare von der Luftschraube fern.', 'Finger und Haare weg von der Luftschraube.']],
    aufbauten: [{ auftrag: ['Baut eine Schaltung, mit der ihr an jedem Gerät Spannung und Stromstärke gleichzeitig messt.', 'Baut den Stromkreis. Messt an jedem Gerät Volt und Ampere.'], schritte: [
      ['Schaltet das Netzgerät aus und dreht den Regler auf 0.', 'Netzgerät aus. Regler auf 0.'],
      ['Baut den Stromkreis: Pluspol, Amperemeter, Gerät, Minuspol. Achtet bei LED-Leiste und Summer auf Plus und Minus.', 'Baut den Kreis: Plus, Amperemeter, Gerät, Minus. Bei LED-Leiste und Summer: Plus an Plus!'],
      ['Schließt das Voltmeter mit zwei Kabeln an beide Seiten des Geräts an.', 'Dann das Voltmeter: 2 Kabel an die 2 Seiten vom Gerät.'],
      ['Stellt das Voltmeter auf 20 V und das Amperemeter auf 10 A Gleichstrom. Beim Amperemeter steckt ihr die Kabel in COM und 10 A.', 'Voltmeter: 20 V. Amperemeter: 10 A. Beim Amperemeter: Kabel in COM und 10 A.'],
      ['Lasst den Aufbau prüfen. Schaltet erst dann das Netzgerät ein.', 'Zeigt den Aufbau eurer Lehrkraft. Dann Netzgerät an.'],
    ] }],
    durchfuehrung: [
      ['Dreht langsam bis zur Spannung, die auf dem Gerät steht. Lest U und I ab und tragt sie sofort ein.', 'Dreht langsam hoch. Stoppt bei der Zahl auf dem Gerät. Schreibt U und I auf.'],
      ['Dreht auf 0, schaltet das Netzgerät aus und schließt das nächste Gerät an.', 'Regler auf 0. Netzgerät aus. Nächstes Gerät anschließen.'],
      ['Schreibt die Stromstärke in Ampere auf: 250 mA sind 0,25 A.', 'Schreibt Ampere auf, nicht mA. 250 mA sind 0,25 A.'],
    ],
    fehler: [FEHLER_NULL, FEHLER_AMPERE, FEHLER_MINUS, [['Summer oder LED-Leiste bleibt aus.', 'Summer oder LED-Leiste geht nicht.'], ['Plus und Minus sind vertauscht. Netzgerät ausschalten und die Kabel am Gerät tauschen.', 'Netzgerät aus. Tauscht die 2 Kabel am Gerät.']]],
    lehrkraft: {
      vorbereitung: ['Alle Geräte vorab an ihrer Nennspannung testen und die Nennspannung gut lesbar aufkleben. Mehr als 12 V sind nicht nötig.', 'Heizfolie nur mit Nennspannung auf einer Fliese betreiben und die Temperatur vorher messen. Ersatz: Widerstand 4,7 Ω mit mindestens 10 W Belastbarkeit, er wird aber deutlich heißer.', 'Der Summer braucht nur etwa 20 mA. Im Messbereich 10 A ist das ungenau, besser 200 mA. Dafür muss umgesteckt werden, danach unbedingt zurück auf 10 A.', 'Es gehen auch andere Kleingeräte bis 12 V. Im Protokoll wählen die Gruppen dann das ähnlichste Gerät aus.'],
      tabelle: { kopf: ['Gerät', 'U', 'I', 'P'], zeilen: Object.values(GERAET).map(g => [g.name, `${g.U} V`, `${zahl(g.I, 2)} A`, `${zahl(g.U * g.I)} W`]) },
      erwartung: ['Die Heizfolie hat mit etwa 5 W die größte Leistung, obwohl ihre Spannung am kleinsten ist. Der Summer hat bei 12 V die kleinste.', 'Die Werte in der Tabelle sind Annahmen der Simulation. Dort streuen die Stromstärken je nach Startcode um bis zu 8 %. Eure Geräte weichen ab.', 'Der Motor braucht beim Anlaufen und unter Last mehr Strom. Erst ablesen, wenn die Anzeige ruhig ist.'],
      typisch: ['Hohe Spannung wird mit großer Leistung gleichgesetzt.', 'mA werden nicht in A umgerechnet: P ist dann um den Faktor 1000 zu groß.', 'Leistung und Energie werden verwechselt.'],
    },
  },
};
