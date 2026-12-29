// Magnetfelder: Stabmagnet als zwei Pole (+ und −), Feld wie bei zwei Punktpolen, Blick von oben. Längen in Tischeinheiten (1 Einheit etwa 2,5 cm).
// Vereinfachung: Das Magnetfeld der Erde fehlt, denn nah am Stabmagneten ist es viel schwächer. Die Kompassnadel steht genau in Feldrichtung.
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';
import { leer2, rundbox } from '../thermometer/waermemodelle.js';

const POL = 1.9, LANG = 2.2, DOSE = [7.4, 3.7]; // Ort der Pole, halbe Länge des Magneten, Dose mit Spänen
const ORTE = { rechts: [5.05, 0], links: [-5.05, 0], hinten: [0, -2.85], ecke: [-POL, 2.85] }; // [nach rechts, nach vorn]
/** Feld bei (x, v) mit x nach rechts und v nach vorn. nord: 1 = Nordpol rechts, −1 = Nordpol links */
function feld(x, v, nord, hoch = 0) {
  let bx = 0, bv = 0, bh = 0;
  for (const q of [1, -1]) { const dx = x - q * nord * POL, r3 = Math.hypot(dx, v, hoch) ** 3; bx += q * dx / r3; bv += q * v / r3; bh += q * hoch / r3; }
  return [bx, bv, bh];
}
const richtung = (bx, bv) => (Math.abs(bx) >= Math.abs(bv) ? (bx > 0 ? 'rechts' : 'links') : bv > 0 ? 'vorn' : 'hinten');
/** Eisenspäne als kurze Striche [x, v, dx, dv]. Mit Magnet: entlang des Feldes und dort dichter, wo es stark ist. Ohne: zufällig verteilt. */
const fertig = {};
function spaene(n, magnet) {
  const name = `${n}${magnet}`;
  if (fertig[name]) return fertig[name];
  let s = 7;
  const zufall = () => (s = s * 48271 % 2147483647) / 2147483647, liste = [];
  while (liste.length < n) {
    const x = (zufall() - 0.5) * (DOSE[0] - 0.4), v = (zufall() - 0.5) * (DOSE[1] - 0.4), l = 0.07 + 0.05 * zufall(), w = zufall(), u = zufall();
    if (!magnet) { liste.push([x, v, l * Math.cos(Math.PI * w), l * Math.sin(Math.PI * w)]); continue; }
    const [bx, bv, bh] = feld(x, v, 1, 0.55), b = Math.hypot(bx, bv, bh), a = Math.atan2(bv, bx) + (w - 0.5) * 0.25;
    if (u < 0.1 + 0.9 * Math.min(1, b / 1.6)) liste.push([x, v, l * Math.cos(a), l * Math.sin(a)]);
  }
  return (fertig[name] = liste);
}

