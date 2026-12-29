// Windrad: Ventilator, Modellrotor (Durchmesser 12 cm) mit kleinem Generator und Widerstand 50 Ω.
// P = g · ½ · ρ · A · v³ mit ρ = 1,2 kg/m³ und A = π · (0,06 m)². Gesamtwirkungsgrad g = 3,5 bis 5 % (kleines Modell mit kleinem Generator, weit unter der Betz-Grenze 59 %).
// Vereinfachungen: g hängt nicht von v ab (dazu müsste der Widerstand jeweils angepasst werden), das Windrad läuft schon bei 2 m/s an, kein Störwind aus dem Raum.
// U = √(P · R), I = U / R. Die Drehung ist in Zeitlupe gezeigt, aber proportional zur Windgeschwindigkeit. Am Ende halten die Messgeräte die Werte fest (HOLD).
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { HOLZ, MULTI, buchse, draht2d, fallenOhne, leer, messer2d, multimeter, rundplatte, vorn, zahl } from '../generator/geraete.js';

const RHO = 1.2, FLAECHE = Math.PI * 0.06 ** 2, R = 50;
const an = (z, wert) => (z.r && z.zeit > 0 ? wert : 0);

export default {
  titel: 'Windrad',
  frage: ['Wie hängt die elektrische Leistung eines Windrads von der Windgeschwindigkeit ab?', 'Der Wind ist schwach oder stark. Was macht die Leistung vom Windrad?'],
  parameter: zufall => ({ g: zufall(0.035, 0.05, 0.001) }),
  regler: [{ id: 'v', name: ['Windgeschwindigkeit', 'Geschwindigkeit vom Wind'], einheit: 'm/s', min: 2, max: 8, schritt: 0.5, start: 3 }],
  rechne(e, p, zeit) {
    const P = p.g * 0.5 * RHO * FLAECHE * e.v ** 3; // W
    return { U: Math.round(100 * Math.sqrt(P * R)) / 100, I: Math.round(1e4 * Math.sqrt(P / R)) / 10, winkel: 2 * Math.PI * e.v * 0.22 * zeit, zeit };
  },
  lauf: { ende: () => 4, tempo: 1, knopf: ['Ventilator einschalten', 'Ventilator an'] },

  vermutung: {
    frage: ['Der Wind weht doppelt so schnell. Was passiert mit der Leistung des Windrads?', 'Der Wind ist doppelt so schnell. Was macht die Leistung?'],
    antworten: [['gleich', ['Sie bleibt gleich', 'Sie bleibt gleich.']], ['doppelt', ['Sie wird doppelt so groß', 'Sie wird doppelt so groß.']], ['mehr', ['Sie wird viel mehr als doppelt so groß', 'Sie wird viel mehr als doppelt so groß.']]],
  },
  aufbau: {
    plaetze: [
      { id: 'wind', name: ['Hinten links: Hier entsteht der Wind', 'Hinten links: Hier kommt der Wind her'] }, { id: 'mast', name: ['Oben auf dem Mast', 'Oben auf dem Mast'] },
      { id: 'brett', name: ['Vorne rechts: Hier wird die Energie genutzt', 'Vorne rechts: Hier wird die Energie genutzt'] }, { id: 'mess', name: ['Hinten rechts: Hier wird gemessen', 'Hinten rechts: Hier misst du'] },
    ],
    teile: [
      { id: 'last', name: ['Widerstand', 'Widerstand'] }, { id: 'rotor', name: ['Rotor mit Generator', 'Rotor mit Generator'] }, { id: 'messer', name: ['Voltmeter und Amperemeter', 'Voltmeter und Amperemeter'] },
      { id: 'ventilator', name: ['Ventilator mit Schutzgitter', 'Ventilator mit Gitter'] }, { id: 'pappe', name: ['Runde Pappscheibe', 'Runde Scheibe aus Pappe'], ab: 2 },
    ],
    loesung: { wind: 'ventilator', mast: 'rotor', brett: 'last', mess: 'messer' },
    fehler: p => (p.mast === 'pappe' ? ['Eine flache Scheibe wird vom Wind nur weggedrückt. Sie dreht sich nicht.', 'Der Wind drückt nur gegen die Scheibe. Sie dreht sich nicht.'] : null),
  },
  messen: {
    x: 'v',
    groessen: [
      { id: 'v', aus: 'regler', name: ['Windgeschwindigkeit', 'Geschwindigkeit vom Wind'], kopf: 'v in m/s', stellen: 1, grenzen: [0.5, 15] },
      { id: 'U', aus: 'ablesen', name: ['Spannung', 'Spannung'], kopf: 'U in V', stellen: 2, toleranz: 0.02, grenzen: [0.01, 12] },
      { id: 'I', aus: 'ablesen', name: ['Stromstärke', 'Strom'], kopf: 'I in mA', stellen: 1, toleranz: 0.2, grenzen: [0.1, 1000] },
      { id: 'P', aus: 'rechnen', name: ['Leistung', 'Leistung'], kopf: 'P in mW', stellen: 1, berechne: w => w.U * w.I },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [3, 7], vorschlag: [2, 4, 6, 8], probe: [2, 3, 4, 5, 6, 8].map(v => ({ v })),
    ziele: werte => [[!!paar(werte), ['Eine Windgeschwindigkeit und dazu die doppelte, zum Beispiel 3 m/s und 6 m/s', 'Eine Geschwindigkeit und die doppelte. Zum Beispiel: 3 und 6 m/s']]],
    anzeigen: z => [{ art: 'digital', name: ['Voltmeter', 'Voltmeter'], wert: an(z, z.r.U), stellen: 2, einheit: 'V' }, { art: 'digital', name: ['Amperemeter', 'Amperemeter'], wert: an(z, z.r.I), stellen: 1, einheit: 'mA' }],
  },
  auswerten: {
    diagramm: { x: 'v', y: 'P', rechts: werte => achse(Math.max(8, ...werte.map(w => w.v)), 'v in m/s'), oben: werte => achse(Math.max(...werte.map(w => w.P)), 'P in mW'), linie: 'kurve' },
    rechnungen(werte) {
      const w = werte.at(-1), [a, b] = paar(werte) || [werte[0], w], mal = b.P / a.P, tolP = { rel: 0.02 }, tol = { rel: 0.06 }, E = w.P / 1000 * 60;
      const v = q => zahl(q.v), pa = zahl(a.P), pb = zahl(b.P);
      return [
        { id: 'P', name: [`Leistung bei ${v(w)} m/s: P = U · I (V mal mA ergibt mW)`, `Leistung bei ${v(w)} m/s: Rechne U mal I. Das Ergebnis ist in mW.`], einheit: 'mW', wert: w.P, toleranz: tolP,
          ansatz: { 1: [`P = ${zahl(w.U, 2)} V · ${zahl(w.I)} mA`, `Rechne: ${zahl(w.U, 2)} · ${zahl(w.I)}`], 2: [`U = ${zahl(w.U, 2)} V, I = ${zahl(w.I)} mA`, `U: ${zahl(w.U, 2)} V. I: ${zahl(w.I)} mA.`], 3: ['Nimm die Werte aus deiner Tabelle.', 'Nimm die Werte aus deiner Tabelle.'] },
          fallen: fallenOhne(w.P, tolP, [[w.I / w.U, ['Du hast geteilt. Leistung ist Spannung mal Stromstärke.', 'Nicht geteilt, sondern mal.']], [w.U / w.I, ['Du hast geteilt. Leistung ist Spannung mal Stromstärke.', 'Nicht geteilt, sondern mal.']], [w.U + w.I, ['Du hast addiert. Leistung ist Spannung mal Stromstärke.', 'Nicht plus, sondern mal.']]]) },
        { id: 'mal', name: [`Wie viel Mal so groß ist die Leistung bei ${v(b)} m/s wie bei ${v(a)} m/s?`, `Wie viel Mal so groß ist die Leistung bei ${v(b)} m/s wie bei ${v(a)} m/s?`], einheit: 'Mal', wert: mal, toleranz: tol,
          ansatz: { 1: [`${pb} mW : ${pa} mW`, `Rechne: ${pb} : ${pa}`], 2: ['Teile die große Leistung durch die kleine.', 'Teile: große Leistung durch kleine Leistung.'], 3: ['Vergleiche die beiden Leistungen.', 'Vergleiche die 2 Leistungen.'] },
          fallen: fallenOhne(mal, tol, [[1 / mal, ['Du hast falsch herum geteilt. Die größere Leistung kommt zuerst.', 'Falsch herum! Die große Leistung kommt zuerst.']], [b.U / a.U, ['Das ist der Vergleich der Spannungen. Nimm die Leistungen.', 'Nimm die Leistung. Nicht die Spannung.']], [b.v / a.v, ['Das ist der Vergleich der Windgeschwindigkeiten. Nimm die Leistungen.', 'Nimm die Leistung. Nicht die Geschwindigkeit.']]]) },
        { id: 'E', ab: 3, name: [`Wie viel elektrische Energie liefert das Windrad bei ${v(w)} m/s in 60 Sekunden? E = P · t`, `Der Wind hat ${v(w)} m/s. Wie viel Energie liefert das Windrad in 60 Sekunden? E = P · t`], einheit: 'J', wert: E, toleranz: { rel: 0.03 }, ansatz: ['1000 mW = 1 W, 1 W · 1 s = 1 J', '1000 mW sind 1 W. 1 W mal 1 s ist 1 J.'],
          fallen: fallenOhne(E, { rel: 0.03 }, [[E * 1000, ['Du hast mW eingesetzt. Rechne die Leistung zuerst in W um.', 'Rechne zuerst mW in W um.']], [E / 60, ['Du hast die Zeit vergessen oder 1 Sekunde eingesetzt.', 'Nimm noch mal 60 Sekunden.']], [E / 3600, ['Du hast durch die Zeit geteilt. Energie ist Leistung mal Zeit.', 'Nicht geteilt, sondern mal 60.']]]) },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Der Wind weht doppelt so schnell. Was gilt ungefähr für die Leistung?', 'Der Wind ist doppelt so schnell. Was macht die Leistung?'], r: 'acht', t: ['Schau auf dein Ergebnis beim Vergleich der beiden Leistungen.', 'Schau auf deine Rechnung: Wie viel Mal so groß?'], a: [['zwei', ['Sie wird etwa 2 Mal so groß', 'Sie ist etwa 2 Mal so groß.']], ['vier', ['Sie wird etwa 4 Mal so groß', 'Sie ist etwa 4 Mal so groß.']], ['acht', ['Sie wird etwa 8 Mal so groß', 'Sie ist etwa 8 Mal so groß.']]] },
    { id: 'd2', f: ['Welche Energieumwandlung findet im Windrad statt?', 'Was macht das Windrad mit der Energie?'], r: 'wind', t: ['Was bewegt den Rotor, und was messen Voltmeter und Amperemeter?', 'Was dreht den Rotor? Was kommt aus den Kabeln?'], a: [['wind', ['Bewegungsenergie der Luft wird in elektrische Energie umgewandelt', 'Aus der Bewegung der Luft wird elektrische Energie.']], ['waerme', ['Wärme der Luft wird in elektrische Energie umgewandelt', 'Aus der Wärme der Luft wird elektrische Energie.']], ['umgekehrt', ['Elektrische Energie wird in Bewegungsenergie der Luft umgewandelt', 'Aus elektrischer Energie wird Wind.']]] },
    { id: 'd3', f: ['Warum kann ein Windrad nicht die ganze Energie des Windes nutzen?', 'Das Windrad nutzt nicht die ganze Energie vom Wind. Warum?'], r: 'weiter', t: ['Was würde mit der Luft hinter dem Rotor passieren, wenn sie gar keine Bewegungsenergie mehr hätte?', 'Die Luft hinter dem Rotor muss weg. Was braucht sie dafür?'], a: [['leer', ['Weil die Luft keine Energie hat', 'Die Luft hat keine Energie.']], ['weiter', ['Weil die Luft hinter dem Rotor weiterströmen muss und Energie behält', 'Die Luft muss hinter dem Rotor weiter fließen. Sie behält Energie.']], ['schnell', ['Weil das Windrad schneller ist als der Wind', 'Das Windrad ist schneller als der Wind.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je stärker der Wind weht, …', 'Bei doppelter Windgeschwindigkeit …']],
    2: [['Erkläre, warum Windräder oft auf hohen Türmen an der Küste oder im Meer stehen.', 'Windräder stehen oft am Meer. Sie sind sehr hoch. Warum?'], []],
    3: [['Ein Windrad liefert bei 6 m/s eine Leistung von 500 kW. Schätze die Leistung bei 12 m/s und bei 3 m/s ab und begründe.', 'Bei 6 m/s liefert ein Windrad 500 kW. Wie viel ist es bei 12 m/s? Wie viel bei 3 m/s? Begründe.'], []],
  },
  hilfen: {
    aufbauen: [['Verfolge den Weg der Energie: Der Wind dreht den Rotor, der Generator treibt einen Strom durch den Widerstand.', 'Der Wind dreht den Rotor. Der Generator macht Strom. Der Strom fließt durch den Widerstand.'], ['Die Messgeräte stehen rechts und werden an den Stromkreis angeschlossen.', 'Die Messgeräte stehen rechts.']],
    messen: [['Stelle die Windgeschwindigkeit ein, schalte den Ventilator ein und lies danach beide Messgeräte ab.', 'Stelle den Wind ein. Ventilator an. Lies dann beide Messgeräte ab.'], ['Am Ende steht „HOLD“ in den Anzeigen. Die Messgeräte halten dann die Werte fest.', '„HOLD“ heißt: Das Messgerät merkt sich den Wert.']],
    auswerten: [['P = U · I. Nimmst du V mal mA, kommt mW heraus.', 'Rechne U mal I. Das Ergebnis ist in mW.'], ['Teile für den Vergleich die größere Leistung durch die kleinere.', 'Teile: große Leistung durch kleine Leistung.']],
  },
  glossar: [
    ['Rotor', ['Der Teil des Windrads mit den Flügeln, der sich dreht.', 'Der Teil mit den Flügeln. Er dreht sich.'], '<path d="M50 30Q42 16 48 2q8 12 2 28zM50 30q16-2 26 12-16 0-26-12zM50 30q-8 14-24 16 6-14 24-16z" fill="#fff"/><circle cx="50" cy="30" r="4" fill="#ffc400"/>'],
    ['Leistung', ['Energie, die in einer Sekunde umgewandelt wird. P = U · I, Einheit Watt (W).', 'So viel Energie in 1 Sekunde. P = U · I. Einheit: Watt (W).'], '<path d="M56 4L30 34h16l-6 22 28-32H52z" fill="#ffc400"/>'],
    ['mW', ['Milliwatt, ein Tausendstel Watt: 1000 mW = 1 W.', 'Einheit für kleine Leistung. 1000 mW sind 1 W.'], '<path d="M20 16l8 28 8-22 8 22 8-28M62 44V26q8-8 10 0v18"/>'],
    ['Generator', ['Gerät, das aus Bewegung elektrische Energie macht.', 'Er dreht sich. Dann gibt es elektrische Energie.'], '<circle cx="50" cy="30" r="22"/><path d="M42 40V20l16 20V20"/>'],
  ],
  mappe: {
    weg: ['Ich habe ein Modellwindrad mit verschieden starkem Wind angetrieben, Spannung und Stromstärke gemessen und daraus die Leistung berechnet.', 'Ich habe ein kleines Windrad mit Wind gedreht: schwach und stark. Ich habe Spannung und Strom gemessen. Dann habe ich die Leistung berechnet.'],
    echt: ['Wir haben ein Modellwindrad mit verschieden starkem Wind angetrieben, Spannung und Stromstärke gemessen und daraus die Leistung berechnet.', 'Wir haben ein kleines Windrad mit Wind gedreht: schwach und stark. Wir haben Spannung und Strom gemessen. Dann haben wir die Leistung berechnet.'],
    merke: ['Ein Windrad wandelt Bewegungsenergie der Luft in elektrische Energie um. Seine Leistung steigt mit der dritten Potenz der Windgeschwindigkeit: Doppelte Windgeschwindigkeit ergibt etwa die achtfache Leistung.', 'Ein Windrad macht aus Wind elektrische Energie. Doppelt so schneller Wind heißt: etwa 8 Mal so viel Leistung.'],
  },
  kamera: { schraeg: [0.02, 1.08, 15.2], vorn: [0.1, 1.4, 14.5], ziel: [-0.1, 1.2, 0.2] },
  szene(k) {
    k.tisch(13.8, 7.6);
    const { T } = k, NABE = 2.1, FX = -4.7, FZ = -1.9, WX = -1.5, WZ = 0.3, DREH = -Math.atan2(WZ - FZ, WX - FX), MX = 3.5, MZ = -0.7, BX = 3.3, BZ = 2.2, grau = k.mat(0xeef1f6, { roughness: 0.4 });
    const RI = [Math.cos(DREH), -Math.sin(DREH)]; // Windrichtung (x, z)
    // Mast mit Fußplatte und Klemmen
    k.zylinder(0.75, 0.16, 0x9aa2ab, [WX, 0.08, WZ]); k.zylinder(0.15, NABE - 0.25, grau, [WX, (NABE - 0.25) / 2, WZ], undefined, { r2: 0.09 });
    k.box(0.9, 0.34, 0.24, 0x2b3550, [WX, 0.33, WZ + 0.55]); buchse(k, [WX - 0.24, 0.33, WZ + 0.68], undefined, 0x1746d1); buchse(k, [WX + 0.24, 0.33, WZ + 0.68], undefined, 0xc01530);
    k.platz('wind', [FX, 0, FZ], { dreh: DREH }); k.platz('mast', [WX, NABE - 0.25, WZ], { dreh: DREH, marke: 0.7 }); k.platz('brett', [BX, 0, BZ], { marke: 0.8 }); k.platz('mess', [MX, 0, MZ]);

    /** Flügel mit gewölbtem, verwundenem Profil entlang +y, von y = von bis bis */
    const fluegel = (von, bis, tiefe, winkelInnen, winkelAussen, farbe, wohin) => {
      const pos = [], idx = [], n = 14, m = 12;
      for (let i = 0; i <= n; i++) {
        const t = i / n, y = von + (bis - von) * t, w = winkelInnen + (winkelAussen - winkelInnen) * t, c = tiefe * (t < 0.12 ? 0.45 + 0.55 * t / 0.12 : 1 - 0.62 * (t - 0.12) / 0.88) * (t > 0.94 ? 0.75 : 1);
        for (let j = 0; j < m; j++) { const a = 2 * Math.PI * j / m, u = Math.cos(a) * 0.5 * c + c * 0.12, d = Math.sin(a) * c * 0.09 * (1 + 0.5 * Math.cos(a)); pos.push(d * Math.cos(w) - u * Math.sin(w), y, d * Math.sin(w) + u * Math.cos(w)); }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, a + m, b, b, a + m, b + m); }
      const mitte = pos.length / 3; pos.push(0, bis + 0.02, 0); for (let j = 0; j < m; j++) idx.push(n * m + j, mitte, n * m + (j + 1) % m);
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const o = new T.Mesh(g, k.mat(farbe, { side: T.DoubleSide, roughness: 0.35 })); wohin.add(o);
      return o;
    };
    // Rotor mit Generatorgondel. Die Achse liegt in Windrichtung (+x), der Rotor schaut dem Wind entgegen.
    const rotorteil = k.teil('rotor');
    const gondel = k.kugel(0.24, grau, [0.18, 0.25, 0], rotorteil); gondel.scale.set(2, 1, 1);
    k.zylinder(0.05, 0.4, 0x6d757e, [-0.38, 0.25, 0], rotorteil, { liegend: 'x' });
    const rotor = k.gruppe([-0.52, 0.25, 0], rotorteil); k.zylinder(0.17, 0.2, 0xffc400, [0.02, 0, 0], rotor, { liegend: 'x' }); k.kugel(0.17, 0xffc400, [-0.08, 0, 0], rotor);
    for (let i = 0; i < 3; i++) { const g = k.gruppe([0, 0, 0], rotor); g.rotation.x = i * 2 * Math.PI / 3; fluegel(0.1, 1.3, 0.34, 0.75, 0.15, 0xf7f9fc, g); const rot = fluegel(1.08, 1.31, 0.17, 0.25, 0.15, 0xc01530, g); rot.scale.set(1.08, 1, 1.08); }
    // Tischventilator mit Schutzgitter
    const ventilator = k.teil('ventilator'), draht = k.mat(0xc3cad4, { metalness: 0.5, roughness: 0.35 }), dunkel = 0x33415f;
    k.zylinder(0.85, 0.16, dunkel, [0, 0.08, 0], ventilator, { r2: 0.7 }); k.zylinder(0.11, NABE - 0.2, 0xeef1f6, [-0.15, (NABE - 0.2) / 2 + 0.1, 0], ventilator); k.zylinder(0.36, 0.75, dunkel, [-0.38, NABE, 0], ventilator, { liegend: 'x', r2: 0.42 });
    const luefter = k.gruppe([0.22, NABE, 0], ventilator); k.zylinder(0.2, 0.2, dunkel, [0, 0, 0], luefter, { liegend: 'x' });
    for (let i = 0; i < 4; i++) { const g = k.gruppe([0, 0, 0], luefter); g.rotation.x = i * Math.PI / 2; const f = fluegel(0.12, 1.12, 0.62, -0.7, -0.45, 0x5b8def, g); f.material.transparent = true; f.material.opacity = 0.9; }
    for (const [x, r] of [[0, 1.32], [0.22, 1.36], [0.46, 1.2], [0.52, 0.85], [0.55, 0.5]]) { const o = k.ring(r, 0.022, draht, [x, NABE, 0], ventilator); o.rotation.y = Math.PI / 2; }
    const deckel = k.zylinder(0.24, 0.05, dunkel, [0.57, NABE, 0], ventilator, { liegend: 'x' }); deckel.castShadow = false;
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, o = (x, r) => [x, NABE + r * Math.cos(a), r * Math.sin(a)]; for (const [a1, b1] of [[[0.55, 0.22], [0.52, 0.85]], [[0.52, 0.85], [0.46, 1.2]], [[0.46, 1.2], [0.22, 1.36]], [[0.22, 1.36], [0, 1.32]], [[0, 1.32], [-0.1, 0.4]]]) k.strahl(o(...a1), o(...b1), draht, 0.013, { leuchtet: false, wohin: ventilator }); }
    // Pappscheibe
    const pappe = k.teil('pappe'); k.zylinder(0.9, 0.05, 0xc9a26b, [-0.4, 0.25, 0], pappe, { liegend: 'x' }); k.zylinder(0.05, 0.6, 0x6d757e, [-0.15, 0.25, 0], pappe, { liegend: 'x' });
    // Widerstand auf Steckbrett
    const last = k.teil('last'); rundplatte(k, 2.1, 0.9, 0.14, 0.1, HOLZ, [0, 0.07, 0], last).rotation.x = Math.PI / 2;
    k.zylinder(0.19, 0.95, 0xd8c08a, [0, 0.46, 0], last, { liegend: 'x' }); for (const [x, f] of [[-0.3, 0x0b8a4f], [-0.12, 0x111111], [0.06, 0x111111], [0.32, 0xc9a227]]) k.zylinder(0.197, 0.08, f, [x, 0.46, 0], last, { liegend: 'x' });
    for (const s of [-1, 1]) { k.kabel([[s * 0.45, 0.46, 0], [s * 0.62, 0.46, 0], [s * 0.72, 0.36, 0.05], [s * 0.72, 0.26, 0.1]], draht, 0.03, last); k.box(0.36, 0.3, 0.3, 0x2b3550, [s * 0.75, 0.28, 0.2], last); buchse(k, [s * 0.75, 0.3, 0.36], last, s < 0 ? 0xc01530 : 0x1746d1); }
    k.schild(`${R} Ω`, [0, 0.95, 0], { hoehe: 0.34, wohin: last });
    // Messgeräte nebeneinander
    const messer = k.teil('messer'), ampere = multimeter(k, messer, 'Amperemeter', 'mA', [-1.15, 0, 0]), volt = multimeter(k, messer, 'Voltmeter', 'V', [1.15, 0, 0]);
    const m = (s, seite) => [MX + s * 1.15 + seite * MULTI.x, MULTI.y, MZ + MULTI.z], g = s => [WX + s * 0.24, 0.33, WZ + 0.7], w = s => [BX + s * 0.75, 0.3, BZ + 0.38];
    const strom = [
      vorn(k, g(1), m(-1, -1), 0xc01530, [[-0.3, 1.75], [1.4, 1.5]], undefined, 0.6),
      vorn(k, m(-1, 1), w(-1), 0xc01530, [[2.55, 1.0], [1.85, 1.6], [1.9, 3]], undefined, 0.55), vorn(k, w(1), g(-1), 0x1746d1, [[3.3, 3.5], [0, 3.1], [-1.65, 2.2]], undefined, 0.7),
    ], spannung = [
      vorn(k, m(1, -1), w(-1), 0xf2b705, [[3.5, 1.15], [2.15, 1.55], [2.15, 2.9]], undefined, 0.55), vorn(k, m(1, 1), w(1), 0x222222, [[4.95, 1.2], [4.85, 3]], undefined, 0.6),
    ];
    // Luftstrom: kurze Striche, die mit dem Wind wandern
    const luft = [[-0.85, 0.35], [-0.45, -0.75], [0, 0.95], [0.4, -0.2], [0.8, 0.55], [0.75, -0.7], [-0.9, -0.3]].map(([q, h], i) => ({ q, h, versatz: i * 0.37 % 1, o: k.strahl([0, 0, 0], [1, 0, 0], 0x1746d1, 0.022, { deckkraft: 0.55 }) }));
    const weg = Math.hypot(WX - FX, WZ - FZ);
    return z => {
      const auf = z.aufgebaut, zeit = z.r ? z.zeit : 0, laeuft = zeit > 0 && !z.fertig;
      rotor.rotation.x = 0.3 + (z.r ? z.r.winkel : 0); luefter.rotation.x = -zeit * z.e.v * 2.1;
      volt.zeige(z.r ? `${zahl(an(z, z.r.U), 2)} V` : '– V', auf && z.fertig); ampere.zeige(z.r ? `${zahl(an(z, z.r.I))} mA` : '– mA', auf && z.fertig);
      if (z.plaetze.mast === 'messer' || z.plaetze.mast === 'ventilator') k.teil(z.plaetze.mast).position.y = NABE - 0.2;
      for (const c of strom) c.visible = z.plaetze.brett === 'last' && z.plaetze.mess === 'messer';
      for (const c of spannung) c.visible = z.plaetze.brett === 'last' && z.plaetze.mess === 'messer';
      for (const { q, h, versatz, o } of luft) {
        o.visible = laeuft;
        if (!laeuft) continue;
        const s = 0.75 + (weg - 1.9) * ((versatz + zeit * z.e.v * 0.18) % 1), lang = 0.25 + z.e.v * 0.05, ort = t => [FX + RI[0] * t - RI[1] * q, NABE + h, FZ + RI[1] * t + RI[0] * q];
        o.setze(ort(s), ort(s + lang));
      }
    };
  },
  plan(z) {
    const p = z.plaetze, grad = z.r ? z.r.winkel * 180 / Math.PI : 0, hold = z.r && z.fertig ? ' ' : '';
    const blatt = (x, y, g) => `<path d="M${x} ${y}Q${x - 12} ${y - 34} ${x - 3} ${y - 70}Q${x + 9} ${y - 36} ${x + 4} ${y}z" fill="#fff" stroke="#141a2e" stroke-width="3" stroke-linejoin="round" transform="rotate(${g.toFixed(1)} ${x} ${y})"/>`;
    const teil = (id, x, y) => ({
      ventilator: () => kasten(x - 26, y + 128, 52, 12, { fill: '#33415f' }) + linie(x, y + 50, x, y + 128, { 'stroke-width': 7 }) + kreis(x, y, 52, { fill: '#eef1f6' }) + [0, 90, 180, 270].map(g => `<ellipse cx="${x}" cy="${y - 25}" rx="12" ry="22" fill="#5b8def" transform="rotate(${(g + (z.r ? z.zeit * z.e.v * 120 : 0)).toFixed(1)} ${x} ${y})"/>`).join('') + [18, 35, 52].map(r => kreis(x, y, r, { fill: 'none', 'stroke-width': 2, stroke: '#6d757e' })).join('') + text(x, y - 62, 'Ventilator'),
      rotor: () => [0, 120, 240].map(g => blatt(x, y, g + grad)).join('') + kreis(x, y, 9, { fill: '#ffc400' }), pappe: () => kreis(x, y, 45, { fill: '#c9a26b' }),
      last: () => kasten(x - 34, y - 12, 68, 24, { fill: '#d8c08a' }) + linie(x - 60, y, x - 34, y) + linie(x + 34, y, x + 60, y) + text(x, y + 6, `${R} Ω`),
      messer: () => messer2d(x - 62, y, z.r ? `${zahl(an(z, z.r.I))} mA` : '– mA', 'Amperemeter') + messer2d(x + 62, y, z.r ? `${zahl(an(z, z.r.U), 2)} V` : '– V', 'Voltmeter'),
    }[id]());
    let s = linie(10, 272, 300, 272) + pfad('M222 120L214 272h20L226 120', { fill: '#d5dae2' }) + kasten(200, 250, 48, 22, { fill: '#2b3550' }) + kreis(212, 261, 5, { fill: '#1746d1' }) + kreis(236, 261, 5, { fill: '#c01530' });
    if (z.r && z.zeit > 0 && !z.fertig) for (const y of [90, 132, 174]) s += pfeil(136, y, 146 + z.e.v * 3, y, { farbe: '#1746d1', dicke: 2 });
    if (p.mess === 'messer' && p.brett === 'last') s += draht2d('M236 266V292H390V130') + draht2d('M434 130V230H440') + draht2d('M558 230V312H212V266', '#1746d1') + draht2d('M514 130V186H434', '#c98a00') + draht2d('M558 130V230H552', '#141a2e') + kreis(434, 186, 5, { fill: '#141a2e' }) + kreis(558, 230, 5, { fill: '#141a2e' });
    s += p.wind ? teil(p.wind, p.wind === 'messer' ? 130 : 70, 132) : leer(70, 132);
    s += p.brett ? teil(p.brett, 496, p.brett === 'ventilator' ? 180 : 230) : leer(496, 230);
    s += p.mess ? teil(p.mess, 474, 110) : leer(474, 110);
    s += p.mast ? teil(p.mast, 224, 120) : leer(224, 120);
    return s + (z.r ? text(300, 350, `Wind: v = ${zahl(z.e.v)} m/s${hold ? ' (Messgeräte halten die Werte fest)' : ''}`) : '');
  },
  status: z => (z.zeit > 0 && !z.fertig ? ['Der Wind weht. Du siehst den Rotor in Zeitlupe.', 'Der Wind weht. Du siehst den Rotor langsamer als in echt.'] : z.fertig ? ['Der Ventilator ist aus. Die Messgeräte halten die Werte fest (HOLD). Lies beide ab.', 'Ventilator aus. Die Messgeräte haben die Werte behalten. Lies beide ab.'] : ['Stelle die Windgeschwindigkeit ein und schalte den Ventilator ein.', 'Stelle den Wind ein. Dann schalte den Ventilator an.']),
  echt: {
    messen: { mindest: 4 },
    rechenauftrag: ['Berechnet für jede Windgeschwindigkeit die Leistung P = U · I. Vergleicht dann eine Windgeschwindigkeit mit der doppelten.', 'Rechnet für jeden Wind: U mal I. Vergleicht dann eine Geschwindigkeit mit der doppelten.'],
  },
  unterlagen: {
    material: [
      { id: 'rad', name: 'Modellwindrad mit Generator', anzahl: 1, hinweis: 'Rotor etwa 10 bis 20 cm Durchmesser' }, { id: 'fan', name: 'Tischventilator mit Schutzgitter', anzahl: 1, hinweis: 'mit mehreren Stufen, kein Föhn mit Heizstufe' },
      { id: 'r', name: 'Widerstand 50 Ω', anzahl: 1, hinweis: 'oder passend zum Generator, zum Beispiel 47 Ω' }, { id: 'mess', name: 'Multimeter', anzahl: 2, hinweis: 'Gleichspannung 20 V und Gleichstrom 200 mA' },
      { id: 'wind', name: 'Windmesser (Anemometer)', anzahl: 1 }, { id: 'kabel', name: 'Experimentierkabel', anzahl: 6 },
    ],
    sicherheit: [
      ['Bindet lange Haare zusammen und haltet Haare, Schals, Bänder und Finger weg von Ventilator und Windrad.', 'Lange Haare zusammenbinden. Haare, Schals und Finger weg vom Ventilator und vom Windrad.'],
      ['Benutzt den Ventilator nur mit Schutzgitter und steckt nichts durch das Gitter.', 'Der Ventilator braucht ein Gitter. Steckt nichts hinein.'],
      ['Fasst den laufenden Rotor nicht an. Wartet nach dem Ausschalten, bis er steht.', 'Den Rotor nicht anfassen, solange er sich dreht.'],
      ['Stellt Ventilator und Windrad standfest auf und verlegt das Netzkabel so, dass niemand stolpert.', 'Alles muss fest stehen. Niemand darf über das Kabel stolpern.'],
    ],
    aufbauten: [{ auftrag: ['Baut das Windrad vor dem Ventilator auf und schließt Widerstand und Messgeräte an.', 'Das Windrad steht vor dem Ventilator. Schließt Widerstand und Messgeräte an.'], schritte: [
      ['Stellt das Windrad etwa 50 cm vor den Ventilator. Beide Mitten sind gleich hoch.', 'Das Windrad steht 50 cm vor dem Ventilator. Beide sind gleich hoch.'], ['Schaltet Generator, Amperemeter und Widerstand in Reihe.', 'Verbindet in einer Runde: Generator, Amperemeter, Widerstand.'],
      ['Schließt das Voltmeter parallel zum Widerstand an.', 'Das Voltmeter kommt an die beiden Enden vom Widerstand.'], ['Lasst den Aufbau prüfen, bevor ihr den Ventilator einschaltet.', 'Die Lehrkraft schaut. Dann erst Ventilator an.'],
    ] }],
    durchfuehrung: [
      ['Nehmt das Windrad kurz weg und messt an seiner Stelle die Windgeschwindigkeit.', 'Nehmt das Windrad weg. Messt dort den Wind.'], ['Stellt das Windrad wieder auf, wartet, bis es gleichmäßig läuft, und lest Spannung und Stromstärke ab.', 'Stellt das Windrad wieder hin. Wartet kurz. Lest U und I ab.'],
      ['Verändert den Wind mit der Stufe oder mit dem Abstand und messt wieder, mindestens viermal. Eine Geschwindigkeit soll etwa doppelt so groß sein wie eine andere.', 'Ändert den Wind: andere Stufe oder anderer Abstand. Messt 4 Mal. Ein Wind soll etwa doppelt so schnell sein wie ein anderer.'],
    ],
    fehler: [
      [['Das Windrad dreht sich bei schwachem Wind nicht.', 'Das Windrad dreht sich nicht.'], ['Kleine Generatoren laufen schwer an. Stoßt den Rotor nicht mit der Hand an, sondern stellt mehr Wind ein.', 'Macht den Wind stärker. Nicht mit der Hand anstoßen.']],
      [['Die Werte schwanken stark.', 'Die Zahlen springen.'], ['Haltet Abstand vom Luftstrom, schließt Fenster und schätzt die Mitte der Werte.', 'Geht weg vom Wind. Fenster zu. Schätzt die Mitte.']],
    ],
    lehrkraft: {
      vorbereitung: ['Windgeschwindigkeiten vorher ausmessen und passende Abstände markieren. Der Wind eines Ventilators ist nicht überall gleich stark.', 'Widerstand zum Generator passend wählen und mit dem stärksten Wind testen.', 'Ohne Anemometer die Werte der Stufen vorgeben.'],
      erwartung: ['Die Kurve wird immer steiler. Doppelte Windgeschwindigkeit ergibt in der Simulation die achtfache Leistung.', 'Simulation: bei 2 m/s etwa 2 mW, bei 4 m/s etwa 15 mW, bei 8 m/s etwa 120 bis 175 mW (Rotor 12 cm, Wirkungsgrad 3,5 bis 5 Prozent).', 'Echte Modelle mit festem Widerstand weichen ab, weil sich ihr Wirkungsgrad mit der Drehzahl ändert: Faktoren von etwa 4 bis 16 sind möglich. Entscheidend ist, dass die Leistung viel stärker steigt als die Windgeschwindigkeit.', 'Theoretisch lassen sich höchstens 59 Prozent der Windenergie nutzen (Betz-Grenze).'],
      typisch: ['Vorstellung, Leistung und Windgeschwindigkeit seien proportional.', 'Voltmeter in Reihe oder Amperemeter parallel angeschlossen.', 'mW und W werden verwechselt.'],
      tabelle: { kopf: ['v in m/s', 'P im Vergleich zu 2 m/s'], zeilen: [['2', '1 Mal'], ['4', '8 Mal'], ['6', '27 Mal'], ['8', '64 Mal']] },
    },
  },
};

/** Zwei Messwerte, bei denen die eine Windgeschwindigkeit etwa doppelt so groß ist wie die andere, der größte zuerst gesucht */
function paar(werte) {
  let bestes = null;
  for (const a of werte) for (const b of werte) { const ab = Math.abs(b.v / a.v - 2); if (ab <= 0.15 && (!bestes || ab < bestes[2] - 1e-9 || (ab < bestes[2] + 1e-9 && b.v > bestes[1].v))) bestes = [a, b, ab]; }
  return bestes;
}
