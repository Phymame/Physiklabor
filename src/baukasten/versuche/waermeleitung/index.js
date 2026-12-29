// Wärmeleitung: fünf gleich lange, gleich dicke Stäbe (10 cm über dem Wasser, 6 mm dick) stehen mit dem unteren Ende in heißem Wasser. Oben klebt eine Perle mit Butter.
// Rechnung: Wärmeleitung im Stab mit Wärmeabgabe an die Luft (10 W/(m²·°C)), in Scheiben zerlegt. Die Perle fällt, wenn das obere Ende 34 °C erreicht.
// Vereinfachung: Das Wasser bleibt gleich warm, das untere Stabende hat sofort Wassertemperatur, Butter und Perle zusammen 0,5 J je °C.
import { kasten, kreis, linie, text } from '../../zeichnen.js';
import { leer2, rundbox, stoppuhr, uhr2 } from '../thermometer/waermemodelle.js';

const ENDE = 480, RAUM = 20, BUTTER = 34, L = 0.1, D = 0.006;
// Reihenfolge im Gestell von links nach rechts. leit: W/(m·°C), waerme: J/(m³·°C)
const STAEBE = [
  { id: 'stahl', name: ['Stahl', 'Stahl'], leit: 50, waerme: 3.7e6, farbe: 0x8d959f, f2: '#8d959f' }, { id: 'holz', name: ['Holz', 'Holz'], leit: 0.15, waerme: 1e6, farbe: 0x9a6430, f2: '#a8713a' },
  { id: 'kupfer', name: ['Kupfer', 'Kupfer'], leit: 390, waerme: 3.45e6, farbe: 0xc06a35, f2: '#c8703a' }, { id: 'glas', name: ['Glas', 'Glas'], leit: 1, waerme: 2e6, farbe: 0xbfe3f2, f2: '#d3eefa' },
  { id: 'alu', name: ['Aluminium', 'Alu'], leit: 220, waerme: 2.43e6, farbe: 0xdfe3e8, f2: '#e6e9ee' },
];
const gemerkt = {};
/** Zeit in s, bis das obere Ende die Butter schmilzt, oder Infinity */
function fallzeit({ id, leit, waerme }, T) {
  const name = `${id}${T}`;
  if (gemerkt[name]) return gemerkt[name];
  const n = 16, dx = L / n, a = leit / waerme, m = 4 * 10 / (waerme * D), A = Math.PI * D * D / 4, dt = Math.min(0.4 * dx * dx / a, 1), oben = waerme * A * dx / 2 + 0.5;
  let u = Array(n + 1).fill(RAUM), t = 0;
  u[0] = T;
  while (t < ENDE && u[n] < BUTTER) {
    const v = u.slice();
    for (let i = 1; i < n; i++) v[i] += dt * (a * (u[i - 1] - 2 * u[i] + u[i + 1]) / dx / dx - m * (u[i] - RAUM));
    v[n] += dt * (leit * A * (u[n - 1] - u[n]) / dx - 10 * Math.PI * D * dx / 2 * (u[n] - RAUM)) / oben;
    u = v; t += dt;
  }
  return (gemerkt[name] = u[n] >= BUTTER ? t : Infinity);
}
const X = i => (i - 2) * 1.3;

