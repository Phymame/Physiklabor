// Bilder mit der Sammellinse: dünne Linse, f = 10 cm, Linsengleichung 1/f = 1/g + 1/b, Vergrößerung B/G = b/g. Längen in cm.
// Der Schirm steht immer dort, wo das Bild scharf ist. Gibt es kein scharfes Bild (g kleiner oder gleich f), bleibt er bei 20 cm stehen.
// Vereinfachungen: keine Linsenfehler, die Kerze ist flach und steht mit ihrer Mitte auf der Achse.
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { bankLinse, bankSchirm, linse2d, nurFalsche, reiter, schiene, spiegel, spiegel2d } from '../brechung/geraete.js';

const F = 10, M = 0.17, LX = 0.3, HOCH = 1.85, RL = 3.5, SCHIRM = 15; // Brennweite, Maßstab, Ort der Linse, Höhe der Achse, Radius der Linse, Schirm
const KEIN = ['Kein scharfes Bild auf dem Schirm', 'Es gibt kein scharfes Bild.'];
const zahl = x => String(+x.toFixed(1)).replace('.', ',');

export default {
  titel: 'Bilder mit der Sammellinse',
  frage: ['Wie hängt das Bild auf dem Schirm davon ab, wie weit die Kerze von der Linse entfernt ist?', 'Die Kerze steht nah oder weit weg von der Linse. Wie sieht das Bild aus?'],
  parameter: zufall => ({ G: zufall(4, 6, 0.5) }), // Höhe der Kerze mit Flamme
  regler: [{ id: 'g', name: ['Abstand Kerze – Linse', 'Abstand von der Kerze zur Linse'], einheit: 'cm', min: 5, max: 35, schritt: 5, start: 25 }],
  rechne(e, p) {
    const scharf = e.g > F, b = scharf ? F * e.g / (e.g - F) : 20, m = b / e.g;
    // Radius des Lichtflecks von einem Punkt der Kerze, wenn das Bild nicht scharf ist: 1/b' = 1/f − 1/g
    return { scharf, b, m, B: p.G * m, fleck: scharf ? 0 : RL * Math.abs(1 - b * (1 / F - 1 / e.g)) };
  },

  vermutung: {
    frage: ['Du schiebst die Kerze näher an die Linse und stellst das Bild wieder scharf. Wie ändert sich das Bild?', 'Die Kerze kommt näher zur Linse. Was macht das scharfe Bild?'],
    antworten: [['kleiner', ['Es wird kleiner', 'Es wird kleiner.']], ['gleich', ['Es bleibt gleich groß', 'Es bleibt gleich.']], ['groesser', ['Es wird größer', 'Es wird größer.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz links', 'Platz links'] }, { id: 'mitte', name: ['Platz in der Mitte', 'Platz in der Mitte'] }, { id: 'rechts', name: ['Platz rechts', 'Platz rechts'] }],
    teile: [{ id: 'linse', name: ['Sammellinse', 'Sammellinse'] }, { id: 'schirm', name: ['Schirm', 'Schirm'] }, { id: 'kerze', name: ['LED-Kerze', 'LED-Kerze'] }, { id: 'spiegel', name: ['Spiegel', 'Spiegel'], ab: 2 }],
    loesung: { links: 'kerze', mitte: 'linse', rechts: 'schirm' },
    fehler: p => (p.mitte === 'schirm' ? ['Der Schirm steht vor der Linse. Das Licht muss zuerst durch die Linse.', 'Der Schirm steht vor der Linse. Das Licht muss zuerst durch die Linse.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'weit', name: ['Kerze 30 cm vor der Linse (dreifache Brennweite)', 'Kerze 30 cm vor der Linse'], einstellung: { g: 30 } },
      { id: 'doppelt', name: ['Kerze 20 cm vor der Linse (doppelte Brennweite)', 'Kerze 20 cm vor der Linse'], einstellung: { g: 20 } },
      { id: 'nah', name: ['Kerze 15 cm vor der Linse (anderthalbfache Brennweite)', 'Kerze 15 cm vor der Linse'], einstellung: { g: 15 } },
      { id: 'lupe', ab: 2, name: ['Kerze 5 cm vor der Linse (halbe Brennweite)', 'Kerze 5 cm vor der Linse'], einstellung: { g: 5 } },
    ],
    felder: [
      { id: 'groesse', name: ['Wie groß ist das Bild auf dem Schirm?', 'Wie groß ist das Bild auf dem Schirm?'], wahl: [['groesser', ['Größer als die Kerze', 'Größer als die Kerze.']], ['gleich', ['Genauso groß wie die Kerze', 'Genauso groß wie die Kerze.']], ['kleiner', ['Kleiner als die Kerze', 'Kleiner als die Kerze.']], ['kein', KEIN]] },
      { id: 'lage', name: ['Wie steht das Bild auf dem Schirm?', 'Wie steht das Bild auf dem Schirm?'], wahl: [['auf', ['Aufrecht', 'Richtig herum.']], ['kopf', ['Auf dem Kopf', 'Auf dem Kopf.']], ['kein', KEIN]] },
    ],
    soll: r => (r.scharf ? { groesse: Math.abs(r.m - 1) < 0.01 ? 'gleich' : r.m > 1 ? 'groesser' : 'kleiner', lage: 'kopf' } : { groesse: 'kein', lage: 'kein' }),
    sollEcht: f => ({ weit: { groesse: 'kleiner', lage: 'kopf' }, doppelt: { lage: 'kopf' }, nah: { groesse: 'groesser', lage: 'kopf' }, lupe: { groesse: 'kein', lage: 'kein' } }[f.id]),
    anzeigen: z => [{ art: 'bild', name: ['Links die Kerze, rechts der Schirm. Beide im gleichen Maßstab, 1 Kästchen ist 1 cm.', 'Links ist die Kerze. Rechts ist der Schirm. 1 Kästchen ist 1 cm.'], flaeche: '0 0 600 330', svg: vergleich(z) }],
  },
  auswerten: {
    rechnungen: () => [
      { id: 'mal', name: ['Die Kerze steht 15 cm vor der Linse, das scharfe Bild 30 cm dahinter. Wie viel Mal so groß wie die Kerze ist das Bild?', 'Die Kerze steht bei 15 cm. Das Bild ist bei 30 cm. Wie viel Mal so groß ist das Bild?'], einheit: 'Mal', wert: 2, toleranz: 0.05,
        ansatz: { 1: ['Vergrößerung = Bildweite : Gegenstandsweite = 30 cm : 15 cm', 'Rechne: 30 : 15'], 2: ['Vergrößerung = Bildweite : Gegenstandsweite', 'Rechne: Bildweite durch Gegenstandsweite.'], 3: ['Bildgröße und Gegenstandsgröße verhalten sich wie Bildweite und Gegenstandsweite.', 'Das Bild ist so viel Mal größer, wie es weiter weg ist.'] },
        fallen: [[0.5, ['Du hast falsch herum geteilt. Die Bildweite kommt zuerst.', 'Falsch herum! Zuerst die Bildweite.']], [15, ['Du hast abgezogen. Gefragt ist, wie viel Mal so groß das Bild ist.', 'Nicht minus. Du musst teilen.']]] },
      { id: 'b', ab: 2, name: ['Die Kerze steht 30 cm vor der Linse mit f = 10 cm. Berechne die Bildweite b.', 'Die Kerze steht bei g = 30 cm. Die Linse hat f = 10 cm. Wie groß ist b?'], einheit: 'cm', wert: 15, toleranz: 0.3,
        ansatz: { 1: ['1 : b = 1 : 10 − 1 : 30', '1 : b = 1 : 10 − 1 : 30'], 2: ['1 : b = 1 : f − 1 : g = 1 : 10 − 1 : 30 = 0,1 − 0,0333. Rechne aus und teile dann 1 durch das Ergebnis.', 'Rechne: 0,1 − 0,0333. Teile dann 1 durch das Ergebnis.'], 3: ['Linsengleichung: 1 : f = 1 : g + 1 : b', 'Linsengleichung: 1 : f = 1 : g + 1 : b'] },
        fallen: nurFalsche(15, 0.3, [[1 / 15, ['Das ist erst 1 : b. Teile noch 1 durch dein Ergebnis.', 'Das ist 1 : b. Rechne noch 1 durch diese Zahl.']], [20, ['Du hast die Längen direkt abgezogen. In der Linsengleichung stehen die Kehrwerte.', 'Nicht 30 − 10. Rechne zuerst 1 : 10 und 1 : 30.']], [7.5, ['Du hast die Kehrwerte addiert. Zieh 1 : g von 1 : f ab.', 'Nicht plus. Rechne 1 : f minus 1 : g.']]]) },
      { id: 'b2', ab: 3, name: ['Die Kerze steht nun 40 cm vor derselben Linse. Berechne die Bildweite b auf eine Stelle nach dem Komma.', 'Jetzt steht die Kerze bei g = 40 cm. Wie groß ist b? Runde auf 1 Stelle nach dem Komma.'], einheit: 'cm', wert: 40 / 3, toleranz: 0.2,
        ansatz: ['Linsengleichung: 1 : f = 1 : g + 1 : b', 'Linsengleichung: 1 : f = 1 : g + 1 : b'],
        fallen: [[0.075, ['Das ist erst 1 : b. Teile noch 1 durch dein Ergebnis.', 'Das ist 1 : b. Rechne noch 1 durch diese Zahl.']], [30, ['Du hast die Längen direkt abgezogen. In der Linsengleichung stehen die Kehrwerte.', 'Nicht 40 − 10. Rechne zuerst 1 : 10 und 1 : 40.']], [8, ['Du hast die Kehrwerte addiert. Zieh 1 : g von 1 : f ab.', 'Nicht plus. Rechne 1 : f minus 1 : g.']]] },
    ],
  },
  deuten: [
    { id: 'd1', f: ['Die Kerze kommt näher an die Linse, bleibt aber außerhalb der Brennweite. Was geschieht mit dem scharfen Bild?', 'Die Kerze kommt näher zur Linse, aber nicht näher als die Brennweite. Was macht das scharfe Bild?'], r: 'groesser', t: ['Vergleiche deine Fälle 30 cm, 20 cm und 15 cm. Achte auch auf den Schirm.', 'Vergleiche 30 cm, 20 cm und 15 cm. Wo steht der Schirm?'],
      a: [['kleiner', ['Es wird kleiner und liegt näher an der Linse', 'Es wird kleiner. Es ist näher an der Linse.']], ['groesser', ['Es wird größer und liegt weiter hinter der Linse', 'Es wird größer. Es ist weiter weg von der Linse.']], ['aufrecht', ['Es dreht sich um und steht aufrecht', 'Es dreht sich richtig herum.']]] },
    { id: 'd2', f: ['Du deckst die obere Hälfte der Linse mit Pappe ab. Was siehst du auf dem Schirm?', 'Pappe verdeckt die obere Hälfte der Linse. Was siehst du auf dem Schirm?'], r: 'dunkler', t: ['Von jedem Punkt der Kerze geht Licht durch alle Teile der Linse, auch durch die untere Hälfte.', 'Von jedem Punkt der Kerze geht Licht durch die ganze Linse. Auch durch die untere Hälfte.'],
      a: [['halb', ['Nur noch die halbe Kerze', 'Nur eine halbe Kerze.']], ['nichts', ['Gar kein Bild mehr', 'Kein Bild.']], ['dunkler', ['Die ganze Kerze, aber dunkler', 'Die ganze Kerze, aber dunkler.']]] },
    { id: 'd3', f: ['Eine Kamera fotografiert ein weit entferntes Haus. Wie ist das Bild auf dem Sensor in der Kamera?', 'Eine Kamera macht ein Foto von einem Haus weit weg. Wie ist das Bild in der Kamera?'], r: 'klein', t: ['Das Haus ist viel weiter weg als die doppelte Brennweite. Welcher deiner Fälle passt?', 'Das Haus ist sehr weit weg. Welcher Fall passt?'],
      a: [['klein', ['Verkleinert und auf dem Kopf', 'Klein und auf dem Kopf.']], ['auf', ['Verkleinert und aufrecht', 'Klein und richtig herum.']], ['gross', ['Vergrößert und auf dem Kopf', 'Groß und auf dem Kopf.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Steht die Kerze weit weg von der Linse, dann …', 'Je näher die Kerze an der Linse steht, desto …']],
    2: [['Beschreibe für alle vier Fälle, wie groß das Bild ist und wie es steht. Nutze das Wort Brennweite.', 'Beschreibe alle 4 Fälle. Wie groß ist das Bild? Wie steht es? Benutze das Wort Brennweite.'], []],
    3: [['Ein Beamer soll ein stark vergrößertes Bild an die Wand werfen. Erkläre, wie weit das kleine Bild im Gerät von der Linse entfernt sein muss und wie es eingesetzt wird.', 'Ein Beamer macht ein sehr großes Bild an der Wand. Wo muss das kleine Bild im Gerät sein? Wie herum ist es?'], []],
  },
  hilfen: {
    aufbauen: [['Das Licht der Kerze geht durch die Linse und fällt dann auf den Schirm.', 'Zuerst die Kerze, dann die Linse, dann der Schirm.']],
    beobachten: [['Vergleiche in der vergrößerten Ansicht die Kästchen: Wie hoch ist die Kerze, wie hoch das Bild?', 'Zähle die Kästchen. Wie hoch ist die Kerze? Wie hoch ist das Bild?'], ['Schau, wo die Flamme im Bild ist: oben oder unten?', 'Wo ist die Flamme im Bild? Oben oder unten?']],
    auswerten: [['Die Gegenstandsweite g geht von der Kerze zur Linse, die Bildweite b von der Linse zum Bild.', 'g ist der Weg von der Kerze zur Linse. b ist der Weg von der Linse zum Bild.'], ['Beispiel mit anderen Zahlen: f = 6 cm, g = 12 cm. 1 : 6 − 1 : 12 = 1 : 12, also b = 12 cm.', 'Beispiel: f = 6 cm, g = 12 cm. 1 : 6 − 1 : 12 = 1 : 12. Also ist b = 12 cm.']],
  },
  glossar: [
    ['Brennweite', ['Abstand von der Linse zum Brennpunkt, Formelzeichen f. Hier sind es 10 cm.', 'So weit ist es von der Linse zum Brennpunkt. Hier: 10 cm. Zeichen: f'], '<path d="M20 4q16 26 0 52q-16 -26 0 -52z" fill="#cfeaf5"/><circle cx="82" cy="30" r="5" fill="#c01530"/><path d="M24 46H80M32 41l-8 5 8 5M72 41l8 5 -8 5"/>'],
    ['Gegenstandsweite', ['Abstand vom Gegenstand zur Linse, Formelzeichen g.', 'So weit ist die Kerze von der Linse weg. Zeichen: g'], '<path d="M12 48V20" stroke-width="6"/><path d="M12 18q-5 -6 0 -14q5 8 0 14z" fill="#ffc400"/><path d="M82 4q16 26 0 52q-16 -26 0 -52z" fill="#cfeaf5"/><path d="M20 36H70M28 31l-8 5 8 5M62 31l8 5 -8 5"/>'],
    ['Bildweite', ['Abstand von der Linse zum scharfen Bild, Formelzeichen b.', 'So weit ist das scharfe Bild von der Linse weg. Zeichen: b'], '<path d="M18 4q16 26 0 52q-16 -26 0 -52z" fill="#cfeaf5"/><path d="M86 4v52" stroke-width="7"/><path d="M30 36H78M38 31l-8 5 8 5M70 31l8 5 -8 5"/>'],
    ['Lupe', ['Sammellinse, die man näher als die Brennweite an den Gegenstand hält. Schaut man hindurch, sieht man ihn vergrößert.', 'Eine Sammellinse ganz nah am Gegenstand. Du schaust durch. Dann siehst du alles größer.'], '<circle cx="42" cy="26" r="20" fill="#cfeaf5"/><path d="M57 41L78 56" stroke-width="7"/>'],
  ],
  mappe: {
    weg: ['Ich habe eine LED-Kerze in verschiedenen Abständen vor eine Sammellinse mit 10 cm Brennweite gestellt, das Bild auf dem Schirm scharf gestellt und seine Größe und Lage beobachtet.', 'Ich habe eine LED-Kerze vor eine Sammellinse gestellt. Ich habe den Abstand verändert. Dann habe ich das Bild auf dem Schirm angeschaut.'],
    echt: ['Wir haben eine LED-Kerze in verschiedenen Abständen vor eine Sammellinse gestellt, das Bild auf dem Schirm scharf gestellt und seine Größe und Lage beobachtet.', 'Wir haben eine LED-Kerze vor eine Sammellinse gestellt. Wir haben den Abstand verändert. Dann haben wir das Bild auf dem Schirm angeschaut.'],
    merke: ['Steht der Gegenstand außerhalb der Brennweite, entsteht auf dem Schirm ein umgekehrtes Bild. Weiter als die doppelte Brennweite: verkleinert. Zwischen einfacher und doppelter Brennweite: vergrößert. Innerhalb der Brennweite gibt es kein Bild auf dem Schirm.', 'Das Bild auf dem Schirm steht auf dem Kopf. Kerze weit weg: kleines Bild. Kerze näher: großes Bild. Kerze näher als die Brennweite: kein Bild auf dem Schirm.'],
  },
  kamera: { schraeg: [-0.42, 1.12, 15], vorn: [0, 1.3, 14.5], oben: [0, 0.1, 14.5], ziel: [0, 1.1, 0] },
  szene(k) {
    k.tisch(13.4, 6.4);
    k.dunkel(0.45);
    schiene(k, -6, 5.9);
    const l = 68 * M; // Maßstab mit der 0 bei der Linse
    k.tafel(l, 0.66, (c, w, h) => {
      c.fillStyle = '#ffd84d'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.font = `bold ${Math.round(h * 0.42)}px ${k.SCHRIFT}`; c.textAlign = 'center';
      const eins = w / 68;
      for (let i = -35; i <= 30; i++) { const x = (i + 36.5) * eins, gross = i % 5 === 0; c.fillRect(x - 1, 0, gross ? 3 : 2, h * (gross ? 0.38 : 0.18)); if (i % 10 === 0) c.fillText(Math.abs(i), x, h * 0.88); }
    }, [LX - 2.5 * M, 0.012, 1.45], undefined, { px: 180, liegt: true }).neu();
    k.platz('links', [LX - 25 * M, 0.17, 0], { marke: 0.8 }); k.platz('mitte', [LX, 0.17, 0], { marke: 0.8 }); k.platz('rechts', [LX + 20 * M, 0.17, 0], { marke: 0.8 });
    const H = HOCH - 0.17;
    const kerze = k.teil('kerze'), koerper = k.gruppe([0, H, 0], kerze), stab = k.gruppe([0, 0, 0], kerze);
    reiter(k, stab, 1.1);
    const teller = k.zylinder(0.34, 0.05, 0x59606e, [0, 0, 0], kerze);
    // Kerze mit Höhe 1, Mitte im Ursprung: Wachs 0,62, Docht, Flamme 0,34
    k.zylinder(0.15, 0.62, 0xf6efdc, [0, -0.19, 0], koerper); k.zylinder(0.115, 0.015, 0xe4d7b4, [0, 0.12, 0], koerper);
    k.zylinder(0.012, 0.06, 0x222222, [0, 0.14, 0], koerper);
    const flamme = k.mat(0xffc43a, { emissive: 0xffa000, emissiveIntensity: 1 });
    const punkte = [[0, 0], [0.05, 0.03], [0.075, 0.1], [0.06, 0.19], [0.025, 0.28], [0, 0.34]].map(([x, y]) => new k.T.Vector2(x, y)), form = new k.T.Mesh(new k.T.LatheGeometry(punkte, 24), flamme);
    form.position.y = 0.16; koerper.add(form);
    bankLinse(k, k.teil('linse'), H, { r: RL * M, dicke: 0.15 });
    spiegel(k, k.teil('spiegel'));
    const schirm = k.teil('schirm'), GR = SCHIRM * M;
    const flaeche = bankSchirm(k, schirm, H, GR, (c, w, h, an, G, m, fleck) => {
      const cm = w / SCHIRM;
      c.fillStyle = '#e4e8ef'; c.fillRect(0, 0, w, h);
      if (an && fleck) { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, (fleck + G * m / 2) * cm); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, 'rgba(255,240,184,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
      c.strokeStyle = '#aab4c6'; c.lineWidth = 1.5;
      for (let i = 0.5; i < SCHIRM; i++) { c.beginPath(); c.moveTo(i * cm, 0); c.lineTo(i * cm, h); c.moveTo(0, i * cm); c.lineTo(w, i * cm); c.stroke(); }
      if (!an || fleck) return;
      const q = G * m * cm; // Bildhöhe, auf dem Kopf
      c.translate(w / 2, h / 2); c.scale(q, -q);
      c.fillStyle = '#c9b98c'; c.fillRect(-0.15, -0.12, 0.3, 0.62);
      c.fillStyle = '#ff9d00'; c.beginPath(); c.moveTo(0, -0.5); c.quadraticCurveTo(0.15, -0.28, 0, -0.16); c.quadraticCurveTo(-0.15, -0.28, 0, -0.5); c.fill();
      c.lineWidth = 0.02; c.strokeStyle = '#6b4a10'; c.stroke(); c.strokeRect(-0.15, -0.12, 0.3, 0.62);
      c.setTransform(1, 0, 0, 1, 0, 0);
    });
    const strahlen = [0, 1, 2, 3, 4].map(() => k.strahl([0, 0, 0], [1, 0, 0], 0xffb000, 0.022));
    k.ziehbar(kerze, 'g', { wert: x => (LX - x) / M });
    return z => {
      const G = z.p.G * M;
      koerper.scale.set(0.95, G, 0.95);
      teller.position.y = H - G / 2 - 0.03;
      stab.scale.y = (H - G / 2 - 0.05) / 1.1;
      flamme.emissiveIntensity = z.r ? 1 : 0.4;
      flaeche.neu(!!z.r, z.p.G, z.r ? +z.r.m.toFixed(3) : 0, z.r ? +z.r.fleck.toFixed(2) : 0);
      for (const s of strahlen) s.visible = false;
      if (!z.r) return;
      kerze.position.x = LX - z.e.g * M; schirm.position.x = LX + z.r.b * M;
      strahlenweg(z, (HOCH - 0.17) / M).forEach(([a, b], i) => strahlen[i].setze([LX + a[0] * M, HOCH + a[1] * M, 0], [LX + b[0] * M, HOCH + b[1] * M, 0]));
    };
  },
  plan(z) {
    const E = 8, X = cm => 310 + cm * E, Y = 165, p = z.plaetze, g = z.r ? z.e.g : 25, b = z.r ? z.r.b : 20, ort = { links: X(-g), mitte: X(0), rechts: X(b) };
    let s = linie(20, 285, 580, 285, { 'stroke-width': 8, stroke: '#aeb6c0' });
    for (let c = -35; c <= 30; c += 5) s += linie(X(c), 296, X(c), c % 10 ? 303 : 308, { 'stroke-width': 2 }) + (c % 10 ? '' : text(X(c), 326, Math.abs(c), { 'font-size': 16 }));
    s += text(300, 350, 'Abstand von der Linse in cm', { 'font-size': 16 }) + linie(24, Y, 576, Y, { 'stroke-width': 1.2, 'stroke-dasharray': '10 6' });
    for (const v of [-20, -10, 10, 20]) s += kreis(X(v), Y, 3.5, { fill: '#c01530', stroke: 'none' }) + (Math.abs(v) === 10 ? text(X(v), Y + 24, 'F', { 'font-size': 16, fill: '#c01530' }) : '');
    if (z.r) for (const [a, c] of strahlenweg(z, 14)) s += linie(X(a[0]).toFixed(1), (Y - a[1] * E).toFixed(1), X(c[0]).toFixed(1), (Y - c[1] * E).toFixed(1), { stroke: '#c98a00', 'stroke-width': 2.2 });
    for (const q of ['links', 'mitte', 'rechts']) {
      const x = ort[q], t = p[q];
      if (!t) { s += kreis(x, Y, 13, { 'stroke-dasharray': '5 4' }); continue; }
      s += linie(x, 283, x, Y + (t === 'kerze' ? z.p.G * E / 2 : 34), { stroke: '#59606e' }) + kasten(x - 11, 272, 22, 13, { fill: '#23262d' });
      if (t === 'kerze') s += kerzenbild(x, Y, z.p.G * E) + text(Math.min(x, X(0) - 60), 60, 'Kerze');
      if (t === 'linse') s += linse2d(x, Y, RL * E, 7) + text(x, 60, 'Linse');
      if (t === 'spiegel') s += spiegel2d(x, Y);
      if (t === 'schirm') s += linie(x + 4, Y - 60, x + 4, Y + 60, { 'stroke-width': 7, stroke: '#9aa2ab' }) + text(x, 60, 'Schirm');
    }
    if (z.r?.scharf) s += pfeil(X(b) - 3, Y, X(b) - 3, Y + z.r.B / 2 * E, { farbe: '#c01530', dicke: 3 }) + linie(X(b) - 3, Y, X(b) - 3, Y - z.r.B / 2 * E, { stroke: '#c01530' });
    return s;
  },
  status: z => (z.r.scharf ? [`Kerze ${z.e.g} cm vor der Linse. Schirm scharf gestellt bei ${zahl(z.r.b)} cm.`, `Kerze: ${z.e.g} cm. Scharfes Bild bei ${zahl(z.r.b)} cm.`] : [`Kerze ${z.e.g} cm vor der Linse. Der Schirm steht bei ${zahl(z.r.b)} cm.`, `Kerze: ${z.e.g} cm. Schirm: ${zahl(z.r.b)} cm.`]),

  echt: {
    rechenauftrag: ['Bild bei 30 cm, Kerze bei 15 cm: Wie viel Mal so groß wie die Kerze ist das Bild? Rechne Bildweite durch Gegenstandsweite.', 'Das Bild ist bei 30 cm, die Kerze bei 15 cm. Rechne: 30 durch 15.'],
  },
  unterlagen: {
    material: [
      { id: 'kerze', name: 'LED-Kerze oder LED-Stab', anzahl: 1, hinweis: 'etwa 4 bis 6 cm hoch, mit deutlichem Oben und Unten' },
      { id: 'linse', name: 'Sammellinse, f = 10 cm', anzahl: 1, hinweis: 'in einer Halterung' },
      { id: 'schirm', name: 'Schirm mit Zentimeterpapier', anzahl: 1 },
      { id: 'bank', name: 'optische Bank oder zwei Lineale', anzahl: 1 },
    ],
    sicherheit: [
      ['Nehmt eine LED-Kerze, keine brennende Kerze.', 'Nehmt eine LED-Kerze. Kein Feuer!'],
      ['Schaut nie durch eine Linse in die Sonne oder in eine helle Lampe. Lasst Linsen nicht am Fenster liegen, sie können Papier entzünden.', 'Schaut nie durch eine Linse in die Sonne oder in eine helle Lampe. Legt Linsen nicht ans Fenster. Papier kann brennen.'],
      ['Fasst Linsen nur am Rand an. Zerbrochenes Glas räumt die Lehrkraft weg.', 'Fasst Linsen am Rand an. Glas kaputt? Holt die Lehrkraft.'],
      ['Räumt Taschen aus dem Weg, bevor der Raum dunkel wird.', 'Räumt die Taschen weg. Dann macht das Licht aus.'],
    ],
    aufbauten: [{ auftrag: ['Stellt Kerze, Linse und Schirm in eine gerade Reihe.', 'Kerze, Linse und Schirm stehen in einer Reihe.'], schritte: [
      ['Stellt die Linse fest in die Mitte. Von hier aus messt ihr alle Abstände.', 'Die Linse steht fest in der Mitte. Von hier messt ihr.'],
      ['Stellt die Kerze links von der Linse auf, mit der Mitte auf Höhe der Linsenmitte.', 'Die Kerze steht links. Sie ist so hoch wie die Mitte der Linse.'],
      ['Stellt den Schirm rechts von der Linse auf.', 'Der Schirm steht rechts.'],
    ] }],
    durchfuehrung: [
      ['Stellt die Kerze 30 cm vor die Linse. Verschiebt den Schirm, bis das Bild scharf ist.', 'Kerze bei 30 cm. Schiebt den Schirm. Stoppt, wenn das Bild scharf ist.'],
      ['Vergleicht Größe und Lage des Bildes mit der Kerze.', 'Vergleicht das Bild mit der Kerze: Größe und Richtung.'],
      ['Wiederholt das mit 20 cm und 15 cm.', 'Macht das auch mit 20 cm und 15 cm.'],
      ['Stellt die Kerze 5 cm vor die Linse und sucht mit dem Schirm ein Bild. Schaut danach durch die Linse auf die Kerze.', 'Kerze bei 5 cm. Sucht ein Bild auf dem Schirm. Schaut dann durch die Linse auf die Kerze.'],
    ],
    fehler: [
      [['Bei 15 cm findet ihr kein scharfes Bild.', 'Bei 15 cm gibt es kein scharfes Bild.'], ['Der Schirm muss weit weg stehen, etwa 30 cm hinter der Linse.', 'Schiebt den Schirm weiter weg, bis etwa 30 cm.']],
      [['Das Bild ist sehr blass.', 'Das Bild ist sehr schwach.'], ['Dunkelt den Raum besser ab oder nehmt eine hellere LED.', 'Macht den Raum dunkler.']],
    ],
    lehrkraft: {
      vorbereitung: ['Raum abdunkeln können.', 'Hat die Linse eine andere Brennweite, die Abstände anpassen: 3 f, 2 f, 1,5 f und 0,5 f.', 'In der Simulation springt der Schirm von selbst an die scharfe Stelle. Im echten Versuch suchen die Gruppen sie.'],
      erwartung: ['Kerze 30 cm: Bild bei 15 cm, halb so groß.', 'Kerze 20 cm: Bild bei 20 cm, gleich groß.', 'Kerze 15 cm: Bild bei 30 cm, doppelt so groß.', 'Kerze 5 cm: kein Bild auf dem Schirm. Durch die Linse sieht man die Kerze aufrecht und doppelt so groß (Lupe).'],
      typisch: ['Vorstellung, das Bild wandere als Ganzes durch die Linse. Dann wird erwartet, dass eine halb verdeckte Linse ein halbes Bild ergibt.', 'Ein heller Fleck wird schon für ein Bild gehalten.'],
    },
  },
};

// Strahlen von der Spitze der Flamme: durch die Mitte der Linse und parallel zur Achse. [[von, bis], …], Ort [längs, hoch] in cm
function strahlenweg(z, tief) { // tief: so weit unter der Achse endet ein Strahl spätestens
  const h = z.p.G / 2, { g } = z.e, { b } = z.r;
  const bis = (y0, steigung) => { const x = Math.min(b, steigung ? Math.max(0.1, (-tief - y0) / steigung) : b); return [x, y0 + steigung * x]; };
  return [[[-g, h], [0, h]], [[0, h], bis(h, -h / F)], [[-g, h], [0, 0]], [[0, 0], bis(0, -h / g)]];
}
function kerzenbild(x, y, h) { // h > 0 aufrecht, h < 0 auf dem Kopf
  const f = v => (y - v * h).toFixed(1), b = Math.abs(h) * 0.15;
  return pfad(`M${(x - b).toFixed(1)} ${f(-0.5)}V${f(0.12)}H${(x + b).toFixed(1)}V${f(-0.5)}z`, { fill: '#f3e6c4', 'stroke-width': 2 }) + pfad(`M${x} ${f(0.16)}Q${(x - b).toFixed(1)} ${f(0.28)} ${x} ${f(0.5)}Q${(x + b).toFixed(1)} ${f(0.28)} ${x} ${f(0.16)}z`, { fill: '#ffb000', 'stroke-width': 2 });
}
function vergleich(z) {
  const E = 18, gitter = (x0, n, farbe) => { let s = `<rect x="${x0}" y="24" width="${n * E}" height="${15 * E}" fill="${farbe}"/>`; for (let i = 0; i <= n; i++) s += linie(x0 + i * E, 24, x0 + i * E, 24 + 15 * E, { 'stroke-width': 1, stroke: '#aab4c6' }); for (let i = 0; i <= 15; i++) s += linie(x0, 24 + i * E, x0 + n * E, 24 + i * E, { 'stroke-width': 1, stroke: '#aab4c6' }); return s; };
  const mitte = 24 + 7.5 * E, { r } = z;
  let s = gitter(20, 12, '#fff') + gitter(310, 15, r.scharf ? '#eef1f6' : '#fff3cf') + kerzenbild(20 + 6 * E, mitte, z.p.G * E);
  if (r.scharf) s += kerzenbild(310 + 7.5 * E, mitte, -r.B * E);
  return s + text(20 + 6 * E, 320, 'Kerze', { 'font-size': 22 }) + text(310 + 7.5 * E, 320, 'Schirm', { 'font-size': 22 });
}
