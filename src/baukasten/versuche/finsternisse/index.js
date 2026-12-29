// Sonnen- und Mondfinsternis im Modell. Eine Einheit auf dem Tisch ist etwa 10 cm. Größen und Abstände sind nicht maßstäblich.
// Der Strahler ist so groß wie der Globus: Die Schatten sind gleich breit wie die Kugeln, der Halbschatten ist weggelassen.
import { kreis, linie, pfeil, text } from '../../zeichnen.js';
import { strahler } from '../mondphasen/strahler.js';
import { erdkarte, umriss } from './erde.js';

const ERDE = 0.9, MOND = 0.26, HOEHE = 1.75, UEBER = 1.5, XE = 0.7, ENDE = 5.4; // Radien, Höhe der Mitten, Abstand über der Linie, Ort des Globus, Ende der gezeichneten Schatten
const ORT = { zwischen: [-1.9, 0], hinter: [3.9, 0], seite: [XE, 2.7] }; // Ort des Mondes [längs, quer]
const DUNKEL = '#39404f', GRAU = '#8b8f99';

export default {
  titel: 'Sonnen- und Mondfinsternis',
  frage: ['Wie müssen Sonne, Erde und Mond stehen, damit eine Finsternis entsteht?', 'Wann gibt es eine Finsternis? Wo stehen dann Sonne, Erde und Mond?'],
  parameter: zufall => ({ dreh: zufall(140, 180, 10) }), // bei 160 zeigt Afrika zur Lampe
  regler: [
    { id: 'ort', name: ['Wo steht der Mond?', 'Wo steht der Mond?'], start: 'seite', wahl: [['zwischen', ['zwischen Lampe und Globus', 'zwischen Lampe und Globus']], ['hinter', ['hinter dem Globus', 'hinter dem Globus']], ['seite', ['seitlich vom Globus', 'neben dem Globus']]] },
    { id: 'hoehe', name: ['Wie hoch steht der Mond?', 'Wie hoch ist der Mond?'], start: 'ueber', wahl: [['auf', ['genau so hoch wie Lampe und Globus', 'so hoch wie der Globus']], ['ueber', ['über der Linie Lampe – Globus', 'höher als der Globus']]] },
  ],
  rechne(e) {
    const linie = e.hoehe === 'auf', fall = linie && e.ort === 'zwischen' ? 'sonne' : linie && e.ort === 'hinter' ? 'mond' : 'keine';
    return { fall, schatten: { sonne: 'erde', mond: 'mond', keine: 'keiner' }[fall] };
  },

  vermutung: {
    frage: ['Etwa jeden Monat ist Vollmond. Wie oft gibt es eine Mondfinsternis?', 'Jeden Monat ist Vollmond. Wie oft gibt es eine Mondfinsternis?'],
    antworten: [['immer', ['Bei jedem Vollmond', 'Bei jedem Vollmond.']], ['selten', ['Nur bei manchen Vollmonden', 'Nur manchmal bei Vollmond.']], ['nie', ['Nie bei Vollmond, nur bei Neumond', 'Nie bei Vollmond. Nur bei Neumond.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz links', 'Platz links'] }, { id: 'mitte', name: ['Platz in der Mitte', 'Platz in der Mitte'] }, { id: 'vorn', name: ['Platz vorne', 'Platz vorne'] }],
    teile: [{ id: 'globus', name: ['Globus (Erde)', 'Globus (Erde)'] }, { id: 'mond', name: ['Kleine Kugel (Mond)', 'Kleine Kugel (Mond)'] }, { id: 'lampe', name: ['Lampe (Sonne)', 'Lampe (Sonne)'] }, { id: 'glas', name: ['Glaskugel', 'Glaskugel'], ab: 2 }],
    loesung: { links: 'lampe', mitte: 'globus', vorn: 'mond' },
    fehler: p => (p.vorn === 'glas' ? ['Durch die Glaskugel geht das Licht hindurch. Der echte Mond ist undurchsichtig.', 'Licht geht durch Glas. Durch den Mond geht kein Licht.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'vorne', name: ['Mond zwischen Lampe und Globus, gleiche Höhe', 'Mond zwischen Lampe und Globus, gleich hoch'], einstellung: { ort: 'zwischen', hoehe: 'auf' } },
      { id: 'hinten', name: ['Mond hinter dem Globus, gleiche Höhe', 'Mond hinter dem Globus, gleich hoch'], einstellung: { ort: 'hinter', hoehe: 'auf' } },
      { id: 'hintenhoch', name: ['Mond hinter dem Globus, über der Linie', 'Mond hinter dem Globus, aber höher'], einstellung: { ort: 'hinter', hoehe: 'ueber' } },
      { id: 'vornehoch', ab: 2, name: ['Mond zwischen Lampe und Globus, über der Linie', 'Mond zwischen Lampe und Globus, aber höher'], einstellung: { ort: 'zwischen', hoehe: 'ueber' } },
      { id: 'seite', ab: 3, name: ['Mond seitlich vom Globus, gleiche Höhe', 'Mond neben dem Globus, gleich hoch'], einstellung: { ort: 'seite', hoehe: 'auf' } },
    ],
    felder: [
      { id: 'schatten', name: ['Fällt ein Schatten auf den Globus oder auf den Mond?', 'Wohin fällt ein Schatten?'], wahl: [['erde', ['Mondschatten auf den Globus', 'Der Schatten vom Mond fällt auf den Globus.']], ['mond', ['Globusschatten auf den Mond', 'Der Schatten vom Globus fällt auf den Mond.']], ['keiner', ['weder noch', 'Kein Schatten fällt auf Globus oder Mond.']]] },
      { id: 'fall', name: ['Welche Finsternis ist das?', 'Welche Finsternis ist das?'], wahl: [['sonne', ['Sonnenfinsternis', 'Sonnenfinsternis']], ['mond', ['Mondfinsternis', 'Mondfinsternis']], ['keine', ['keine Finsternis', 'keine']]] },
    ],
    soll: r => ({ schatten: r.schatten, fall: r.fall }),
    sollEcht: f => ({ vorne: { schatten: 'erde', fall: 'sonne' }, hinten: { schatten: 'mond', fall: 'mond' } }[f.id] || { schatten: 'keiner', fall: 'keine' }),
    anzeigen: z => [{ art: 'bild', name: ['Beide Kugeln auf der Seite, die zur Lampe zeigt', 'Beide Kugeln. Du siehst die Seite zur Lampe.'], flaeche: '0 0 600 240', svg: nahbild(z) }],
  },
  deuten: [
    { id: 'd1', f: ['Warum gibt es nicht bei jedem Vollmond eine Mondfinsternis?', 'Nicht bei jedem Vollmond ist eine Mondfinsternis. Warum?'], r: 'bahn', t: ['Vergleiche die beiden Fälle, in denen der Mond hinter dem Globus steht.', 'Vergleiche: Mond hinter dem Globus, gleich hoch und höher.'],
      a: [['wolken', ['Weil Wolken die Finsternis meistens verdecken', 'Wolken sind davor.']], ['bahn', ['Die Mondbahn ist geneigt, der Mond läuft meist über oder unter dem Erdschatten vorbei', 'Die Bahn vom Mond ist schräg. Er läuft meist über oder unter dem Schatten vorbei.']], ['schnell', ['Weil der Mond zu schnell durch den Schatten läuft', 'Der Mond ist zu schnell.']]] },
    { id: 'd2', f: ['Bei welcher Mondphase kann es eine Sonnenfinsternis geben?', 'Wann kann eine Sonnenfinsternis sein?'], r: 'neu', t: ['Wo steht der Mond bei der Sonnenfinsternis? Welche Seite zeigt er dann der Erde?', 'Der Mond ist zwischen Sonne und Erde. Siehst du dann seine helle Seite?'],
      a: [['voll', ['Bei Vollmond', 'Bei Vollmond.']], ['halb', ['Bei Halbmond', 'Bei Halbmond.']], ['neu', ['Bei Neumond', 'Bei Neumond.']]] },
    { id: 'd3', f: ['Womit darfst du eine teilweise Sonnenfinsternis direkt ansehen?', 'Du willst eine teilweise Sonnenfinsternis ansehen. Was brauchst du?'], r: 'brille', t: ['Es muss fast das ganze Sonnenlicht abgehalten werden.', 'Das Sonnenlicht ist sehr stark. Was hält es sicher ab?'],
      a: [['brille', ['Nur mit einer geprüften Finsternisbrille', 'Nur mit einer geprüften Finsternisbrille.']], ['sonnen', ['Mit einer dunklen Sonnenbrille', 'Mit einer Sonnenbrille.']], ['ohne', ['Ohne Schutz, weil es ja dunkler ist', 'Ohne Schutz. Es ist ja dunkler.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Bei einer Sonnenfinsternis steht …', 'Bei einer Mondfinsternis steht …']],
    2: [['Erkläre den Unterschied zwischen Sonnenfinsternis und Mondfinsternis. Schreibe auch, warum beide selten sind.', 'Was ist anders bei Sonnenfinsternis und Mondfinsternis? Warum sind sie selten?'], []],
    3: [['Eine Mondfinsternis sehen alle Menschen auf der Nachtseite der Erde, eine totale Sonnenfinsternis nur wenige auf einem schmalen Streifen. Erkläre das mit den Schatten.', 'Eine Mondfinsternis sehen sehr viele Menschen. Eine totale Sonnenfinsternis sehen nur wenige. Warum? Denke an die Schatten.'], []],
  },
  hilfen: {
    aufbauen: [['Die Erde steht zwischen den Stellungen des Mondes in der Mitte. Die Lampe beleuchtet beide.', 'Der Globus ist in der Mitte. Die Lampe leuchtet von links.']],
    beobachten: [['Stelle zuerst den Ort des Mondes ein und danach die Höhe. Schau dann auf das vergrößerte Bild.', 'Stelle den Ort ein. Dann stelle die Höhe ein. Schau auf das große Bild.'], ['Auf welchen Körper fällt der Schatten? Fällt er auf den Mond, wird der Mond dunkel.', 'Ist der Mond dunkel? Oder ist auf dem Globus ein dunkler Fleck?']],
  },
  glossar: [
    ['Finsternis', ['Ein Himmelskörper gerät in den Schatten eines anderen.', 'Ein Schatten fällt auf die Erde oder auf den Mond.'], '<path d="M34 14h60v32H34z" fill="#9aa2ab" stroke="none"/><circle cx="34" cy="30" r="16" fill="#6fa8dc"/><circle cx="76" cy="30" r="7" fill="#39404f"/>'],
    ['Neumond', ['Der Mond steht zwischen Sonne und Erde. Seine helle Seite zeigt von uns weg.', 'Der Mond ist zwischen Sonne und Erde. Du siehst ihn nicht.'], '<circle cx="50" cy="30" r="22" fill="#39404f"/>'],
    ['geneigte Bahn', ['Die Mondbahn liegt schräg zur Linie Sonne – Erde, um etwa 5°.', 'Die Bahn vom Mond ist schräg.'], '<path d="M6 30h88" stroke-dasharray="6 5"/><path d="M10 40L90 20"/><circle cx="50" cy="30" r="8" fill="#6fa8dc"/><circle cx="84" cy="21" r="4" fill="#fff"/>'],
  ],
  mappe: {
    weg: ['Ich habe eine kleine Kugel als Mond an verschiedene Stellen um einen beleuchteten Globus gesetzt und beobachtet, wohin die Schatten fallen.', 'Eine Lampe war die Sonne. Der Globus war die Erde. Eine kleine Kugel war der Mond. Ich habe geschaut: Wohin fällt der Schatten?'],
    echt: ['Wir haben eine kleine Kugel als Mond an verschiedene Stellen um einen beleuchteten Globus gehalten und beobachtet, wohin die Schatten fallen.', 'Eine Lampe war die Sonne. Der Globus war die Erde. Eine kleine Kugel war der Mond. Wir haben geschaut: Wohin fällt der Schatten?'],
    merke: ['Sonnenfinsternis: Der Mond steht zwischen Sonne und Erde, sein Schatten fällt auf die Erde. Mondfinsternis: Der Mond läuft durch den Schatten der Erde. Beides ist selten, weil die Mondbahn geneigt ist. Schau nie ohne Finsternisbrille in die Sonne.', 'Sonnenfinsternis: Der Schatten vom Mond fällt auf die Erde. Mondfinsternis: Der Mond ist im Schatten der Erde. Beides ist selten. Die Bahn vom Mond ist schräg. Schau nie ohne Finsternisbrille in die Sonne.'],
  },
  kamera: { schraeg: [-0.42, 1.05, 14.5], oben: [0, 0.06, 15], vorn: [0, 1.5, 14.5], ziel: [-0.2, 1.1, 0.2] },
  szene(k) {
    k.tisch(12.6, 7.4);
    k.dunkel(0.3);
    k.platz('links', [-5.3, 0, 0]); k.platz('mitte', [XE, 0, 0]); k.platz('vorn', [ORT.seite[0], 0, ORT.seite[1]]);
    strahler(k, k.teil('lampe'), HOEHE, 0.95);
    const licht = [-0.6, 0, 0.6].map(d => k.pfeil([-4.55, HOEHE + d, 0], [-3.4, HOEHE + d, 0], 0xf0a800, 0.045));

    // Globus: Karte auf der Kugel, schräge Achse, Halbring und Fuß
    const karte = k.tafel(4, 2, (c, w, h) => erdkarte(c, w, h), [0, -50, 0], undefined, { px: 256 }).neu(); karte.visible = false;
    const globus = k.teil('globus'), messing = k.mat(0xb08d2e, { metalness: 0.6, roughness: 0.35 });
    k.zylinder(0.6, 0.12, 0x6b4a22, [0, 0.06, 0], globus); k.zylinder(0.08, 0.62, 0x6b4a22, [0, 0.4, 0], globus);
    const schraeg = k.gruppe([0, HOEHE, 0], globus); schraeg.rotation.z = -0.41;
    const kugel = k.kugel(ERDE, new k.T.MeshBasicMaterial({ map: karte.material.map }), [0, 0, 0], schraeg);
    k.zylinder(0.03, 2 * ERDE + 0.24, messing, [0, 0, 0], schraeg);
    const buegel = new k.T.Mesh(new k.T.TorusGeometry(ERDE + 0.1, 0.035, 10, 40, Math.PI), messing); buegel.rotation.z = -Math.PI / 2; schraeg.add(buegel); // hinter dem Globus, weg von der Lampe
    const schwarz = d => new k.T.MeshBasicMaterial({ color: 0x0c1020, transparent: true, opacity: d, depthWrite: false });
    const nacht = new k.T.Mesh(new k.T.SphereGeometry(ERDE + 0.006, 40, 24, Math.PI / 2, Math.PI), schwarz(0.72)); nacht.position.y = HOEHE; globus.add(nacht);
    const fleck = new k.T.Mesh(new k.T.SphereGeometry(ERDE + 0.012, 32, 8, 0, Math.PI * 2, 0, Math.asin(MOND / ERDE)), schwarz(0.85)); fleck.rotation.z = Math.PI / 2; fleck.position.y = HOEHE; globus.add(fleck);

    // Mond am Stab, dessen Länge sich verstellt
    const mond = k.teil('mond'), glas = k.teil('glas'), staebe = [];
    for (const g of [mond, glas]) { k.zylinder(0.32, 0.1, 0x6b4a22, [0, 0.05, 0], g); staebe.push(k.zylinder(0.03, 1, 0x7d5a2c, [0, 0.5, 0], g)); }
    const ton = c => new k.T.Color(c).convertSRGBToLinear(), halb = [0, 1].map(i => { const o = new k.T.Mesh(new k.T.SphereGeometry(MOND, 32, 24, i * Math.PI - Math.PI / 2, Math.PI), new k.T.MeshBasicMaterial({ color: ton(i ? DUNKEL : '#fbf6e6') })); mond.add(o); return o; });
    const klar = k.kugel(MOND, k.mat(0xbfe3ee, { transparent: true, opacity: 0.45, roughness: 0.1 }), [0, HOEHE, 0], glas);

    // Schattenräume, zum besseren Verständnis sichtbar gemacht
    const raum = r => k.zylinder(r, 1, new k.T.MeshBasicMaterial({ color: 0x30384c, transparent: true, opacity: 0.32, depthWrite: false }), [0, 0, 0], undefined, { liegend: 'x' });
    const erdschatten = raum(ERDE * 0.995), mondschatten = raum(MOND * 0.98);
    const lege = (o, von, bis, y, z) => { o.scale.y = bis - von; o.position.set((von + bis) / 2, y, z); };

    return z => {
      kugel.rotation.y = z.p.dreh * Math.PI / 180;
      const auf = !!z.r, h = HOEHE + (z.e.hoehe === 'ueber' ? UEBER : 0), [x, q] = ORT[z.e.ort];
      for (const s of staebe) { s.scale.y = h; s.position.y = h / 2; }
      for (const o of [...halb, klar]) o.position.y = h;
      for (const o of [...licht, erdschatten, mondschatten, nacht]) o.visible = auf;
      fleck.visible = auf && z.r.fall === 'sonne';
      halb[0].material.color.copy(ton(auf && z.r.fall === 'mond' ? DUNKEL : '#fbf6e6'));
      if (!auf) return;
      mond.position.set(x, 0, q);
      lege(erdschatten, XE + 0.3, ENDE, HOEHE, 0);
      if (z.r.fall === 'mond') mondschatten.visible = false;
      else lege(mondschatten, x + 0.1, z.r.fall === 'sonne' ? XE - ERDE * 0.97 : ENDE, h, q);
    };
  },
  plan(z) { // oben: von der Seite, unten: von oben
    const S = 45, X = x => 268 + x * S, p = z.plaetze, r = ERDE * S, m = MOND * S, e = z.e, [mx, mq] = ORT[z.r ? e.ort : 'seite'], hoch = e.hoehe === 'ueber' ? UEBER * S : 0, fall = z.r?.fall;
    const lampe = (x, y) => `<path d="M${x - 26} ${y - 12}h14l30 -30v84l-30 -30h-14z" fill="#3b424e" stroke="#141a2e" stroke-width="3"/><path d="M${x + 20} ${y - 40}v80" stroke="#ffc400" stroke-width="7"/>`;
    const globus = (x, y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5b9bd5"/>${umriss(x, y, r)}` + (z.r ? `<path d="M${x} ${y - r}a${r} ${r} 0 0 1 0 ${2 * r}z" fill="#0c1020" opacity=".72"/>` : '') + kreis(x, y, r, { fill: 'none' }) + (fall === 'sonne' ? linie(x - r + 2, y - m, x - r + 2, y + m, { 'stroke-width': 8 }) : '');
    const mond = (x, y) => kreis(x, y, m, { fill: fall === 'mond' ? '#4a4048' : DUNKEL }) + (fall === 'mond' ? '' : `<path d="M${x} ${y - m}a${m} ${m} 0 0 0 0 ${2 * m}z" fill="#fff" stroke="#141a2e" stroke-width="2"/>`);
    const glas = (x, y) => kreis(x, y, m, { fill: '#dff1f7' }), male = { lampe, globus, mond, glas };
    let s = '';
    for (const [y0, oben] of [[118, 0], [284, 1]]) {
      const my = oben ? y0 + mq * S * 0.62 : y0 - hoch, da = { links: [48, y0], mitte: [X(XE), y0], vorn: [X(mx), z.r ? my : oben ? y0 + 72 : y0 - UEBER * S] };
      if (z.r) {
        const bis = fall === 'sonne' ? X(XE) - r : 590;
        s += `<rect x="${X(XE)}" y="${y0 - r}" width="${590 - X(XE)}" height="${2 * r}" fill="${GRAU}" opacity=".55"/>`;
        if (fall !== 'mond') s += `<rect x="${X(mx)}" y="${my - m}" width="${bis - X(mx)}" height="${2 * m}" fill="${GRAU}" opacity=".7"/>`;
        s += [-24, 0, 24].map(d => pfeil(80, y0 + d, 122, y0 + d, { farbe: '#c98a00' })).join('');
      }
      // Der Mond liegt über dem Globus, wenn er näher am Betrachter ist
      for (const id of ['links', 'mitte', 'vorn']) s += p[id] ? male[p[id]](...da[id]) : kreis(...da[id], 12, { 'stroke-dasharray': '5 4' });
      s += text(12, y0 - 62, oben ? 'von oben' : 'von der Seite', { 'font-size': 16, 'text-anchor': 'start', 'font-weight': 700 });
    }
    return s + linie(10, 200, 590, 200, { 'stroke-width': 1, stroke: GRAU }) + text(590, 22, 'Größen und Abstände sind nicht maßstäblich.', { 'font-size': 15, 'text-anchor': 'end' });
  },
  status: () => ['Die Schatten sind grau eingezeichnet. Größen und Abstände sind nicht maßstäblich. Schau nie in die echte Sonne.', 'Die Schatten sind grau. In echt ist der Mond viel weiter weg. Schau nie in die echte Sonne!'],

  unterlagen: {
    material: [
      { id: 'lampe', name: 'helle LED-Lampe', anzahl: 1, hinweis: 'keine Lampe, die heiß wird' },
      { id: 'globus', name: 'Globus oder großer Ball', anzahl: 1, hinweis: '20 bis 30 cm Durchmesser' },
      { id: 'mond', name: 'kleine Kugel auf einem Spieß', anzahl: 1, hinweis: 'etwa ein Viertel so groß wie der Globus' },
    ],
    sicherheit: [
      ['Schaut nie in die echte Sonne, auch nicht bei einer Sonnenfinsternis und nicht mit Sonnenbrille oder Fernglas. Das kann blind machen. Erlaubt ist nur eine geprüfte, unbeschädigte Finsternisbrille.', 'Schaut nie in die echte Sonne! Das kann blind machen. Eine Sonnenbrille schützt nicht. Ihr braucht eine geprüfte Finsternisbrille.'],
      ['Schaut nicht direkt in die Lampe und leuchtet niemandem in die Augen.', 'Nicht in die Lampe schauen. Leuchtet niemandem in die Augen.'],
      ['Räumt Taschen und Kabel aus dem Weg, bevor der Raum dunkel wird. Vorsicht mit dem Spieß.', 'Räumt Taschen und Kabel weg. Dann macht das Licht aus. Vorsicht mit dem Spieß.'],
    ],
    aufbauten: [{ auftrag: ['Stellt Lampe und Globus so auf, dass die Lampe den Globus von der Seite beleuchtet.', 'Die Lampe leuchtet von der Seite auf den Globus.'], schritte: [
      ['Stellt die Lampe etwa 1 bis 2 m vom Globus entfernt auf, genau so hoch wie die Mitte des Globus.', 'Die Lampe steht 1 bis 2 m weg. Sie ist so hoch wie die Mitte vom Globus.'],
      ['Dunkelt den Raum ab.', 'Macht den Raum dunkel.'],
      ['Haltet die kleine Kugel am Spieß bereit.', 'Nehmt die kleine Kugel am Spieß.'],
    ] }],
    durchfuehrung: [
      ['Haltet den Mond etwa 30 cm vor den Globus, genau zwischen Lampe und Globus. Sucht seinen Schatten.', 'Haltet den Mond zwischen Lampe und Globus. Wo ist der Schatten?'],
      ['Haltet den Mond etwa 30 cm hinter den Globus, auf gleicher Höhe wie Lampe und Globus.', 'Haltet den Mond hinter den Globus. Er ist so hoch wie der Globus.'],
      ['Hebt den Mond hinter dem Globus so weit an, bis ihn das Licht der Lampe wieder trifft. Niveau 2 und 3: Prüft auch die Stellung davor über der Linie. Niveau 3: Prüft auch die Stellung seitlich.', 'Haltet den Mond hinter dem Globus höher. Das Licht trifft ihn wieder. Niveau 2 und 3: Haltet ihn auch vorne höher. Niveau 3: Haltet ihn auch neben den Globus.'],
    ],
    fehler: [
      [['Der Schatten des Mondes auf dem Globus ist unscharf.', 'Der Schatten auf dem Globus ist nicht scharf.'], ['Haltet den Mond näher an den Globus oder nehmt eine kleinere Lampe.', 'Haltet den Mond näher an den Globus.']],
      [['Der Mond ist auch über der Linie dunkel.', 'Der Mond ist oben auch dunkel.'], ['Hebt ihn höher. Der Schatten einer nahen Lampe wird nach hinten breiter als der Globus.', 'Haltet den Mond noch höher. Der Schatten wird hinten breiter.']],
    ],
    lehrkraft: {
      vorbereitung: ['Raum abdunkeln können. Schatten des Globus vorher ausprobieren.', 'Steht eine Sonnenfinsternis an: nur geprüfte Finsternisbrillen (DIN EN ISO 12312-2) verwenden oder mit einer Lochkamera projizieren.'],
      erwartung: ['Mond zwischen Lampe und Globus: kleiner dunkler Fleck auf dem Globus. Mond hinter dem Globus: Mond wird dunkel. Über der Linie: beides nicht.', 'In echt ist der verfinsterte Mond kupferrot, weil die Lufthülle rotes Licht in den Schatten lenkt. Das zeigt das Modell nicht.'],
      typisch: ['Sonnenfinsternis und Mondfinsternis werden verwechselt.', 'Mondfinsternis wird mit Neumond verwechselt.', 'Das Modell täuscht über die Größen: Bei einem Globus von 30 cm wäre der Mond 8 cm groß und 9 m entfernt. Halbschatten sind in der Simulation weggelassen.'],
    },
  },
};

// Vergrößerter Blick auf die beleuchteten Seiten von Globus und Mond
function nahbild(z) {
  const dunkel = z.r.fall === 'mond';
  let s = '<rect width="600" height="240" fill="#1a2138"/>' + `<circle cx="190" cy="108" r="92" fill="#5b9bd5"/>${umriss(190, 108, 92)}` + kreis(190, 108, 92, { fill: 'none', stroke: '#dfe7f5', 'stroke-width': 2 });
  if (z.r.fall === 'sonne') s += `<circle cx="190" cy="108" r="27" fill="#0c1020" opacity=".9"/>`;
  s += kreis(430, 108, 48, { fill: dunkel ? '#3a3440' : '#fbf6e6', stroke: '#dfe7f5', 'stroke-width': 2 }) + (dunkel ? '' : '<circle cx="415" cy="94" r="9" fill="#d9d2bb"/><circle cx="446" cy="120" r="12" fill="#d9d2bb"/><circle cx="420" cy="130" r="6" fill="#d9d2bb"/>');
  return s + text(190, 228, 'Globus', { fill: '#fff', 'font-size': 22 }) + text(430, 228, 'Mond', { fill: '#fff', 'font-size': 22 });
}