export default {
  titel: 'Magnetfelder',
  frage: ['Wie wirkt ein Stabmagnet auf seine Umgebung, ohne sie zu berühren?', 'Was macht ein Magnet mit Eisenspänen und mit einem Kompass, ohne sie zu berühren?'],
  parameter: zufall => ({ nord: zufall() < 0.5 ? 1 : -1 }), // 1: Nordpol rechts, −1: Nordpol links
  regler: [{ id: 'ort', name: ['Wo steht der Kompass?', 'Wo steht der Kompass?'], start: 'hinten', wahl: [['links', ['links', 'links']], ['rechts', ['rechts', 'rechts']], ['hinten', ['hinten in der Mitte', 'hinten in der Mitte']], ['ecke', ['vor dem linken Ende', 'vor dem linken Ende']]] }],
  rechne(e, p) {
    const [x, v] = ORTE[e.ort], [bx, bv] = feld(x, v, p.nord), nahPol = Math.sign(x) * p.nord; // welcher Pol liegt dem Kompass am nächsten
    return { x, v, winkel: Math.atan2(-bv, bx), wohin: richtung(bx, bv), bezug: e.ort === 'hinten' ? 'entlang' : nahPol > 0 ? 'weg' : 'hin' };
  },

  vermutung: {
    frage: ['Du legst eine Dose mit Eisenspänen auf einen Stabmagneten. Wo sammeln sich die meisten Späne?', 'Eine Dose mit Eisenspänen liegt auf einem Magneten. Wo sind die meisten Späne?'],
    antworten: [['mitte', ['Über der Mitte des Magneten', 'Über der Mitte.']], ['enden', ['Über den beiden Enden', 'Über den 2 Enden.']], ['gleich', ['Überall gleich viele', 'Überall gleich viele.']], ['nord', ['Nur über dem roten Ende', 'Nur über dem roten Ende.']]],
  },
  aufbau: {
    plaetze: [{ id: 'mitte', name: ['Zwischen den Leisten', 'Zwischen den Leisten'] }, { id: 'leisten', name: ['Auf den Holzleisten', 'Auf den Holzleisten'] }, { id: 'neben', name: ['Hinten auf dem Tisch', 'Hinten auf dem Tisch'] }],
    teile: [
      { id: 'kompass', name: ['Kompass', 'Kompass'] }, { id: 'kupfer', name: ['Kupferstab', 'Stab aus Kupfer'], ab: 2 },
      { id: 'magnet', name: ['Stabmagnet', 'Stabmagnet'] }, { id: 'dose', name: ['Durchsichtige Dose mit Eisenspänen', 'Dose mit Eisenspänen'] },
    ],
    loesung: { mitte: 'magnet', leisten: 'dose', neben: 'kompass' },
    fehler: p => (p.mitte === 'kupfer' ? ['Kupfer ist kein Magnet. Die Eisenspäne bleiben liegen, wie sie sind.', 'Kupfer ist kein Magnet. Die Späne bewegen sich nicht.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'rechts', name: ['Kompass rechts neben dem Magneten', 'Der Kompass steht rechts'], einstellung: { ort: 'rechts' } }, { id: 'links', name: ['Kompass links neben dem Magneten', 'Der Kompass steht links'], einstellung: { ort: 'links' } },
      { id: 'hinten', name: ['Kompass hinter der Mitte des Magneten', 'Der Kompass steht hinten in der Mitte'], einstellung: { ort: 'hinten' } }, { id: 'ecke', name: ['Kompass vor dem linken Ende des Magneten', 'Der Kompass steht vor dem linken Ende'], einstellung: { ort: 'ecke' } },
    ],
    felder: [
      { id: 'wohin', name: ['Wohin zeigt die rote Spitze ungefähr?', 'Wohin zeigt die rote Spitze ungefähr?'], wahl: [['links', ['nach links', 'nach links']], ['rechts', ['nach rechts', 'nach rechts']], ['hinten', ['nach hinten', 'nach hinten']], ['vorn', ['nach vorn', 'nach vorn']]] },
      { id: 'bezug', name: ['Wie zeigt sie zum Magneten?', 'Zeigt sie zum Magneten?'], wahl: [['hin', ['zum Magneten hin', 'zum Magneten hin']], ['weg', ['vom Magneten weg', 'vom Magneten weg']], ['entlang', ['am Magneten entlang', 'am Magneten entlang']]] },
    ],
    soll: r => ({ wohin: r.wohin, bezug: r.bezug }),
    // Im echten Versuch liegt der Nordpol rechts, so steht es in der Anleitung.
    sollEcht: f => ({ rechts: { wohin: 'rechts', bezug: 'weg' }, links: { wohin: 'rechts', bezug: 'hin' }, hinten: { wohin: 'links', bezug: 'entlang' }, ecke: { wohin: 'hinten', bezug: 'hin' } }[f.id]),
    anzeigen: z => [{ art: 'bild', name: ['Der Kompass von oben', 'Der Kompass von oben'], flaeche: '0 0 300 210', svg: `<rect width="300" height="210" fill="#eef3fb"/>${kompass2(150, 105, 72, z.r.winkel)}${text(150, 22, 'hinten', { 'font-size': 16 })}${text(150, 200, 'vorn', { 'font-size': 16 })}${text(40, 111, 'links', { 'font-size': 16 })}${text(260, 111, 'rechts', { 'font-size': 16 })}` }],
  },
  deuten: [
    { id: 'd1', f: ['Die rote Spitze der Nadel ist ein Nordpol. Welcher Pol des Stabmagneten zieht sie an?', 'Die rote Spitze ist ein Nordpol. Welches Ende vom Magneten zieht sie an?'], r: 'sued', t: ['Auf welches Ende des Magneten zeigt die rote Spitze, wenn der Kompass direkt daneben steht?', 'Zu welchem Ende zeigt die rote Spitze hin?'], a: [['nord', ['Der rote Nordpol', 'Der rote Nordpol.']], ['sued', ['Der grüne Südpol', 'Der grüne Südpol.']], ['beide', ['Beide Pole gleich stark', 'Beide Pole.']]] },
    { id: 'd2', f: ['Wo ist das Magnetfeld des Stabmagneten am stärksten?', 'Wo ist der Magnet am stärksten?'], r: 'pole', t: ['Wo liegen die Eisenspäne am dichtesten?', 'Wo liegen die meisten Eisenspäne?'], a: [['pole', ['An den beiden Polen', 'An den 2 Polen.']], ['mitte', ['In der Mitte des Magneten', 'In der Mitte.']], ['weit', ['Weit weg vom Magneten', 'Weit weg vom Magneten.']]] },
    { id: 'd3', f: ['Die rote Spitze zeigt immer in Richtung der Feldlinien. Wie verlaufen die Feldlinien außen um den Stabmagneten?', 'Die rote Spitze zeigt die Richtung der Feldlinien. Wohin gehen sie außen um den Magneten?'], r: 'ns', t: ['An einem Ende zeigt die rote Spitze vom Magneten weg, am anderen zum Magneten hin.', 'Wo zeigt die rote Spitze vom Magneten weg? Wo zeigt sie zum Magneten hin?'], a: [['kreis', ['Im Kreis um jeden Pol herum', 'Im Kreis um jeden Pol.']], ['sn', ['Vom Südpol zum Nordpol', 'Vom Südpol zum Nordpol.']], ['ns', ['Vom Nordpol zum Südpol', 'Vom Nordpol zum Südpol.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Die Eisenspäne liegen …', 'Die rote Spitze des Kompasses zeigt …']],
    2: [['Beschreibe das Magnetfeld eines Stabmagneten. Nutze die Wörter Nordpol, Südpol und Feldlinien.', 'Beschreibe das Magnetfeld. Benutze die Wörter Nordpol, Südpol und Feldlinien.'], []],
    3: [['Ein Kompass zeigt ohne Magnet in der Nähe nach Norden. Erkläre, was das über das Magnetfeld der Erde verrät und welcher magnetische Pol im Norden liegt.', 'Ohne Magnet zeigt die rote Spitze nach Norden. Welcher magnetische Pol der Erde liegt also im Norden? Erkläre.'], []],
  },
  hilfen: {
    aufbauen: [['Der Magnet soll unter den Eisenspänen liegen.', 'Der Magnet liegt unter den Eisenspänen.'], ['Die Dose liegt auf den beiden Holzleisten, damit Platz für den Magneten bleibt.', 'Die Dose liegt auf den Leisten. Darunter ist Platz für den Magneten.']],
    beobachten: [['Achte nur auf die rote Spitze der Nadel, nicht auf die graue.', 'Schau nur auf die rote Spitze. Nicht auf die graue.'], ['Drehe die Ansicht nicht, sonst verwechselst du links und rechts. Neben der Aufgabe siehst du den Kompass von oben.', 'Drehe das Bild nicht. Neben der Aufgabe siehst du den Kompass von oben.']],
  },
  glossar: [
    ['Magnetfeld', ['Der Raum um einen Magneten, in dem er auf Eisen und andere Magnete wirkt.', 'Der Platz um einen Magneten. Dort wirkt er auf Eisen und auf Magnete.'], '<path d="M34 24h16v12H34z" fill="#c01530"/><path d="M50 24h16v12H50z" fill="#1f8a4c"/><path d="M34 26C8 4 92 4 66 26M34 34C8 56 92 56 66 34"/>'],
    ['Feldlinien', ['Gedachte Linien. Sie zeigen, wohin die Nordspitze einer Kompassnadel zeigt.', 'Linien, die man sich denkt. Sie zeigen die Richtung der roten Spitze.'], '<path d="M10 46C24 8 76 8 90 46M82 38l8 8 1-12"/>'],
    ['Pol', ['Ende eines Magneten. Dort wirkt er am stärksten. Es gibt Nordpol (rot) und Südpol (grün).', 'Ein Ende vom Magneten. Rot ist der Nordpol. Grün ist der Südpol.'], '<path d="M12 20h38v20H12z" fill="#c01530"/><path d="M50 20h38v20H50z" fill="#1f8a4c"/>'],
    ['Eisenspäne', ['Sehr kleine Stückchen aus Eisen.', 'Ganz kleine Stücke aus Eisen.'], '<path d="M14 40l10-6M30 24l12-4M34 46l12-3M54 32l10 4M60 14l12 3M72 44l12-6M18 16l9 5"/>'],
  ],
  mappe: {
    weg: ['Ich habe mit Eisenspänen in einer Dose und mit einem Kompass untersucht, wie das Feld um einen Stabmagneten aussieht.', 'Ich habe einen Magneten untersucht: mit Eisenspänen und mit einem Kompass.'],
    echt: ['Wir haben mit Eisenspänen in einer Dose und mit einem Kompass untersucht, wie das Feld um einen Stabmagneten aussieht.', 'Wir haben einen Magneten untersucht: mit Eisenspänen und mit einem Kompass.'],
    merke: ['Um einen Magneten herum ist ein Magnetfeld. An den Polen ist es am stärksten. Die Feldlinien verlaufen außen vom Nordpol zum Südpol, die Nordspitze der Kompassnadel zeigt in ihre Richtung.', 'Um einen Magneten ist ein Magnetfeld. An den Polen ist es am stärksten. Die Feldlinien gehen außen vom Nordpol zum Südpol. Die rote Spitze vom Kompass zeigt diese Richtung.'],
  },

  kamera: { schraeg: [0, 0.6, 14], oben: [0, 0.06, 14], vorn: [0, 1.1, 14], ziel: [0, 0.2, 0.1] },
  szene(k) {
    const HOCH = 0.86;
    k.tisch(12.6, 8.2);
    for (const [wort, x, v] of [['hinten', 3.4, -3.75], ['vorn', 3.4, 3.7]]) k.tafel(1.5, 0.42, (c, b, h) => { c.fillStyle = '#5a3d1c'; c.font = `bold 38px ${k.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(wort, b / 2, h / 2); }, [x, 0.012, v], undefined, { liegt: true, durchsichtig: true }).neu();
    for (const s of [-1, 1]) rundbox(k, 0.5, HOCH, DOSE[1], 0.06, 0xb98a55, [s * 3.35, 0, 0]);
    k.platz('mitte', [0, 0, 0]); k.platz('leisten', [-3.35, HOCH, 0], { marke: 0.7 }); k.platz('neben', [0, 0, ORTE.hinten[1]]);
    // Stabmagnet: Nordpol rot, Südpol grün
    const magnet = k.teil('magnet'), rot = k.mat(0xc01530, { roughness: 0.35 }), gruen = k.mat(0x1f8a4c, { roughness: 0.35 });
    const haelften = [-1, 1].map(s => ({ s, o: rundbox(k, LANG, 0.62, 1, 0.08, rot, [s * LANG / 2, 0, 0], magnet), t: k.tafel(0.8, 0.8, (c, b, h, wort) => { c.fillStyle = '#ffffff'; c.font = `bold 104px ${k.SCHRIFT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(wort, b / 2, h / 2 + 4); }, [s * 1.05, 0.63, 0], magnet, { liegt: true, durchsichtig: true }) }));
    rundbox(k, 2 * LANG, 0.62, 0.8, 0.1, k.mat(0xc06a35, { metalness: 0.5, roughness: 0.3 }), [0, 0, 0], k.teil('kupfer'));
    // Flache, geschlossene Dose mit Spänen. Der Ursprung liegt auf der linken Leiste.
    const dose = k.gruppe([3.35, 0, 0], k.teil('dose')), klar = o => k.mat(0xdcefff, { transparent: true, opacity: o, roughness: 0.05, depthWrite: false });
    k.box(DOSE[0], 0.05, DOSE[1], klar(0.3), [0, 0.03, 0], dose).renderOrder = 1;
    const bild = k.tafel(DOSE[0] - 0.2, DOSE[1] - 0.2, (c, b, h, mit) => {
      const m = b / (DOSE[0] - 0.2); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(0, 0, b, h); c.strokeStyle = '#23262d'; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath();
      for (const [x, v, dx, dv] of spaene(3000, mit)) { c.moveTo(b / 2 + (x - dx) * m, h / 2 + (v - dv) * m); c.lineTo(b / 2 + (x + dx) * m, h / 2 + (v + dv) * m); }
      c.stroke();
    }, [0, 0.08, 0], dose, { px: 200, liegt: true, durchsichtig: true });
    bild.renderOrder = 2;
    k.box(DOSE[0], 0.03, DOSE[1], klar(0.12), [0, 0.3, 0], dose).renderOrder = 3;
    for (const s of [-1, 1]) { k.box(DOSE[0] + 0.1, 0.32, 0.08, klar(0.6), [0, 0.16, s * DOSE[1] / 2], dose).renderOrder = 4; k.box(0.08, 0.32, DOSE[1], klar(0.6), [s * DOSE[0] / 2, 0.16, 0], dose).renderOrder = 4; }
    // Kompass mit Nadel
    const kompass = k.teil('kompass'), messing = k.mat(0xb08d2e, { metalness: 0.5, roughness: 0.35 });
    k.zylinder(0.82, 0.26, messing, [0, 0.13, 0], kompass, { ecken: 48 }); const reif = k.ring(0.78, 0.05, messing, [0, 0.28, 0], kompass); reif.rotation.x = Math.PI / 2;
    k.zylinder(0.74, 0.02, 0xffffff, [0, 0.265, 0], kompass, { ecken: 48 });
    for (let i = 0; i < 24; i++) { const w = i * Math.PI / 12, l = i % 6 ? 0.07 : 0.13, o = k.box(l, 0.006, 0.02, 0x222222, [(0.7 - l / 2) * Math.cos(w), 0.28, -(0.7 - l / 2) * Math.sin(w)], kompass); o.rotation.y = w; }
    const nadel = k.gruppe([0, 0.33, 0], kompass);
    for (const [s, farbe] of [[1, 0xd01530], [-1, 0x7b8594]]) { const o = k.zylinder(0.15, 0.58, farbe, [s * 0.29, 0, 0], nadel, { r2: 0, ecken: 4 }); o.rotation.set(0, 0, -s * Math.PI / 2); o.scale.x = 0.18; }
    k.zylinder(0.06, 0.08, messing, [0, 0.02, 0], nadel);
    return z => {
      const p = z.plaetze, r = z.r;
      for (const { s, o, t } of haelften) { const nord = s === z.p.nord; o.material = nord ? rot : gruen; t.neu(nord ? 'N' : 'S'); }
      for (const id of ['magnet', 'kupfer']) if (p.leisten === id) k.teil(id).rotation.y = Math.PI / 2; // liegt längs auf der Leiste
      for (const ort of ['mitte', 'neben']) if (p[ort] === 'dose') k.teil('dose').position.set(-3.35, 0, ort === 'mitte' ? 2.6 : -2.6); // passt dort nicht hinein, liegt daneben
      bild.neu(p.mitte === 'magnet' && p.leisten === 'dose');
      if (r) k.teil('kompass').position.set(r.x, 0, r.v);
      nadel.rotation.y = r ? r.winkel : 1.2;
    };
  },
  plan(z) { // Blick von oben
    const M = 40, X = x => 300 + x * M, Y = v => 188 + v * M, p = z.plaetze, nord = z.skizze ? 1 : z.p.nord, ort = z.r ? [z.r.x, z.r.v] : ORTE.hinten;
    let winkel = 1.2;
    if (z.r) { const [bx, bv] = feld(...ort, nord); winkel = Math.atan2(-bv, bx); }
    const halb = (s, m, y) => { const n = s === nord; return kasten(m + (s < 0 ? -LANG * M : 0), y - 20, LANG * M, 40, { fill: n ? '#c01530' : '#1f8a4c' }) + text(m + s * 1.05 * M, y + 9, n ? 'N' : 'S', { 'font-size': 26, 'font-weight': 700, fill: '#fff' }); };
    const striche = mit => pfad(spaene(900, mit).map(([x, v, dx, dv]) => `M${((x - dx) * M).toFixed(1)} ${((v - dv) * M).toFixed(1)}l${(2 * dx * M).toFixed(1)} ${(2 * dv * M).toFixed(1)}`).join(''), { 'stroke-width': 1.7, stroke: '#23262d' });
    const teile = {
      magnet: (x, y) => halb(-1, x, y) + halb(1, x, y), kupfer: (x, y) => kasten(x - LANG * M, y - 17, 2 * LANG * M, 34, { rx: 6, fill: '#c8703a' }),
      kompass: (x, y) => kompass2(x, y, 33, winkel),
      dose: (x, y) => `<g transform="translate(${x} ${y})">${kasten(-DOSE[0] / 2 * M, -DOSE[1] / 2 * M, DOSE[0] * M, DOSE[1] * M, { fill: 'rgba(255,255,255,.35)' })}${striche(p.mitte === 'magnet' && p.leisten === 'dose')}</g>`,
    };
    let s = text(300, 18, 'hinten', { 'font-size': 15 }) + text(300, 374, 'vorn', { 'font-size': 15 }) + text(22, 193, 'links', { 'font-size': 15 }) + text(576, 193, 'rechts', { 'font-size': 15 }) + text(8, 18, 'Blick von oben', { 'font-size': 15, 'text-anchor': 'start' });
    for (const q of [-3.35, 3.35]) s += kasten(X(q) - 10, Y(-DOSE[1] / 2), 20, DOSE[1] * M, { fill: '#d9b17c', 'stroke-width': 2 });
    if (p.mitte) s += p.mitte === 'dose' ? `<g transform="translate(300 188) scale(.75)">${teile.dose(0, 0)}</g>` : teile[p.mitte](300, 188); else s += leer2(300, 188);
    if (p.leisten) s += p.leisten === 'dose' ? teile.dose(300, 188) : p.leisten === 'kompass' ? teile.kompass(X(-3.35), 188) : `<g transform="translate(${X(-3.35)} 188) rotate(90) scale(.8)">${teile[p.leisten](0, 0)}</g>`; else s += leer2(X(-3.35), 188);
    if (p.mitte === 'magnet' && p.leisten === 'dose') for (const q of [-1, 1]) s += kreis(300 + q * 1.05 * M, 188, 15, { fill: q === nord ? '#c01530' : '#1f8a4c', stroke: '#fff', 'stroke-width': 2 }) + text(300 + q * 1.05 * M, 195, q === nord ? 'N' : 'S', { 'font-size': 20, 'font-weight': 700, fill: '#fff' }); // Buchstaben über den Spänen lesbar
    if (p.neben) s += p.neben === 'dose' ? `<g transform="translate(300 60) scale(.45)">${teile.dose(0, 0)}</g>` : teile[p.neben](X(ort[0]), Y(ort[1])); else s += leer2(X(ort[0]), Y(ort[1]));
    return s;
  },
  status: () => ['Achte auf die rote Spitze der Nadel und auf das Muster der Späne.', 'Schau auf die rote Spitze und auf die Eisenspäne.'],

  unterlagen: {
    material: [
      { id: 'magnet', name: 'Stabmagnet, Nordpol rot und Südpol grün', anzahl: 1 }, { id: 'dose', name: 'Eisenspäne in einer flachen, fest verschlossenen, durchsichtigen Dose', anzahl: 1, hinweis: 'oder eine Magnetfeldplatte' },
      { id: 'kompass', name: 'kleiner Kompass', anzahl: 1 }, { id: 'leisten', name: 'Holzleisten, etwas höher als der Magnet', anzahl: 2 }, { id: 'papier', name: 'weißes Papier als Unterlage', anzahl: 1 },
    ],
    sicherheit: [
      ['Öffnet die Dose nicht. Eisenspäne dürfen nicht in Augen, Mund oder an den Magneten kommen.', 'Die Dose bleibt zu. Eisenspäne dürfen nicht in Augen oder Mund.'],
      ['Haltet starke Magnete von Handys, Bankkarten, Uhren und Hörgeräten fern. Wer einen Herzschrittmacher oder eine Insulinpumpe trägt, arbeitet nicht mit den Magneten.', 'Keine Magnete an Handys, Bankkarten, Uhren oder Hörgeräte. Hast du einen Herzschrittmacher oder eine Insulinpumpe? Dann fass die Magnete nicht an.'],
      ['Klemmt euch zwischen zwei Magneten nicht die Finger ein.', 'Passt auf eure Finger auf. Magnete können euch einklemmen.'],
    ],
    aufbauten: [{ auftrag: ['Legt den Stabmagneten zwischen zwei Leisten und die Dose mit den Eisenspänen darüber.', 'Der Magnet liegt zwischen 2 Leisten. Die Dose liegt darüber.'], schritte: [
      ['Legt den Magneten auf das Papier. Der rote Nordpol zeigt nach rechts.', 'Legt den Magneten auf das Papier. Das rote Ende ist rechts.'],
      ['Legt die Leisten links und rechts daneben und die geschlossene Dose darauf.', 'Legt links und rechts eine Leiste hin. Die Dose liegt auf den Leisten.'],
      ['Prüft den Kompass ohne Magnet: Die rote Spitze zeigt nach Norden.', 'Nehmt den Kompass weit weg vom Magneten. Die rote Spitze zeigt nach Norden.']] }],
    durchfuehrung: [
      ['Klopft leicht an die Dose, bis die Späne ein Muster bilden. Zeichnet das Muster ab.', 'Klopft leicht an die Dose. Die Späne machen ein Muster. Zeichnet es.'],
      ['Stellt den Kompass rechts neben den Magneten, dann links, dann hinten in die Mitte und zuletzt vor das linke Ende. Zeichnet jedes Mal die Nadel ein.', 'Stellt den Kompass nach rechts, dann nach links, dann hinten in die Mitte, dann vor das linke Ende. Zeichnet jedes Mal die Nadel.'],
    ],
    fehler: [
      [['Die Späne bilden kein Muster.', 'Es gibt kein Muster.'], ['Schüttelt die Dose abseits vom Magneten, legt sie wieder auf und klopft leicht.', 'Schüttelt die Dose weit weg vom Magneten. Legt sie wieder hin. Klopft leicht.']],
      [['Die rote Spitze zeigt genau falsch herum.', 'Die rote Spitze zeigt falsch herum.'], ['Ein starker Magnet kann die Nadel ummagnetisieren. Vergleicht den Kompass ohne Magnet in der Nähe mit einem anderen.', 'Vielleicht ist der Kompass kaputt. Nehmt einen anderen Kompass.']],
    ],
    lehrkraft: {
      vorbereitung: ['Nur geschlossene Dosen oder Magnetfeldplatten ausgeben. Lose Späne lassen sich von Magneten kaum entfernen.', 'Kompasse prüfen: Bei billigen Nadeln sind die Pole manchmal vertauscht.', 'Keine starken Neodym-Magnete für Gruppen, sie klemmen Finger ein und magnetisieren Kompassnadeln um.'],
      erwartung: ['Nordpol rechts: Die rote Spitze zeigt rechts vom Magneten nach rechts, links vom Magneten ebenfalls nach rechts, hinter der Mitte nach links und vor dem linken Ende nach hinten.', 'In der Simulation legt der Startcode fest, ob der Nordpol links oder rechts liegt. Zwei Gruppen können deshalb verschiedene Ergebnisse haben.', 'Die Späne liegen über den Polen am dichtesten und bilden Bögen von Pol zu Pol. Das Muster zeigt keine Richtung, dafür braucht man den Kompass.', 'Die Simulation rechnet mit zwei Punktpolen und ohne das Magnetfeld der Erde. Weiter weg vom echten Magneten dreht das Erdfeld die Nadel etwas mit.'],
      typisch: ['„Der Magnet ist in der Mitte am stärksten.“', 'Feldlinien werden für echte Fäden im Raum gehalten.', 'Es wird auf das andere Ende statt auf die rote Spitze geachtet.'],
    },
  },
};

/** Kompass von oben, winkel gegen den Uhrzeigersinn von rechts aus */
function kompass2(x, y, r, winkel) {
  const l = r * 0.8, b = r * 0.2, grad = (-winkel * 180 / Math.PI).toFixed(1);
  return kreis(x, y, r, { 'stroke-width': r / 11, stroke: '#8a6d1c' }) + Array.from({ length: 12 }, (_, i) => { const w = i * Math.PI / 6, a = r * (i % 3 ? 0.86 : 0.8); return linie(+(x + a * Math.cos(w)).toFixed(1), +(y + a * Math.sin(w)).toFixed(1), +(x + r * 0.93 * Math.cos(w)).toFixed(1), +(y + r * 0.93 * Math.sin(w)).toFixed(1), { 'stroke-width': 1.5 }); }).join('')
    + `<g transform="translate(${x} ${y}) rotate(${grad})"><path d="M${l} 0L0 ${-b}V${b}z" fill="#d01530" stroke="#141a2e" stroke-width="1"/><path d="M${-l} 0L0 ${-b}V${b}z" fill="#8b95a5" stroke="#141a2e" stroke-width="1"/></g>` + kreis(x, y, r * 0.07, { fill: '#141a2e', 'stroke-width': 0 });
}
