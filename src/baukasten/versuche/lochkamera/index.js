// Lochkamera: Strahlensatz B : G = b : g. Alle Längen in cm. Auf dem Tisch ist 1 cm = 0,15 Einheiten.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';

const M = 0.15, LOCH = 3, MITTE = 8; // Ort des Lochs auf dem Tisch, Höhe des Lochs in cm. Die Mitte der Kerze ist genauso hoch.
const KARTON = 9, FLAMME = 2.2, DICK = 2; // Länge des Kartons, Höhe der Flamme, halbe Breite der Kerze in cm
const SPITZE = 0xbe1e00, FUSS = 0x0210a3; // Strahlen in 3D, wirken wie #e06000 und #1746d1 in der Zeichnung
const x3 = cm => LOCH - cm * M;
const komma = x => String(+x.toFixed(2)).replace('.', ',');
const sinnvoll = (wert, rel, fallen) => fallen.filter(([w]) => Number.isFinite(w) && Math.abs(w - wert) > 1.3 * rel * wert);

// Bild bei einfacher und bei doppelter Entfernung vergleichen, sonst das kleinste und das größte g
function vergleich(werte) {
  const nah = werte.find(a => werte.some(b => Math.abs(b.g - 2 * a.g) < 1)) || werte[0];
  const fern = werte.find(b => Math.abs(b.g - 2 * nah.g) < 1) || werte.at(-1), wert = nah.B / fern.B;
  return { id: 'faktor', name: [`Wie viel Mal so hoch ist das Bild bei ${komma(nah.g)} cm wie bei ${komma(fern.g)} cm?`, `Bild bei ${komma(nah.g)} cm: Wie viel Mal so hoch wie bei ${komma(fern.g)} cm?`], einheit: 'Mal', wert, toleranz: { rel: 0.05 },
    ansatz: { 1: [`${komma(nah.B)} cm : ${komma(fern.B)} cm`, `Rechne: ${komma(nah.B)} : ${komma(fern.B)}`], 2: ['Teile das größere Bild durch das kleinere.', 'Teile: großes Bild durch kleines Bild.'], 3: ['Vergleiche die beiden Bildhöhen.', 'Vergleiche die 2 Bildhöhen.'] },
    fallen: sinnvoll(wert, 0.05, [[fern.B / nah.B, ['Du hast falsch herum geteilt. Das größere Bild kommt zuerst.', 'Falsch herum! Das große Bild kommt zuerst.']], [nah.B - fern.B, ['Du hast abgezogen. Gefragt ist, wie viel Mal so hoch das Bild ist.', 'Nicht minus rechnen. Du musst teilen.']]]) };
}
const diagramm = { x: 'g', y: 'B', rechts: werte => ({ ende: Math.max(70, Math.ceil(Math.max(...werte.map(w => w.g)) / 10) * 10), schritt: 10 }), oben: werte => achse(Math.max(...werte.map(w => w.B)), 'B in cm'), linie: 'kurve' };

