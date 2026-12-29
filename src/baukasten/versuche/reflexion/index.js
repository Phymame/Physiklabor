// Reflexion am ebenen Spiegel. Winkel in Grad, immer zum Lot gemessen. Blick von oben: Spiegel oben, Lot nach unten.
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';

const HINTEN = -1.7, R = 2.75, RAND = 3.2; // Spiegelfläche auf dem Tisch, Radius der Teilung und der Winkelscheibe
const LAMPE = 3.95, LAENGE = 0.75; // Abstand der Lampe vom Auftreffpunkt, halbe Länge der Lampe
const rad = grad => grad * Math.PI / 180;
const komma = x => String(+x.toFixed(1)).replace('.', ',');
const sinnvoll = (wert, fallen) => fallen.filter(([w]) => w >= 0 && Math.abs(w - wert) > 1.5);
// Punkt auf der Scheibe: links vom Lot ist der Winkel negativ
const punkt = (x, y, r, grad) => [x + r * Math.sin(rad(grad)), y + r * Math.cos(rad(grad))];

export default {
  titel: 'Reflexion am Spiegel',
  frage: ['In welche Richtung wirft ein Spiegel das Licht zurück?', 'Licht trifft auf einen Spiegel. Wohin geht es dann?'],
  parameter: () => ({}),
  regler: [{ id: 'alpha', name: ['Einfallswinkel α (zum Lot)', 'Einfallswinkel α (zum Lot)'], einheit: '°', min: 10, max: 80, schritt: 5, start: 35 }],
  rechne: e => ({ beta: e.alpha }),

  vermutung: {
    frage: ['Das Licht trifft schräg von links auf den Spiegel. Was passiert mit dem Licht?', 'Licht kommt schräg von links auf den Spiegel. Was passiert?'],
    antworten: [['zurueck', ['Es geht immer genau zur Lampe zurück', 'Es geht zurück zur Lampe.']], ['gleich', ['Es geht nach rechts weg, genauso schräg, wie es ankam', 'Es geht nach rechts weg. Es ist gleich schräg.']], ['fest', ['Es geht immer senkrecht vom Spiegel weg', 'Es geht immer ganz gerade vom Spiegel weg.']]],
  },
  aufbau: {
    plaetze: [{ id: 'hinten', name: ['Hinten an der Kante', 'Hinten'] }, { id: 'flach', name: ['Flach in der Mitte', 'Flach in der Mitte'] }, { id: 'vorn', name: ['Vorne links', 'Vorne links'] }],
    teile: [{ id: 'lampe', name: ['LED-Lampe mit Spalt', 'LED-Lampe mit Spalt'] }, { id: 'spiegel', name: ['Spiegel', 'Spiegel'] }, { id: 'scheibe', name: ['Winkelscheibe', 'Winkelscheibe'] }, { id: 'pappe', name: ['Schwarze Pappe', 'Schwarze Pappe'], ab: 2 }],
    loesung: { hinten: 'spiegel', flach: 'scheibe', vorn: 'lampe' },
    fehler: p => (p.hinten === 'pappe' ? ['Schwarze Pappe verschluckt fast alles Licht. Es kommt kein Strahl zurück.', 'Schwarze Pappe schluckt das Licht. Kein Strahl kommt zurück.'] : null),
  },
  messen: {
    x: 'alpha',
    groessen: [
      { id: 'alpha', aus: 'regler', name: ['Einfallswinkel', 'Einfallswinkel'], kopf: 'α in °', stellen: 0, grenzen: [0, 89] },
      { id: 'beta', aus: 'ablesen', name: ['Reflexionswinkel', 'Reflexionswinkel'], kopf: 'β in °', stellen: 0, toleranz: 2, grenzen: [0, 89] },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [25, 65], vorschlag: [20, 40, 60, 75],
    probe: [10, 20, 35, 50, 65, 80].map(alpha => ({ alpha })),
    anzeigen: z => [{ art: 'bild', name: ['Winkelscheibe von oben: Lies β rechts vom Lot ab', 'Winkelscheibe von oben: Lies β auf der rechten Seite ab'], flaeche: '0 0 600 335', svg: linie(20, 24, 580, 24, { stroke: '#7d97ad', 'stroke-width': 10 }) + scheibe(300, 30, 232, 21, 34) + strahlen(300, 30, 232, z) }],
  },
  auswerten: {
    diagramm: { x: 'alpha', y: 'beta', rechts: { ende: 90, schritt: 10 }, oben: { ende: 90, schritt: 10 }, linie: 'ursprung' },
    rechnungen(werte) {
      const a = werte[0], b = werte.at(-1), ganz = a.alpha + a.beta, rest = 90 - b.beta;
      return [
        { id: 'zwischen', name: [`Einfallswinkel ${komma(a.alpha)}°: Wie groß ist der Winkel zwischen dem ankommenden und dem reflektierten Strahl?`, `Einfallswinkel ${komma(a.alpha)}°: Wie groß ist der Winkel zwischen den beiden Strahlen?`], einheit: '°', wert: ganz, toleranz: 1,
          ansatz: { 1: [`α + β = ${komma(a.alpha)}° + ${komma(a.beta)}°`, `Rechne: ${komma(a.alpha)} + ${komma(a.beta)}`], 2: ['Zwischen den Strahlen liegen beide Winkel nebeneinander.', 'Zwischen den Strahlen liegen α und β nebeneinander.'], 3: ['Zeichne eine Skizze mit Spiegel, Lot und beiden Strahlen.', 'Zeichne Spiegel, Lot und Strahlen.'] },
          fallen: sinnvoll(ganz, [[a.beta, ['Das ist nur der Winkel zwischen Lot und einem Strahl. Es fehlt die andere Seite.', 'Das ist nur eine Seite. Nimm beide Winkel.']], [180 - ganz, ['Du hast von 180° abgezogen. Gefragt ist der Winkel zwischen den Strahlen.', 'Nicht von 180° abziehen. Gesucht ist der Winkel zwischen den Strahlen.']]]) },
        { id: 'flaeche', name: [`Reflexionswinkel ${komma(b.beta)}°: Wie groß ist der Winkel zwischen dem reflektierten Strahl und der Spiegelfläche?`, `Reflexionswinkel ${komma(b.beta)}°: Wie groß ist der Winkel zwischen Strahl und Spiegel?`], einheit: '°', wert: rest, toleranz: 1,
          ansatz: { 1: [`Lot und Spiegel bilden 90°: 90° − ${komma(b.beta)}°`, `Rechne: 90 − ${komma(b.beta)}`], 2: ['Zwischen Lot und Spiegelfläche liegen 90°.', 'Vom Lot zum Spiegel sind es 90°.'], 3: ['Das Lot steht senkrecht auf dem Spiegel.', 'Das Lot steht senkrecht auf dem Spiegel.'] },
          fallen: sinnvoll(rest, [[b.beta, ['Das ist der Winkel zum Lot. Gefragt ist der Winkel zum Spiegel.', 'Das ist der Winkel zum Lot. Gesucht ist der Winkel zum Spiegel.']], [180 - b.beta, ['Zwischen Lot und Spiegel liegen 90°, nicht 180°.', 'Rechne mit 90°, nicht mit 180°.']]]) },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Was gilt für Einfallswinkel und Reflexionswinkel?', 'Was gilt für die 2 Winkel?'], r: 'gleich', t: ['Vergleiche in jeder Zeile deiner Tabelle die beiden Zahlen.', 'Vergleiche in deiner Tabelle α und β.'],
      a: [['doppelt', ['Der Reflexionswinkel ist doppelt so groß', 'β ist doppelt so groß wie α.']], ['neunzig', ['Beide Winkel ergeben zusammen immer 90°', 'α und β sind zusammen immer 90°.']], ['gleich', ['Beide Winkel sind gleich groß', 'α und β sind gleich groß.']]] },
    { id: 'd2', f: ['Zwischen dem ankommenden Strahl und der Spiegelfläche liegen 30°. Wie groß ist der Einfallswinkel?', 'Zwischen Strahl und Spiegel sind 30°. Wie groß ist der Einfallswinkel?'], r: 'sechzig', t: ['Zu welcher Linie wird der Einfallswinkel gemessen? Schau in das Glossar unter Lot.', 'Wo misst man den Einfallswinkel? Lies im Glossar: Lot.'],
      a: [['dreissig', ['30°', '30°']], ['sechzig', ['60°', '60°']], ['hundertfuenfzig', ['150°', '150°']]] },
    { id: 'd3', f: ['Das Licht trifft genau entlang des Lots auf den Spiegel. Wohin geht es?', 'Das Licht kommt genau auf dem Lot zum Spiegel. Wohin geht es?'], r: 'zurueck', t: ['Der Einfallswinkel ist hier 0°. Was bedeutet das für den Reflexionswinkel?', 'α ist 0°. Wie groß ist dann β?'],
      a: [['zurueck', ['Auf demselben Weg zurück', 'Auf dem gleichen Weg zurück.']], ['seite', ['Am Spiegel entlang zur Seite', 'Zur Seite, am Spiegel entlang.']], ['durch', ['Durch den Spiegel hindurch', 'Durch den Spiegel.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Der Reflexionswinkel ist …', 'Die Winkel misst man …']],
    2: [['Formuliere das Reflexionsgesetz und erkläre, wie du die Winkel gemessen hast.', 'Schreibe die Regel für das Licht am Spiegel auf. Wie hast du die Winkel gemessen?'], []],
    3: [['An einer unübersichtlichen Einfahrt hängt ein Spiegel. Erkläre mit dem Reflexionsgesetz, warum man das Auto sieht und warum der Fahrer dich auch im Spiegel sehen kann.', 'An einer Einfahrt hängt ein Spiegel. Du siehst darin ein Auto. Warum kann der Fahrer dich auch sehen? Erkläre mit der Regel.'], []],
  },
  hilfen: {
    aufbauen: [['Das Licht streift über die Winkelscheibe und trifft auf das Teil an der geraden Kante.', 'Das Licht geht über die Winkelscheibe. Hinten trifft es auf den Spiegel.']],
    messen: [['Das Lot ist die gestrichelte Linie bei 0°. Zähle von dort nach rechts bis zum Strahl.', 'Das Lot ist bei 0°. Zähle von 0° nach rechts bis zum Strahl.'], ['Ein kleiner Schritt auf der Scheibe sind 5°, ein großer 10°.', 'Kleiner Strich: 5°. Großer Strich: 10°.']],
    auswerten: [['Das Lot steht im rechten Winkel auf dem Spiegel. Von dort bis zum Spiegel sind es 90°.', 'Vom Lot bis zum Spiegel sind es 90°.'], ['Zeichne Spiegel, Lot und beide Strahlen auf und trage die Winkel ein.', 'Mach eine Zeichnung. Schreibe die Winkel dazu.']],
  },
  glossar: [
    ['Lot', ['Linie, die im rechten Winkel auf dem Spiegel steht. Von hier misst man alle Winkel.', 'Eine Linie. Sie steht senkrecht auf dem Spiegel. Hier fängst du an zu messen.'], '<path d="M12 10h76" stroke="#9aa2ab" stroke-width="7"/><path d="M50 14v42" stroke-dasharray="6 5"/><path d="M50 26h12V14"/>'],
    ['Einfallswinkel', ['Winkel zwischen dem ankommenden Strahl und dem Lot, Formelzeichen α.', 'Der Winkel vom Lot zum ankommenden Licht. Kurz: α.'], '<path d="M12 10h76" stroke="#9aa2ab" stroke-width="7"/><path d="M50 14v42" stroke-dasharray="6 5"/><path d="M14 54L50 14" stroke="#c98a00"/><path d="M50 42a28 28 0 0 1-19-7"/>'],
    ['Reflexionswinkel', ['Winkel zwischen dem reflektierten Strahl und dem Lot, Formelzeichen β.', 'Der Winkel vom Lot zum Licht, das weggeht. Kurz: β.'], '<path d="M12 10h76" stroke="#9aa2ab" stroke-width="7"/><path d="M50 14v42" stroke-dasharray="6 5"/><path d="M50 14l36 40" stroke="#c98a00"/><path d="M50 42a28 28 0 0 0 19-7"/>'],
    ['reflektieren', ['Licht zurückwerfen.', 'Licht kommt an und geht wieder weg.'], '<path d="M12 10h76" stroke="#9aa2ab" stroke-width="7"/><path d="M16 52L50 14l34 38M83 40l1 12-12-1" stroke="#c98a00"/>'],
  ],
  mappe: {
    weg: ['Ich habe Licht unter verschiedenen Winkeln auf einen Spiegel fallen lassen und auf der Winkelscheibe den Reflexionswinkel abgelesen. Beide Winkel habe ich zum Lot gemessen.', 'Ich habe Licht auf einen Spiegel geleuchtet. Ich habe den Winkel verändert. Dann habe ich den Reflexionswinkel abgelesen.'],
    echt: ['Wir haben mit einer Lampe mit Spalt unter verschiedenen Winkeln auf einen Spiegel geleuchtet und auf der Winkelscheibe den Reflexionswinkel abgelesen.', 'Wir haben mit einer Lampe auf einen Spiegel geleuchtet. Wir haben den Winkel verändert. Dann haben wir den Reflexionswinkel abgelesen.'],
    merke: ['Reflexionsgesetz: Der Reflexionswinkel ist so groß wie der Einfallswinkel. Beide Winkel misst man zum Lot, nicht zum Spiegel.', 'Der Reflexionswinkel ist so groß wie der Einfallswinkel. Miss beide Winkel vom Lot aus, nicht vom Spiegel.'],
  },
  kamera: { schraeg: [0, 0.66, 13.2], oben: [0, 0.06, 12.5], vorn: [0, 1.15, 12], ziel: [-0.25, 0, 0.05] },
  szene(k) {
    k.tisch(12, 7.4);
    k.dunkel(0.4);
    k.platz('hinten', [0, 0, HINTEN], { marke: 0.8 }); k.platz('flach', [0, 0, HINTEN + 1.9], { marke: 0.8 });
    k.platz('vorn', [-LAMPE * Math.sin(rad(35)), 0, HINTEN + LAMPE * Math.cos(rad(35))], { dreh: -rad(35) });

    // halbrunde Winkelscheibe, die gerade Kante liegt am Spiegel
    k.tafel(6.7, 3.7, (c, w, h) => {
      const e = w / 6.7, x = w / 2, y = 0;
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, RAND * e, 0, Math.PI); c.fill(); c.strokeStyle = '#141a2e'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(x, y, R * e, 0, Math.PI); c.lineWidth = 2; c.stroke();
      c.fillStyle = '#141a2e'; c.font = `bold ${0.23 * e}px ${k.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let g = -90; g <= 90; g += 5) {
        const gross = g % 10 === 0, a = punkt(x, y, R * e, g), b = punkt(x, y, (R - (gross ? 0.24 : 0.14)) * e, g), t = punkt(x, y, (R + 0.22) * e, g);
        c.lineWidth = gross ? 4 : 2; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
        if (gross && Math.abs(g) < 90) c.fillText(Math.abs(g), ...t);
      }
      c.setLineDash([14, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, R * e); c.stroke();
      c.font = `bold ${0.27 * e}px ${k.SCHRIFT}`; c.fillText('Lot', x, (RAND + 0.2) * e);
    }, [0, 0.02, 1.85 - 1.9], k.teil('scheibe'), { liegt: true, durchsichtig: true, px: 220 }).neu();

    const spiegel = k.teil('spiegel');
    const glas = k.tafel(2.9, 1.05, (c, w, h) => {
      const v = c.createLinearGradient(0, 0, w, h); v.addColorStop(0, '#b9d3e6'); v.addColorStop(0.45, '#f3fbff'); v.addColorStop(0.55, '#d3e6f2'); v.addColorStop(1, '#9fbfd6');
      c.fillStyle = v; c.fillRect(0, 0, w, h);
    }, [0, 0.585, -0.001], spiegel).neu();
    glas.renderOrder = 1;
    const rahmen = k.mat(0x59626e, { metalness: 0.5, roughness: 0.4 });
    k.box(3, 0.06, 0.1, rahmen, [0, 0.03, -0.055], spiegel); k.box(3, 0.06, 0.1, rahmen, [0, 1.14, -0.055], spiegel); k.box(2.94, 1.1, 0.06, rahmen, [0, 0.58, -0.06], spiegel);
    for (const x of [-1.47, 1.47]) k.box(0.06, 1.14, 0.1, rahmen, [x, 0.585, -0.055], spiegel);
    for (const x of [-0.9, 0.9]) k.box(0.45, 0.55, 0.5, 0xa8743c, [x, 0.275, -0.36], spiegel); // Holzklötze als Stütze
    const pappe = k.teil('pappe');
    k.box(3, 1.15, 0.05, 0x17191d, [0, 0.575, -0.03], pappe); for (const x of [-0.9, 0.9]) k.box(0.45, 0.55, 0.5, 0xa8743c, [x, 0.275, -0.31], pappe);

    // liegende LED-Taschenlampe, leuchtet nach −z durch einen Spalt in der Kappe
    const lampe = k.teil('lampe'), huelle = k.mat(0x2b3a55, { metalness: 0.4, roughness: 0.4 }), y = 0.36;
    k.zylinder(0.25, 0.85, huelle, [0, y, 0.33], lampe, { liegend: 'z' });
    for (const z of [0.2, 0.35, 0.5]) k.zylinder(0.27, 0.05, 0x10151f, [0, y, z], lampe, { liegend: 'z' });
    k.zylinder(0.36, 0.3, huelle, [0, y, -0.22], lampe, { liegend: 'z', r2: 0.25 }).rotation.x = Math.PI / 2;
    k.zylinder(0.36, 0.34, 0x10151f, [0, y, -0.54], lampe, { liegend: 'z' });
    k.zylinder(0.08, 0.05, 0xd7263d, [0, y + 0.25, 0.02], lampe);
    const spalt = k.box(0.05, 0.56, 0.02, new k.T.MeshBasicMaterial({ color: 0xfff0a0 }), [0, y - 0.04, -0.715], lampe);
    for (const x of [-0.19, 0.19]) k.box(0.1, 0.12, 0.6, 0xa8743c, [x, 0.06, 0.3], lampe); // Auflage, damit die Lampe nicht rollt

    const licht = [0xe26500, 0xe26500].map(f => k.strahl([0, 0, 0], [1, 0, 0], f, 0.035)), spitzen = [0, 1].map(() => k.pfeil([0, 0, 0], [1, 0, 0], 0xa13000, 0.045));
    k.ziehbar(lampe, 'alpha', { wert: x => Math.asin(Math.max(0, Math.min(1, -x / LAMPE))) * 180 / Math.PI, hoehe: 0.4, radius: 0.8 });
    const ort = (r, grad) => { const [a, b] = punkt(0, HINTEN, r, grad); return [a, 0.06, b]; };
    return z => {
      spalt.visible = !!z.r;
      for (const o of [...licht, ...spitzen]) o.visible = !!z.r;
      if (!z.r) return;
      const a = -z.e.alpha, b = z.r.beta, [lx, , lz] = ort(LAMPE, a);
      lampe.position.set(lx, 0, lz); lampe.rotation.y = rad(a);
      licht[0].setze(ort(LAMPE - LAENGE, a), ort(0, 0)); licht[1].setze(ort(0, 0), ort(R, b));
      spitzen[0].setze(ort(1.9, a), ort(1.5, a)); spitzen[1].setze(ort(1.5, b), ort(1.9, b));
    };
  },
  plan(z) { // von oben
    const x = 300, y = 56, r = 190, a = z.r ? z.e.alpha : 35, p = z.plaetze, lager = { hinten: [x, y - 8], flach: [x, y + 100], vorn: punkt(x, y, 275, -a) };
    const male = {
      spiegel: ([u, v]) => kasten(u - 105, v - 7, 210, 14, { fill: '#cfe3f1' }) + text(u, v - 15, 'Spiegel'),
      pappe: ([u, v]) => kasten(u - 105, v - 7, 210, 14, { fill: '#17191d' }) + text(u, v - 15, 'schwarze Pappe'),
      scheibe: ([u, v]) => scheibe(u, v - 100, r, 16, 28),
      lampe: ([u, v]) => `<g transform="translate(${u} ${v}) rotate(${z.r || u !== x ? a : 0})">${kasten(-13, -10, 26, 46, { fill: '#2b3a55', rx: 4 })}${kasten(-18, -32, 36, 24, { fill: '#141a2e' })}${linie(0, -33, 0, -26, { stroke: '#ffc400', 'stroke-width': 5 })}</g>`,
    };
    let s = '';
    for (const id of ['flach', 'hinten', 'vorn']) s += p[id] ? male[p[id]](lager[id]) : kreis(...lager[id], 12, { 'stroke-dasharray': '5 4' });
    if (p.flach === 'scheibe') s += text(x, y + r + 50, 'Lot');
    s += text(490, 365, 'Blick von oben', { 'font-size': 15 });
    return z.r ? s + strahlen(x, y, r, z, 243) : s;
  },
  status: z => [`Einfallswinkel ${z.e.alpha}° zum Lot. Zieh an der Lampe oder nimm den Regler.`, `α ist ${z.e.alpha}°. Du kannst an der Lampe ziehen.`],

  echt: { rechenauftrag: ['Berechne für einen Einfallswinkel den Winkel zwischen ankommendem und reflektiertem Strahl. Berechne auch den Winkel zwischen reflektiertem Strahl und Spiegel.', 'Rechnet für einen Winkel: Wie groß ist der Winkel zwischen den 2 Strahlen? Wie groß ist der Winkel zwischen Strahl und Spiegel?'] },
  unterlagen: {
    material: [
      { id: 'lampe', name: 'LED-Lampe mit Spaltblende oder Lichtbox', anzahl: 1, hinweis: 'zum Beispiel Taschenlampe mit Pappkappe und 2 mm breitem Spalt, kein Laser' },
      { id: 'spiegel', name: 'kleiner ebener Spiegel', anzahl: 1, hinweis: 'Kanten abgeklebt, mit Klotz als Stütze' },
      { id: 'scheibe', name: 'Winkelscheibe', anzahl: 1, hinweis: '0° am Lot, oder Geodreieck und Papier' },
    ],
    sicherheit: [
      ['Arbeitet ohne Laser. Schaut nicht in die Lampe und leuchtet niemandem in die Augen, auch nicht über den Spiegel.', 'Kein Laser! Nicht in die Lampe schauen. Leuchtet niemandem in die Augen, auch nicht mit dem Spiegel.'],
      ['Der Spiegel ist aus Glas. Fasst ihn nur an den abgeklebten Kanten an und meldet Scherben sofort.', 'Der Spiegel kann zerbrechen. Fasst ihn vorsichtig an. Bei Scherben: Sagt sofort Bescheid.'],
      ['Räumt Taschen aus dem Weg, bevor der Raum dunkel wird.', 'Räumt die Taschen weg. Dann macht das Licht aus.'],
    ],
    aufbauten: [{ auftrag: ['Stellt den Spiegel genau an die 90°-Linie der Winkelscheibe.', 'Der Spiegel steht genau auf der 90°-Linie.'], schritte: [
      ['Legt die Winkelscheibe flach auf den Tisch.', 'Legt die Winkelscheibe auf den Tisch.'],
      ['Stellt den Spiegel senkrecht auf die Linie von 90° zu 90°. Das Lot bei 0° zeigt zu euch.', 'Stellt den Spiegel auf die Linie von 90° zu 90°. Die 0° zeigt zu euch.'],
      ['Schaltet die Lampe ein. Der Lichtstreifen soll über die Scheibe laufen und genau die Mitte am Spiegel treffen.', 'Lampe an. Das Licht läuft über die Scheibe. Es trifft genau die Mitte.'],
    ] }],
    durchfuehrung: [
      ['Leuchtet mit einem Einfallswinkel von 20° auf die Mitte des Spiegels und lest auf der anderen Seite des Lots den Reflexionswinkel ab.', 'Leuchtet bei 20° auf die Mitte. Lest auf der anderen Seite vom Lot den Winkel ab.'],
      ['Wiederholt das zum Beispiel für 30°, 40°, 50°, 60° und 70°. Trefft immer die Mitte.', 'Macht das auch bei 30°, 40°, 50°, 60° und 70°. Trefft immer die Mitte.'],
    ],
    fehler: [
      [['Die beiden Winkel sind deutlich verschieden.', 'Die 2 Winkel sind sehr verschieden.'], ['Prüft, ob der Spiegel genau auf der 90°-Linie steht und das Licht die Mitte trifft.', 'Steht der Spiegel genau auf der Linie? Trifft das Licht die Mitte?']],
      [['Der Lichtstreifen ist kaum zu sehen.', 'Das Licht ist kaum zu sehen.'], ['Dunkelt den Raum ab und neigt die Lampe etwas, damit das Licht die Scheibe streift.', 'Macht den Raum dunkel. Haltet die Lampe etwas schräg nach unten.']],
    ],
    lehrkraft: {
      vorbereitung: ['Spaltblenden vorbereiten: schwarze Pappkappe mit 2 mm breitem Schlitz.', 'Spiegelkanten abkleben. Laser sind für diesen Schülerversuch nicht vorgesehen.'],
      erwartung: ['Einfalls- und Reflexionswinkel stimmen auf etwa 2° bis 3° überein.', 'Bei Glasspiegeln liegt die spiegelnde Schicht hinten. Dann muss die Rückseite auf der 90°-Linie stehen.'],
      typisch: ['Winkel wird zur Spiegelfläche statt zum Lot gemessen.', 'Das Licht trifft nicht die Mitte der Scheibe, dann stimmen die Ablesungen nicht.', 'Vorstellung, das Licht gehe immer zur Lampe zurück.'],
    },
  },
};

// Halbrunde Winkelscheibe als SVG, Mitte (x, y) am Spiegel, 0° am Lot nach unten
function scheibe(x, y, r, schrift, rand) {
  const a = r + rand;
  let s = pfad(`M${x - a} ${y}A${a} ${a} 0 0 0 ${x + a} ${y}z`, { fill: '#fff' }) + pfad(`M${x - r} ${y}A${r} ${r} 0 0 0 ${x + r} ${y}`, { 'stroke-width': 1.5 }) + linie(x, y, x, y + r, { 'stroke-dasharray': '8 6', 'stroke-width': 2 });
  for (let g = -90; g <= 90; g += 5) {
    const gross = g % 10 === 0;
    s += linie(...punkt(x, y, r, g), ...punkt(x, y, r - (gross ? 16 : 9), g), { 'stroke-width': gross ? 2.5 : 1.5 });
    if (gross && Math.abs(g) < 90) { const [u, v] = punkt(x, y, r + rand * 0.5, g); s += text(u, v + schrift * 0.35, Math.abs(g), { 'font-size': schrift }); }
  }
  return s;
}
// Ankommender und reflektierter Strahl. von: wo der ankommende Strahl beginnt
function strahlen(x, y, r, z, von = r) {
  const f = { stroke: '#c98a00', 'stroke-width': 4 }, a = -z.e.alpha, b = z.r.beta;
  return linie(...punkt(x, y, von, a), x, y, f) + pfeil(...punkt(x, y, r * 0.7, a), ...punkt(x, y, r * 0.52, a), { farbe: '#c98a00', dicke: 4 })
    + linie(x, y, ...punkt(x, y, r, b), f) + pfeil(...punkt(x, y, r * 0.4, b), ...punkt(x, y, r * 0.62, b), { farbe: '#c98a00', dicke: 4 })
    + winkel(x, y, r, a, 'α') + winkel(x, y, r, b, 'β');
}
// Bogen vom Lot bis zum Strahl mit Buchstabe, bei kleinen Winkeln steht der Buchstabe neben dem Strahl
function winkel(x, y, r, grad, name) {
  const klein = Math.abs(grad) < 30, k = r * 0.36, [u, v] = klein ? punkt(x, y, r * 0.42, grad + Math.sign(grad) * 11) : punkt(x, y, r * 0.24, grad / 2);
  return pfad(`M${x} ${y + k}A${k} ${k} 0 0 ${grad > 0 ? 0 : 1} ${punkt(x, y, k, grad).join(' ')}`, { 'stroke-width': 2 }) + text(u, v + 7, name, { 'font-size': 20 });
}
