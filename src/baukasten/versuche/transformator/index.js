// Transformator: Primärspule N1 = 600 an Wechselspannung U1 (2 bis 8 V), Sekundärspule N2 = 200 bis 1200, geschlossener Eisenkern.
// Vereinfachung: U2 = U1 · N2 / N1 · g, der Kopplungsfaktor g (0,95 bis 0,98) fasst Streufeld und Spulenwiderstand zusammen. Leerlauf mit Voltmeter.
// Größte Sekundärspannung der App: 8 V · 1200 / 600 = 16 V, also immer unter 25 V.
import { achse } from '../../rechnen.js';
import { kasten, linie, text } from '../../zeichnen.js';
import { MULTI, NETZ, SCHENKEL, SPULE, batterie, batterie2d, draht2d, fallenOhne, kern, leer, messer2d, multimeter, netz2d, netzgeraet, spule, spule2d, vorn, zahl } from '../generator/geraete.js';

const N1 = 600;

export default {
  titel: 'Transformator',
  frage: ['Wie hängt die Spannung der zweiten Spule von ihrer Windungszahl ab?', 'Die zweite Spule hat wenige oder viele Windungen. Was macht ihre Spannung?'],
  parameter: zufall => ({ g: zufall(0.95, 0.98, 0.005) }),
  regler: [
    { id: 'N2', name: ['Windungen der Sekundärspule N₂', 'Windungen der zweiten Spule (N₂)'], einheit: '', min: 200, max: 1200, schritt: 100, start: 500 },
    { id: 'U1', ab: 2, name: ['Wechselspannung am Netzgerät U₁', 'Spannung am Netzgerät (U₁)'], einheit: 'V', min: 2, max: 8, schritt: 2, start: 6 },
  ],
  rechne: (e, p) => ({ U2: Math.round(100 * e.U1 * e.N2 / N1 * p.g) / 100 }),

  vermutung: {
    frage: ['Die erste Spule hat 600 Windungen und liegt an 6 V. Die zweite Spule hat 1200 Windungen. Welche Spannung hat sie ungefähr?', 'Erste Spule: 600 Windungen, 6 V. Zweite Spule: 1200 Windungen. Wie viel Volt hat sie?'],
    antworten: [['drei', ['Etwa 3 V', 'Etwa 3 V.']], ['sechs', ['Etwa 6 V', 'Etwa 6 V.']], ['zwoelf', ['Etwa 12 V', 'Etwa 12 V.']]],
  },
  aufbau: {
    plaetze: [
      { id: 'quelle', name: ['Anschluss der ersten Spule', 'An der ersten Spule'] }, { id: 'innen', name: ['Im Innern beider Spulen', 'In beiden Spulen'] },
      { id: 'zweite', name: ['Neben der ersten Spule', 'Neben der ersten Spule'] }, { id: 'mess', name: ['Anschluss der zweiten Spule', 'An der zweiten Spule'] },
    ],
    teile: [
      { id: 'sek', name: ['Sekundärspule', 'Zweite Spule'] }, { id: 'volt', name: ['Voltmeter für Wechselspannung', 'Voltmeter'] }, { id: 'netz', name: ['Netzgerät mit Wechselspannung', 'Netzgerät (Wechselspannung)'] },
      { id: 'kern', name: ['Geschlossener Eisenkern', 'Eisenkern'] }, { id: 'batterie', name: ['Batterie', 'Batterie'], ab: 2 }, { id: 'holz', name: ['Holzrahmen', 'Rahmen aus Holz'], ab: 3 },
    ],
    loesung: { quelle: 'netz', innen: 'kern', zweite: 'sek', mess: 'volt' },
    fehler: p => (p.quelle === 'batterie' ? ['Eine Batterie liefert Gleichspannung. Ihr Strom erzeugt ein gleichbleibendes Magnetfeld, deshalb zeigt das Voltmeter nichts an. Ein Transformator braucht Wechselspannung.', 'Die Batterie macht Gleichspannung. Das Magnetfeld ändert sich nicht. Das Voltmeter zeigt nichts an. Nimm Wechselspannung.']
      : p.innen === 'holz' ? ['Holz leitet das Magnetfeld nicht von einer Spule zur anderen.', 'Holz ist nicht magnetisch. So kommt fast kein Magnetfeld in die zweite Spule.'] : null),
  },
  messen: {
    x: 'N2',
    groessen: [
      { id: 'N2', aus: 'regler', name: ['Windungen der Sekundärspule', 'Windungen der zweiten Spule'], kopf: 'N₂', stellen: 0, grenzen: [50, 1200] },
      { id: 'U1', aus: 'regler', name: ['Primärspannung', 'Spannung der ersten Spule'], kopf: 'U₁ in V', stellen: 1, grenzen: [1, 8.5] },
      { id: 'U2', aus: 'ablesen', name: ['Sekundärspannung', 'Spannung der zweiten Spule'], kopf: 'U₂ in V', stellen: 2, toleranz: 0.03, grenzen: [0.1, 25] },
    ],
    mindest: { 1: 4, 2: 5, 3: 6 }, spanne: [300, 1000], gleich: ['U1'], gleichText: ['Die Spannung am Netzgerät blieb gleich', 'Das Netzgerät blieb gleich'],
    vorschlag: [200, 400, 800, 1200], probe: [200, 400, 600, 800, 1000, 1200].map(N2 => ({ N2 })),
    anzeigen: z => [{ art: 'digital', name: ['Voltmeter an der Sekundärspule', 'Voltmeter an der zweiten Spule'], wert: z.r.U2, stellen: 2, einheit: 'V' }],
  },
  auswerten: {
    diagramm: { x: 'N2', y: 'U2', rechts: { ende: 1200, schritt: 100, titel: 'N₂' }, oben: werte => achse(Math.max(...werte.map(w => w.U2)), 'U₂ in V'), linie: 'ursprung' },
    rechnungen(werte) {
      const w = werte.at(-1), u1 = zahl(w.U1), u2 = zahl(w.U2, 2), nn = w.N2 / N1, uu = w.U2 / w.U1, drei = 3 / w.U1 * N1;
      return [
        { id: 'n', name: [`Wie viel Mal so viele Windungen wie die erste Spule (${N1}) hat die zweite Spule mit ${w.N2} Windungen?`, `Erste Spule: ${N1} Windungen. Zweite Spule: ${w.N2} Windungen. Wie viel Mal so viele sind das?`], einheit: 'Mal', wert: nn, toleranz: { rel: 0.01 },
          ansatz: { 1: [`N₂ : N₁ = ${w.N2} : ${N1}`, `Rechne: ${w.N2} : ${N1}`], 2: ['Teile N₂ durch N₁.', 'Teile N₂ durch N₁.'], 3: ['Bilde das Verhältnis der Windungszahlen.', 'Vergleiche die Windungen.'] },
          fallen: fallenOhne(nn, { rel: 0.01 }, [[1 / nn, ['Du hast falsch herum geteilt. Die Sekundärspule kommt zuerst.', 'Falsch herum! Die zweite Spule kommt zuerst.']], [w.N2 - N1, ['Du hast abgezogen. Gefragt ist, wie viel Mal so viele es sind.', 'Nicht minus rechnen. Du musst teilen.']]]) },
        { id: 'u', name: [`Wie viel Mal so groß wie U₁ ist die gemessene Spannung U₂ = ${u2} V?`, `U₁ ist ${u1} V. U₂ ist ${u2} V. Wie viel Mal so groß ist U₂?`], einheit: 'Mal', wert: uu, toleranz: { rel: 0.015 },
          ansatz: { 1: [`U₂ : U₁ = ${u2} V : ${u1} V`, `Rechne: ${u2} : ${u1}`], 2: [`Teile U₂ durch U₁ = ${u1} V.`, `Teile U₂ durch U₁. U₁ ist ${u1} V.`], 3: [`U₁ = ${u1} V`, `U₁ ist ${u1} V.`] },
          fallen: fallenOhne(uu, { rel: 0.015 }, [[1 / uu, ['Du hast falsch herum geteilt. U₂ kommt zuerst.', 'Falsch herum! U₂ kommt zuerst.']], [w.U2 - w.U1, ['Du hast abgezogen. Gefragt ist, wie viel Mal so groß die Spannung ist.', 'Nicht minus rechnen. Du musst teilen.']]]) },
        { id: 'drei', ab: 3, name: [`Wie viele Windungen braucht die zweite Spule ohne Verluste für 3 V? Es gilt U₁ = ${u1} V und N₁ = ${N1}.`, `Du brauchst 3 V. U₁ ist ${u1} V. N₁ ist ${N1}. Wie viele Windungen braucht die zweite Spule?`], einheit: 'Windungen', wert: drei, toleranz: { rel: 0.02 },
          ansatz: ['U₂ : U₁ = N₂ : N₁', 'U₂ : U₁ = N₂ : N₁'],
          fallen: fallenOhne(drei, { rel: 0.02 }, [[w.U1 / 3 * N1, ['Du hast das Verhältnis umgedreht. Für eine kleinere Spannung braucht man weniger Windungen.', 'Falsch herum! Kleine Spannung braucht wenige Windungen.']], [3 * N1, ['Du hast mit 3 malgenommen, aber U₁ vergessen.', 'Teile auch noch durch U₁.']]]) },
      ];
    },
  },
  deuten: [
    { id: 'd1', f: ['Was gilt beim Transformator?', 'Was stimmt?'], r: 'gleich', t: ['Vergleiche deine beiden Ergebnisse aus der Rechnung.', 'Schau auf deine Rechnung: Sind die beiden Zahlen fast gleich?'], a: [['immer', ['Die Sekundärspannung ist immer so groß wie die Primärspannung', 'Beide Spannungen sind immer gleich.']], ['umgekehrt', ['Je mehr Windungen die Sekundärspule hat, desto kleiner ist ihre Spannung', 'Viele Windungen an der zweiten Spule: kleine Spannung.']], ['gleich', ['Die Spannungen stehen ungefähr im selben Verhältnis wie die Windungszahlen', 'Doppelt so viele Windungen: etwa doppelte Spannung.']]] },
    { id: 'd2', f: ['Zwischen den beiden Spulen gibt es keine leitende Verbindung. Wie kommt die Spannung in die zweite Spule?', 'Die Spulen sind nicht mit Kabeln verbunden. Warum hat die zweite Spule trotzdem eine Spannung?'], r: 'feld', t: ['Welche Aufgabe hat der Eisenkern?', 'Was macht der Eisenkern?'], a: [['strom', ['Der Strom fließt durch den Eisenkern in die zweite Spule', 'Der Strom fließt durch das Eisen.']], ['feld', ['Das Magnetfeld im Eisenkern ändert sich ständig und induziert dort eine Spannung', 'Das Magnetfeld im Eisen ändert sich immer wieder. Das macht die Spannung.']], ['luft', ['Der Strom springt durch die Luft', 'Der Strom springt durch die Luft.']]] },
    { id: 'd3', f: ['Du schließt statt des Netzgeräts eine Batterie an. Was zeigt das Voltmeter nach kurzer Zeit an?', 'Du nimmst eine Batterie. Was zeigt das Voltmeter nach kurzer Zeit?'], r: 'null', t: ['Eine Batterie liefert Gleichspannung. Ändert sich dann das Magnetfeld?', 'Bei der Batterie bleibt das Magnetfeld gleich. Was heißt das?'], a: [['null', ['0 V, weil sich das Magnetfeld nicht ändert', '0 V. Das Magnetfeld ändert sich nicht.']], ['wie', ['Dasselbe wie mit Wechselspannung', 'Genau so viel wie vorher.']], ['mehr', ['Mehr, weil der Strom immer in dieselbe Richtung fließt', 'Mehr als vorher.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je mehr Windungen die Sekundärspule hat, …', 'Ein Transformator braucht Wechselspannung, weil …']],
    2: [['Erkläre, wie ein Transformator aus 6 V eine kleinere oder eine größere Spannung macht.', 'Du hast 6 V. Wie macht ein Transformator daraus mehr oder weniger Volt?'], []],
    3: [['Ein Klingeltransformator macht aus 230 V nur 8 V. Erkläre den Aufbau und berechne, wie viele Windungen die Sekundärspule bei 1150 Windungen auf der Primärseite braucht.', 'Eine Klingel braucht 8 V. Aus der Steckdose kommen 230 V. Die erste Spule hat 1150 Windungen. Wie viele hat die zweite Spule? Erkläre.'], []],
  },
  hilfen: {
    aufbauen: [['Ein Transformator braucht Wechselspannung. Das Eisen verbindet beide Spulen.', 'Du brauchst Wechselspannung. Das Eisen steckt in beiden Spulen.'], ['Das Voltmeter gehört an die zweite Spule, denn ihre Spannung willst du messen.', 'Das Voltmeter kommt an die zweite Spule.']],
    messen: [['Ändere die Windungszahl der Sekundärspule und lies danach das Voltmeter ab.', 'Stelle die Windungen ein. Lies dann das Voltmeter ab.'], ['Lass die Spannung am Netzgerät gleich. Sonst ist der Vergleich nicht fair.', 'Das Netzgerät bleibt gleich. Ändere nur die Windungen.']],
    auswerten: [['Teile jeweils den Wert der zweiten Spule durch den Wert der ersten Spule.', 'Teile immer: zweite Spule durch erste Spule.']],
  },
  glossar: [
    ['Primärspule', ['Die Spule, die an das Netzgerät angeschlossen ist. Werte: U₁, N₁.', 'Die erste Spule. Sie ist am Netzgerät. U₁ und N₁ gehören zu ihr.'], '<path d="M20 12h36M20 24h36M20 36h36M20 48h36" stroke="#c01530" stroke-width="7"/><text x="80" y="38" font-size="24" text-anchor="middle" fill="#141a2e" stroke="none">1</text>'],
    ['Sekundärspule', ['Die Spule, an der die neue Spannung entsteht. Werte: U₂, N₂.', 'Die zweite Spule. Hier misst du die neue Spannung. U₂ und N₂ gehören zu ihr.'], '<path d="M20 10h36M20 18h36M20 26h36M20 34h36M20 42h36M20 50h36" stroke="#1746d1" stroke-width="5"/><text x="80" y="38" font-size="24" text-anchor="middle" fill="#141a2e" stroke="none">2</text>'],
    ['Windung', ['Einmal Draht um die Spule herum.', 'Der Draht geht einmal um die Spule.'], '<ellipse cx="50" cy="30" rx="32" ry="16" stroke="#b8692e" stroke-width="7"/>'],
    ['Wechselspannung', ['Spannung, die ständig ihre Richtung wechselt. Zeichen: ~', 'Plus und Minus tauschen immer wieder. Zeichen: ~'], '<path d="M8 30h84" stroke-width="1.5"/><path d="M10 30q13-36 26 0t26 0 26 0"/>'],
  ],
  mappe: {
    weg: ['Ich habe an die Primärspule mit 600 Windungen eine Wechselspannung gelegt und die Spannung an Sekundärspulen mit verschiedenen Windungszahlen gemessen.', 'Die erste Spule hat 600 Windungen. Sie ist am Netzgerät. Ich habe die Windungen der zweiten Spule verändert und ihre Spannung gemessen.'],
    echt: ['Wir haben an die Primärspule mit 600 Windungen eine kleine Wechselspannung gelegt und die Spannung an verschiedenen Sekundärspulen gemessen.', 'Die erste Spule hat 600 Windungen. Sie ist am Netzgerät. Wir haben die zweite Spule getauscht und ihre Spannung gemessen.'],
    merke: ['Ein Transformator verändert Wechselspannungen. Die Spannungen verhalten sich wie die Windungszahlen: U₂ : U₁ = N₂ : N₁. In Wirklichkeit ist U₂ wegen Verlusten etwas kleiner.', 'Ein Transformator macht Wechselspannung größer oder kleiner. Mehr Windungen an der zweiten Spule heißt: mehr Spannung. U₂ : U₁ = N₂ : N₁. Echt ist U₂ etwas kleiner.'],
  },
  kamera: { schraeg: [-0.12, 1.02, 15], vorn: [0, 1.38, 13.5], ziel: [0, 1.0, 0.3] },
  szene(k) {
    k.tisch(13.8, 6.8);
    const L = -SCHENKEL, R = SCHENKEL;
    const erste = spule(k, k.szene, [L, 0, 0], 0x8f1a2c); erste.stelle(N1);
    k.schild('Primärspule', [L - 0.35, 3.25, 0], { hoehe: 0.36 });
    const name2 = k.schild('Sekundärspule', [R + 0.45, 3.25, 0], { hoehe: 0.36 });
    k.platz('quelle', [-4.9, 0, 0.3]); k.platz('innen', [0, 2.3, 0], { marke: 0.7 }); k.platz('zweite', [R, 0, 0], { marke: 0.8 }); k.platz('mess', [4.9, 0, 0.5]);
    const netz = netzgeraet(k, k.teil('netz')), zweite = spule(k, k.teil('sek'), [0, 0, 0], 0x1746d1), volt = multimeter(k, k.teil('volt'), 'Voltmeter', 'V ~');
    kern(k, k.teil('kern')); kern(k, k.teil('holz'), k.mat(0xd9b27a)); batterie(k, k.teil('batterie'));
    const by = SPULE.buchseY, bz = SPULE.buchseZ, bx = SPULE.buchseX, q = [-4.9, NETZ.y, 0.3 + NETZ.z], m = [4.9, MULTI.y, 0.5 + MULTI.z];
    const rein = [
      vorn(k, [q[0] - NETZ.x, q[1], q[2]], [L + bx, by, bz], 0xc01530, [[-4.9, 2.75], [-1.3, 2.75]], undefined, 1.15), vorn(k, [q[0] + NETZ.x, q[1], q[2]], [L - bx, by, bz], 0x1746d1, [[-3.4, 2.15]]),
    ], raus = [
      vorn(k, [R - bx, by, bz], [m[0] + MULTI.x, m[1], m[2]], 0xc01530, [[1.3, 2.75], [4.8, 2.75]], undefined, 1.15), vorn(k, [R + bx, by, bz], [m[0] - MULTI.x, m[1], m[2]], 0x1746d1, [[3.3, 2.15]]),
    ];
    return z => {
      const p = z.plaetze;
      netz.zeige(z.aufgebaut ? `${zahl(z.e.U1)} V` : '– V', z.e.U1 / 12);
      zweite.stelle(z.e.N2);
      volt.zeige(z.r ? `${zahl(z.r.U2, 2)} V` : '– V');
      name2.visible = p.zweite === 'sek';
      if (p.innen) k.teil(p.innen).position.set(0, 0, ['kern', 'holz'].includes(p.innen) ? 0 : 2.2); // andere Teile passen nicht zwischen die Spulen
      for (const g of rein) g.visible = p.quelle === 'netz';
      for (const g of raus) g.visible = p.zweite === 'sek' && p.mess === 'volt';
    };
  },
  plan(z) {
    const p = z.plaetze, ein = z.aufgebaut;
    const teil = (id, x, y) => ({ netz: () => netz2d(x, y, ein ? `${zahl(z.e.U1)} V ~` : '– V ~'), volt: () => messer2d(x, y, z.r ? `${zahl(z.r.U2, 2)} V` : '– V', 'Voltmeter'), batterie: () => batterie2d(x, y),
      sek: () => spule2d(x, y, 92, 100, Math.round(z.e.N2 / 100) + 2), kern: () => rahmen(x, y, '#9aa2ab'), holz: () => rahmen(x, y, '#d9b27a') }[id]());
    const rahmen = (x, y, f) => `<path d="M${x - 88} ${y - 100}h176v200h-176zM${x - 42} ${y - 56}v112h84v-112z" fill="${f}" fill-rule="evenodd" stroke="#141a2e" stroke-width="3"/>`;
    let s = '';
    if (p.innen === 'kern' || p.innen === 'holz') s += teil(p.innen, 300, 180);
    else s += p.innen ? teil(p.innen, 300, p.innen === 'sek' ? 300 : 320) : leer(300, 180);
    s += spule2d(235, 180, 92, 100, 8);
    if (p.quelle === 'netz') s += draht2d('M48 200V262H175V218H187') + draht2d('M92 200V240H160V142H187', '#1746d1');
    if (p.zweite === 'sek' && p.mess === 'volt') s += draht2d('M413 218H425V262H552V200') + draht2d('M413 142H440V240H508V200', '#1746d1');
    s += p.quelle ? teil(p.quelle, 70, 180) : leer(70, 180);
    s += p.zweite && !['kern', 'holz'].includes(p.zweite) ? teil(p.zweite, 365, 180) : p.zweite ? teil(p.zweite, 420, 180) : leer(365, 180);
    s += p.mess && !['kern', 'holz'].includes(p.mess) ? teil(p.mess, 530, 180) : p.mess ? teil(p.mess, 500, 180) : leer(530, 180);
    return s + text(218, 58, 'Primärspule') + text(218, 312, `N₁ = ${N1}`) + (p.zweite === 'sek' ? text(382, 58, 'Sekundärspule') + (ein ? text(382, 312, `N₂ = ${z.e.N2}`) : '') : '');
  },
  status: z => [`Sekundärspule mit ${z.e.N2} Windungen. Lies das Voltmeter ab.`, `Die zweite Spule hat ${z.e.N2} Windungen. Lies das Voltmeter ab.`],
  echt: {
    messen: { gleich: [], mindest: 3 },
    rechenauftrag: ['Berechnet für jede Sekundärspule N₂ : N₁ und U₂ : U₁ und vergleicht.', 'Rechnet für jede zweite Spule: N₂ durch N₁ und U₂ durch U₁. Vergleicht.'],
  },
  unterlagen: {
    material: [
      { id: 'netz', name: 'Netzgerät für Wechselspannung', anzahl: 1, hinweis: 'Schulnetzgerät mit Kleinspannung, höchstens 6 V ~ einstellen' }, { id: 'spule1', name: 'Spule mit 600 Windungen', anzahl: 1, hinweis: 'Primärspule, bleibt immer am Netzgerät' },
      { id: 'spule2', name: 'Spulen mit 300, 600 und 1200 Windungen', anzahl: 1, hinweis: 'je eine, nicht mehr als 1200 Windungen' }, { id: 'kern', name: 'geschlossener Eisenkern (U-Kern mit Joch und Spannvorrichtung)', anzahl: 1 },
      { id: 'volt', name: 'Voltmeter für Wechselspannung', anzahl: 2, hinweis: 'Messbereich 20 V ~' }, { id: 'kabel', name: 'Experimentierkabel', anzahl: 6 },
    ],
    sicherheit: [
      ['Schließt die Spulen nur an das Netzgerät mit Kleinspannung an, höchstens 6 V Wechselspannung. Niemals an die Steckdose: Lebensgefahr!', 'Nur das Netzgerät benutzen. Höchstens 6 V. Nie an die Steckdose! Das ist lebensgefährlich.'],
      ['An das Netzgerät kommt immer die Spule mit 600 Windungen. Legt die Spannung nie an eine Spule mit weniger Windungen. Sonst kann auf der anderen Seite eine gefährlich hohe Spannung entstehen.', 'Das Netzgerät kommt immer an die Spule mit 600 Windungen. Nie an die Spule mit weniger Windungen! Sonst kann die Spannung gefährlich hoch werden.'],
      ['Verwendet als zweite Spule höchstens 1200 Windungen. Dann bleibt die Spannung unter 25 V.', 'Die zweite Spule hat höchstens 1200 Windungen.'],
      ['Baut nur um, wenn das Netzgerät aus ist. Die Lehrkraft prüft den Aufbau vor dem Einschalten.', 'Netzgerät aus. Dann umbauen. Die Lehrkraft schaut vor dem Einschalten.'],
      ['Schaltet nur kurz ein. Spulen können warm werden, besonders bei offenem Eisenkern.', 'Nur kurz einschalten. Die Spulen können warm werden.'],
    ],
    aufbauten: [{ auftrag: ['Baut den Transformator bei ausgeschaltetem Netzgerät auf.', 'Das Netzgerät ist aus. Baut den Transformator auf.'], schritte: [
      ['Steckt die Spule mit 600 Windungen und die Spule mit 300 Windungen auf den U-Kern.', 'Steckt die Spulen mit 600 und mit 300 Windungen auf den Eisenkern.'], ['Legt das Joch auf und spannt es fest, damit der Eisenkern geschlossen ist.', 'Legt das obere Eisenstück auf. Macht es fest.'],
      ['Verbindet die Spule mit 600 Windungen mit dem Wechselspannungsausgang des Netzgeräts.', 'Die Spule mit 600 Windungen kommt an das Netzgerät. Nehmt die Buchsen mit ~.'], ['Schließt an jede Spule ein Voltmeter an und stellt Wechselspannung (V ~) ein.', 'An jede Spule kommt ein Voltmeter. Stellt V ~ ein.'],
    ] }],
    durchfuehrung: [
      ['Lasst den Aufbau prüfen, schaltet ein und stellt an der Primärspule 6 V ein.', 'Die Lehrkraft prüft. Dann einschalten. Stellt 6 V ein.'], ['Lest beide Spannungen ab und schaltet wieder aus.', 'Lest beide Voltmeter ab. Dann ausschalten.'],
      ['Tauscht nur die Sekundärspule und messt mit 600 und mit 1200 Windungen.', 'Tauscht nur die zweite Spule: 600 und 1200 Windungen. Messt wieder.'],
    ],
    fehler: [
      [['Die Spannung an der zweiten Spule ist viel zu klein.', 'Die zweite Spannung ist viel zu klein.'], ['Prüft, ob das Joch fest aufliegt. Schon ein kleiner Luftspalt schwächt das Magnetfeld.', 'Liegt das obere Eisenstück fest auf? Es darf keine Lücke geben.']],
      [['Das Voltmeter zeigt 0 V.', 'Das Voltmeter zeigt 0 V.'], ['Prüft, ob am Netzgerät und am Voltmeter Wechselspannung eingestellt ist.', 'Steht überall ~ für Wechselspannung?']],
    ],
    lehrkraft: {
      vorbereitung: ['Nur Spulen bis 1200 Windungen ausgeben und kleinere Spulen (unter 300 Windungen) einsammeln. So sind bei 6 V höchstens etwa 12 V an der zweiten Spule möglich, auch vertauscht (300 an 6 V, 1200 auf der anderen Seite) bleiben es rund 24 V.', 'Ausgang des Netzgeräts auf 6 V ~ begrenzen und die höchste Leerlaufspannung vorher messen. Sie muss unter 25 V ~ bleiben.', 'Netzbetriebene Aufbautransformatoren (230 V) gehören nicht in Schülerhand.'],
      erwartung: ['U₂ : U₁ entspricht ungefähr N₂ : N₁. In der Simulation fehlen 2 bis 5 Prozent, im echten Versuch je nach Kern und Spulen 5 bis 20 Prozent.', 'Bei 6 V und N₁ = 600: N₂ = 300 knapp 3 V, N₂ = 600 knapp 6 V, N₂ = 1200 knapp 12 V.'],
      typisch: ['Vorstellung, der Strom fließe durch den Eisenkern.', 'Vorstellung, ein Transformator erzeuge zusätzliche Energie. Steigt die Spannung, sinkt die verfügbare Stromstärke.', 'Primär- und Sekundärspule werden verwechselt.'],
      tabelle: { kopf: ['N₂', 'U₁ in V', 'U₂ in V (ohne Verluste)'], zeilen: [['300', '6', '3'], ['600', '6', '6'], ['1200', '6', '12']] },
    },
  },
};