export default {
  titel: 'Lochkamera',
  frage: ['Wovon hängt die Größe des Bildes in einer Lochkamera ab?', 'Wann ist das Bild in der Lochkamera groß? Wann ist es klein?'],
  parameter: zufall => ({ G: zufall(10, 13, 0.5) }), // Höhe der Kerze mit Flamme
  regler: [
    { id: 'g', name: ['Abstand Kerze – Loch (Gegenstandsweite g)', 'Abstand von der Kerze zum Loch (g)'], einheit: 'cm', min: 20, max: 60, schritt: 5, start: 45 },
    { id: 'b', ab: 2, name: ['Abstand Loch – Schirm (Bildweite b)', 'Abstand vom Loch zum Schirm (b)'], einheit: 'cm', min: 10, max: 20, schritt: 5, start: 15 },
  ],
  rechne: (e, p) => ({ B: p.G * e.b / e.g }),

  vermutung: {
    frage: ['Du stellst die Kerze weiter weg von der Lochkamera. Was passiert mit dem Bild?', 'Die Kerze steht weiter weg. Was macht das Bild?'],
    antworten: [['groesser', ['Es wird größer', 'Es wird größer.']], ['gleich', ['Es bleibt gleich groß', 'Es bleibt gleich.']], ['kleiner', ['Es wird kleiner', 'Es wird kleiner.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz links', 'Platz links'] }, { id: 'mitte', name: ['Platz in der Mitte', 'Platz in der Mitte'] }, { id: 'rechts', name: ['Platz rechts', 'Platz rechts'] }],
    teile: [{ id: 'schirm', name: ['Auszug mit Transparentpapier', 'Kasten mit Transparentpapier'] }, { id: 'kerze', name: ['LED-Kerze', 'LED-Kerze'] }, { id: 'karton', name: ['Karton mit Loch', 'Karton mit Loch'] }, { id: 'blech', name: ['Auszug mit Blech', 'Kasten mit Blech'], ab: 2 }],
    loesung: { links: 'kerze', mitte: 'karton', rechts: 'schirm' },
    fehler: p => (p.rechts === 'blech' ? ['Blech ist undurchsichtig. Von hinten sieht man darauf kein Bild.', 'Durch Blech kommt kein Licht. Du siehst kein Bild.'] : p.mitte === 'kerze' ? ['Die Kerze muss vor dem Karton stehen, nicht dahinter.', 'Die Kerze steht vor dem Karton.'] : null),
  },

  messen: {
    x: 'g',
    groessen: [
      { id: 'g', aus: 'regler', name: ['Gegenstandsweite', 'Abstand der Kerze'], kopf: 'g in cm', stellen: 0, grenzen: [5, 200] },
      { id: 'B', aus: 'ablesen', name: ['Höhe des Bildes', 'Höhe vom Bild'], kopf: 'B in cm', stellen: 1, toleranz: { abs: 0.2, rel: 0.04 }, grenzen: [0.2, 60] },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, gleich: ['b'], gleichText: ['Der Schirm blieb stehen', 'Der Schirm blieb stehen'],
    vorschlag: [20, 30, 40, 60],
    ziele: werte => [[werte.some(a => werte.some(b => Math.abs(b.g - 2 * a.g) < 1)), ['Ein Abstand und sein Doppeltes, zum Beispiel 20 cm und 40 cm', 'Ein Abstand und der doppelte Abstand, zum Beispiel 20 cm und 40 cm']]],
    probe: [20, 25, 30, 40, 50, 60].map(g => ({ g })),
    anzeigen: z => [{ art: 'lineal', name: ['Lineal am Schirm: Höhe des Bildes', 'Lineal am Schirm: Höhe vom Bild'], von: 0, wert: z.r.B, min: 0, ...(z.r.B > 7 ? { max: 14, strich: 0.5 } : { max: 7, strich: 0.1 }), zahl: 1, einheit: 'cm' }],
  },
  auswerten: {
    diagramm,
    rechnungen(werte) {
      const w = werte[0], b = w.e?.b ?? 15, wert = w.B * w.g / b;
      return [vergleich(werte),
        { id: 'hoehe', ab: 2, name: [`Wie hoch ist die Kerze wirklich? Nimm die Messung bei ${komma(w.g)} cm.`, `Wie hoch ist die echte Kerze? Nimm die Messung bei ${komma(w.g)} cm.`], einheit: 'cm', wert, toleranz: { rel: 0.04 },
          ansatz: { 2: [`G = B · g : b mit B = ${komma(w.B)} cm, g = ${komma(w.g)} cm, b = ${b} cm`, `Rechne: ${komma(w.B)} · ${komma(w.g)} : ${b}`], 3: [`Es gilt B : G = b : g. Der Schirm steht bei b = ${b} cm.`, `Es gilt: B : G = b : g. Dabei ist b = ${b} cm.`] },
          fallen: sinnvoll(wert, 0.04, [[w.B * b / w.g, ['Du hast g und b vertauscht.', 'Du hast g und b vertauscht.']], [w.B, ['Das ist die Höhe des Bildes. Gefragt ist die Höhe der Kerze.', 'Das ist das Bild. Gesucht ist die Kerze.']]]) }];
    },
  },

  deuten: [
    { id: 'd1', f: ['Warum steht das Bild in der Lochkamera auf dem Kopf?', 'Warum steht das Bild auf dem Kopf?'], r: 'gerade', t: ['Verfolge den Lichtstrahl von der Spitze der Flamme durch das Loch.', 'Geh mit dem Finger den Weg vom Licht: von der Spitze durch das Loch.'],
      a: [['dreht', ['Das Loch dreht das Licht um wie ein Rad', 'Das Loch dreht das Licht.']], ['gerade', ['Licht geht geradeaus: Von oben kommt es durch das Loch nach unten, von unten nach oben', 'Licht geht gerade durch das Loch. Licht von oben kommt unten an.']], ['schirm', ['Das Transparentpapier spiegelt das Licht', 'Das Papier ist wie ein Spiegel.']]] },
    { id: 'd2', f: ['Du verdoppelst den Abstand zwischen Kerze und Loch. Was gilt für die Höhe des Bildes?', 'Der Abstand zur Kerze ist doppelt so groß. Wie hoch ist das Bild?'], r: 'halb', t: ['Vergleiche in deiner Tabelle zwei passende Abstände, zum Beispiel 20 cm und 40 cm.', 'Schau in deine Tabelle: Abstand 20 cm und 40 cm.'],
      a: [['doppelt', ['Das Bild ist doppelt so hoch', 'Doppelt so hoch.']], ['gleich', ['Das Bild ist gleich hoch', 'Gleich hoch.']], ['halb', ['Das Bild ist halb so hoch', 'Halb so hoch.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je weiter die Kerze vom Loch entfernt ist, …', 'Das Bild steht auf dem Kopf, weil …']],
    2: [['Erkläre mit Lichtstrahlen, warum das Bild auf dem Kopf steht und warum es kleiner wird, wenn die Kerze weiter weg steht.', 'Warum steht das Bild auf dem Kopf? Warum ist es klein, wenn die Kerze weit weg steht?'], []],
    3: [['Du möchtest ein 10 m hohes Haus mit einer Lochkamera abbilden. Das Bild soll 10 cm hoch sein, der Schirm steht 20 cm hinter dem Loch. Erkläre, wie weit du weg stehen musst.', 'Ein Haus ist 10 m hoch. Das Bild soll 10 cm hoch sein. Der Schirm steht 20 cm hinter dem Loch. Wie weit weg stehst du? Erkläre.'], []],
  },
  hilfen: {
    aufbauen: [['Das Licht der Kerze geht zuerst durch das Loch und trifft danach auf das Transparentpapier.', 'Zuerst Kerze, dann Loch, dann Papier.']],
    messen: [['Das Lineal beginnt am Rand des Bildes bei 0. Lies an der roten Marke ab.', 'Schau auf das Lineal. Die rote Marke zeigt die Höhe.'], ['Verändere nur den Abstand der Kerze. Lochkamera und Schirm bleiben stehen.', 'Schiebe nur die Kerze. Die Kamera bleibt stehen.']],
    auswerten: [['Suche zuerst den Abstand g auf der Achse nach rechts und gehe dann senkrecht nach oben.', 'Zuerst nach rechts zu g. Dann nach oben zu B.'], ['Bild und Kerze verhalten sich wie die Abstände: B : G = b : g.', 'Es gilt: B : G = b : g.']],
  },
  glossar: [
    ['Lochkamera', ['Dunkler Kasten mit einem kleinen Loch vorn und einem Schirm hinten.', 'Ein Kasten. Vorne ist ein kleines Loch. Hinten ist ein Schirm.'], '<path d="M25 10h55v40H25V34M25 26V10"/><path d="M80 10v40" stroke="#9aa2ab" stroke-width="6"/>'],
    ['Transparentpapier', ['Dünnes Papier, durch das Licht hindurchscheint. Man sieht das Bild von hinten.', 'Dünnes Papier. Licht scheint durch.'], '<path d="M28 8h44v44H28z" fill="#fffbe8"/><path d="M8 30h16M76 30h16" stroke="#c98a00"/>'],
    ['Gegenstandsweite', ['Abstand vom Gegenstand bis zum Loch, Formelzeichen g.', 'Der Abstand von der Kerze zum Loch. Kurz: g.'], '<path d="M14 18v26" stroke-width="7"/><path d="M84 8v18M84 34v18"/><path d="M22 30h54M30 24l-8 6 8 6M68 24l8 6-8 6"/>'],
    ['Bildweite', ['Abstand vom Loch bis zum Schirm, Formelzeichen b.', 'Der Abstand vom Loch zum Schirm. Kurz: b.'], '<path d="M18 8v18M18 34v18"/><path d="M84 8v44" stroke="#9aa2ab" stroke-width="6"/><path d="M26 30h50M34 24l-8 6 8 6M68 24l8 6-8 6"/>'],
  ],
  mappe: {
    weg: ['Ich habe eine LED-Kerze vor eine Lochkamera gestellt und ihren Abstand zum Loch verändert. Zu jedem Abstand habe ich die Höhe des Bildes auf dem Schirm gemessen.', 'Ich habe eine LED-Kerze vor eine Lochkamera gestellt. Dann habe ich die Kerze verschoben. Ich habe jedes Mal das Bild gemessen.'],
    echt: ['Wir haben eine Lochkamera gebaut, eine LED-Kerze davor verschoben und zu jedem Abstand die Höhe des Bildes gemessen.', 'Wir haben eine Lochkamera gebaut. Wir haben eine LED-Kerze verschoben. Wir haben jedes Mal das Bild gemessen.'],
    merke: ['Licht geht geradeaus durch das Loch, deshalb steht das Bild auf dem Kopf. Je weiter der Gegenstand vom Loch entfernt ist, desto kleiner ist das Bild. Es gilt B : G = b : g.', 'Licht geht gerade durch das Loch. Das Bild steht auf dem Kopf. Ist der Gegenstand weit weg, ist das Bild klein. Es gilt: B : G = b : g.'],
  },

  kamera: { schraeg: [0.88, 1.12, 14.8], vorn: [0, 1.4, 14], ziel: [0.3, 0.15, 0] },
  szene(k) {
    k.tisch(14, 6);
    k.dunkel(0.45);
    // Maßband: 0 liegt unter dem Loch, die Zahlen wachsen zur Kerze hin
    k.tafel(9.6, 0.5, (s, w, h) => {
      s.fillStyle = '#ffd84d'; s.fillRect(0, 0, w, h); s.fillStyle = '#1a1a1a'; s.font = `bold ${h * 0.44}px ${k.SCHRIFT}`; s.textAlign = 'center';
      for (let i = 0; i <= 60; i++) { const x = w * (9.3 - i * M) / 9.6, gross = i % 10 === 0; s.fillRect(x - 1, 0, gross ? 3 : 2, h * (gross ? 0.4 : i % 5 ? 0.16 : 0.28)); if (gross) s.fillText(i, x, h * 0.9); }
    }, [LOCH - 4.5, 0.01, 1.6], undefined, { liegt: true }).neu();
    k.platz('links', [x3(45), 0, 0]); k.platz('mitte', [LOCH + 0.5, 0, 0], { marke: 0.8 }); k.platz('rechts', [LOCH + 15 * M, 0, 0], { marke: 0.8 });

    const kerze = k.teil('kerze'), klotz = k.box(1, 1, 1, 0xa8743c, [0, 0, 0], kerze);
    const wachs = k.zylinder(DICK * M, 1, k.mat(0xfff0c8, { emissive: 0xffc860, emissiveIntensity: 0.55 }), [0, 0, 0], kerze);
    k.zylinder(DICK * M * 0.75, 0.02, k.mat(0xffe9a8, { emissive: 0xffd060, emissiveIntensity: 0.9 }), [0, 0.505, 0], wachs);
    const flamme = k.kugel(FLAMME * M / 2, new k.T.MeshBasicMaterial({ color: 0xffa81e }), [0, 0, 0], kerze);
    flamme.scale.set(0.55, 1, 0.55);

    const pappe = k.mat(0xb98a55), glas = () => k.mat(0xdfeaf7, { transparent: true, opacity: 0.16, depthWrite: false });
    const karton = k.teil('karton'), kiste = k.gruppe([-0.5, 0, 0], karton), L = KARTON * M;
    for (const [y, h] of [[0.57, 1.14], [1.83, 1.14]]) k.box(0.05, h, 2.1, pappe, [0, y, 0], kiste); // Vorderwand mit Loch in der Mitte
    for (const z of [-0.555, 0.555]) k.box(0.05, 0.12, 0.99, pappe, [0, 1.2, z], kiste);
    k.box(L, 0.05, 2.1, pappe, [L / 2, 0.025, 0], kiste); k.box(L, 0.05, 2.1, pappe, [L / 2, 2.375, 0], kiste); k.box(L, 2.3, 0.05, pappe, [L / 2, 1.2, -1.025], kiste);
    k.box(L, 2.3, 0.02, glas(), [L / 2, 1.2, 1.03], kiste);

    const auszug = g => {
      const innen = k.mat(0x8a6238);
      k.box(L, 0.04, 1.96, innen, [-L / 2, 0.08, 0], g); k.box(L, 0.04, 1.96, innen, [-L / 2, 2.32, 0], g); k.box(L, 2.2, 0.04, innen, [-L / 2, 1.2, -0.96], g);
      k.box(L, 2.2, 0.02, glas(), [-L / 2, 1.2, 0.97], g);
      for (const z of [-0.98, 0.98]) k.box(0.08, 2.4, 0.12, innen, [0, 1.2, z], g);
      for (const y of [0.06, 2.34]) k.box(0.08, 0.12, 2.08, innen, [0, y, 0], g);
    };
    const schirm = k.teil('schirm'); auszug(schirm);
    const bild = k.tafel(1.84, 2.16, (c, w, h, B = 0, G = 1) => {
      const cm = w / (1.84 / M), mx = w * 0.42, my = h / 2;
      c.fillStyle = '#6f6c62'; c.fillRect(0, 0, w, h);
      if (!B) return;
      const v = B / G * cm, oben = my - B / 2 * cm, unten = my + B / 2 * cm, d = DICK * v;
      c.fillStyle = '#fff6d2'; c.fillRect(mx - d, oben, 2 * d, B * cm - FLAMME * v); c.strokeStyle = '#c98a00'; c.lineWidth = 2; c.strokeRect(mx - d, oben, 2 * d, B * cm - FLAMME * v);
      c.fillStyle = '#ff9a10'; c.beginPath(); c.ellipse(mx, unten - FLAMME * v / 2, FLAMME * v * 0.3, FLAMME * v / 2, 0, 0, 7); c.fill();
      const lx = w * 0.8; c.fillStyle = '#ffd84d'; c.fillRect(lx, oben, w * 0.2, h); c.fillStyle = '#1a1a1a'; c.font = `bold ${cm * 1.15}px ${k.SCHRIFT}`; c.textAlign = 'right'; c.textBaseline = 'middle';
      for (let i = 0; oben + i * cm < h; i++) { c.fillRect(lx, oben + i * cm - 1, w * (i % 2 ? 0.04 : 0.07), 2); if (i && i % 2 === 0) c.fillText(i, w - 3, oben + i * cm + 1); }
    }, [0, 1.2, 0], schirm, { px: 220 });
    bild.rotation.y = Math.PI / 2;
    const blech = k.teil('blech'); auszug(blech);
    k.box(0.04, 2.16, 1.84, k.mat(0x9aa2ab, { metalness: 0.6, roughness: 0.35 }), [0, 1.2, 0], blech);

    const strahlen = [SPITZE, FUSS].map(f => [k.strahl([0, 0, 0], [1, 0, 0], f, 0.022), k.strahl([0, 0, 0], [1, 0, 0], f, 0.022)]);
    k.ziehbar(kerze, 'g', { wert: x => (LOCH - x) / M, hoehe: 1 });
    return z => {
      const { G } = z.p, fuss = (MITTE - G / 2) * M, spitze = (MITTE + G / 2) * M;
      klotz.scale.set(1.1, fuss, 1.1); klotz.position.y = fuss / 2;
      wachs.scale.y = (G - FLAMME) * M; wachs.position.y = fuss + wachs.scale.y / 2;
      flamme.position.y = spitze - FLAMME * M / 2;
      bild.neu(z.r?.B || 0, G);
      for (const s of strahlen.flat()) s.visible = !!z.r;
      if (!z.r) return;
      kerze.position.x = x3(z.e.g); schirm.position.x = LOCH + z.e.b * M;
      const halb = z.r.B * M / 2, ende = LOCH + z.e.b * M - 0.02, loch = [LOCH, MITTE * M, 0];
      strahlen[0][0].setze([x3(z.e.g), spitze, 0], loch); strahlen[0][1].setze(loch, [ende, loch[1] - halb, 0]);
      strahlen[1][0].setze([x3(z.e.g), fuss, 0], loch); strahlen[1][1].setze(loch, [ende, loch[1] + halb, 0]);
    };
  },
  plan(z) { // von der Seite
    const S = 6.4, X = cm => 436 + cm * S, Y = cm => 250 - (cm - MITTE) * S * 1, { G } = z.p, g = z.r ? z.e.g : 45, b = z.r ? z.e.b : 15;
    const ort = { links: X(-g), mitte: X(0), rechts: X(b) }, boden = Y(0), oben = Y(16);
    const kasten2 = (x, farbe) => pfad(`M${x - KARTON * S} ${oben + 5}H${x}M${x - KARTON * S} ${boden - 5}H${x}`, { stroke: '#8a6238' }) + linie(x, oben, x, boden, { stroke: farbe, 'stroke-width': 6 });
    const male = {
      kerze: x => kasten(x - 15, Y(MITTE - G / 2), 30, boden - Y(MITTE - G / 2), { fill: '#c79a5f' }) + kasten(x - DICK * S, Y(MITTE + G / 2 - FLAMME), 2 * DICK * S, (G - FLAMME) * S, { fill: '#fff0c8' }) + `<ellipse cx="${x}" cy="${Y(MITTE + G / 2 - FLAMME / 2)}" rx="5" ry="${FLAMME * S / 2}" fill="#ffa81e" stroke="#141a2e" stroke-width="2"/>`,
      karton: x => pfad(`M${x} ${Y(MITTE + 0.5)}V${oben}H${x + KARTON * S}M${x} ${Y(MITTE - 0.5)}V${boden}H${x + KARTON * S}`, { stroke: '#8a6238', 'stroke-width': 5 }),
      schirm: x => kasten2(x, '#9aa2ab'), blech: x => kasten2(x, '#141a2e'),
    };
    let s = linie(15, boden + 2, 585, boden + 2) + text(300, 30, 'Blick von der Seite', { 'font-size': 15 });
    for (const [id, x] of Object.entries(ort)) s += z.plaetze[id] ? male[z.plaetze[id]](x) : kreis(x, boden - 14, 12, { 'stroke-dasharray': '5 4' });
    if (z.plaetze.links === 'kerze') s += text(ort.links, oben - 12, 'Kerze');
    if (z.plaetze.mitte === 'karton') s += text(X(3), oben - 12, 'Lochkamera');
    if (!z.r) return s;
    const halb = z.r.B * S / 2, my = Y(MITTE), xs = ort.rechts;
    s += pfad(`M${ort.links} ${Y(MITTE + G / 2)}L${X(0)} ${my}L${xs} ${my + halb}`, { stroke: '#e06000', 'stroke-width': 2 }) + pfad(`M${ort.links} ${Y(MITTE - G / 2)}L${X(0)} ${my}L${xs} ${my - halb}`, { stroke: '#1746d1', 'stroke-width': 2 });
    s += pfeil(xs + 12, my - halb, xs + 12, my + halb, { farbe: '#c01530', dicke: 3 }) + text(xs + 20, my + 6, 'B', { 'text-anchor': 'start', fill: '#c01530' });
    const mass = (a, b2, name) => linie(a, 324, a, 340, { 'stroke-width': 2 }) + linie(b2, 324, b2, 340, { 'stroke-width': 2 }) + linie(a, 332, b2, 332, { 'stroke-width': 2 }) + text((a + b2) / 2, 362, name);
    return s + mass(ort.links, X(0), `g = ${g} cm`) + mass(X(0), xs, `b = ${b} cm`);
  },
  status: z => [`Kerze ${z.e.g} cm vor dem Loch, Schirm ${z.e.b} cm dahinter. Eine Wand ist zum Hineinschauen durchsichtig.`, `Kerze: ${z.e.g} cm vor dem Loch. Du kannst an der Kerze ziehen.`],

  echt: {
    messen: { gleich: [], mindest: 4 },
    auswerten: { diagramm, rechnungen: werte => [vergleich(werte)] },
    rechenauftrag: ['Vergleiche zwei Abstände, von denen einer doppelt so groß ist wie der andere: Teile das größere Bild durch das kleinere.', 'Nehmt einen Abstand und den doppelten Abstand. Rechnet: großes Bild durch kleines Bild.'],
  },
  unterlagen: {
    material: [
      { id: 'karton', name: 'Schuhkarton oder große Dose', anzahl: 1, hinweis: 'innen möglichst dunkel, etwa 15 bis 20 cm tief' },
      { id: 'papier', name: 'Transparentpapier oder Butterbrotpapier', anzahl: 1, hinweis: 'als Schirm, etwas größer als die offene Seite' },
      { id: 'folie', name: 'Stück Alufolie', anzahl: 1, hinweis: 'etwa 5 cm × 5 cm, für ein sauberes Loch' },
      { id: 'nadel', name: 'Pinnnadel', anzahl: 1, hinweis: 'Loch mit 1 bis 2 mm Durchmesser' },
      { id: 'kerze', name: 'helle LED-Kerze', anzahl: 1, hinweis: 'heller: Smartphone mit dem Foto einer Kerze, volle Helligkeit' },
      { id: 'lineal', name: 'Lineal', anzahl: 2, hinweis: 'eines für den Abstand, eines für das Bild' },
      { id: 'klebeband', name: 'Klebeband und Schere', anzahl: 1 },
    ],
    sicherheit: [
      ['Schaut nie durch das Loch oder mit der Lochkamera in die Sonne. Das schädigt die Augen dauerhaft.', 'Schaut nie in die Sonne, auch nicht durch das Loch. Das macht die Augen kaputt.'],
      ['Nehmt eine LED-Kerze. Eine Kerze mit Flamme kann Papier und Karton anzünden.', 'Nehmt eine LED-Kerze. Echtes Feuer ist verboten.'],
      ['Stecht das Loch auf einer festen Unterlage und stecht von euch weg.', 'Vorsicht mit der Nadel. Legt etwas Festes unter die Folie.'],
      ['Räumt Taschen aus dem Weg, bevor der Raum dunkel wird.', 'Räumt die Taschen weg. Dann macht das Licht aus.'],
    ],
    aufbauten: [{ auftrag: ['Baut aus einem Karton eine Lochkamera.', 'Baut eine Lochkamera.'], schritte: [
      ['Schneidet in eine kurze Seite des Kartons ein Fenster von etwa 3 cm × 3 cm. Klebt die Alufolie darüber.', 'Schneidet ein Fenster in den Karton: 3 cm breit, 3 cm hoch. Klebt Alufolie darüber.'],
      ['Stecht mit der Nadel ein Loch in die Mitte der Alufolie.', 'Stecht ein kleines Loch in die Mitte der Folie.'],
      ['Schneidet die Seite gegenüber aus und klebt dort das Transparentpapier glatt auf.', 'Schneidet die andere Seite aus. Klebt dort das Transparentpapier fest. Es ist ganz glatt.'],
      ['Schließt den Karton und stellt die Kerze so auf, dass ihre Mitte auf Höhe des Lochs ist.', 'Macht den Karton zu. Stellt die Kerze vor das Loch. Die Mitte der Kerze ist so hoch wie das Loch.'],
    ] }],
    durchfuehrung: [
      ['Dunkelt den Raum ab. Stellt die Kerze 20 cm vor das Loch und messt auf dem Transparentpapier die Höhe des Bildes.', 'Macht den Raum dunkel. Die Kerze steht 20 cm vor dem Loch. Messt das Bild auf dem Papier.'],
      ['Verschiebt nur die Kerze, zum Beispiel auf 30, 40 und 60 cm, und messt jedes Mal.', 'Schiebt nur die Kerze: 30, 40 und 60 cm. Messt jedes Mal.'],
    ],
    fehler: [
      [['Man sieht kein Bild.', 'Ihr seht kein Bild.'], ['Dunkelt den Raum besser ab, nehmt eine hellere Lichtquelle oder macht das Loch etwas größer.', 'Der Raum muss dunkler sein. Oder nehmt ein helleres Licht. Oder macht das Loch etwas größer.']],
      [['Das Bild ist unscharf.', 'Das Bild ist nicht scharf.'], ['Das Loch ist zu groß oder ausgefranst. Klebt neue Alufolie auf und stecht ein kleineres Loch.', 'Das Loch ist zu groß. Nehmt neue Folie. Stecht ein kleines Loch.']],
    ],
    lehrkraft: {
      vorbereitung: ['Raum gut abdunkeln können.', 'Lichtquelle testen: Viele LED-Kerzen leuchten nur an der Flamme. Dann wird die Höhe der leuchtenden Flamme abgebildet und gemessen.', 'Fenster in den Kartons vorher schneiden, das spart etwa 10 Minuten.'],
      erwartung: ['Doppelte Gegenstandsweite ergibt ein halb so hohes Bild.', 'Beispiel: Gegenstand 12 cm, Schirm 15 cm hinter dem Loch: bei 20 cm etwa 9 cm, bei 40 cm etwa 4,5 cm, bei 60 cm etwa 3 cm.', 'Der Rand des Bildes ist um 2 bis 3 mm unscharf, die Ablesung ist entsprechend ungenau.'],
      typisch: ['Vorstellung, das Bild entstehe im Loch oder das Loch drehe das Licht um.', 'Abstand wird bis zum Schirm statt bis zum Loch gemessen.', 'Bild steht auch seitenverkehrt, das fällt bei einer Kerze nicht auf.'],
    },
  },
};
