// Gleichstrommotor mit einer Spule. Blick von vorn auf die Achse, Nordpol links, Südpol rechts, Magnetfeld nach rechts (+x).
// winkel: Lage der gelb markierten Spulenseite in Grad, 0 = rechts, 90 = oben, Zunahme gegen den Uhrzeigersinn.
// Drehmoment = K·I·|cos| mit Polwender (er tauscht die Stromrichtung, wenn die Spule senkrecht steht) und K·I·cos ohne Polwender (Schleifringe).
// Fließt der Strom in der rechten Spulenseite nach hinten (+ rechts), drückt die Kraft sie nach unten: im Uhrzeigersinn.
// Vereinfacht: Reibung wächst mit der Drehzahl, die Drehzahl ist zum Beobachten sehr klein, im Umschaltpunkt kein Kurzschluss.
import { kasten, kreis, pfad, text } from '../../zeichnen.js';
import { BLAU, ROT, kabelsatz, netzgeraet, passend } from '../leiterfeld/geraete.js';

const ENDE = 8, KRAFT = 15, REIBUNG = 1.5, DT = 0.004; // s, 1/s², 1/s, s
const komma = x => x.toFixed(1).replace('.', ',');
const an = z => !!z.r && z.zeit > 0 && z.e.strom === 'an';

function bewegung(e, p, zeit) {
  let a = p.start * Math.PI / 180, w = 0;
  const a0 = a, sinn = e.strom === 'an' ? (e.pole === 'rechts' ? -1 : 1) : 0;
  for (let t = 0; t < Math.min(zeit, ENDE) - 1e-9; t += DT) {
    const hebel = Math.cos(a);
    w += (KRAFT * sinn * (e.kontakt === 'polwender' ? Math.abs(hebel) : hebel) - REIBUNG * w) * DT;
    a += w * DT;
  }
  return { winkel: a * 180 / Math.PI, tempo: w, umdrehungen: Math.abs(a - a0) / (2 * Math.PI) };
}

