// Versuch von Oersted: gerader Draht in Nord-Süd-Richtung, Kompass darunter oder darüber. Osten ist +x, Norden ist nach hinten (-z).
// Vereinfacht: langer gerader Draht, B = µ0·I/(2πr), Nadel 2 cm vom Draht, waagerechtes Erdfeld 19 µT genau nach Norden. Die übrigen Kabel wirken nicht.
// Die Nadel stellt sich in die Richtung der Summe aus Erdfeld und Leiterfeld und schwingt dabei gedämpft.
import { kasten, kreis, linie, pfad, pfeil, text } from '../../zeichnen.js';
import { BLAU, ROT, kabelsatz, netzgeraet, passend } from './geraete.js';

const ERDE = 19, ABSTAND = 0.02, ENDE = 4; // µT, m, s
const DRAHT = -1.7, HOCH = 1.5; // Lage des Drahts auf dem Tisch
const an = z => !!z.r && z.zeit > 0 && z.e.strom === 'an'; // Es fließt Strom
const komma = x => x.toFixed(1).replace('.', ',');

export default {
  titel: 'Magnetfeld eines Leiters',
  frage: ['Was macht ein elektrischer Strom mit einer Kompassnadel?', 'Neben einem Kompass fließt Strom. Was macht die Nadel?'],
  parameter: zufall => ({ I: zufall(2, 3, 0.1) }), // A
  regler: [
    { id: 'strom', name: ['Netzgerät', 'Netzgerät'], start: 'aus', wahl: [['aus', ['aus', 'aus']], ['an', ['an', 'an']]] },
    { id: 'richtung', name: ['Stromrichtung im Draht (von + nach −)', 'Der Strom fließt im Draht'], start: 'nord', wahl: [['nord', ['nach Norden', 'nach Norden']], ['sued', ['nach Süden', 'nach Süden']]] },
    { id: 'lage', name: ['Lage des Kompasses', 'Wo liegt der Kompass?'], start: 'unter', wahl: [['unter', ['unter dem Draht', 'unter dem Draht']], ['ueber', ['über dem Draht', 'über dem Draht']]] },
  ],
  // winkel: Auslenkung der Nordspitze aus der Nordrichtung in Grad, positiv nach Osten. Strom nach Norden, Kompass unter dem Draht: Westen
  rechne(e, p, zeit) {
    const feld = e.strom === 'an' ? 2e-7 * p.I / ABSTAND * 1e6 : 0; // µT
    const seite = (e.richtung === 'nord' ? -1 : 1) * (e.lage === 'unter' ? 1 : -1);
    const ziel = seite * Math.atan2(feld, ERDE) * 180 / Math.PI;
    return { feld, ziel, winkel: zeit >= ENDE ? ziel : ziel * (1 - Math.exp(-1.2 * zeit) * Math.cos(5 * zeit)) };
  },
  lauf: { ende: () => ENDE, tempo: 1, knopf: ['Schalter schließen', 'Schalter schließen'] },

  vermutung: {
    frage: ['Über einem Kompass ist ein Kupferdraht gespannt. Jetzt fließt Strom durch den Draht. Was passiert?', 'Über dem Kompass ist ein Draht aus Kupfer. Jetzt fließt Strom. Was passiert?'],
    antworten: [['nichts', ['Nichts, denn Kupfer ist nicht magnetisch', 'Nichts. Kupfer ist nicht magnetisch.']], ['dreht', ['Die Nadel dreht sich zur Seite', 'Die Nadel dreht sich zur Seite.']], ['kreist', ['Die Nadel dreht sich immer weiter im Kreis', 'Die Nadel dreht sich immer im Kreis.']]],
  },
  aufbau: {
    plaetze: [{ id: 'draht', name: ['Am gespannten Draht', 'Am Draht'] }, { id: 'hinten', name: ['Platz hinten rechts', 'Platz hinten rechts'] }, { id: 'vorn', name: ['Platz vorn rechts, im Stromkreis', 'Platz vorn rechts'] }],
    teile: [{ id: 'netz', name: ['Netzgerät', 'Netzgerät'] }, { id: 'schalter', name: ['Schalter', 'Schalter'] }, { id: 'kompass', name: ['Kompass', 'Kompass'] }, { id: 'magnet', name: ['Stabmagnet', 'Stabmagnet'], ab: 2 }],
    loesung: { draht: 'kompass', hinten: 'netz', vorn: 'schalter' },
    fehler: p => (Object.values(p).includes('magnet') ? ['Ein Stabmagnet lenkt die Nadel selbst ab. Dann siehst du nicht, was der Strom bewirkt.', 'Der Magnet zieht an der Nadel. Er muss weg.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'aus', name: ['Netzgerät aus, Schalter geschlossen', 'Netzgerät aus, Schalter zu'], einstellung: { strom: 'aus' } },
      { id: 'nord', name: ['Strom nach Norden, Kompass unter dem Draht', 'Strom nach Norden, Kompass unter dem Draht'], einstellung: { strom: 'an', richtung: 'nord', lage: 'unter' } },
      { id: 'sued', name: ['Strom nach Süden, Kompass unter dem Draht', 'Strom nach Süden, Kompass unter dem Draht'], einstellung: { strom: 'an', richtung: 'sued', lage: 'unter' } },
      { id: 'ueber', ab: 2, name: ['Strom nach Norden, Kompass über dem Draht', 'Strom nach Norden, Kompass über dem Draht'], einstellung: { strom: 'an', richtung: 'nord', lage: 'ueber' } },
      { id: 'beides', ab: 3, name: ['Strom nach Süden, Kompass über dem Draht', 'Strom nach Süden, Kompass über dem Draht'], einstellung: { strom: 'an', richtung: 'sued', lage: 'ueber' } },
    ],
    felder: [
      { id: 'bewegt', name: ['Bewegt sich die Nadel, wenn der Schalter geschlossen wird?', 'Bewegt sich die Nadel?'], wahl: [['ja', ['ja', 'ja']], ['nein', ['nein', 'nein']]] },
      { id: 'spitze', name: ['Wohin zeigt die rote Spitze am Ende? (von oben gesehen, Norden ist oben)', 'Schau von oben. Wohin zeigt die rote Spitze am Ende?'], wahl: [['west', ['schräg nach links (Westen)', 'schräg nach links (Westen)']], ['nord', ['genau nach Norden', 'genau nach Norden']], ['ost', ['schräg nach rechts (Osten)', 'schräg nach rechts (Osten)']]] },
    ],
    soll: r => ({ bewegt: r.feld ? 'ja' : 'nein', spitze: r.ziel < 0 ? 'west' : r.ziel > 0 ? 'ost' : 'nord' }),
    sollEcht: f => ({ aus: { bewegt: 'nein', spitze: 'nord' }, nord: { bewegt: 'ja', spitze: 'west' }, sued: { bewegt: 'ja', spitze: 'ost' }, ueber: { bewegt: 'ja', spitze: 'ost' }, beides: { bewegt: 'ja', spitze: 'west' } }[f.id]),
    anzeigen: z => [{ art: 'bild', name: ['Der Kompass von oben', 'Der Kompass von oben'], flaeche: '0 0 600 260', svg: `<rect width="600" height="260" fill="#f6efe2"/>${kompassbild(z, 300, 130, 104)}` }],
  },
  deuten: [
    { id: 'd1', f: ['Warum bewegt sich die Nadel?', 'Warum bewegt sich die Nadel?'], r: 'strom', t: ['Vergleiche den Fall „Netzgerät aus“ mit den anderen Fällen. Der Draht war immer da.', 'Der Draht war immer da. Was war beim ersten Mal anders?'], a: [['kupfer', ['Kupfer ist immer magnetisch', 'Kupfer ist immer magnetisch.']], ['strom', ['Um einen Draht, durch den Strom fließt, entsteht ein Magnetfeld', 'Strom fließt durch den Draht. Dann ist um den Draht ein Magnetfeld.']], ['netz', ['Das Netzgerät ist ein starker Magnet', 'Das Netzgerät ist ein starker Magnet.']]] },
    { id: 'd2', f: ['Du vertauschst Plus und Minus. Was passiert mit dem Magnetfeld des Drahts?', 'Du tauschst Plus und Minus. Was macht das Magnetfeld vom Draht?'], r: 'um', t: ['Vergleiche, wohin die rote Spitze bei Strom nach Norden und bei Strom nach Süden zeigt.', 'Strom nach Norden und Strom nach Süden: Wohin zeigt die rote Spitze?'], a: [['um', ['Es kehrt seine Richtung um', 'Es dreht seine Richtung um.']], ['weg', ['Es verschwindet', 'Es ist weg.']], ['gleich', ['Es bleibt genau gleich', 'Es bleibt gleich.']]] },
    { id: 'd3', f: ['Warum stellt sich die Nadel nur schräg und nicht ganz quer zum Draht?', 'Warum steht die Nadel schräg und nicht ganz quer zum Draht?'], r: 'erde', t: ['Überlege, warum die Nadel ohne Strom nach Norden zeigt.', 'Ohne Strom zeigt die Nadel nach Norden. Warum?'], a: [['klemmt', ['Weil die Nadel im Gehäuse klemmt', 'Die Nadel klemmt.']], ['luft', ['Weil die Luft die Nadel bremst', 'Die Luft bremst die Nadel.']], ['erde', ['Weil das Magnetfeld der Erde weiter auf die Nadel wirkt', 'Das Magnetfeld der Erde wirkt auch noch.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Wenn Strom durch den Draht fließt, …', 'Wenn der Strom andersherum fließt, …']],
    2: [['Erkläre, warum die Nadel über dem Draht zur anderen Seite zeigt als unter dem Draht.', 'Über dem Draht zeigt die Nadel zur anderen Seite als unter dem Draht. Warum?'], []],
    3: [['Bei der Rechte-Faust-Regel zeigt der Daumen in Stromrichtung, die Finger zeigen die Richtung des Magnetfelds. Prüfe die Regel an zwei deiner Fälle.', 'Rechte Faust: Der Daumen zeigt, wohin der Strom fließt. Die Finger zeigen das Magnetfeld. Stimmt das bei 2 von deinen Fällen? Erkläre.'], []],
  },
  hilfen: {
    aufbauen: [['Der Strom kommt aus dem Netzgerät und fließt über den Schalter durch den Draht.', 'Das Netzgerät macht den Strom. Mit dem Schalter machst du ihn an.'], ['Der Kompass gehört an den gespannten Draht. Das große Gerät steht hinten rechts.', 'Der Kompass kommt an den Draht. Das Netzgerät steht hinten rechts.']],
    beobachten: [['Stelle einen Fall ein, schließe den Schalter und warte, bis die Nadel ruhig steht.', 'Stelle ein. Schließe den Schalter. Warte, bis die Nadel still steht.'], ['Im Bild „Der Kompass von oben“ ist Norden oben. Achte nur auf die rote Spitze.', 'Schau auf das Bild vom Kompass. Norden ist oben. Schau nur auf die rote Spitze.']],
  },
  glossar: [
    ['Kompassnadel', ['Kleiner drehbarer Magnet. Die rote Spitze ist sein Nordpol.', 'Ein kleiner Magnet, der sich drehen kann. Rot ist der Nordpol.'], '<path d="M50 5l8 25H42z" fill="#c01530"/><path d="M50 55l8-25H42z" fill="#d5dae2"/>'],
    ['Magnetfeld', ['Raum um einen Magneten oder um einen Draht mit Strom, in dem Magnete eine Kraft spüren.', 'Hier wirkt eine Kraft auf Magnete.'], '<circle cx="50" cy="30" r="4" fill="#b84300"/><circle cx="50" cy="30" r="14"/><circle cx="50" cy="30" r="25"/>'],
    ['Stromrichtung', ['Festgelegt: im Stromkreis außen vom Pluspol zum Minuspol.', 'Der Strom fließt von Plus nach Minus.'], '<path d="M8 30h78M74 20l12 10-12 10"/><path d="M10 10h12M16 4v12M78 10h12"/>'],
  ],
  mappe: {
    weg: ['Ich habe einen Kompass unter und über einen geraden Draht gelegt, den Strom eingeschaltet und umgepolt und die Kompassnadel beobachtet.', 'Ich habe einen Kompass an einen Draht gelegt. Dann habe ich den Strom angemacht und umgedreht. Ich habe auf die Nadel geschaut.'],
    echt: ['Wir haben einen Kompass an einen geraden Draht gelegt, den Strom kurz eingeschaltet und umgepolt und die Kompassnadel beobachtet.', 'Wir haben einen Kompass an einen Draht gelegt. Dann haben wir den Strom kurz angemacht und umgedreht. Wir haben auf die Nadel geschaut.'],
    merke: ['Um einen Draht, durch den Strom fließt, entsteht ein Magnetfeld. Kehrt man die Stromrichtung um, kehrt sich auch das Magnetfeld um.', 'Fließt Strom durch einen Draht, ist um den Draht ein Magnetfeld. Fließt der Strom andersherum, ist auch das Magnetfeld andersherum.'],
  },
  kamera: { schraeg: [-0.12, 0.8, 13.4], oben: [0, 0.06, 13], vorn: [0, 1.25, 12.5], ziel: [0.6, 0.4, 0] },
  szene(k) {
    k.tisch(12, 9);
    // Gespannter Draht zwischen zwei Stativen, Strom läuft über Stab und Klemme
    const kupfer = k.mat(0xc8702a, { metalness: 0.5, roughness: 0.35 }), stahl = k.mat(0xaab2bb, { metalness: 0.6, roughness: 0.35 });
    k.zylinder(0.055, 6.6, kupfer, [DRAHT, HOCH, 0], undefined, { liegend: 'z' });
    for (const z of [-3.2, 3.2]) { k.zylinder(0.5, 0.16, 0x2b3446, [DRAHT, 0.08, z]); k.zylinder(0.08, 1.5, stahl, [DRAHT, 0.85, z]); k.zylinder(0.16, 0.26, 0x222222, [DRAHT, HOCH, z]); k.zylinder(0.13, 0.2, 0x222222, [DRAHT + 0.12, 0.35, z], undefined, { liegend: 'x' }); }
    k.schild('Norden', [DRAHT, 2.15, -3.4], { hoehe: 0.36 }); k.schild('Süden', [DRAHT, 0.3, 4.15], { hoehe: 0.36 }); k.schild('Westen', [DRAHT - 2.3, 0.2, 0], { hoehe: 0.36 }); k.schild('Osten', [DRAHT + 2.3, 0.2, 0], { hoehe: 0.36 });
    k.platz('draht', [DRAHT, 0, 0]); k.platz('hinten', [3.6, 0, -1.7]); k.platz('vorn', [3.1, 0, 2.2]);

    const kompass = k.teil('kompass'), dose = k.gruppe([0, 0, 0], kompass), messing = k.mat(0xc9a227, { metalness: 0.6, roughness: 0.35 });
    k.zylinder(1.2, 0.3, messing, [0, 0.15, 0], dose, { ecken: 48 }); const rand = k.ring(1.17, 0.06, messing, [0, 0.36, 0], dose); rand.rotation.x = Math.PI / 2;
    k.tafel(2.2, 2.2, (s, w) => {
      s.setTransform(1, 0, 0, 1, w / 2, w / 2); s.fillStyle = '#fff'; s.beginPath(); s.arc(0, 0, w / 2 - 2, 0, 7); s.fill(); s.fillStyle = s.strokeStyle = '#141a2e';
      for (let i = 0; i < 24; i++) { s.lineWidth = i % 6 ? 2 : 5; s.beginPath(); s.moveTo(0, -w * 0.48); s.lineTo(0, -w * (i % 6 ? 0.45 : 0.42)); s.stroke(); s.rotate(Math.PI / 12); }
      s.font = `bold ${w * 0.13}px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle';
      for (const [wort, x, y] of [['N', 0, -1], ['O', 1, 0], ['S', 0, 1], ['W', -1, 0]]) s.fillText(wort, x * w * 0.34, y * w * 0.34);
    }, [0, 0.31, 0], dose, { liegt: true, durchsichtig: true, px: 160 }).neu();
    const nadel = k.gruppe([0, 0.4, 0], dose);
    const dreieck = new k.T.ExtrudeGeometry(new k.T.Shape([[-0.17, 0], [0.17, 0], [0, 0.85]].map(q => new k.T.Vector2(...q))), { depth: 0.05, bevelEnabled: false });
    for (const [farbe, dreh] of [[0xd01530, 0], [0x7d8794, Math.PI]]) { const h = new k.T.Mesh(dreieck, k.mat(farbe)); h.rotation.set(-Math.PI / 2, 0, dreh); nadel.add(h); }
    k.zylinder(0.08, 0.12, messing, [0, 0.03, 0], nadel);
    // Holzbrücke, auf der der Kompass über dem Draht liegt
    const bruecke = k.gruppe([0, 0, 0], kompass);
    for (const x of [-1.3, 1.3]) k.box(0.14, 2.16, 2, 0xb98a4e, [x, 1.08, 0], bruecke);
    k.box(2.74, 0.12, 2.2, 0xcfa066, [0, 2.2, 0], bruecke);

    const netz = k.teil('netz'), geraet = netzgeraet(k, netz);
    const schalter = k.teil('schalter');
    k.box(1.9, 0.16, 0.8, 0x2b3446, [0, 0.08, 0], schalter);
    for (const x of [-0.7, 0.7]) { k.zylinder(0.12, 0.26, stahl, [x, 0.28, 0], schalter); k.box(0.1, 0.3, 0.26, stahl, [x * 0.72, 0.3, 0], schalter); }
    const hebel = k.gruppe([-0.5, 0.38, 0], schalter);
    k.box(1.1, 0.06, 0.14, kupfer, [0.5, 0, 0], hebel); k.zylinder(0.09, 0.4, 0xc01530, [1.2, 0, 0], hebel, { liegend: 'x' });
    const magnet = k.teil('magnet'); k.box(0.9, 0.35, 0.45, 0xc01530, [-0.45, 0.18, 0], magnet); k.box(0.9, 0.35, 0.45, 0x1c8a4a, [0.45, 0.18, 0], magnet);

    // Kabel: Netzgerät → Schalter → Süden des Drahts, Norden des Drahts → Netzgerät. Beim Umpolen werden die Stecker am Netzgerät getauscht.
    const zumSchalter = x => [[x, 0.45, -0.75], [x + 0.05, 0.3, -0.35], [x * 0.5 + 2.3, 0.07, 0.6], [4.25, 0.07, 1.5], [3.8, 0.35, 2.2]];
    const zumSueden = [[2.4, 0.35, 2.2], [1.7, 0.08, 2.5], [0.4, 0.06, 3.3], [-0.9, 0.2, 3.4], [DRAHT + 0.25, 0.35, 3.2]];
    const links = [[3.1, 0.45, -0.75], [2.9, 0.3, -0.35], [2, 0.07, -0.5], [1.2, 0.06, -1.8], [0, 0.1, -3], [DRAHT + 0.25, 0.35, -3.2]];
    const rechts = [[4.1, 0.45, -0.75], [4.4, 0.3, -0.3], [5.3, 0.07, -0.6], [5.45, 0.06, -2], [4.9, 0.06, -3.3], [2.5, 0.06, -3.7], [0, 0.1, -3.4], [DRAHT + 0.25, 0.35, -3.2]];
    const saetze = { nord: kabelsatz(k, [[zumSchalter(4.1), ROT], [zumSueden, ROT], [links, BLAU]]), sued: kabelsatz(k, [[zumSchalter(3.1), BLAU], [zumSueden, BLAU], [rechts, ROT]]) };
    const strom = k.pfeil([DRAHT, HOCH + 0.3, 2.9], [DRAHT, HOCH + 0.3, 1.6], 0xb84300, 0.06), wort = k.schild('Strom', [DRAHT - 0.95, HOCH + 0.35, 2.3], { hoehe: 0.32, grund: '#b84300' });
    return z => {
      const p = z.plaetze, oben = z.e.lage === 'ueber' && p.draht === 'kompass';
      passend(netz, p.hinten === 'netz'); passend(schalter, p.draht !== 'schalter'); passend(kompass, p.draht === 'kompass', 0.7);
      bruecke.visible = oben; dose.position.y = oben ? 2.26 : 0;
      nadel.rotation.y = -(z.r?.winkel || 0) * Math.PI / 180;
      hebel.rotation.z = z.aufgebaut && z.zeit > 0 ? 0 : 0.6;
      geraet.zeige(an(z) ? `${komma(z.p.I)} A` : '0,0 A');
      for (const s in saetze) saetze[s].visible = z.aufgebaut && z.e.richtung === s;
      strom.visible = wort.visible = an(z);
      if (an(z)) z.e.richtung === 'nord' ? strom.setze([DRAHT, HOCH + 0.3, 2.9], [DRAHT, HOCH + 0.3, 1.6]) : strom.setze([DRAHT, HOCH + 0.3, 1.6], [DRAHT, HOCH + 0.3, 2.9]);
    };
  },
  plan(z) { // von oben, Norden ist oben
    const p = z.plaetze, nord = z.e.richtung === 'nord', zu = z.r && z.zeit > 0;
    let s = '';
    if (z.aufgebaut) {
      const a = nord ? '#1746d1' : '#c01530', b = nord ? '#c01530' : '#1746d1';
      s += pfad('M190 40V22H440V70', { stroke: a }) + pfad('M500 160V205H565V300H525M415 300H350V350H190V330', { stroke: b });
    }
    if (p.draht !== 'kompass') s += linie(190, 40, 190, 330, { stroke: '#b86a2a', 'stroke-width': 6 });
    if (p.draht === 'kompass') s += kompassbild(z, 190, 185, 88);
    else s += p.draht ? kasten(160, 165, 60, 40) : kreis(190, 185, 14, { 'stroke-dasharray': '5 4' });
    s += kreis(190, 40, 7, { fill: '#9aa2ab' }) + kreis(190, 330, 7, { fill: '#9aa2ab' }) + text(216, 52, 'Norden', { 'text-anchor': 'start' }) + text(164, 338, 'Süden', { 'text-anchor': 'end' });
    if (p.hinten === 'netz') s += kasten(400, 70, 140, 90, { rx: 6 }) + text(470, 100, 'Netzgerät') + text(470, 126, an(z) ? `${komma(z.p.I)} A` : '0,0 A', { 'font-weight': 700 }) + text(440, 152, nord ? '−' : '+', { 'font-size': 22 }) + text(500, 152, nord ? '+' : '−', { 'font-size': 22 });
    else s += p.hinten ? kasten(430, 90, 80, 50) : kreis(470, 115, 14, { 'stroke-dasharray': '5 4' });
    if (p.vorn === 'schalter') s += kreis(420, 300, 5, { fill: '#141a2e' }) + kreis(520, 300, 5, { fill: '#141a2e' }) + (zu ? linie(420, 300, 520, 300, { 'stroke-width': 5 }) : linie(420, 300, 508, 262, { 'stroke-width': 5 })) + text(470, 332, 'Schalter');
    else s += p.vorn ? kasten(430, 280, 80, 40) : kreis(470, 300, 14, { 'stroke-dasharray': '5 4' });
    if (an(z)) s += (nord ? pfeil(66, 230, 66, 130, { farbe: '#b84300', dicke: 5 }) : pfeil(66, 130, 66, 230, { farbe: '#b84300', dicke: 5 })) + text(66, 258, 'Strom', { fill: '#b84300' });
    if (z.aufgebaut) s += text(190, 372, z.e.lage === 'unter' ? 'Der Kompass liegt unter dem Draht.' : 'Der Kompass liegt über dem Draht.', { 'font-size': 16 });
    return s;
  },
  status: z => (z.fertig ? ['Der Schalter ist geschlossen. Wohin zeigt die rote Spitze?', 'Der Schalter ist zu. Wohin zeigt die rote Spitze?'] : z.zeit > 0 ? ['Warte, bis die Nadel ruhig steht.', 'Warte, bis die Nadel still steht.'] : ['Schließe den Schalter und beobachte die Nadel.', 'Schließe den Schalter. Schau auf die Nadel.']),
  unterlagen: {
    material: [
      { id: 'netz', name: 'Netzgerät mit einstellbarer Strombegrenzung', anzahl: 1, hinweis: 'Gleichspannung, Strombegrenzung auf höchstens 3 A' }, { id: 'draht', name: 'gerader Kupferdraht oder Experimentierkabel', anzahl: 1, hinweis: 'etwa 50 cm lang, mindestens 1,5 mm² dick' },
      { id: 'stativ', name: 'Stativfuß mit Isolierklemme', anzahl: 2, hinweis: 'oder zwei gleich hohe Holzklötze und Klebeband' }, { id: 'kompass', name: 'Kompass', anzahl: 1 }, { id: 'schalter', name: 'Taster', anzahl: 1, hinweis: 'schaltet beim Loslassen von selbst aus' }, { id: 'kabel', name: 'Experimentierkabel', anzahl: 3 },
    ],
    sicherheit: [
      ['Drückt den Taster höchstens 5 Sekunden und macht danach eine Pause. Der Draht wirkt fast wie ein Kurzschluss und wird heiß.', 'Drückt den Taster höchstens 5 Sekunden. Dann macht Pause. Der Draht wird heiß.'],
      ['Schaltet das Netzgerät erst ein, wenn eure Lehrkraft den Stromkreis und die Strombegrenzung geprüft hat.', 'Die Lehrkraft schaut zuerst. Dann macht ihr das Netzgerät an.'],
      ['Fasst Draht und Klemmen nach dem Einschalten nicht an. Schaltet bei Geruch oder Rauch sofort aus.', 'Draht und Klemmen nicht anfassen. Riecht es komisch? Sofort ausmachen!'],
    ],
    aufbauten: [{ auftrag: ['Spannt den Draht genau in Nord-Süd-Richtung und legt den Kompass darunter.', 'Der Draht zeigt nach Norden. Der Kompass liegt darunter.'], schritte: [
      ['Legt den Kompass auf den Tisch, weit weg von Netzgerät, Magneten, Handys und Eisenteilen.', 'Der Kompass liegt auf dem Tisch. Magnete, Handys und Eisen sind weit weg.'],
      ['Spannt den Draht etwa 2 cm über dem Kompass in Richtung der Nadel.', 'Der Draht ist 2 cm über dem Kompass. Er zeigt in dieselbe Richtung wie die Nadel.'],
      ['Verbindet den Pluspol über den Taster mit dem südlichen Ende des Drahts und das nördliche Ende mit dem Minuspol. Das Netzgerät bleibt aus.', 'Plus, Taster, Draht im Süden. Draht im Norden, Minus. Das Netzgerät ist noch aus.'],
      ['Eure Lehrkraft stellt die Strombegrenzung auf 2 bis 3 A ein.', 'Die Lehrkraft stellt den Strom ein: 2 bis 3 A.'],
    ] }],
    durchfuehrung: [
      ['Drückt den Taster zuerst bei ausgeschaltetem Netzgerät und schaut auf die Nadel.', 'Das Netzgerät ist aus. Drückt den Taster. Schaut auf die Nadel.'],
      ['Schaltet das Netzgerät ein. Drückt den Taster kurz und merkt euch, wohin die rote Spitze zeigt.', 'Netzgerät an. Drückt den Taster kurz. Wohin zeigt die rote Spitze?'],
      ['Schaltet das Netzgerät aus, vertauscht die beiden Kabel am Netzgerät und wiederholt den Versuch.', 'Netzgerät aus. Tauscht die 2 Kabel am Netzgerät. Macht es noch einmal.'],
      ['Haltet den Kompass waagerecht etwa 2 cm über den Draht und wiederholt den Versuch.', 'Haltet den Kompass gerade über den Draht. Der Abstand ist 2 cm. Macht es noch einmal.'],
    ],
    fehler: [
      [['Die Nadel bewegt sich kaum.', 'Die Nadel bewegt sich fast nicht.'], ['Prüft, ob der Draht wirklich in Nord-Süd-Richtung verläuft. Legt den Kompass näher an den Draht.', 'Zeigt der Draht nach Norden? Legt den Kompass näher an den Draht.']],
      [['Die Nadel zeigt zur falschen Seite.', 'Die Nadel zeigt zur falschen Seite.'], ['Verfolgt den Weg des Stroms vom Pluspol aus. Fließt er im Draht nach Norden oder nach Süden?', 'Geht mit dem Finger vom Pluspol los. Fließt der Strom nach Norden oder nach Süden?']],
      [['Die Nadel zeigt schon ohne Strom schief.', 'Die Nadel ist ohne Strom schief.'], ['Entfernt Magnete, Eisenteile und Handys. Stellt das Netzgerät weiter weg.', 'Magnete, Eisen und Handys weg. Das Netzgerät steht weit weg.']],
    ],
    lehrkraft: {
      vorbereitung: ['Netzgerät: Strombegrenzung 2 bis 3 A bei wenigen Volt einstellen. Ohne Strombegrenzung einen Lastwiderstand (zum Beispiel 2 Ω, 25 W) in Reihe schalten.', 'Kompasse prüfen: Manche sind umgepolt. Die rote Spitze muss nach Norden zeigen. Eisen im Tisch und Stahlstative stören.', 'Notlösung mit 1,5-V-Batterie: höchstens 2 Sekunden schließen, Batterie und Draht werden schnell heiß. Keine Akkus verwenden.'],
      erwartung: ['Strom nach Norden, Kompass unter dem Draht: Die rote Spitze weicht nach Westen aus. Über dem Draht nach Osten. Beim Umpolen jeweils zur anderen Seite.', 'Bei 2,5 A und 2 cm Abstand hat das Leiterfeld etwa 25 µT, das Erdfeld waagerecht etwa 19 µT. Die Nadel weicht um etwa 50° aus.', 'Die Simulation rechnet mit einem langen geraden Draht und ohne Störung durch die übrigen Kabel.'],
      typisch: ['„Kupfer wird magnetisch und zieht die Nadel an.“ Die Nadel stellt sich aber quer zum Draht und nicht zum Draht hin.', 'Stromrichtung (von + nach −) und Bewegungsrichtung der Elektronen werden verwechselt.'],
      tabelle: { kopf: ['Strom', 'Kompass', 'rote Spitze'], zeilen: [['aus', 'beliebig', 'Norden'], ['nach Norden', 'unter dem Draht', 'nach Westen'], ['nach Süden', 'unter dem Draht', 'nach Osten'], ['nach Norden', 'über dem Draht', 'nach Osten'], ['nach Süden', 'über dem Draht', 'nach Westen']] },
    },
  },
};

// Kompass mit Draht von oben. Liegt der Draht über dem Kompass, wird er über die Nadel gezeichnet.
function kompassbild(z, x, y, r) {
  const n = r * 0.72, w = r * 0.13, draht = [linie(x, y - 1.2 * r - (r < 100 ? 40 : 6), x, y + 1.2 * r + (r < 100 ? 40 : 6), { stroke: '#b86a2a', 'stroke-width': 6 })].join('');
  let s = kreis(x, y, r, { stroke: '#a8861d', 'stroke-width': 7 });
  for (let i = 0; i < 24; i++) s += `<path d="M${x} ${y - r + 5}v${i % 6 ? 6 : 11}" stroke="#141a2e" stroke-width="${i % 6 ? 1.5 : 3}" transform="rotate(${i * 15} ${x} ${y})"/>`;
  const g = r * 0.2;
  s += [['N', g * 0.85, -1], ['S', g * 0.85, 1]].map(([t, dx, v]) => text(x + dx, y + v * r * 0.72 + g * 0.35, t, { 'font-size': g, 'font-weight': 700 })).join('') + text(x + r * 0.74, y + g * 0.35, 'O', { 'font-size': g, 'font-weight': 700 }) + text(x - r * 0.74, y + g * 0.35, 'W', { 'font-size': g, 'font-weight': 700 });
  const nadel = `<g transform="rotate(${(z.r?.winkel || 0).toFixed(1)} ${x} ${y})"><path d="M${x} ${y - n}l${w} ${n}h${-2 * w}z" fill="#d01530" stroke="#141a2e"/><path d="M${x} ${y + n}l${w} ${-n}h${-2 * w}z" fill="#c3cad3" stroke="#141a2e"/></g>${kreis(x, y, r * 0.05, { fill: '#a8861d', 'stroke-width': 1.5 })}`;
  return z.e.lage === 'ueber' && z.aufgebaut ? draht + s + nadel : s + nadel + draht;
}