export default {
  titel: 'Welcher Stoff leitet Wärme gut?',
  frage: ['Welche Stoffe leiten Wärme gut, welche schlecht?', 'In welchem Stoff kommt die Wärme schnell voran? In welchem langsam?'],
  parameter: zufall => ({ T: zufall(56, 64, 1) }), // Wassertemperatur in °C
  regler: [{ id: 'stab', laufend: true, name: ['Welchen Stab schaust du genau an?', 'Welchen Stab schaust du an?'], start: 'stahl', wahl: STAEBE.map(s => [s.id, s.name]) }],
  rechne(e, p, zeit) {
    const faellt = STAEBE.map(s => fallzeit(s, p.T)), i = STAEBE.findIndex(s => s.id === e.stab);
    return { stab: i, ab: faellt.map(f => zeit >= f), weich: faellt.map(f => (f === Infinity ? 0 : Math.max(0, Math.min(1, (zeit / f - 0.6) / 0.4)))), sturz: faellt.map(f => (f === Infinity ? 0 : Math.max(0, Math.min(1, (zeit - f) / 14)))), dauer: faellt.map(f => (f === Infinity ? null : Math.round(f))), rang: faellt.map(f => (f === Infinity ? 0 : 1 + faellt.filter(g => g < f).length)) };
  },
  lauf: { ende: () => ENDE, tempo: 40, knopf: ['Versuch starten', 'Start'] },

  vermutung: {
    frage: ['Alle Stäbe stehen in heißem Wasser. Oben klebt an jedem eine Perle mit Butter. Welche Perle fällt zuerst ab?', 'Alle Stäbe stehen in heißem Wasser. Oben kleben Perlen mit Butter. Welche Perle fällt zuerst?'],
    antworten: [['holz', ['Die am Holzstab', 'Die am Holzstab.']], ['glas', ['Die am Glasstab', 'Die am Glasstab.']], ['metall', ['Eine an einem Metallstab', 'Eine an einem Stab aus Metall.']], ['alle', ['Alle fallen gleichzeitig ab', 'Alle fallen zur gleichen Zeit.']]],
  },
  aufbau: {
    plaetze: [{ id: 'unten', name: ['Unter dem Gestell', 'Unter dem Gestell'] }, { id: 'loecher', name: ['In den Löchern des Gestells', 'In den Löchern vom Gestell'] }, { id: 'tisch', name: ['Rechts auf dem Tisch', 'Rechts auf dem Tisch'] }],
    teile: [
      { id: 'staebe', name: ['Fünf Stäbe mit Butter und Perlen', '5 Stäbe mit Butter und Perlen'] }, { id: 'uhr', name: ['Stoppuhr', 'Stoppuhr'] },
      { id: 'eiswasser', name: ['Wanne mit Eiswasser', 'Wanne mit Eiswasser'], ab: 2 }, { id: 'wanne', name: ['Wanne mit heißem Wasser', 'Wanne mit heißem Wasser'] },
    ],
    loesung: { unten: 'wanne', loecher: 'staebe', tisch: 'uhr' },
    fehler: p => (p.unten === 'eiswasser' ? ['Im Eiswasser wird kein Stab warm. Dann schmilzt auch keine Butter.', 'Eiswasser ist kalt. Dann schmilzt keine Butter.'] : null),
  },
  beobachten: {
    faelle: STAEBE.map(s => ({ id: s.id, name: [`Stab aus ${s.name[0]}`, `Stab aus ${s.name[1]}`], einstellung: { stab: s.id } })),
    felder: [{ id: 'perle', name: ['Wann fällt die Perle dieses Stabs ab?', 'Wann fällt diese Perle?'], wahl: [['1', ['als Erste', 'als Erste']], ['2', ['als Zweite', 'als Zweite']], ['3', ['als Dritte', 'als Dritte']], ['0', ['gar nicht', 'gar nicht']]] }],
    soll: (r, z) => ({ perle: String(r.rang[STAEBE.findIndex(s => s.id === z.fall.einstellung.stab)]) }),
    anzeigen: z => [{ art: 'uhr', name: ['Stoppuhr', 'Stoppuhr'], wert: z.zeit, stellen: 0, einheit: 's' }, { art: 'bild', name: [`Oberes Ende des Stabs aus ${STAEBE[z.r.stab].name[0]}`, `Oben am Stab aus ${STAEBE[z.r.stab].name[1]}`], flaeche: '0 0 300 170', svg: nah(z) }],
  },
  deuten: [
    { id: 'd1', f: ['Welche Stoffe leiten die Wärme gut?', 'Welche Stoffe leiten Wärme gut?'], r: 'metalle', t: ['Welche Perlen sind abgefallen? Was haben diese Stäbe gemeinsam?', 'Welche Perlen sind gefallen? Was ist an diesen Stäben gleich?'], a: [['hart', ['Alle harten Stoffe', 'Alle harten Stoffe.']], ['metalle', ['Metalle wie Kupfer, Aluminium und Stahl', 'Metalle: Kupfer, Alu und Stahl.']], ['hell', ['Alle hellen Stoffe', 'Alle hellen Stoffe.']]] },
    { id: 'd2', f: ['Wie kommt die Wärme vom Wasser zur Butter?', 'Wie kommt die Wärme nach oben zur Butter?'], r: 'leitung', t: ['Wasser und Stäbe bleiben an ihrem Platz. Welcher Teil des Stabs wird zuerst warm?', 'Welcher Teil vom Stab wird zuerst warm? Und dann?'], a: [['leitung', ['Sie wird im Stab von unten nach oben weitergegeben', 'Der Stab wird unten warm. Er gibt die Wärme nach oben weiter.']], ['wasser', ['Heißes Wasser steigt im Stab nach oben', 'Heißes Wasser steigt im Stab hoch.']], ['selbst', ['Metall ist von selbst warm', 'Metall ist immer warm.']]] },
    { id: 'd3', f: ['Warum hat ein Kochtopf aus Stahl oft Griffe aus Kunststoff oder Holz?', 'Ein Topf ist aus Stahl. Die Griffe sind aus Kunststoff oder Holz. Warum?'], r: 'griff', t: ['Denke an die Perlen, die nicht abgefallen sind.', 'Denke an die Perlen, die noch kleben.'], a: [['kalt', ['Diese Stoffe kühlen das Essen im Topf', 'Die Griffe machen das Essen kalt.']], ['schwer', ['Der Topf steht damit fester', 'Der Topf steht dann besser.']], ['griff', ['Diese Stoffe leiten Wärme schlecht, der Griff wird nicht so heiß', 'Sie leiten Wärme schlecht. Der Griff wird nicht so heiß.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Gute Wärmeleiter sind …', 'Die Perle am Holzstab …']],
    2: [['Ordne die Stoffe nach ihrer Wärmeleitung und begründe die Reihenfolge mit deinen Beobachtungen.', 'Welcher Stoff leitet Wärme am besten? Welche schlecht? Woran hast du das gesehen?'], []],
    3: [['Eine Metallbank fühlt sich im Winter viel kälter an als eine Holzbank, obwohl beide gleich kalt sind. Erkläre das.', 'Im Winter sind eine Bank aus Metall und eine Bank aus Holz gleich kalt. Das Metall fühlt sich kälter an. Warum?'], []],
  },
  hilfen: {
    aufbauen: [['Die Stäbe sollen unten heiß werden. Oben kleben Butter und Perlen.', 'Die Stäbe werden unten heiß. Die Perlen kleben oben.'], ['Das Wasser gehört unter das Gestell. Die Stäbe stehen dann mit dem unteren Ende darin.', 'Das Wasser kommt unter das Gestell. Die Stäbe reichen in das Wasser.']],
    beobachten: [['Starte den Versuch und achte auf die Reihenfolge der fallenden Perlen. Die Zeit läuft im Zeitraffer.', 'Tippe auf Start. Welche Perle fällt zuerst? Die Zeit läuft schnell.'], ['Wähle nach dem Ablauf jeden Stab einmal aus. Im Bild steht, wann seine Perle abgefallen ist. Vergleiche die Zeiten.', 'Warte bis zum Ende. Wähle dann jeden Stab aus. Im Bild steht die Zeit. Vergleiche die Zeiten.']],
  },
  glossar: [
    ['Wärmeleitung', ['Wärme wandert durch einen Stoff vom heißen zum kalten Ende. Der Stoff selbst bleibt am Platz.', 'Wärme geht durch einen Stoff: vom heißen Ende zum kalten Ende.'], '<rect x="10" y="22" width="80" height="16" rx="4"/><path d="M10 26v8h26v-8z" fill="#d01530" stroke="none"/><path d="M42 30h34M68 23l8 7-8 7" stroke="#b84300"/>'],
    ['Wärmeleiter', ['Stoff, der Wärme gut weitergibt, zum Beispiel ein Metall.', 'Ein Stoff, der Wärme schnell weitergibt.'], '<path d="M20 50V24a10 10 0 0 1 20 0v2"/><ellipse cx="66" cy="20" rx="18" ry="11"/><path d="M50 24L20 50"/>'],
    ['Gestell', ['Brett mit Löchern auf zwei Beinen. Es hält die Stäbe.', 'Ein Brett mit Löchern. Darin stehen die Stäbe.'], '<path d="M8 24h84v7H8zM16 31v24M84 31v24M36 6v44M52 6v44M68 6v44"/>'],
  ],
  mappe: {
    weg: ['Ich habe Stäbe aus fünf Stoffen gleichzeitig in heißes Wasser gestellt und beobachtet, wann die mit Butter angeklebten Perlen oben abfallen.', 'Ich habe 5 Stäbe in heißes Wasser gestellt. Oben klebten Perlen mit Butter. Ich habe geschaut, wann sie fallen.'],
    echt: ['Wir haben Löffel aus verschiedenen Stoffen in warmes Wasser gestellt und beobachtet, ob die mit Butter angeklebten Perlen abfallen.', 'Wir haben verschiedene Löffel in warmes Wasser gestellt. Oben klebten Perlen mit Butter. Wir haben geschaut, ob sie fallen.'],
    merke: ['Metalle leiten Wärme gut, Kupfer besser als Aluminium und Aluminium besser als Stahl. Glas, Holz und Kunststoff leiten Wärme schlecht.', 'Metalle leiten Wärme gut. Kupfer leitet am besten, dann Alu, dann Stahl. Glas, Holz und Kunststoff leiten Wärme schlecht.'],
  },

  kamera: { schraeg: [-0.1, 1.16, 14.6], oben: [0, 0.3, 15], vorn: [0, 1.4, 14], ziel: [0, 2.1, 0] },
  szene(k) {
    const { T } = k, MX = -1.2, PLATTE = 2.06;
    k.tisch(13, 7.4);
    k.platz('unten', [MX, 0, 0]); k.platz('loecher', [MX, PLATTE + 0.08, 0], { marke: 0.8 }); k.platz('tisch', [4.5, 0, 0.6]);
    // Gestell aus Holz
    const holz = 0xb98a55, gestell = k.gruppe([MX, 0, 0]);
    rundbox(k, 7.6, 0.16, 1.9, 0.15, holz, [0, PLATTE - 0.08, 0], gestell);
    for (const s of [-1, 1]) { rundbox(k, 0.2, PLATTE - 0.16, 1.5, 0.05, holz, [s * 3.65, 0.08, 0], gestell); rundbox(k, 0.6, 0.1, 1.9, 0.1, 0x9b7040, [s * 3.65, 0, 0], gestell); }
    const tafeln = STAEBE.map((s, i) => k.tafel(1.2, 0.36, (c, b, h, wahl) => { c.fillStyle = wahl ? '#ffc400' : '#ffffff'; c.fillRect(0, 0, b, h); c.fillStyle = '#141a2e'; c.font = `bold 29px ${k.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.name[0], b / 2, h / 2 + 2, b - 8); }, [X(i), PLATTE, 0.965], gestell).neu(false));
    // Wannen aus Glas mit runden Ecken
    const rund = (b, t, r, form = new T.Shape()) => { const x = b / 2, y = t / 2; form.moveTo(-x + r, -y); form.lineTo(x - r, -y); form.absarc(x - r, -y + r, r, -Math.PI / 2, 0); form.lineTo(x, y - r); form.absarc(x - r, y - r, r, 0, Math.PI / 2); form.lineTo(-x + r, y); form.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); form.lineTo(-x, -y + r); form.absarc(-x + r, -y + r, r, Math.PI, 1.5 * Math.PI); return form; };
    const klar = (farbe, opacity) => k.mat(farbe, { transparent: true, opacity, depthWrite: false, roughness: 0.1 });
    function wanne(ziel, farbe) {
      const hoch = (form, h, mat, y, ordnung) => { const g = new T.ExtrudeGeometry(form, { depth: h, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2); const o = new T.Mesh(g, mat); o.position.y = y; o.renderOrder = ordnung; ziel.add(o); return o; };
      const wand = rund(6.5, 1.75, 0.35); wand.holes.push(rund(6.34, 1.59, 0.28, new T.Path()));
      const kante = rund(6.62, 1.87, 0.4); kante.holes.push(rund(6.34, 1.59, 0.28, new T.Path()));
      hoch(rund(6.5, 1.75, 0.35), 0.06, klar(0x9fc3e0, 0.5), 0, 0); hoch(rund(6.32, 1.57, 0.28), 1.2, klar(farbe, 0.42), 0.07, 1); hoch(wand, 1.55, klar(0xdcefff, 0.26), 0.06, 3); hoch(kante, 0.06, klar(0xf2f9ff, 0.85), 1.6, 3);
    }
    wanne(k.teil('wanne'), 0x4f9fe0); wanne(k.teil('eiswasser'), 0x8fd4ff);
    const eis = klar(0xf0faff, 0.85); for (let i = 0; i < 8; i++) { const o = rundbox(k, 0.42, 0.42, 0.42, 0.08, eis, [-2.6 + i * 0.74, 0.95, 0.35 * Math.sin(i * 2.3)], k.teil('eiswasser')); o.rotation.set(0.2, i, 0.15); o.renderOrder = 2; }
    // Dampf: zarte Schwaden an den Rändern der Wanne wären hinter dem Brett nicht zu sehen, deshalb nur das rote Etikett
    k.tafel(1.5, 0.42, (c, b, h) => { c.fillStyle = '#c01530'; c.fillRect(0, 0, b, h); c.fillStyle = '#ffffff'; c.font = `bold 34px ${k.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('heiß', b / 2, h / 2 + 2); }, [0, 0.42, 0.9], k.teil('wanne')).neu();
    // Stäbe, Butter, Perlen
    const buendel = k.gruppe([0, 0, 0], k.teil('staebe')), OBEN = 2.5, UNTEN = -1.85, perlen = [], butter = [];
    STAEBE.forEach((s, i) => {
      const metall = s.leit > 10, m = s.id === 'glas' ? k.mat(s.farbe, { transparent: true, opacity: 0.55, roughness: 0.05 }) : k.mat(s.farbe, metall ? { metalness: 0.3, roughness: 0.35 } : { roughness: 0.85 });
      k.zylinder(0.14, OBEN - UNTEN, m, [X(i), (OBEN + UNTEN) / 2, 0], buendel); const kuppe = k.kugel(0.14, m, [X(i), OBEN, 0], buendel); kuppe.scale.y = 0.4;
      if (s.id === 'holz') for (const w of [0.3, 1.1, 1.9]) k.box(0.012, OBEN - UNTEN - 0.1, 0.012, 0x6f4419, [X(i) + 0.14 * Math.cos(w), (OBEN + UNTEN) / 2, 0.14 * Math.sin(w)], buendel); // Maserung
      butter.push(k.kugel(0.2, k.mat(0xffe27a, { roughness: 0.4 }), [X(i), OBEN - 0.25, 0.17], buendel)); perlen.push(k.kugel(0.2, k.mat(0xd01530, { roughness: 0.2 }), [X(i), OBEN - 0.25, 0.42], buendel));
    });
    const uhr = stoppuhr(k, k.teil('uhr'));
    return z => {
      const r = z.r, steckt = z.plaetze.loecher === 'staebe';
      buendel.rotation.x = steckt ? 0 : -Math.PI / 2; buendel.position.set(0, steckt ? 0 : 0.18, 0); buendel.scale.setScalar(steckt ? 1 : z.plaetze.tisch === 'staebe' ? 0.55 : 0.8); // sonst liegen sie auf dem Tisch
      uhr.zeige(`${Math.round(r ? z.zeit : 0)} s`);
      STAEBE.forEach((s, i) => {
        const w = r ? r.weich[i] : 0, q = r ? r.sturz[i] : 0, ab = !!r && r.ab[i];
        tafeln[i].neu(!!r && r.stab === i);
        butter[i].scale.set(1 - 0.25 * w, 1 + 0.5 * w - (ab ? 0.6 : 0), 1 - 0.5 * w); butter[i].position.y = OBEN - 0.25 - 0.12 * w;
        const start = OBEN - 0.25 - 0.14 * w;
        perlen[i].position.set(X(i), ab ? start - (start - 0.21) * q * q : start, 0.42 - 0.06 * w + 0.2 * q);
      });
    };
  },
  plan(z) {
    if (z.skizze) return loeffelglas(); // Aufbau des echten Versuchs
    const p = z.plaetze, r = z.r, x = i => 110 + i * 78, zeit = r ? z.zeit : 0;
    const wanne = (wort, farbe, eis) => (m, y) => `<rect x="${m - 195}" y="${y - 58}" width="390" height="56" rx="6" fill="${farbe}"/>` + (eis ? [0, 1, 2, 3, 4, 5].map(i => kasten(m - 160 + i * 56, y - 64, 24, 24, { rx: 4, fill: '#f4fbff', 'stroke-width': 1.8 })).join('') : '') + `<path d="M${m - 198} ${y - 78}V${y - 8}q0 6 6 6H${m + 192}q6 0 6 -6V${y - 78}" fill="none" stroke="#141a2e" stroke-width="3"/>` + (y > 300 ? text(m + 158, y + 19, wort, { 'font-size': 15 }) : '');
    const stab = (i, oben, unten, dy = 0) => { const w = r ? r.weich[i] : 0, q = r ? r.sturz[i] : 0, ab = !!r && r.ab[i]; return kasten(x(i) - 5, oben, 10, unten - oben, { rx: 4, fill: STAEBE[i].f2, 'stroke-width': 2 }) + `<ellipse cx="${x(i) + 8}" cy="${oben + 16 + 4 * w}" rx="${7 - 2 * w}" ry="${7 + 5 * w}" fill="#ffe27a" stroke="#141a2e" stroke-width="1.5"/>` + kreis(x(i) + 19 + dy, ab ? oben + 20 + (240 - 11 - oben - 20) * q * q : oben + 16 + 4 * w, 10, { fill: '#d01530', 'stroke-width': 2 }); };
    const teile = {
      wanne: wanne('heißes Wasser', '#bfe0fa'), eiswasser: wanne('Eiswasser', '#d8f1ff', true), uhr: (m, y) => uhr2(m, y, `${Math.round(zeit)} s`),
      staebe: (m, y) => STAEBE.map((s, i) => kasten(m - 70, y - 12 - i * 13, 140, 8, { rx: 4, fill: s.f2, 'stroke-width': 2 }) + kreis(m + 60, y - 14 - i * 13, 6, { fill: '#d01530', 'stroke-width': 1.5 })).join(''),
    };
    let s = linie(10, 344, 590, 344);
    if (p.unten) s += teile[p.unten](266, 342); else s += leer2(266, 322);
    if (p.loecher === 'staebe') s += STAEBE.map((_, i) => stab(i, 50, 325)).join('') + linie(4, 50, 28, 50, { 'stroke-width': 0 });
    s += kasten(40, 240, 452, 14, { fill: '#d9b17c' }) + linie(48, 254, 48, 344, { 'stroke-width': 8, stroke: '#9b7040' }) + linie(484, 254, 484, 344, { 'stroke-width': 8, stroke: '#9b7040' });
    if (!p.loecher) s += leer2(266, 224); else if (p.loecher !== 'staebe') s += teile[p.loecher](266, 238);
    if (p.loecher === 'staebe') s += STAEBE.map((q, i) => text(x(i), 34, q.name[0], { 'font-size': 16, 'font-weight': r && r.stab === i ? 700 : 400 }) + (r && r.stab === i ? linie(x(i) - 32, 40, x(i) + 32, 40, { stroke: '#b84300' }) : '')).join('');
    if (p.tisch) s += (p.tisch === 'uhr' ? teile.uhr(543, 344) : p.tisch === 'staebe' ? teile.staebe(515, 344) : `<g transform="translate(436 258) scale(.25)">${teile[p.tisch](400, 342)}</g>`); else s += leer2(543, 324);
    return s;
  },
  status: z => (z.zeit === 0 ? [`Das Wasser hat ${z.p.T} °C. Alle Stäbe kommen gleichzeitig hinein. Starte den Versuch.`, `Das Wasser hat ${z.p.T} °C. Tippe auf Start.`]
    : z.fertig ? ['Die Zeit ist um. Wähle jeden Stab einmal aus und schau, wann seine Perle abgefallen ist.', 'Die Zeit ist um. Wähle jeden Stab aus. Wann ist die Perle gefallen?']
      : ['Der Versuch läuft im Zeitraffer. Achte auf die Perlen.', 'Die Zeit läuft schnell. Schau auf die Perlen.']),

  echt: {
    beobachten: {
      faelle: [{ id: 'metall', name: ['Löffel aus Metall', 'Löffel aus Metall'] }, { id: 'holz', name: ['Löffel aus Holz', 'Löffel aus Holz'] }, { id: 'plastik', name: ['Löffel aus Kunststoff', 'Löffel aus Plastik'] }],
      felder: [{ id: 'perle', name: ['Was macht die Perle innerhalb von 10 Minuten?', 'Was macht die Perle in 10 Minuten?'], wahl: [['ab', ['Sie rutscht oder fällt ab', 'Sie rutscht oder fällt ab.']], ['klebt', ['Sie klebt noch', 'Sie klebt noch.']]] }],
      sollEcht: f => ({ metall: { perle: 'ab' }, holz: { perle: 'klebt' }, plastik: { perle: 'klebt' } }[f.id]),
    },
  },
  unterlagen: {
    material: [
      { id: 'loeffel', name: 'Löffel aus Metall, Holz und Kunststoff, etwa gleich groß', anzahl: 3, hinweis: 'ein Satz je Gruppe' }, { id: 'becher', name: 'hohes Becherglas, 400 ml', anzahl: 1 },
      { id: 'wasser', name: 'warmes Wasser, höchstens 60 °C', anzahl: 1, hinweis: 'gibt die Lehrkraft aus' }, { id: 'butter', name: 'kalte Butter, drei gleich kleine Stücke', anzahl: 3 }, { id: 'perlen', name: 'gleiche kleine Perlen', anzahl: 3 },
      { id: 'uhr', name: 'Stoppuhr', anzahl: 1 }, { id: 'pappe', name: 'Pappe als Deckel mit drei Schlitzen', anzahl: 1 }, { id: 'tuch', name: 'Papiertücher', anzahl: 2 }, { id: 'staebe', name: 'Stäbe aus Kupfer, Aluminium, Stahl und Glas', anzahl: 1, klasse: true, hinweis: 'falls vorhanden, zum Vergleich' },
    ],
    sicherheit: [
      ['Das Wasser hat höchstens 60 °C, trotzdem kann man sich verbrühen. Die Lehrkraft gießt es ein. Tragt das Becherglas nicht herum.', 'Das Wasser ist heiß, höchstens 60 °C. Nur die Lehrkraft gießt es ein. Tragt das Glas nicht herum.'],
      ['Esst nichts von der Butter. Wischt Fett und Wasser sofort auf, damit niemand ausrutscht.', 'Die Butter nicht essen. Wischt Fett und Wasser gleich weg. Sonst rutscht jemand aus.'],
    ],
    aufbauten: [{ auftrag: ['Klebt an jeden Löffelstiel eine Perle mit Butter und stellt die Löffel zusammen in ein Becherglas.', 'Klebt an jeden Löffel eine Perle mit Butter. Stellt alle Löffel in ein Glas.'], schritte: [
      ['Steckt die Löffel durch die Pappe, damit der Dampf die Butter nicht erwärmt.', 'Steckt die Löffel durch die Pappe. Der Dampf kommt dann nicht an die Butter.'],
      ['Klebt an jeden Stiel ein gleich großes Stück Butter und darauf eine Perle, überall etwa 2 cm über der Pappe.', 'Klebt an jeden Stiel gleich viel Butter und eine Perle. Der Platz ist bei allen gleich hoch: 2 cm über der Pappe.'],
      ['Das Becherglas ist noch leer und steht sicher in der Mitte des Tisches.', 'Das Glas ist noch leer. Es steht in der Mitte vom Tisch.']] }],
    durchfuehrung: [
      ['Die Lehrkraft gießt das warme Wasser ein. Startet dabei die Stoppuhr.', 'Die Lehrkraft gießt das Wasser ein. Startet die Uhr.'],
      ['Beobachtet 10 Minuten lang die Butter und die Perlen. Notiert, wann eine Perle rutscht oder abfällt.', 'Schaut 10 Minuten auf Butter und Perlen. Schreibt auf, wann eine Perle rutscht oder fällt.'],
      ['Fühlt danach vorsichtig an den Stielen: Welcher ist oben warm geworden?', 'Fasst danach vorsichtig die Stiele oben an. Welcher ist warm?'],
    ],
    fehler: [
      [['Keine Perle fällt ab.', 'Keine Perle fällt.'], ['Klebt die Perlen näher über das Wasser. Fragt nach frischem warmem Wasser und wartet länger. Löffel aus Edelstahl leiten Wärme viel schlechter als Kupfer.', 'Klebt die Perlen näher ans Wasser. Fragt nach neuem warmem Wasser. Wartet länger.']],
      [['Auch am Holzlöffel schmilzt die Butter.', 'Die Butter am Holz schmilzt auch.'], ['Dann erwärmt der Dampf die Butter. Deckt das Becherglas besser ab.', 'Das kommt vom Dampf. Deckt das Glas besser zu.']],
    ],
    lehrkraft: {
      vorbereitung: ['Wasser im Wasserkocher erwärmen und auf höchstens 60 °C mischen. Die Lehrkraft gießt ein.', 'Vorher mit den eigenen Löffeln ausprobieren, wie hoch die Perlen sitzen dürfen. Dicke Stiele aus Edelstahl brauchen mehrere Minuten.', 'Wer Stäbe aus Kupfer, Aluminium und Stahl hat, kann die Reihenfolge der Metalle zeigen. Die Stäbe müssen gleich dick und gleich lang sein.'],
      erwartung: ['Am Metalllöffel schmilzt die Butter, an Holz und Kunststoff bleibt sie fest.', 'Wärmeleitfähigkeit in W/(m·K): Kupfer 390, Aluminium 220, Stahl etwa 50, Edelstahl 15, Glas 1, Kunststoff 0,2, Holz 0,15.', 'Simulation: Stäbe 6 mm dick, Perle 10 cm über dem Wasser, Raum 20 °C, Butter schmilzt bei 34 °C. Die Perlen fallen nach etwa 30 s (Kupfer), 35 s (Aluminium) und 4 bis 5 min (Stahl). Glas und Holz lassen sich in 8 Minuten nicht unterscheiden.'],
      typisch: ['„Metall ist von Natur aus kalt.“ Metall leitet die Wärme der Hand schnell weg und fühlt sich deshalb kalt an.', 'Gute Wärmeleiter werden mit Stoffen verwechselt, die warm halten.', 'Unterschiedlich große Butterstücke verfälschen den Vergleich.'],
    },
  },
};

/** Echter Versuch: drei Löffel mit Butter und Perle in einem Becherglas mit Pappdeckel */
function loeffelglas() {
  const loeffel = [['Metall', '#c3cad3', 235], ['Holz', '#a8713a', 300], ['Kunststoff', '#6aa7e8', 365]];
  return linie(60, 350, 540, 350) + '<rect x="193" y="215" width="214" height="132" fill="#bfe0fa"/>'
    + loeffel.map(([wort, farbe, x]) => `<ellipse cx="${x}" cy="306" rx="19" ry="30" fill="${farbe}" stroke="#141a2e" stroke-width="2.5"/>` + kasten(x - 6, 62, 12, 218, { rx: 5, fill: farbe, 'stroke-width': 2.5 }) + `<ellipse cx="${x + 9}" cy="126" rx="7" ry="8" fill="#ffe27a" stroke="#141a2e" stroke-width="1.5"/>` + kreis(x + 22, 126, 9, { fill: '#d01530', 'stroke-width': 2 }) + text(x, 48, wort, { 'font-size': 16 })).join('')
    + kasten(178, 158, 244, 10, { fill: '#c79a62' }) + '<path d="M190 168V341q0 7 7 7H403q7 0 7 -7V168" fill="none" stroke="#141a2e" stroke-width="3"/>'
    + text(434, 168, 'Deckel aus Pappe', { 'text-anchor': 'start', 'font-size': 16 }) + text(434, 285, 'warmes Wasser', { 'text-anchor': 'start', 'font-size': 16 }) + text(434, 131, 'Butter und Perle', { 'text-anchor': 'start', 'font-size': 16 }) + linie(420, 126, 401, 126, { 'stroke-width': 1.5 });
}

/** Oberes Ende des gewählten Stabs, vergrößert */
function nah(z) {
  const i = z.r.stab, w = z.r.weich[i], ab = z.r.ab[i];
  return '<rect width="300" height="170" fill="#eef3fb"/>' + kasten(60, 24, 34, 160, { rx: 12, fill: STAEBE[i].f2 })
    + `<ellipse cx="102" cy="${64 + 12 * w}" rx="${18 - 6 * w}" ry="${20 + 16 * w}" fill="#ffe27a" stroke="#141a2e" stroke-width="2"/>` + (ab ? '' : kreis(136 - 4 * w, 64 + 14 * w, 24, { fill: '#d01530' }))
    + (ab ? text(150, 78, 'abgefallen nach', { 'text-anchor': 'start', 'font-size': 19 }) + text(150, 108, `${z.r.dauer[i]} s`, { 'text-anchor': 'start', 'font-size': 26, 'font-weight': 700 }) : text(172, 78, 'Perle klebt', { 'text-anchor': 'start', 'font-size': 19 }));
}