export default {
  titel: 'Elektromotor',
  frage: ['Warum dreht sich ein Elektromotor immer weiter?', 'Warum dreht sich ein Motor immer weiter?'],
  parameter: zufall => ({ start: zufall(10, 40, 5) }), // Lage des Rotors am Anfang
  regler: [
    { id: 'strom', name: ['Netzgerät', 'Netzgerät'], start: 'aus', wahl: [['aus', ['aus', 'aus']], ['an', ['an', 'an']]] },
    { id: 'kontakt', name: ['Kontakt zum Rotor', 'Kontakt zum Rotor'], start: 'polwender', wahl: [['polwender', ['Polwender (zwei Halbringe)', 'Polwender (2 halbe Ringe)']], ['schleifringe', ['Schleifringe (zwei ganze Ringe)', 'Schleifringe (2 ganze Ringe)']]] },
    { id: 'pole', name: ['Anschluss der Bürsten', 'Wo ist Plus?'], start: 'rechts', wahl: [['rechts', ['Plus an der rechten Bürste', 'Plus rechts']], ['links', ['Plus an der linken Bürste', 'Plus links']]] },
  ],
  rechne: bewegung,
  lauf: { ende: () => ENDE, tempo: 1, knopf: ['Rotor loslassen', 'Rotor loslassen'] },

  vermutung: {
    frage: ['Eine drehbare Spule liegt zwischen zwei Magneten. Du leitest dauernd Strom in derselben Richtung hindurch. Was passiert?', 'Eine Spule kann sich drehen. Sie ist zwischen 2 Magneten. Der Strom fließt immer gleich. Was passiert?'],
    antworten: [['immer', ['Sie dreht sich immer weiter', 'Sie dreht sich immer weiter.']], ['stopp', ['Sie dreht sich ein Stück und bleibt dann stehen', 'Sie dreht sich ein Stück. Dann bleibt sie stehen.']], ['nichts', ['Sie bewegt sich gar nicht', 'Sie bewegt sich nicht.']]],
  },
  aufbau: {
    plaetze: [{ id: 'mitte', name: ['Drehbar in der Mitte', 'In der Mitte'] }, { id: 'seiten', name: ['Links und rechts vom Rotor', 'Links und rechts vom Rotor'] }, { id: 'quelle', name: ['Platz am rechten Rand', 'Platz am rechten Rand'] }],
    teile: [{ id: 'netz', name: ['Netzgerät', 'Netzgerät'] }, { id: 'rotor', name: ['Rotor mit Bürsten', 'Rotor mit Bürsten'] }, { id: 'holz', name: ['Holzklötze', 'Holzklötze'], ab: 2 }, { id: 'magnete', name: ['Zwei Magnete', '2 Magnete'] }],
    loesung: { mitte: 'rotor', seiten: 'magnete', quelle: 'netz' },
    fehler: p => (Object.values(p).includes('holz') ? ['Holz hat kein Magnetfeld. Der Rotor braucht links und rechts etwas, das ihn anzieht und abstößt.', 'Holz ist kein Magnet. Links und rechts muss etwas anderes hin.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'aus', name: ['Netzgerät aus', 'Netzgerät aus'], einstellung: { strom: 'aus' } },
      { id: 'wender', name: ['Strom an, mit Polwender, Plus rechts', 'Strom an, Polwender, Plus rechts'], einstellung: { strom: 'an', kontakt: 'polwender', pole: 'rechts' } },
      { id: 'ringe', name: ['Strom an, mit Schleifringen, Plus rechts', 'Strom an, Schleifringe, Plus rechts'], einstellung: { strom: 'an', kontakt: 'schleifringe', pole: 'rechts' } },
      { id: 'um', ab: 2, name: ['Strom an, mit Polwender, Plus links', 'Strom an, Polwender, Plus links'], einstellung: { strom: 'an', kontakt: 'polwender', pole: 'links' } },
      { id: 'ringeum', ab: 3, name: ['Strom an, mit Schleifringen, Plus links', 'Strom an, Schleifringe, Plus links'], einstellung: { strom: 'an', kontakt: 'schleifringe', pole: 'links' } },
    ],
    felder: [
      { id: 'was', name: ['Was macht der Rotor?', 'Was macht der Rotor?'], wahl: [['steht', ['Er bewegt sich nicht', 'Er steht still.']], ['pendelt', ['Er pendelt hin und her und bleibt stehen', 'Er geht hin und her. Dann bleibt er stehen.']], ['dreht', ['Er dreht sich immer weiter', 'Er dreht sich immer weiter.']]] },
      { id: 'sinn', name: ['In welche Richtung dreht er sich ständig? (von vorn auf die Ringe gesehen)', 'Schau von vorn auf die Ringe. Wohin dreht er sich immer weiter?'], wahl: [['uhr', ['im Uhrzeigersinn', 'wie der Zeiger einer Uhr']], ['gegen', ['gegen den Uhrzeigersinn', 'anders herum als eine Uhr']], ['nicht', ['Er dreht sich nicht ständig', 'Er dreht sich nicht immer weiter.']]] },
    ],
    soll: r => ({ was: r.umdrehungen < 0.01 ? 'steht' : r.umdrehungen > 1 ? 'dreht' : 'pendelt', sinn: r.umdrehungen <= 1 ? 'nicht' : r.tempo < 0 ? 'uhr' : 'gegen' }),
    sollEcht: f => ({ aus: { was: 'steht', sinn: 'nicht' }, wender: { was: 'dreht' }, um: { was: 'dreht' }, ringe: { sinn: 'nicht' }, ringeum: { sinn: 'nicht' } }[f.id]),
    anzeigen: z => [{ art: 'bild', name: ['Der Rotor von vorn', 'Der Rotor von vorn'], flaeche: '0 0 600 280', svg: `<rect width="600" height="280" fill="#f6efe2"/>${rotorbild(z, 300, 128, 1)}${text(300, 266, `Umdrehungen seit dem Start: ${komma(z.r.umdrehungen)}`, { 'font-size': 21, 'font-weight': 700 })}` }],
  },
  deuten: [
    { id: 'd1', f: ['Welche Aufgabe hat der Polwender?', 'Was macht der Polwender?'], r: 'wendet', t: ['Mit Schleifringen fließt der Strom in der Spule immer gleich herum. Der Rotor bleibt stehen. Was muss also anders sein?', 'Mit Schleifringen fließt der Strom in der Spule immer gleich. Der Rotor bleibt stehen. Was ist beim Polwender anders?'], a: [['mehr', ['Er verstärkt den Strom', 'Er macht den Strom stärker.']], ['haelt', ['Er hält die Spule im Gleichgewicht', 'Er hält die Spule gerade.']], ['wendet', ['Er kehrt die Stromrichtung in der Spule nach jeder halben Umdrehung um', 'Er dreht den Strom in der Spule um. Das passiert nach jeder halben Umdrehung.']]] },
    { id: 'd2', f: ['Warum bewegt sich der Rotor überhaupt?', 'Warum bewegt sich der Rotor?'], r: 'magnet', t: ['Denke an den Elektromagneten: Was wird aus einer Spule, wenn Strom fließt?', 'Strom fließt durch eine Spule. Was wird aus der Spule?'], a: [['magnet', ['Die Spule wird durch den Strom zum Magneten und wird von den Magneten angezogen und abgestoßen', 'Strom macht die Spule zum Magneten. Die 2 Magnete ziehen und drücken sie.']], ['wind', ['Der Strom drückt wie Wind gegen den Draht', 'Der Strom drückt wie Wind.']], ['kupfer', ['Die Magnete ziehen das Kupfer an', 'Die Magnete ziehen Kupfer an.']]] },
    { id: 'd3', f: ['Genau beim Umschalten treibt nichts den Rotor an. Warum bleibt er mit Polwender trotzdem nicht stehen?', 'Beim Umschalten drückt nichts den Rotor. Warum dreht er sich mit Polwender trotzdem weiter?'], r: 'schwung', t: ['Was passiert mit einem Fahrrad, wenn du kurz nicht trittst?', 'Du fährst Rad und trittst kurz nicht. Was passiert?'], a: [['reibung', ['Die Reibung schiebt ihn weiter', 'Die Reibung schiebt ihn.']], ['schwung', ['Er hat Schwung und dreht sich über diese Stelle hinweg', 'Er hat Schwung. Er dreht sich weiter.']], ['erde', ['Das Magnetfeld der Erde zieht ihn weiter', 'Die Erde zieht ihn weiter.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Mit Polwender …', 'Mit Schleifringen …']],
    2: [['Erkläre, warum sich ein Motor ohne Polwender nicht ständig dreht.', 'Der Motor hat keinen Polwender. Warum dreht er sich nicht immer weiter?'], []],
    3: [['Ein Akkuschrauber kann eine Schraube hinein- und herausdrehen. Erkläre, was der Umschalter am Motor verändert und warum der Polwender trotzdem nötig bleibt.', 'Ein Akkuschrauber dreht in 2 Richtungen. Was ändert der Umschalter am Motor? Warum braucht der Motor trotzdem einen Polwender?'], []],
  },
  hilfen: {
    aufbauen: [['Der Rotor dreht sich zwischen den beiden Magneten. Den Strom liefert das Gerät am Rand.', 'Der Rotor ist zwischen den Magneten. Das Netzgerät steht am Rand.']],
    beobachten: [['Stelle einen Fall ein und lass den Rotor los. Schau auf die gelbe Markierung.', 'Stelle ein. Lass den Rotor los. Schau auf die gelbe Stelle.'], ['Zähle mit: „Umdrehungen seit dem Start“ zeigt dir, ob der Rotor ganz herumkommt.', 'Schau auf die Zahl der Umdrehungen. Kommt der Rotor ganz herum?']],
  },
  glossar: [
    ['Rotor', ['Der Teil des Motors, der sich dreht. Hier ist es eine Spule.', 'Dieser Teil dreht sich. Hier ist es eine Spule.'], '<path d="M20 44L80 16" stroke="#b86a2a" stroke-width="12"/><circle cx="50" cy="30" r="5" fill="#1e2229"/>'],
    ['Polwender', ['Zwei Halbringe auf der Achse, auch Kommutator genannt. Sie kehren den Strom in der Spule um.', '2 halbe Ringe auf der Achse. Sie drehen den Strom in der Spule um.'], '<path d="M46 10a20 20 0 0 0 0 40M54 10a20 20 0 0 1 0 40" stroke="#b86a2a" stroke-width="8"/>'],
    ['Bürsten', ['Feste Kontakte, die auf den Ringen schleifen und den Strom zum Rotor leiten.', 'Sie berühren die Ringe. So kommt der Strom zum Rotor.'], '<circle cx="50" cy="30" r="16"/><path d="M8 24h24v12H8zM68 24h24v12H68z" fill="#6d757e"/>'],
    ['Schleifringe', ['Zwei ganze Ringe auf der Achse. Jeder ist immer mit derselben Seite der Spule verbunden.', '2 ganze Ringe auf der Achse. Der Strom in der Spule fließt immer gleich.'], '<ellipse cx="38" cy="30" rx="10" ry="20"/><ellipse cx="62" cy="30" rx="10" ry="20"/>'],
  ],
  mappe: {
    weg: ['Ich habe Strom durch eine drehbare Spule zwischen zwei Magneten geleitet, einmal mit Polwender und einmal mit Schleifringen, und die Bewegung beobachtet.', 'Eine Spule kann sich zwischen 2 Magneten drehen. Ich habe Strom angemacht: mit Polwender und mit Schleifringen. Ich habe geschaut, wie sie sich dreht.'],
    echt: ['Wir haben Strom durch den Rotor eines Motormodells geleitet, mit Polwender und mit Schleifringen, und die Bewegung beobachtet.', 'Wir haben Strom durch ein Motormodell geleitet: mit Polwender und mit Schleifringen. Wir haben geschaut, wie es sich dreht.'],
    merke: ['Eine Spule mit Strom ist ein Magnet und dreht sich im Feld anderer Magnete. Der Polwender kehrt den Strom in der Spule nach jeder halben Umdrehung um. Deshalb dreht sich der Motor immer weiter.', 'Eine Spule mit Strom ist ein Magnet. Andere Magnete drehen sie. Der Polwender dreht den Strom nach jeder halben Umdrehung um. So dreht sich der Motor immer weiter.'],
  },
  kamera: { schraeg: [-0.16, 1.08, 12], oben: [0, 0.1, 12.5], vorn: [0, 1.4, 11], ziel: [1.05, 1.3, 0.3] },
  szene(k) {
    const Y = 2.15, stahl = k.mat(0xaab2bb, { metalness: 0.65, roughness: 0.3 }), kupfer = k.mat(0xc8702a, { metalness: 0.5, roughness: 0.32 }), dunkel = k.mat(0x2b3446);
    k.tisch(12.5, 9);
    k.platz('mitte', [-0.8, 0, 0]); k.platz('seiten', [-2.8, 0, 0.2]); k.platz('quelle', [4.3, 0, 0.3]);

    // Magnete auf einer gemeinsamen Eisenplatte. Der Platz liegt links, das Modell steht um den Rotor herum.
    const magnete = k.teil('magnete'), paar = k.gruppe([2, 0, -0.2], magnete), klein = k.gruppe([0, 0, 0], magnete), holz = k.teil('holz'), holzpaar = k.gruppe([2, 0, -0.2], holz), holzklein = k.gruppe([0, 0, 0], holz);
    const block = (g, x, farbe, wort) => {
      k.box(0.95, 2.5, 2.3, farbe, [x, 1.5 + 0.2, 0], g);
      if (wort) k.tafel(0.9, 0.9, (s, w, h) => { s.fillStyle = '#fff'; s.font = `bold 92px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(wort, w / 2, h / 2 + 4); }, [x, 2.3, 1.16], g, { durchsichtig: true }).neu();
    };
    k.box(5, 0.2, 2.2, stahl, [0, 0.1, 0], paar); block(paar, -2, 0xc01530, 'N'); block(paar, 2, 0x1c8a4a, 'S');
    block(klein, -0.6, 0xc01530, 'N'); block(klein, 0.6, 0x1c8a4a, 'S');
    k.box(5, 0.2, 2.2, 0xa87840, [0, 0.1, 0], holzpaar); block(holzpaar, -2, 0xcfa066); block(holzpaar, 2, 0xcfa066); block(holzklein, -0.6, 0xcfa066); block(holzklein, 0.6, 0xcfa066);

    // Rotor mit Achse, Lagern, Ringen und Bürsten
    const rotor = k.teil('rotor');
    k.box(2.6, 0.14, 5.3, 0xe9edf2, [0, 0.28, 0.35], rotor); for (const x of [-1.1, 1.1]) for (const z of [-2, 2.7]) k.box(0.3, 0.21, 0.3, dunkel, [x, 0.105, z], rotor);
    for (const z of [-1.95, 2.75]) { k.box(0.5, 0.12, 0.3, dunkel, [0, 0.4, z], rotor); k.box(0.16, Y - 0.3, 0.14, stahl, [0, Y / 2 + 0.2, z], rotor); k.zylinder(0.16, 0.18, stahl, [0, Y, z], rotor, { liegend: 'z' }); }
    const dreh = k.gruppe([0, Y, 0], rotor);
    k.zylinder(0.075, 5.2, stahl, [0, 0, 0.4], dreh, { liegend: 'z' });
    k.box(2, 0.16, 1.9, 0xf4f6fb, [0, 0, 0], dreh); // Spulenkörper
    for (const lage of [0, 1]) for (const h of [-0.075, 0.075]) { // vier sichtbare Windungen
      const b = 0.98 + lage * 0.13, t = 1 + lage * 0.12;
      for (const v of [-1, 1]) { k.zylinder(0.075, 2 * t, kupfer, [v * b, h, 0], dreh, { liegend: 'z', ecken: 10 }); k.zylinder(0.075, 2 * b, kupfer, [0, h, v * t], dreh, { liegend: 'x', ecken: 10 }); }
    }
    for (const [x, farbe] of [[1.06, 0xffd400], [-1.06, 0x2b3446]]) k.box(0.36, 0.36, 0.7, farbe, [x, 0, 0], dreh);
    for (const v of [-1, 1]) k.kabel([[v * 0.95, 0, 1.12], [v * 0.6, 0.02, 1.25], [v * 0.33, 0, 1.45]], kupfer, 0.05, dreh);
    const R = 0.42;
    k.zylinder(0.3, 0.95, dunkel, [0, 0, 1.85], dreh, { liegend: 'z' });
    const wender = k.gruppe([0, 0, 1.45], dreh), ringe = k.gruppe([0, 0, 0], dreh);
    for (const mitte of [0, Math.PI]) { // Halbringe, jeder mit einer Spulenseite verbunden, Spalt senkrecht dazu
      const form = new k.T.Shape(), a = mitte - Math.PI / 2 + 0.16, b = mitte + Math.PI / 2 - 0.16;
      form.absarc(0, 0, R, a, b, false); form.absarc(0, 0, 0.3, b, a, true);
      wender.add(new k.T.Mesh(new k.T.ExtrudeGeometry(form, { depth: 0.8, bevelEnabled: false, curveSegments: 20 }), kupfer));
    }
    for (const z of [1.62, 2.08]) k.zylinder(R, 0.28, kupfer, [0, 0, z], ringe, { liegend: 'z' });
    const buersten = [-1, 1].map(v => {
      const g = k.gruppe([v, 0, 1.85], rotor);
      k.box(0.3, 0.1, 0.4, dunkel, [0, 0.38, 0], g); k.box(0.1, Y - 0.3, 0.2, stahl, [0, Y / 2 + 0.2, 0], g); k.box(0.42, 0.2, 0.24, 0x3a3f47, [-v * 0.36, Y, 0], g); k.zylinder(0.06, 0.24, kupfer, [v * 0.02, Y, 0], g, { liegend: 'x' });
      return g;
    });
    for (const v of [-1, 1]) { k.zylinder(0.13, 0.2, dunkel, [v * 1.1, 0.45, 2.45], rotor); k.box(0.1, 0.05, 0.7, kupfer, [v * 1.04, 0.37, 2.15], rotor); }

    const netz = k.teil('netz'), geraet = netzgeraet(k, netz);
    // Kabel vom Netzgerät (Minus x = 3,8, Plus x = 4,8) zu den Buchsen der Bürsten bei x = -1,9 und 0,3
    const re = x => [[x, 0.45, 1.2], [x - 0.05, 0.32, 1.7], [x - 0.9, x > 4 ? 0.3 : 0.07, 2.4], [1.6, 0.07, 2.8], [0.7, 0.3, 2.75], [0.3, 0.55, 2.45]];
    const li = x => [[x, 0.45, 1.2], [x + 0.05, 0.3, 1.7], [x - 0.3, 0.07, 3], [1.8, 0.07, 3.9], [-0.9, 0.07, 3.9], [-1.8, 0.25, 3.45], [-2, 0.75, 2.85], [-1.9, 0.55, 2.45]];
    const saetze = { rechts: kabelsatz(k, [[re(4.8), ROT], [li(3.8), BLAU]]), links: kabelsatz(k, [[re(3.8), BLAU], [li(4.8), ROT]]) };
    return z => {
      const p = z.plaetze;
      paar.visible = holzpaar.visible = p.seiten === 'magnete' || p.seiten === 'holz'; klein.visible = p.seiten !== 'magnete'; holzklein.visible = p.seiten !== 'holz';
      passend(magnete, p.seiten === 'magnete', 0.6); passend(holz, p.seiten === 'holz', 0.6); passend(rotor, p.mitte === 'rotor', 0.45); passend(netz, p.quelle === 'netz', 0.6);
      dreh.rotation.z = (z.r?.winkel ?? 20) * Math.PI / 180;
      const pw = z.e.kontakt === 'polwender';
      wender.visible = pw; ringe.visible = !pw;
      buersten[0].position.z = pw ? 1.85 : 1.62; buersten[1].position.z = pw ? 1.85 : 2.08;
      geraet.zeige(an(z) ? '1,5 A' : '0,0 A');
      for (const s in saetze) saetze[s].visible = z.aufgebaut && z.e.pole === s;
    };
  },
  plan(z) { // Blick von vorn auf die Achse
    const p = z.plaetze, re = z.e.pole === 'rechts';
    let s = '';
    if (z.aufgebaut) s += pfad('M291 150H304V285H480V262', { stroke: re ? '#c01530' : '#1746d1' }) + pfad('M129 150H116V325H540V262', { stroke: re ? '#1746d1' : '#c01530' });
    s += p.mitte === 'rotor' || p.seiten === 'magnete' ? rotorbild(z, 210, 150, 1, p) : '';
    if (!p.mitte) s += kreis(210, 150, 14, { 'stroke-dasharray': '5 4' }); else if (p.mitte !== 'rotor') s += kasten(185, 125, 50, 50);
    if (!p.seiten) s += [52, 368].map(x => kreis(x, 150, 14, { 'stroke-dasharray': '5 4' })).join(''); else if (p.seiten !== 'magnete') s += [30, 346].map(x => kasten(x, 95, 44, 110, { fill: '#cfa066' })).join('');
    if (p.quelle === 'netz') s += kasten(440, 172, 140, 90, { rx: 6 }) + text(510, 200, 'Netzgerät') + text(510, 226, an(z) ? '1,5 A' : '0,0 A', { 'font-weight': 700 }) + text(480, 254, re ? '+' : '−', { 'font-size': 22 }) + text(540, 254, re ? '−' : '+', { 'font-size': 22 });
    else s += p.quelle ? kasten(480, 190, 60, 50) : kreis(510, 215, 14, { 'stroke-dasharray': '5 4' });
    if (p.mitte === 'rotor') s += text(210, 362, z.e.kontakt === 'polwender' ? 'Rotor mit Polwender, von vorn' : 'Rotor mit Schleifringen, von vorn', { 'font-size': 16 });
    return s;
  },
  status: z => (z.fertig ? ['Die Beobachtungszeit von 8 s ist um. Du kannst den Rotor noch einmal loslassen.', '8 Sekunden sind um. Du kannst noch einmal starten.'] : z.zeit > 0 ? ['Schau auf die gelbe Markierung am Rotor.', 'Schau auf die gelbe Stelle am Rotor.'] : ['Der Rotor wird noch festgehalten. Lass ihn los und beobachte ihn.', 'Du hältst den Rotor noch fest. Lass ihn los.']),
  unterlagen: {
    material: [
      { id: 'modell', name: 'Motormodell mit Rotor, zwei Magneten, Polwender und Schleifringen', anzahl: 1, hinweis: 'kein Modell da: Motor aus Büroklammern, siehe Seite für die Lehrkraft' }, { id: 'netz', name: 'Netzgerät mit Strombegrenzung', anzahl: 1, hinweis: 'Gleichspannung, höchstens 6 V oder nach Angabe am Modell' }, { id: 'kabel', name: 'Experimentierkabel', anzahl: 2 },
    ],
    sicherheit: [
      ['Schaltet den Strom nur kurz ein, höchstens 20 Sekunden. Steht der Rotor still, schaltet sofort aus: Dann werden Draht und Bürsten schnell heiß.', 'Strom nur kurz an, höchstens 20 Sekunden. Steht der Rotor still? Sofort ausmachen! Der Draht wird heiß.'],
      ['Haltet Finger, Haare und Ketten vom drehenden Rotor fern. Baut nur um, wenn das Netzgerät aus ist.', 'Finger, Haare und Ketten weg vom Rotor. Netzgerät aus, dann umbauen.'],
      ['Die Magnete können Finger einklemmen und stören Herzschrittmacher, Handys und Karten.', 'Magnete können Finger klemmen. Haltet sie weg von Handys, Karten und Herzschrittmachern.'],
    ],
    aufbauten: [
      { auftrag: ['Setzt den Rotor zwischen die Magnete und schließt die Bürsten an das Netzgerät an.', 'Der Rotor kommt zwischen die Magnete. Verbindet die Bürsten mit dem Netzgerät.'], schritte: [
        ['Setzt die Magnete so ein, dass sich ein Nordpol und ein Südpol gegenüberstehen.', 'Links ist ein Nordpol. Rechts ist ein Südpol.'],
        ['Prüft von Hand, ob sich der Rotor leicht dreht.', 'Dreht den Rotor mit der Hand. Geht es leicht?'],
        ['Stellt die Bürsten auf den Polwender und verbindet sie mit dem ausgeschalteten Netzgerät.', 'Die Bürsten berühren den Polwender. Verbindet sie mit dem Netzgerät. Das Netzgerät ist noch aus.'],
      ] },
    ],
    durchfuehrung: [
      ['Beobachtet den Rotor zuerst bei ausgeschaltetem Netzgerät.', 'Das Netzgerät ist aus. Was macht der Rotor?'],
      ['Schaltet ein und beobachtet den Rotor mit Polwender. Gebt ihm, wenn nötig, einen kleinen Stoß.', 'Netzgerät an. Was macht der Rotor? Stoßt ihn vielleicht leicht an.'],
      ['Schaltet aus, setzt die Bürsten auf die Schleifringe und beobachtet wieder. Schaltet aus, sobald der Rotor steht.', 'Netzgerät aus. Die Bürsten kommen auf die Schleifringe. Netzgerät an. Der Rotor steht? Sofort aus!'],
      ['Schaltet aus, stellt die Bürsten zurück auf den Polwender und vertauscht die Kabel am Netzgerät.', 'Netzgerät aus. Die Bürsten kommen auf den Polwender. Tauscht die 2 Kabel. Netzgerät an.'],
    ],
    fehler: [
      [['Der Rotor läuft nicht an.', 'Der Rotor dreht sich nicht.'], ['Stoßt ihn leicht an. Prüft, ob die Bürsten die Ringe berühren und ob sich Nordpol und Südpol gegenüberstehen.', 'Stoßt ihn leicht an. Berühren die Bürsten die Ringe? Sind Nordpol und Südpol gegenüber?']],
      [['Der Motor stottert.', 'Der Motor stockt.'], ['Reinigt die Ringe mit feinem Schleifpapier, wenn das Netzgerät aus ist.', 'Netzgerät aus. Macht die Ringe mit feinem Schleifpapier sauber.']],
    ],
    lehrkraft: {
      vorbereitung: ['Motormodell testen, Bürsten nachstellen, Strombegrenzung nach Angabe des Herstellers einstellen.', 'Ersatz ohne Motormodell: Kupferlackdraht 10 bis 15 Mal um einen dicken Stift wickeln, ein Ende rundherum und das andere nur auf der oberen Hälfte vom Lack befreien, in zwei aufgebogene Büroklammern an einer 1,5-V-Batterie legen, Magnet darunter, leicht anstoßen. Höchstens 20 Sekunden laufen lassen: Draht und Batterie werden warm. Keine Akkus verwenden.', 'Beim Motor aus Büroklammern unterbricht der halb abgekratzte Draht den Strom nur, er kehrt ihn nicht um. Die zweite halbe Umdrehung schafft der Rotor mit Schwung. „Schleifringe“ entsprechen hier einem Draht, der an beiden Enden ganz blank ist.'],
      erwartung: ['Mit Polwender: ständige Drehung. Mit Schleifringen: Der Rotor pendelt und bleibt stehen, wenn die Spule senkrecht zum Feld steht. Umgepolt: andere Drehrichtung.', 'Beim Motor aus Büroklammern dreht sich der Rotor manchmal auch mit ganz blanken Enden, weil die Kontakte springen.', 'Die Simulation läuft zum Beobachten viel langsamer als ein echter Motor.'],
      typisch: ['„Der Polwender macht den Strom stärker.“', 'Die Drehrichtung hängt von Anschluss, Wicklung und Lage der Magnete ab. Im echten Versuch meldet die App sie deshalb nicht als auffällig.', 'Der Rotor bleibt im Totpunkt hängen, wenn er dort startet.'],
    },
  },
};

// Magnete, Rotor, Ringe und Bürsten von vorn. p: nur die Teile zeigen, die schon stecken
function rotorbild(z, x, y, g, p = { mitte: 'rotor', seiten: 'magnete' }) {
  let s = '';
  if (p.seiten === 'magnete') s += [[-180, '#c01530', 'N'], [136, '#1c8a4a', 'S']].map(([dx, f, t]) => kasten(x + dx * g, y - 75 * g, 44 * g, 150 * g, { fill: f }) + text(x + (dx + 22) * g, y + 11 * g, t, { fill: '#fff', 'font-size': 32 * g, 'font-weight': 700 })).join('');
  if (p.mitte !== 'rotor') return s;
  const w = z.r?.winkel ?? 20, pw = z.e.kontakt === 'polwender', plus = z.e.pole === 'rechts';
  s += `<g transform="translate(${x} ${y}) scale(${g}) rotate(${(-w % 360).toFixed(1)})">${kasten(-108, -11, 216, 22, { fill: '#c8702a', rx: 4 })}${kasten(80, -14, 32, 28, { fill: '#ffd400' })}${kasten(-112, -14, 32, 28, { fill: '#2b3446' })}`
    + kreis(0, 0, 38, { fill: '#2b3446' }) + (pw ? pfad('M5 -33A33 33 0 0 1 5 33', { stroke: '#e08a3c', 'stroke-width': 11 }) + pfad('M-5 -33A33 33 0 0 0 -5 33', { stroke: '#e08a3c', 'stroke-width': 11 }) : kreis(0, 0, 33, { stroke: '#e08a3c', 'stroke-width': 11, fill: 'none' })) + kreis(0, 0, 9, { fill: '#c3cad3' }) + '</g>';
  for (const v of [-1, 1]) { const pol = (v > 0) === plus; s += kasten(v > 0 ? x + 39 * g : x - 81 * g, y - 11 * g, 42 * g, 22 * g, { fill: '#6d757e' }) + text(x + v * 60 * g, y + 8 * g, pol ? '+' : '−', { fill: '#fff', 'font-size': 24 * g, 'font-weight': 700 }); }
  const t = z.r?.tempo || 0; // Pfeil in Drehrichtung, nur solange sich der Rotor deutlich dreht
  if (Math.abs(t) > 1) { const v = t < 0 ? 1 : -1; s += pfad(`M${x - v * 50} ${y - 112}A123 123 0 0 ${t < 0 ? 1 : 0} ${x + v * 50} ${y - 112}`, { 'stroke-width': 4 }) + `<path d="M${x + v * 66} ${y - 104}l${-v * 21} -14l${v * 2} 21z" fill="#141a2e"/>`; }
  return s;
}
