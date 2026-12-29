// Flaschenzug: n tragende Seilstücke halten die Last. Der Kraftmesser zieht am freien Seilende nach unten, bis die Last 10 cm höher hängt.
// Vereinfachungen: keine Reibung, Seil und untere Rollen haben keine Masse (in echt ist die Zugkraft deshalb größer), 100 g entsprechen 1 N.
// Die Rollen liegen nebeneinander, damit alle Seilstücke senkrecht hängen und man sie zählen kann. Längen in cm, 1 cm = 0,05 Einheiten.
import { achse } from '../../rechnen.js';
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { fallenOhne, gewichte2D, gewichte3D, kraftmesser2D, kraftmesser3D, kraftmesserLaenge, kraftSkala, stoppuhr2D, stoppuhr3D, wegSkala, zahl } from '../hebel/kraftmesser.js';

const HUB = 10, M = 0.05, MESSER = { max: 10, fein: 0.2, laenge: 1.15, hub: 0.62, r: 0.19 };
const D = 0.96, R = D / 2, X0 = 2.7, xSeil = j => X0 - j * D; // Seilstück 0 führt zum Kraftmesser, 1 bis n tragen die Last
const OBEN = 5.7, UNTEN = 2.4, BALKEN = 6.45, ENDE = 5, START = 2; // Höhen der Rollen, des Balkens und des Seilendes, Zahl der Seile beim Aufbauen
const mitte = n => xSeil((n + 1) / 2); // unter der Mitte der tragenden Seile hängt die Last gerade

export default {
  titel: 'Flaschenzug',
  frage: ['Wie viel Kraft spart ein Flaschenzug?', 'Wie viel Kraft spart ein Flaschenzug?'],
  parameter: zufall => ({ G: zufall(6, 10, 1) }),
  regler: [{ id: 'n', name: ['Zahl der tragenden Seile n', 'So viele Seile tragen die Last'], einheit: '', min: 1, max: 6, schritt: 1, start: START }],
  rechne(e, p, zeit) {
    const ende = 2 + e.n * 0.5, anteil = Math.max(0, Math.min(1, (zeit - 0.4) / (ende - 0.4))), hub = HUB * anteil;
    return { F: Math.min(1, zeit / 0.4) * p.G / e.n, hub, s: e.n * hub };
  },
  lauf: { ende: e => 2 + e.n * 0.5, tempo: 1, knopf: ['Last 10 cm hochziehen', 'Last 10 cm hochziehen'] },

  vermutung: {
    frage: ['Eine Last hängt an vier Seilstücken statt an einem. Wie groß ist die Kraft, mit der du ziehen musst?', 'Die Last hängt an 4 Seilen, nicht an einem. Wie viel Kraft brauchst du?'],
    antworten: [['gleich', ['Genauso groß', 'Gleich viel Kraft.']], ['haelfte', ['Halb so groß', 'Halb so viel Kraft.']], ['viertel', ['Ein Viertel so groß', 'Ein Viertel der Kraft.']]],
  },
  aufbau: {
    plaetze: [{ id: 'balken', name: ['Oben am Balken', 'Oben am Balken'] }, { id: 'unten', name: ['Unten in der Mitte', 'Unten in der Mitte'] }, { id: 'seilende', name: ['Am freien Seilende', 'Am freien Seilende'] }],
    teile: [{ id: 'last', name: ['Last', 'Last'] }, { id: 'kraftmesser', name: ['Kraftmesser', 'Kraftmesser'] }, { id: 'uhr', name: ['Stoppuhr', 'Stoppuhr'], ab: 2 }, { id: 'rollen', name: ['Rollen mit Seil', 'Rollen mit Seil'] }],
    loesung: { balken: 'rollen', unten: 'last', seilende: 'kraftmesser' },
  },
  messen: {
    x: 'n',
    groessen: [
      { id: 'n', aus: 'regler', name: ['Zahl der tragenden Seile', 'Tragende Seile'], kopf: 'Seile n', stellen: 0, grenzen: [1, 6] },
      { id: 'F', aus: 'ablesen', name: ['Zugkraft', 'Zugkraft'], kopf: 'F in N', stellen: 1, toleranz: 0.15, grenzen: [0.1, 100] },
      { id: 's', aus: 'ablesen', name: ['Zugweg', 'Zugweg'], kopf: 's in cm', stellen: 0, toleranz: 1, grenzen: [1, 600] },
    ],
    mindest: { 1: 4, 2: 4, 3: 5 }, vorschlag: [1, 2, 3, 4],
    probe: [1, 2, 3, 4, 6].map(n => ({ n })),
    ziele: werte => [[werte.some(w => w.n === 1) && werte.some(w => w.n >= 4), ['Eine Messung mit 1 Seil und eine mit mindestens 4 Seilen', 'Einmal mit 1 Seil und einmal mit 4 oder mehr Seilen']]],
    // Beide Skalen in einem Bild, damit sie über die volle Breite gehen und lesbar bleiben
    anzeigen: z => [{ art: 'bild', name: ['Kraftmesser (oben) und Maßstab am Seilende (unten)', 'Oben: Kraftmesser. Unten: Maßstab am Seilende'], svg: kraftSkala(z.r.F, MESSER) + wegSkala(z.r.s, 60, 210), flaeche: '0 0 600 290' }],
  },
  auswerten: {
    diagramm: { x: 'n', y: 'F', rechts: { ende: 6, schritt: 1 }, oben: werte => achse(Math.max(...werte.map(w => w.F)), 'F in N'), linie: 'keine' },
    rechnungen(werte) {
      const seile = n => (n === 1 ? '1 Seil' : `${n} Seilen`);
      const eine = (id, w) => ({ id, name: [`Arbeit beim Ziehen mit ${seile(w.n)}`, `Arbeit mit ${seile(w.n)}`], einheit: 'N·cm', wert: w.F * w.s, toleranz: { rel: 0.02 },
        ansatz: { 1: [`W = F · s = ${zahl(w.F)} N · ${w.s} cm`, `Rechne: ${zahl(w.F)} mal ${w.s}`], 2: [`W = F · s, mit F = ${zahl(w.F)} N und s = ${w.s} cm`, `Arbeit = Kraft mal Weg. F ist ${zahl(w.F)} N. s ist ${w.s} cm.`], 3: [`F = ${zahl(w.F)} N, s = ${w.s} cm`, `Kraft: ${zahl(w.F)} N. Weg: ${w.s} cm.`] },
        fallen: fallenOhne(w.F * w.s, 0.02, [[w.s / w.F, ['Du hast geteilt. Arbeit ist Kraft mal Weg.', 'Nicht teilen. Rechne Kraft mal Weg.']], [w.F / w.s, ['Du hast geteilt. Arbeit ist Kraft mal Weg.', 'Nicht teilen. Rechne Kraft mal Weg.']], [w.F * w.s * w.n, ['Die Zahl der Seile gehört nicht in die Rechnung. Arbeit ist Zugkraft mal Zugweg.', 'Die Zahl der Seile brauchst du nicht. Rechne Kraft mal Weg.']]]) });
      const viele = werte.at(-1), W = viele.F * viele.s;
      return [eine('wenig', werte[0]), eine('viel', viele),
        { id: 'joule', ab: 3, name: [`Rechne die Arbeit mit ${seile(viele.n)} in Joule um.`, `Wie viel Joule ist die Arbeit mit ${seile(viele.n)}?`], ansatz: ['1 J = 1 N·m = 100 N·cm', '1 J sind 100 N·cm.'], einheit: 'J', wert: W / 100, toleranz: { abs: 0.006, rel: 0.02 },
          fallen: [[W, ['Das sind noch N·cm. Rechne die Zentimeter in Meter um.', 'Das sind noch N·cm. Teile durch 100.']], [W / 10, ['1 m sind 100 cm, nicht 10 cm.', '1 m sind 100 cm.']], [W * 100, ['Du hast mal 100 gerechnet. 1 N·cm ist kleiner als 1 J.', 'Nicht mal 100. Du musst teilen.']]] }];
    },
  },
  deuten: [
    { id: 'd1', f: ['Die Zahl der tragenden Seile wird verdoppelt. Was passiert mit der Zugkraft?', 'Doppelt so viele Seile tragen die Last. Was macht die Zugkraft?'], r: 'halb', t: ['Vergleiche in deiner Tabelle zum Beispiel 1 und 2 Seile oder 2 und 4 Seile.', 'Schau in die Tabelle. Vergleiche 1 Seil und 2 Seile.'],
      a: [['gleich', ['Sie bleibt gleich', 'Sie bleibt gleich.']], ['halb', ['Sie halbiert sich', 'Sie ist nur noch halb so groß.']], ['doppelt', ['Sie verdoppelt sich', 'Sie ist doppelt so groß.']]] },
    { id: 'd2', f: ['Mit mehr tragenden Seilen brauchst du weniger Kraft. Was gilt für die Arbeit, wenn man Reibung und Rollenmasse nicht beachtet?', 'Mit mehr Seilen brauchst du weniger Kraft. Was ist mit der Arbeit? Reibung zählt hier nicht.'], r: 'bleibt', t: ['Vergleiche deine beiden Ergebnisse für F · s.', 'Vergleiche deine zwei Rechnungen.'],
      a: [['weniger', ['Die Arbeit wird kleiner, denn die Kraft ist kleiner', 'Die Arbeit wird kleiner.']], ['mehr', ['Die Arbeit wird größer, denn der Weg ist länger', 'Die Arbeit wird größer.']], ['bleibt', ['Die Arbeit bleibt gleich, denn der Zugweg wird länger', 'Die Arbeit bleibt gleich. Der Weg ist länger.']]] },
    { id: 'd3', f: ['Eine Kiste mit 200 N Gewichtskraft soll 1 m hoch. Der Flaschenzug hat 4 tragende Seile. Wie stark und wie weit musst du ziehen (ohne Reibung)?', 'Eine Kiste (200 N) soll 1 m hoch. 4 Seile tragen die Kiste. Wie stark und wie weit ziehst du? Reibung zählt nicht.'], r: 'richtig', t: ['Bei 4 Seilen muss jedes der 4 Seilstücke 1 m kürzer werden.', 'Jedes der 4 Seile wird 1 m kürzer.'],
      a: [['richtig', ['Mit 50 N, 4 m weit', '50 N und 4 m.']], ['kurz', ['Mit 50 N, 1 m weit', '50 N und 1 m.']], ['voll', ['Mit 200 N, 4 m weit', '200 N und 4 m.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je mehr Seile die Last tragen, …', 'Dafür muss man das Seil …']],
    2: [['Erkläre, was man mit einem Flaschenzug spart und was nicht.', 'Was spart ein Flaschenzug? Was spart er nicht? Erkläre.'], []],
    3: [['Jemand behauptet: „Mit einem Flaschenzug spart man Arbeit.“ Nimm Stellung und nutze deine Messwerte. Erkläre auch, warum die Zugkraft in Wirklichkeit etwas größer ist.', 'Jemand sagt: „Ein Flaschenzug spart Arbeit.“ Stimmt das? Nutze deine Messwerte. Warum ist die Kraft in echt etwas größer?'], []],
  },
  hilfen: {
    aufbauen: [['Die Rollen brauchen einen festen Halt über der Last.', 'Die Rollen hängen ganz oben.'], ['Am freien Seilende ziehst du. Dort willst du die Kraft messen.', 'Am freien Seilende misst du die Kraft.']],
    messen: [['Ziehe zuerst die Last hoch. Lies dann den Kraftmesser und den Maßstab ab.', 'Ziehe die Last hoch. Lies dann beide Geräte ab.'], ['Am Kraftmesser ist ein kleiner Strich 0,2 N. Am Maßstab ist ein kleiner Strich 1 cm.', 'Kraftmesser: Ein kleiner Strich ist 0,2 N. Maßstab: Ein kleiner Strich ist 1 cm.']],
    auswerten: [['Arbeit = Kraft mal Weg, W = F · s. Nimm die Zugkraft und den Zugweg.', 'Rechne Zugkraft mal Zugweg.']],
  },
  glossar: [
    ['tragendes Seil', ['Ein Seilstück, an dem die Last hängt. Das Seilstück zum Kraftmesser zählt nicht mit.', 'An diesem Seil hängt die Last. Das Seil zum Kraftmesser zählt nicht.'], '<path d="M34 4v24M66 4v24" stroke="#c01530"/><path d="M34 28a16 16 0 0 0 32 0"/><circle cx="50" cy="28" r="12"/><path d="M50 28v18M38 46h24v10H38z"/>'],
    ['Rolle', ['Ein Rad mit Rille für das Seil. Oben hängt sie fest, unten bewegt sie sich mit der Last.', 'Ein Rad für das Seil.'], '<circle cx="50" cy="30" r="20"/><circle cx="50" cy="30" r="4"/><path d="M30 30v26M70 30v26"/>'],
    ['Zugweg', ['So weit bewegt sich das Seilende beim Ziehen.', 'So weit ziehst du am Seil.'], '<path d="M40 6v14M40 46v10" stroke-dasharray="4 4"/><path d="M60 8v44M53 43l7 10 7-10" stroke="#c01530"/>'],
    ['Arbeit', ['Kraft mal Weg, Formelzeichen W. Einheit: 1 Joule = 1 N·m.', 'Kraft mal Weg. Die Einheit ist Joule.'], '<path d="M10 52h80M20 32h24v20H20z"/><path d="M48 42h36M75 35l10 7-10 7" stroke="#c01530"/>'],
  ],
  mappe: {
    weg: ['Ich habe dieselbe Last mit verschiedenen Flaschenzügen 10 cm hochgezogen. Dabei habe ich Zugkraft und Zugweg gemessen.', 'Ich habe immer die gleiche Last 10 cm hochgezogen. Die Zahl der Seile war verschieden. Ich habe Kraft und Weg gemessen.'],
    echt: ['Wir haben dieselbe Last mit verschiedenen Flaschenzügen 10 cm hochgezogen. Dabei haben wir Zugkraft und Zugweg gemessen.', 'Wir haben immer die gleiche Last 10 cm hochgezogen. Die Zahl der Seile war verschieden. Wir haben Kraft und Weg gemessen.'],
    merke: ['Bei n tragenden Seilen braucht man ohne Reibung nur den n-ten Teil der Kraft, muss aber n-mal so weit ziehen. Die Arbeit W = F · s bleibt gleich (Goldene Regel der Mechanik).', 'Mehr tragende Seile: weniger Kraft, aber mehr Weg. Die Arbeit bleibt gleich. Das ist die Goldene Regel der Mechanik.'],
  },

  kamera: { schraeg: [-0.05, 1.36, 13.6], oben: [0, 0.1, 15], vorn: [0, 1.52, 13], ziel: [0, 4.1, 0] },
  szene(k) {
    const { T } = k, stahl = k.mat(0x8d96a3, { metalness: 0.5, roughness: 0.35 }), holz = 0xc79a5f, blau = 0x1746d1, seilfarbe = k.mat(0xd8483a);
    k.tisch(11.4, 5.2);
    // Gestell mit Balken, rechts der Maßstab für den Zugweg
    for (const x of [-4.1, 3.7]) { k.box(0.5, 0.14, 2.2, 0x2b3240, [x, 0.07, -0.1]); k.zylinder(0.08, BALKEN, stahl, [x, BALKEN / 2, -0.1]); }
    k.box(8.4, 0.22, 0.4, holz, [-0.2, BALKEN, -0.05]);
    const lang = 60 * M + 0.3;
    k.tafel(0.55, lang, (s, w, h) => {
      s.fillStyle = '#ffd84d'; s.fillRect(0, 0, w, h); s.fillStyle = '#1a1a1a'; s.font = `bold ${Math.round(w * 0.4)}px ${k.SCHRIFT}`; s.textAlign = 'right'; s.textBaseline = 'middle';
      for (let i = 0; i <= 60; i += 1) { const y = (0.15 + i * M) / lang * h; s.fillRect(0, y - 1, w * (i % 10 ? i % 5 ? 0.16 : 0.26 : 0.38), i % 10 ? 2 : 4); if (i % 10 === 0) s.fillText(i, w - 4, y); }
    }, [4.12, ENDE - 30 * M, 0], undefined, { px: 220 }).neu();
    k.box(0.57, lang + 0.02, 0.06, 0xc9a227, [4.12, ENDE - 30 * M, -0.04]);
    k.platz('balken', [-0.7, BALKEN + 0.11, 0]); k.platz('unten', [-0.7, 0, 0], { marke: 0.9 }); k.platz('seilende', [X0, 0, 0.3], { marke: 0.8 });

    // Rollen: Rad mit Rille, das Seil läuft als Halbkreis außen herum
    function rolle(wohin, unten) {
      const g = k.gruppe([0, 0, 0], wohin), rad = k.gruppe([0, 0, 0], g);
      k.zylinder(R - 0.03, 0.16, blau, [0, 0, 0], rad, { liegend: 'z' }); k.zylinder(R * 0.66, 0.18, 0xdfe7fb, [0, 0, 0], rad, { liegend: 'z' });
      for (let i = 0; i < 4; i++) k.zylinder(R * 0.13, 0.19, 0x2b3240, [R * 0.42 * Math.cos(i * Math.PI / 2), R * 0.42 * Math.sin(i * Math.PI / 2), 0], rad, { liegend: 'z' });
      k.zylinder(0.055, 0.36, stahl, [0, 0, 0], g, { liegend: 'z' });
      const seil = new T.Mesh(new T.TorusGeometry(R, 0.035, 10, 32, Math.PI), seilfarbe);
      if (unten) seil.rotation.z = Math.PI;
      g.add(seil);
      const l = unten ? 0.68 : BALKEN - OBEN - 0.08;
      for (const z of [-0.15, 0.15]) k.box(0.1, l, 0.03, stahl, [0, (unten ? -1 : 1) * l / 2, z], g);
      return { g, rad };
    }
    const alle = k.teil('rollen'), fest = [0, 1, 2].map(() => rolle(alle, false)), flasche = k.gruppe([0, 0, 0], alle), lose = [0, 1, 2].map(() => rolle(flasche, true));
    fest.forEach((f, i) => f.g.position.set((xSeil(2 * i) + xSeil(2 * i + 1)) / 2, OBEN, 0)); lose.forEach((f, i) => f.g.position.set((xSeil(2 * i + 1) + xSeil(2 * i + 2)) / 2, 0, 0));
    const quer = k.box(1, 0.14, 0.36, holz, [0, -0.7, 0], flasche), lasche = k.zylinder(0.03, 0.2, stahl, [0, -0.85, 0], flasche);
    const seile = Array.from({ length: 7 }, () => k.strahl([0, 0, 0], [0, 1, 0], seilfarbe, 0.035, { leuchtet: false, wohin: alle }));
    const nummern = Array.from({ length: 6 }, (_, i) => k.schild(String(i + 1), [0, 0, 0], { hoehe: 0.3, grund: '#a11226', wohin: alle }));
    const oese = k.ring(0.07, 0.022, stahl, [0, 0, 0], alle);
    const bund = k.gruppe([0, 0, 0], alle); // zerlegt auf dem Tisch: zwei Rollen und ein aufgewickeltes Seil
    [-0.55, 0.55].forEach(x => { const r = rolle(bund, true); r.g.position.set(x, 0.12, 0); r.g.rotation.x = -Math.PI / 2; });
    [0, 1, 2].forEach(i => { const r = k.ring(0.3 - i * 0.03, 0.035, seilfarbe, [0, 0.04 + i * 0.06, 0.75], bund); r.rotation.x = Math.PI / 2; });

    const last = k.teil('last'), stapel = gewichte3D(k, last, { r: 0.52, dicke: 0.11, hoch: 1.5, viele: 10 });
    const zug = k.teil('kraftmesser'), messer = kraftmesser3D(k, zug, MESSER), klemme = k.gruppe([0, 0, 0], zug);
    k.zylinder(0.035, 1, stahl, [0.5, 0, 0], klemme, { liegend: 'x' }); k.box(0.26, 0.24, 0.3, 0x2b3240, [1, 0, -0.1], klemme); k.zylinder(0.06, 0.18, 0x2b3240, [1, 0, 0.14], klemme, { liegend: 'z' });
    const zeiger = k.strahl([0, 0, 0], [1, 0, 0], 0xc01530, 0.02, { wohin: zug });
    stoppuhr3D(k, k.teil('uhr'));

    return z => {
      const p = z.plaetze, haengt = p.balken === 'rollen', n = z.aufgebaut ? z.e.n : START, hub = z.r ? z.r.hub : 0, s = z.r ? z.r.s : 0, F = z.r ? z.r.F : 0;
      const oben = Math.ceil(n / 2), unten = Math.floor(n / 2), yF = UNTEN + hub * M, querY = yF - 0.7;
      stapel.zeige(z.p.G);
      bund.visible = !haengt; flasche.visible = haengt && n > 1;
      if (haengt) k.teil('rollen').position.set(0, 0, 0); // die Rollen haben eigene Orte im Gestell
      fest.forEach((f, i) => { f.g.visible = haengt && i < oben; f.rad.rotation.z = -(s - 2 * i * hub) * M / R; });
      lose.forEach((f, i) => { f.g.visible = i < unten; f.rad.rotation.z = (s - (2 * i + 1) * hub) * M / R; });
      flasche.position.y = yF;
      const a = n % 2 ? xSeil(n) : (xSeil(n - 1) + xSeil(n)) / 2, b = (xSeil(1) + xSeil(2)) / 2; // Querholz vom letzten Seil oder der letzten Rolle bis zur ersten Rolle
      quer.scale.x = b - a + 0.3; quer.position.x = (a + b) / 2; lasche.position.x = mitte(n);
      const lastOben = hub * M + 1.45;
      seile.forEach((o, j) => {
        o.visible = haengt && j <= n;
        if (!o.visible) return;
        const x = xSeil(j), letztes = j === n;
        const y1 = j === 0 ? ENDE - s * M : !letztes || n % 2 === 0 ? yF : n === 1 ? lastOben : querY, y2 = letztes && n % 2 === 0 ? BALKEN - 0.18 : OBEN;
        o.setze([x, y1, 0], [x, y2, 0]); o.visible = true;
      });
      nummern.forEach((o, i) => { o.visible = haengt && i < n; o.position.set(xSeil(i + 1), 4.1, 0.05); });
      oese.visible = haengt && n % 2 === 0; oese.position.set(xSeil(n), BALKEN - 0.16, 0);
      if (haengt && p.unten === 'last') k.teil('last').position.set(mitte(n), hub * M, 0);
      const dran = haengt && p.seilende === 'kraftmesser';
      messer.setze(F); klemme.visible = zeiger.visible = dran;
      if (dran) {
        const spitze = ENDE - s * M, y = spitze - kraftmesserLaenge(MESSER, F) + 0.06;
        k.teil('kraftmesser').position.set(X0, 0, 0); messer.g.rotation.set(0, 0, 0); messer.g.position.set(0, y, 0); klemme.position.y = y + 0.05;
        zeiger.setze([0.05, spitze, 0.05], [1.2, spitze, 0.05]);
      } else { messer.g.rotation.set(0, 0, -Math.PI / 2); messer.g.position.set(-0.9, 0.2, 0); }
    };
  },
  plan(z) {
    const p = z.plaetze, T = 352, haengt = p.balken === 'rollen', n = z.aufgebaut ? z.e.n : START, hub = z.r ? z.r.hub : 0, s0 = z.r ? z.r.s : 0, F = z.r ? z.r.F : 0, c = 3.2, d = 38, r = d / 2, X = j => 390 - j * d, dash = { 'stroke-dasharray': '5 4' };
    const yO = 62, yU = 232 - hub * c, ende = 96 + s0 * c, m = X((n + 1) / 2), rot = { stroke: '#a11226', 'stroke-width': 3 };
    let s = linie(20, T, 580, T) + linie(70, T, 70, 24, { 'stroke-width': 6, stroke: '#7b8594' }) + linie(450, T, 450, 24, { 'stroke-width': 6, stroke: '#7b8594' }) + kasten(50, 12, 420, 14, { fill: '#e3bd86' });
    s += kasten(470, 90, 24, 60 * c + 12, { fill: '#ffd84d', 'stroke-width': 2 }) + Array.from({ length: 13 }, (_, i) => linie(470, 96 + i * 5 * c, i % 2 ? 479 : 486, 96 + i * 5 * c, { 'stroke-width': 2 }) + (i % 2 ? '' : text(500, 102 + i * 5 * c, i * 5, { 'text-anchor': 'start' }))).join('') + text(530, 76, 'Zugweg in cm', { 'font-size': 15 });
    const rolle = (x, y) => kreis(x, y, r - 1.5, { fill: '#c9d6fa', 'stroke-width': 2 }) + kreis(x, y, 3.5, { fill: '#141a2e' });
    const messer = (x, y, grad, f) => kraftmesser2D(x, y, grad, f, MESSER, 36);
    const ding = (t, x, y) => (t === 'last' ? gewichte2D(x, y, z.p.G, { h: 5.5 }) : t === 'uhr' ? stoppuhr2D(x, y - 24) : t === 'rollen' ? rolle(x - 22, y - 20) + rolle(x + 22, y - 20) : messer(x - 32, y - 10, 0, 0));
    if (haengt) {
      const oben = Math.ceil(n / 2), unten = Math.floor(n / 2), quer = yU + 32;
      for (let i = 0; i < oben; i++) { const x = (X(2 * i) + X(2 * i + 1)) / 2; s += rolle(x, yO) + linie(x, 26, x, yO, { 'stroke-width': 4, stroke: '#7b8594' }) + pfad(`M${X(2 * i + 1)} ${yO}a${r} ${r} 0 0 1 ${d} 0`, rot); }
      for (let i = 0; i < unten; i++) { const x = (X(2 * i + 1) + X(2 * i + 2)) / 2; s += rolle(x, yU) + linie(x, yU, x, quer, { 'stroke-width': 4, stroke: '#7b8594' }) + pfad(`M${X(2 * i + 2)} ${yU}a${r} ${r} 0 0 0 ${d} 0`, rot); }
      for (let j = 0; j <= n; j++) s += linie(X(j), j === n && n % 2 === 0 ? 26 : yO, X(j), j === 0 ? ende : j < n || n % 2 === 0 ? yU : n === 1 ? T - 69 - hub * c : quer, rot);
      if (n > 1) { const a = n % 2 ? X(n) : (X(n - 1) + X(n)) / 2, b = (X(1) + X(2)) / 2; s += kasten(a - 6, quer - 4, b - a + 12, 8, { fill: '#e3bd86', 'stroke-width': 2 }) + linie(m, quer + 4, m, T - 69 - hub * c, { 'stroke-width': 2 }); }
      for (let j = 1; j <= n; j++) s += kreis(X(j), 140, 11, { ...rot, 'stroke-width': 2 }) + text(X(j), 146, j);
    } else s += p.balken ? ding(p.balken, 200, { last: 92, uhr: 82, rollen: 62, kraftmesser: 46 }[p.balken]) : kreis(260, 19, 13, dash);
    if (!p.unten) s += kreis(haengt ? m : 220, T - 14, 13, dash); else if (p.unten === 'last' && haengt) s += gewichte2D(m, T - 2 - hub * c, z.p.G, { h: 5.5 }) + text(m - 42, T - 30, `Last ${z.p.G} N`, { 'text-anchor': 'end' }); else s += ding(p.unten, 220, T - 2);
    if (z.fertig && z.r) s += linie(m + 34, T, m + 34, T - hub * c, { stroke: '#c01530' }) + linie(m + 28, T - hub * c, m + 40, T - hub * c, { stroke: '#c01530' }) + text(m + 40, T + 19, '10 cm hoch', { 'font-size': 15 });
    if (!p.seilende) s += kreis(390, T - 14, 13, dash);
    else if (haengt && p.seilende === 'kraftmesser') { const y = ende + kraftmesserLaenge(MESSER, F) * 36 - 3; s += linie(390, y - 3, 450, y - 3, { stroke: '#7b8594', 'stroke-width': 4 }) + messer(390, y, 90, F) + linie(394, ende, 470, ende, { stroke: '#c01530', 'stroke-width': 2 }); } else s += ding(p.seilende, 390, T - 2);
    return s;
  },
  status: z => (z.fertig ? [`${z.e.n === 1 ? '1 Seil trägt' : `${z.e.n} Seile tragen`} die Last. Sie hängt 10 cm höher. Lies Kraftmesser und Maßstab ab.`, 'Die Last ist 10 cm höher. Lies Kraft und Weg ab.'] : [`Last ${z.p.G} N, ${z.e.n === 1 ? '1 Seil trägt' : `${z.e.n} Seile tragen`}. Ziehe die Last hoch.`, `Die Last hat ${z.p.G} N. ${z.e.n === 1 ? '1 Seil trägt' : `${z.e.n} Seile tragen`} sie. Ziehe die Last hoch.`]),

  echt: {
    messen: { mindest: 3, ziele: () => [] },
    rechenauftrag: ['Berechne für die Messung mit den wenigsten und mit den meisten Seilen die Arbeit: W = F · s.', 'Rechne für die wenigsten und die meisten Seile: Kraft mal Weg.'],
  },
  unterlagen: {
    material: [
      { id: 'stativ', name: 'Stativ mit Querstange und Tischklemme', anzahl: 1 }, { id: 'rollen', name: 'Rollen für Flaschenzüge, einzeln und doppelt', anzahl: 4, hinweis: 'möglichst leicht und leichtgängig' }, { id: 'schnur', name: 'dünne Schnur, 3 m', anzahl: 1 },
      { id: 'last', name: 'Gewichtsstück 500 g mit Haken', anzahl: 1 }, { id: 'kraftmesser', name: 'Kraftmesser 10 N', anzahl: 1, hinweis: 'für viele Seile besser 5 N oder 2 N' }, { id: 'lineal', name: 'Maßstab, 1 m', anzahl: 1 },
    ],
    sicherheit: [
      ['Die Last kann herunterfallen. Haltet Kopf, Hände und Füße nicht unter die Last und legt eine weiche Unterlage darunter.', 'Die Last kann fallen. Nie den Kopf, die Hände oder die Füße darunter! Legt etwas Weiches darunter.'],
      ['Lasst das Seil nie plötzlich los. Senkt die Last langsam ab.', 'Lasst das Seil nie los. Lasst die Last langsam runter.'],
      ['Klemmt das Stativ am Tisch fest, damit es nicht umkippt.', 'Klemmt das Stativ am Tisch fest.'],
    ],
    aufbauten: [{ auftrag: ['Baut nacheinander Flaschenzüge mit 1, 2, 3 und 4 tragenden Seilen.', 'Baut Flaschenzüge mit 1, 2, 3 und 4 tragenden Seilen.'], schritte: [
      ['Klemmt das Stativ fest und hängt eine Rolle an die Querstange.', 'Klemmt das Stativ fest. Hängt eine Rolle oben an.'],
      ['1 Seil: Die Schnur läuft von der Last über die obere Rolle zum Kraftmesser.', '1 Seil: Die Schnur geht von der Last über die obere Rolle zum Kraftmesser.'],
      ['2 Seile: Knotet die Schnur an die Querstange. Führt sie unter einer losen Rolle mit der Last hindurch und dann über die obere Rolle.', '2 Seile: Knotet die Schnur oben fest. Sie geht unter der Rolle mit der Last durch. Dann geht sie über die obere Rolle.'],
      ['3 und 4 Seile: Nehmt weitere Rollen dazu. Zählt die Seilstücke, an denen die Last hängt.', '3 und 4 Seile: Nehmt mehr Rollen. Zählt die Seile, an denen die Last hängt.'],
    ] }],
    durchfuehrung: [
      ['Stellt den Kraftmesser mit dem Haken nach oben auf 0. Zieht die Last langsam und gleichmäßig 10 cm hoch und lest dabei die Zugkraft ab.', 'Stellt den Kraftmesser auf 0. Der Haken zeigt nach oben. Zieht die Last langsam 10 cm hoch. Lest die Kraft ab.'],
      ['Messt, wie weit sich das Seilende dabei bewegt hat.', 'Messt: Wie weit habt ihr am Seil gezogen?'],
      ['Wiederholt das für jeden Flaschenzug mit derselben Last.', 'Macht das mit jedem Flaschenzug. Die Last bleibt gleich.'],
    ],
    fehler: [
      [['Die Zugkraft ist größer als erwartet.', 'Die Kraft ist größer als gedacht.'], ['Reibung und die Masse der unteren Rollen kommen dazu. Nehmt eine schwerere Last oder leichtere Rollen.', 'Die Rollen reiben und sind schwer. Nehmt eine schwerere Last.']],
      [['Das Seil springt von der Rolle.', 'Das Seil rutscht von der Rolle.'], ['Haltet das Seil immer leicht gespannt.', 'Haltet das Seil immer straff.']],
    ],
    lehrkraft: {
      vorbereitung: ['Rollen auf leichten Lauf prüfen, Schnüre vorher zuschneiden.', 'Untere Rollen mitwiegen: Ihre Gewichtskraft gehört in echt zur Last.', 'Vereinfachung in der Simulation: keine Reibung, Seil und untere Rollen ohne Masse. Die Rollen liegen dort nebeneinander, in der Sammlung oft auf einer gemeinsamen Achse.'],
      erwartung: ['Ohne Reibung gilt F = Last : n und s = n · 10 cm. F · s ist immer etwa Last · 10 cm.', 'In echt ist die Zugkraft 10 bis 30 % größer, umso mehr, je mehr Rollen beteiligt sind.'],
      typisch: ['Alle sichtbaren Seilstücke werden gezählt, auch das zum Kraftmesser.', '„Ein Flaschenzug spart Arbeit.“', 'Es wird abgelesen, während ruckartig gezogen wird.'],
      tabelle: { kopf: ['Seile n', 'F in N', 's in cm', 'W in N·cm'], zeilen: [['1', '5,0', '10', '50'], ['2', '2,5', '20', '50'], ['3', '1,7', '30', '51'], ['4', '1,3', '40', '52']] },
    },
  },
};
