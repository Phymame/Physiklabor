// Auge und Sehfehler: vergrößertes Augenmodell, zwei dünne Linsen hintereinander, achsennahe Strahlen. Längen in cm des Modells.
// Hornhaut und Augenlinse sind zu einer Linse mit f = 12 cm zusammengefasst. Augapfel: normal 12, zu lang 16, zu kurz 9 cm.
// Die Brillengläser (f = +42 cm und −42 cm, 6 cm vor der Augenlinse) sind genau auf diese Augäpfel abgestimmt.
// Vereinfachungen: Das Auge schaut in die Ferne (paralleles Licht) und stellt nicht scharf (keine Akkommodation). Die Sehfehler sind stark übertrieben.
import { kasten, kreis, linie, pfad, text } from '../../zeichnen.js';
import { klar, lichtbox, lichtbox2d, linse2d, linsenglas, spiegel, spiegel2d } from '../brechung/geraete.js';

const M = 0.25, FA = 12, FB = 42, VOR = 6, RAD = 6.8, OFFEN = 4.3, HOEHEN = [-3.2, -1.6, 0, 1.6, 3.2]; // Radius des Augapfels, Radius der Öffnung vorn
const LANG = { normal: 12, kurz: 16, weit: 9 }, AB = Math.sqrt(1 - (OFFEN / RAD) ** 2); // Ort der Augenlinse im Einheitskreis
const JN = [['ja', ['ja', 'ja']], ['nein', ['nein', 'nein']]];
const halbachse = L => L / (1 + AB);

/** Ein Strahl in der Höhe h: Höhe an der Augenlinse, Steigung danach und Auftreffpunkt auf der Augenwand [längs ab Augenlinse, quer] */
function strahl(h, brille, L) {
  const s1 = brille === 'sammel' ? -h / FB : brille === 'zerstreu' ? h / FB : 0, y = h + s1 * VOR, s2 = s1 - y / FA, A = halbachse(L), m = A * AB;
  // Ellipse ((x − m)/A)² + (q/RAD)² = 1 mit q = y + s2 x
  const a = 1 / A ** 2 + (s2 / RAD) ** 2, b = -2 * m / A ** 2 + 2 * y * s2 / RAD ** 2, c = (m / A) ** 2 + (y / RAD) ** 2 - 1, x = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  return { h, y, s: s2, x, q: y + s2 * x };
}

export default {
  titel: 'Auge und Sehfehler',
  frage: ['Warum sieht ein kurzsichtiges oder weitsichtiges Auge unscharf, und wie hilft eine Brille?', 'Manche Augen sehen unscharf. Warum? Wie hilft eine Brille?'],
  parameter: zufall => ({ iris: Math.floor(zufall(0, 3)) }), // Augenfarbe des Modells
  regler: [
    { id: 'auge', name: ['Welches Auge?', 'Welches Auge?'], start: 'normal', wahl: [['normal', ['normalsichtig', 'normal']], ['kurz', ['kurzsichtig: Augapfel zu lang', 'kurzsichtig: Auge zu lang']], ['weit', ['weitsichtig: Augapfel zu kurz', 'weitsichtig: Auge zu kurz']]] },
    { id: 'brille', name: ['Welche Linse steht vor dem Auge?', 'Welche Linse steht vor dem Auge?'], start: 'ohne', wahl: [['ohne', ['keine', 'keine']], ['sammel', ['Sammellinse', 'Sammellinse']], ['zerstreu', ['Zerstreuungslinse', 'Zerstreuungslinse']]] },
  ],
  rechne(e) {
    const L = LANG[e.auge], strahlen = HOEHEN.map(h => strahl(h, e.brille, L)), rand = strahlen.at(-1), treff = -rand.y / rand.s;
    return { L, strahlen, treff, unscharf: 2 * Math.abs(rand.y + rand.s * L), ort: Math.abs(treff - L) < 0.05 ? 'auf' : treff < L ? 'vor' : 'hinter' };
  },

  vermutung: {
    frage: ['Bei einem kurzsichtigen Auge ist der Augapfel zu lang. Wo treffen sich parallele Lichtstrahlen?', 'Ein Auge ist zu lang. Wo treffen sich die Lichtstrahlen?'],
    antworten: [['vor', ['Vor der Netzhaut', 'Vor der Netzhaut.']], ['auf', ['Genau auf der Netzhaut', 'Genau auf der Netzhaut.']], ['hinter', ['Hinter der Netzhaut', 'Hinter der Netzhaut.']]],
  },
  aufbau: {
    plaetze: [{ id: 'links', name: ['Platz links', 'Platz links'] }, { id: 'vorn', name: ['Vorn im Auge', 'Vorn im Auge'] }, { id: 'hinten', name: ['Hinten im Auge', 'Hinten im Auge'] }],
    teile: [{ id: 'netzhaut', name: ['Netzhaut', 'Netzhaut'] }, { id: 'lichtbox', name: ['Lichtbox mit fünf Strahlen', 'Lichtbox mit 5 Strahlen'] }, { id: 'spiegel', name: ['Spiegel', 'Spiegel'], ab: 2 }, { id: 'linse', name: ['Augenlinse', 'Augenlinse'] }],
    loesung: { links: 'lichtbox', vorn: 'linse', hinten: 'netzhaut' },
    fehler: p => (p.vorn === 'netzhaut' && p.hinten === 'linse' ? ['Linse und Netzhaut sind vertauscht. Das Licht geht zuerst durch die Linse.', 'Linse und Netzhaut sind vertauscht. Zuerst kommt die Linse.'] : null),
  },
  beobachten: {
    faelle: [
      { id: 'normal', name: ['Normalsichtiges Auge ohne Brille', 'Normales Auge ohne Brille'], einstellung: { auge: 'normal', brille: 'ohne' } },
      { id: 'kurz', name: ['Kurzsichtiges Auge ohne Brille', 'Kurzsichtiges Auge ohne Brille'], einstellung: { auge: 'kurz', brille: 'ohne' } },
      { id: 'kurzz', name: ['Kurzsichtiges Auge mit Zerstreuungslinse', 'Kurzsichtiges Auge mit Zerstreuungslinse'], einstellung: { auge: 'kurz', brille: 'zerstreu' } },
      { id: 'weit', name: ['Weitsichtiges Auge ohne Brille', 'Weitsichtiges Auge ohne Brille'], einstellung: { auge: 'weit', brille: 'ohne' } },
      { id: 'weits', name: ['Weitsichtiges Auge mit Sammellinse', 'Weitsichtiges Auge mit Sammellinse'], einstellung: { auge: 'weit', brille: 'sammel' } },
      { id: 'falsch', ab: 3, name: ['Weitsichtiges Auge mit Zerstreuungslinse', 'Weitsichtiges Auge mit Zerstreuungslinse'], einstellung: { auge: 'weit', brille: 'zerstreu' } },
    ],
    felder: [
      { id: 'ort', name: ['Wo treffen sich die Strahlen?', 'Wo treffen sich die Strahlen?'], wahl: [['vor', ['Vor der Netzhaut', 'Vor der Netzhaut']], ['auf', ['Auf der Netzhaut', 'Auf der Netzhaut']], ['hinter', ['Hinter der Netzhaut', 'Hinter der Netzhaut']]] },
      { id: 'scharf', name: ['Ist das Bild scharf?', 'Ist das Bild scharf?'], wahl: JN },
    ],
    soll: r => ({ ort: r.ort, scharf: r.ort === 'auf' ? 'ja' : 'nein' }),
    sollEcht: f => ({ normal: { ort: 'auf', scharf: 'ja' }, kurz: { ort: 'vor', scharf: 'nein' }, weit: { ort: 'hinter', scharf: 'nein' }, falsch: { ort: 'hinter', scharf: 'nein' } }[f.id] || {}),
    anzeigen: z => [{ art: 'bild', name: ['So sieht dieses Auge eine Tafel in der Ferne', 'So sieht dieses Auge eine Tafel weit weg'], flaeche: '0 0 600 190', svg: tafelbild(z.r.unscharf) }],
  },
  deuten: [
    { id: 'd1', f: ['Wann sieht ein Auge scharf?', 'Wann sieht ein Auge scharf?'], r: 'auf', t: ['Vergleiche alle Fälle mit scharfem Bild. Wo treffen sich dort die Strahlen?', 'Schau auf die Fälle mit scharfem Bild. Wo treffen sich die Strahlen?'],
      a: [['linse', ['Wenn sich die Strahlen in der Augenlinse treffen', 'Die Strahlen treffen sich in der Augenlinse.']], ['auf', ['Wenn sich die Strahlen auf der Netzhaut treffen', 'Die Strahlen treffen sich auf der Netzhaut.']], ['viel', ['Wenn möglichst viel Licht ins Auge fällt', 'Es kommt viel Licht ins Auge.']]] },
    { id: 'd2', f: ['Warum hilft die Zerstreuungslinse beim kurzsichtigen Auge?', 'Kurzsichtiges Auge: Warum hilft die Zerstreuungslinse?'], r: 'hinten', t: ['Vergleiche die Strahlen beim kurzsichtigen Auge mit und ohne Brille.', 'Kurzsichtiges Auge: Schau auf die Strahlen mit Brille und ohne Brille.'],
      a: [['hinten', ['Sie weitet das Licht etwas auf, so treffen sich die Strahlen weiter hinten', 'Sie macht das Licht etwas breiter. Die Strahlen treffen sich weiter hinten.']], ['vorne', ['Sie bündelt das Licht zusätzlich, so treffen sich die Strahlen weiter vorn', 'Sie sammelt das Licht. Die Strahlen treffen sich weiter vorn.']], ['kuerzer', ['Sie macht den Augapfel kürzer', 'Sie macht das Auge kürzer.']]] },
    { id: 'd3', f: ['Welche Brillengläser helfen einem weitsichtigen Auge?', 'Welche Linse hilft einem weitsichtigen Auge?'], r: 'sammel', t: ['Die Strahlen treffen sich ohne Brille zu weit hinten. Sie müssen stärker gebündelt werden.', 'Die Strahlen treffen sich zu weit hinten. Das Licht muss stärker gesammelt werden.'],
      a: [['zerstreu', ['Zerstreuungslinsen, in der Mitte dünner als am Rand', 'Zerstreuungslinsen. Sie sind in der Mitte dünn.']], ['flach', ['Flache Gläser ohne Wölbung', 'Flache Gläser.']], ['sammel', ['Sammellinsen, in der Mitte dicker als am Rand', 'Sammellinsen. Sie sind in der Mitte dick.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Beim kurzsichtigen Auge treffen sich die Strahlen …', 'Eine Brille hilft, weil …']],
    2: [['Erkläre für beide Sehfehler, wo sich die Strahlen treffen und welche Linse hilft.', 'Erkläre kurzsichtig und weitsichtig. Wo treffen sich die Strahlen? Welche Linse hilft?'], []],
    3: [['Auf einer Brillenverordnung steht −2,5 dpt. Erkläre, welche Linse gemeint ist, welcher Sehfehler vorliegt und wie das Glas den Strahlengang ändert.', 'Auf einem Brillenrezept steht −2,5 dpt. Minus heißt Zerstreuungslinse. Welcher Sehfehler ist das? Was macht die Linse mit dem Licht?'], []],
  },
  hilfen: {
    aufbauen: [['Das Licht kommt von links. Im Auge trifft es zuerst auf die Linse und zuletzt auf die Netzhaut.', 'Das Licht kommt von links. Zuerst kommt die Linse. Ganz hinten ist die Netzhaut.']],
    beobachten: [['Verfolge die Strahlen hinter der Augenlinse. Such den Punkt, in dem sie sich kreuzen, und vergleiche mit der roten Netzhaut.', 'Geh den Strahlen nach. Wo kreuzen sie sich? Wo ist die rote Netzhaut?'], ['Die Netzhaut hält das Licht auf. Die blassen Linien dahinter zeigen, wo sich die Strahlen ohne Netzhaut treffen würden.', 'Hinter der Netzhaut sind blasse Linien. Sie zeigen: So geht das Licht ohne Netzhaut weiter.']],
  },
  glossar: [
    ['Netzhaut', ['Lichtempfindliche Schicht hinten im Auge. Auf ihr entsteht das Bild.', 'Eine dünne Haut hinten im Auge. Hier entsteht das Bild.'], '<path d="M30 10a34 24 0 1 1 0 40" fill="#fff"/><path d="M82 16q10 14 0 28" stroke="#c01530" stroke-width="7"/>'],
    ['Augenlinse', ['Bündelt zusammen mit der Hornhaut das Licht im Auge.', 'Sie sammelt das Licht im Auge.'], '<path d="M30 10a34 24 0 1 1 0 40" fill="#fff"/><path d="M30 8q12 22 0 44q-12 -22 0 -44z" fill="#cfeaf5"/>'],
    ['kurzsichtig', ['Nahes sieht man scharf, Fernes unscharf. Der Augapfel ist meist zu lang.', 'Man sieht Nahes gut. Weit weg ist es unscharf. Das Auge ist zu lang.'], '<path d="M14 14a40 22 0 1 1 0 32" fill="#fff"/><path d="M4 18H14L70 42M4 42H14L70 18" stroke="#c98a00"/>'],
    ['weitsichtig', ['Fernes sieht man leichter scharf als Nahes. Der Augapfel ist meist zu kurz.', 'Man sieht Nahes schlecht. Das Auge ist zu kurz.'], '<path d="M30 10a22 24 0 1 1 0 40" fill="#fff"/><path d="M4 16H30L88 34M4 44H30L88 26" stroke="#c98a00"/>'],
  ],
  mappe: {
    weg: ['Ich habe parallele Lichtstrahlen in ein Augenmodell geleitet. Ich habe den Augapfel und die Linse vor dem Auge verändert und beobachtet, wo sich die Strahlen treffen.', 'Ich habe Licht in ein Augenmodell geleitet. Ich habe das Auge und die Brille verändert. Dann habe ich geschaut: Wo treffen sich die Strahlen?'],
    echt: ['Wir haben parallele Lichtstrahlen durch eine Linse auf ein gezeichnetes Auge geleitet. Wir haben den Augapfel und die Linse vor dem Auge verändert und beobachtet, wo sich die Strahlen treffen.', 'Wir haben Licht durch eine Linse auf ein gezeichnetes Auge geleitet. Wir haben das Auge und die Brille verändert. Dann haben wir geschaut: Wo treffen sich die Strahlen?'],
    merke: ['Ein Auge sieht scharf, wenn sich die Strahlen auf der Netzhaut treffen. Beim kurzsichtigen Auge treffen sie sich davor, eine Zerstreuungslinse hilft. Beim weitsichtigen Auge treffen sie sich dahinter, eine Sammellinse hilft.', 'Scharf sehen heißt: Die Strahlen treffen sich auf der Netzhaut. Kurzsichtig: Sie treffen sich davor. Eine Zerstreuungslinse hilft. Weitsichtig: Sie treffen sich dahinter. Eine Sammellinse hilft.'],
  },
  kamera: { schraeg: [-0.12, 0.72, 13.4], oben: [0, 0.06, 13], vorn: [0, 1.15, 13], ziel: [-0.5, 1.2, 0.2] },
  szene(k) {
    k.tisch(13.4, 6.6);
    k.dunkel(0.35);
    const LX = 0.4, Y = 2.05, R = RAD * M, BX = LX - VOR * M; // Augenlinse, Höhe der Strahlen, Brille
    k.platz('links', [-4.7, 0, 0]); k.platz('vorn', [LX, Y, 0], { marke: 0.65 }); k.platz('hinten', [LX + 12 * M, Y, 0], { marke: 0.65 });

    // Augapfel: untere Hälfte, oben aufgeschnitten. Einheitskugel mit der Achse nach −x, vorn offen für die Linse
    const teilkugel = (von, bis, farbe, wohin) => { const f = new k.T.SphereGeometry(1, 40, 28, -Math.PI / 2, Math.PI, von, bis - von); f.rotateZ(Math.PI / 2); const m = k.mat(farbe); m.side = k.T.DoubleSide; const o = new k.T.Mesh(f, m); wohin.add(o); return o; };
    const vorn = Math.acos(AB), augapfel = k.gruppe([0, Y, 0]);
    teilkugel(vorn, Math.PI, 0xf3efe6, augapfel);
    teilkugel(0, vorn, klar(k, 0xbfe3ee, 0.45), augapfel);
    const rand = Array.from({ length: 41 }, (_, i) => { const w = vorn + (2 * Math.PI - 2 * vorn) * i / 40; return [-Math.cos(w), 0, Math.sin(w)]; });
    k.kabel(rand, 0xfffdf6, 0.03, augapfel);
    // Regenbogenhaut als halber farbiger Ring vor der Linse
    const iris = k.mat(0x3a78b5), irisring = new k.T.Mesh(new k.T.RingGeometry(0.62, OFFEN * M + 0.02, 40, 1, Math.PI, Math.PI), iris);
    iris.side = k.T.DoubleSide; irisring.rotation.y = Math.PI / 2; irisring.position.set(LX - 0.2, Y - 0.02, 0); k.szene.add(irisring);
    const fuss = k.gruppe([0, 0, 0]);
    k.box(1.5, 0.12, 1.3, 0x3b4048, [0, 0.06, 0], fuss); k.zylinder(0.13, Y - R - 0.1, 0x59606e, [0, (Y - R) / 2 + 0.05, 0], fuss); k.zylinder(0.3, 0.12, 0x59606e, [0, Y - R - 0.09, 0], fuss, { r2: 0.42 });

    const netz = k.teil('netzhaut'), haut = k.gruppe([0, 0, 0], netz);
    const rot = teilkugel(1.85, Math.PI, 0xd1473f, haut); rot.position.x = -1; rot.scale.setScalar(0.975);
    k.kabel(Array.from({ length: 21 }, (_, i) => { const w = 1.85 + (2 * Math.PI - 3.7) * i / 20; return [-1 - Math.cos(w) * 0.975, 0.012, Math.sin(w) * 0.975]; }), 0xa01f1a, 0.035, haut);
    linsenglas(k, k.teil('linse'), { r: OFFEN * M - 0.03, dicke: 0.24, rand: 0.06, farbe: 0x8fcbe8 });

    const kiste = k.teil('lichtbox'), H = Y - 0.42, metall = k.mat(0xaeb6c0, { metalness: 0.5, roughness: 0.4 });
    const box = lichtbox(k, k.gruppe([0, H, 0], kiste), { fenster: HOEHEN.map(h => [h * M, 0.05]), breite: 2 });
    k.box(1.9, 0.1, 2, metall, [0, 0.05, 0], kiste); k.box(1.9, 0.1, 2, metall, [0, H - 0.05, 0], kiste); // Hebebühne
    for (const z of [-0.8, 0.8]) for (const s of [-1, 1]) { const l = Math.hypot(1.6, H - 0.2), o = k.box(l, 0.09, 0.07, 0x59606e, [0, H / 2, z + s * 0.05], kiste); o.rotation.z = s * Math.atan2(H - 0.2, 1.6); }
    k.zylinder(0.07, 1.7, 0x23262d, [0, H / 2, 0], kiste, { liegend: 'z' }); k.zylinder(0.2, 0.12, 0x23262d, [0, H / 2, 1.05], kiste, { liegend: 'z' });
    spiegel(k, k.teil('spiegel'));

    const brillen = {};
    for (const [id, form] of [['sammel', { dicke: 0.17, rand: 0.06 }], ['zerstreu', { dicke: -0.13, rand: 0.34 }]]) {
      const g = brillen[id] = k.gruppe([BX, 0, 0]), r = 1;
      linsenglas(k, g, { r, ...form, ort: [0, Y, 0] });
      const f = k.ring(r + 0.04, 0.055, 0x23262d, [0, Y, 0], g); f.rotation.y = Math.PI / 2;
      k.zylinder(0.055, Y - r - 0.1, metall, [0, (Y - r) / 2, 0], g); k.zylinder(0.4, 0.12, 0x23262d, [0, 0.06, 0], g);
    }
    const neu = (farbe, d, deck) => k.strahl([0, 0, 0], [1, 0, 0], farbe, d, { deckkraft: deck });
    const wege = HOEHEN.map(() => [neu(0xff8a00, 0.026, 1), neu(0xff8a00, 0.026, 1), neu(0xff8a00, 0.026, 1), neu(0x7a4a00, 0.016, 0.45)]);
    const ORT = { links: -4.7, vorn: LX };
    return z => {
      const L = LANG[z.e.auge], A = halbachse(L) * M, mitte = LX + A * AB;
      augapfel.position.x = mitte; augapfel.scale.set(A, R, R);
      fuss.position.x = mitte;
      iris.color.set([0x3a78b5, 0x4f8a4a, 0x7a4a26][z.p.iris]).convertSRGBToLinear();
      haut.scale.set(A, R, R);
      const wo = Object.keys(z.plaetze).find(p => z.plaetze[p] === 'netzhaut');
      netz.position.set(wo === 'hinten' ? LX + L * M : ORT[wo] || 0, wo === 'links' ? R + 0.1 : Y, 0);
      if (z.plaetze.links === 'linse') k.teil('linse').position.y = OFFEN * M;
      box.an(!!z.r);
      for (const id in brillen) brillen[id].visible = !!z.r && z.e.brille === id;
      wege.forEach((w, i) => {
        for (const s of w) s.visible = false;
        if (!z.r) return;
        const s = z.r.strahlen[i], p = (x, q) => [LX + x * M, Y + 0.02, q * M], ende = z.r.treff + 1.6;
        w[0].setze([-3.83, Y + 0.02, s.h * M], [BX, Y + 0.02, s.h * M]);
        w[1].setze([BX, Y + 0.02, s.h * M], p(0, s.y));
        w[2].setze(p(0, s.y), p(s.x, s.q));
        if (z.r.ort === 'hinter') w[3].setze(p(s.x, s.q), p(ende, s.y + s.s * ende));
      });
    };
  },
  plan(z) { // Schnitt durch das Auge
    const E = 14, X0 = 290, Y = 185, X = cm => X0 + cm * E, p = z.plaetze, L = LANG[z.e.auge], A = halbachse(L), m = A * AB, f = v => v.toFixed(1), h = OFFEN * E;
    let s = pfad(`M${X0} ${f(Y - h)}A${f(A * E)} ${f(RAD * E)} 0 1 1 ${X0} ${f(Y + h)}`, { fill: '#fbf8f1' }) + pfad(`M${X0} ${f(Y - h)}A${f(A * E)} ${f(RAD * E)} 0 0 0 ${X0} ${f(Y + h)}`, { stroke: '#2b6f8c', 'stroke-width': 2 });
    const teil = (id, x) => {
      if (!id) return kreis(x, Y, 13, { 'stroke-dasharray': '5 4' });
      if (id === 'lichtbox') return lichtbox2d(x - 42, Y, 84, 110);
      if (id === 'linse') return linse2d(x, Y, h - 2, 13);
      if (id === 'spiegel') return spiegel2d(x, Y);
      const w = 0.75, dx = x - X(L), xx = f(X(m + A * Math.cos(w) * 0.98) + dx), yy = RAD * E * Math.sin(w) * 0.98;
      return pfad(`M${xx} ${f(Y - yy)}A${f(A * E)} ${f(RAD * E)} 0 0 1 ${xx} ${f(Y + yy)}`, { stroke: '#d1473f', 'stroke-width': 7 });
    };
    s += teil(p.links, 62) + teil(p.hinten, X(L));
    if (p.links === 'lichtbox') s += text(62, Y + 80, 'Lichtbox');
    if (p.hinten === 'netzhaut') s += text(X(L) + 4, Y + 128, 'Netzhaut', { fill: '#a01f1a' }) + linie(X(L) + 2, Y + 112, X(L) + 1, Y + 24, { stroke: '#a01f1a', 'stroke-width': 1.5 });
    if (p.vorn === 'linse') s += text(X0, Y - 104, 'Augenlinse') + linie(X0, Y - 98, X0, Y - h + 2, { 'stroke-width': 1.5 });
    if (z.r && z.e.brille !== 'ohne') s += linse2d(X(-VOR), Y, 62, z.e.brille === 'sammel' ? 10 : -9) + text(X(-VOR), Y + 88, z.e.brille === 'sammel' ? 'Sammellinse' : 'Zerstreuungslinse');
    if (z.r) for (const r of z.r.strahlen) {
      const o = { stroke: '#d07a00', 'stroke-width': 2.4 }, ende = z.r.treff + 1.6;
      s += linie(104, f(Y + r.h * E), X(-VOR), f(Y + r.h * E), o) + linie(X(-VOR), f(Y + r.h * E), X0, f(Y + r.y * E), o) + linie(X0, f(Y + r.y * E), f(X(r.x)), f(Y + r.q * E), o);
      if (z.r.ort === 'hinter') s += linie(f(X(r.x)), f(Y + r.q * E), f(X(ende)), f(Y + (r.y + r.s * ende) * E), { stroke: '#8a6a3a', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' });
    }
    return s + teil(p.vorn, X0);
  },
  status: z => (z.r.ort === 'hinter' ? ['Blasse Linien: So liefe das Licht weiter, wenn die Netzhaut es nicht aufhielte.', 'Blasse Linien: So geht das Licht ohne Netzhaut weiter.'] : ['Schau hinter die Augenlinse: Wo kreuzen sich die Strahlen?', 'Schau hinter die Augenlinse. Wo kreuzen sich die Strahlen?']),

  unterlagen: {
    material: [
      { id: 'lichtbox', name: 'Lichtbox mit Blende für drei bis fünf parallele Strahlen', anzahl: 1 },
      { id: 'augenlinse', name: 'Sammellinse aus Acrylglas zum Auflegen (Augenlinse)', anzahl: 1, hinweis: 'Linsenkörper mit f etwa 10 bis 12 cm' },
      { id: 'sammel', name: 'schwächere Sammellinse zum Auflegen', anzahl: 1, hinweis: 'flacher gewölbt als die Augenlinse' },
      { id: 'zerstreu', name: 'Zerstreuungslinse zum Auflegen', anzahl: 1, hinweis: 'flach gewölbt' },
      { id: 'papier', name: 'weißes Papier A3 mit drei gezeichneten Augen', anzahl: 1, hinweis: 'siehe Vorbereitung' },
    ],
    sicherheit: [
      ['Schaut nicht direkt in die Lichtbox und leuchtet niemandem in die Augen.', 'Nicht in das Licht schauen. Leuchtet niemandem in die Augen.'],
      ['Schaut nie durch eine Linse in die Sonne oder in eine helle Lampe.', 'Schaut nie durch eine Linse in die Sonne oder in eine helle Lampe.'],
      ['Eine Lichtbox mit Halogenlampe wird heiß. Schaltet sie in Pausen aus.', 'Die Lichtbox kann heiß werden. Schaltet sie in Pausen aus.'],
      ['Benutzt die Linsen aus dem Material. Brillen aus der Klasse bleiben auf der Nase oder im Etui.', 'Nehmt nur die Linsen aus dem Material. Nehmt niemandem die Brille weg.'],
    ],
    aufbauten: [{ auftrag: ['Leitet parallele Strahlen durch die Augenlinse auf das gezeichnete Auge.', 'Das Licht geht durch die Augenlinse in das gezeichnete Auge.'], schritte: [
      ['Legt das Papier mit dem normalsichtigen Auge auf den Tisch.', 'Legt das Papier mit dem normalen Auge auf den Tisch.'],
      ['Legt die Augenlinse vorn auf das gezeichnete Auge.', 'Legt die Augenlinse vorn in das Auge.'],
      ['Stellt die Lichtbox links davon auf. Der mittlere Strahl geht ohne Knick durch die Mitte der Linse.', 'Die Lichtbox steht links. Der mittlere Strahl geht gerade durch die Mitte der Linse.'],
    ] }],
    durchfuehrung: [
      ['Prüft beim normalsichtigen Auge: Die Strahlen treffen sich auf der Netzhaut.', 'Normales Auge: Die Strahlen treffen sich auf der Netzhaut.'],
      ['Legt das kurzsichtige Auge unter die Linse. Beobachtet zuerst ohne Brille, dann mit der Zerstreuungslinse davor.', 'Nehmt das kurzsichtige Auge. Schaut zuerst ohne Brille. Legt dann die Zerstreuungslinse davor.'],
      ['Legt das weitsichtige Auge unter die Linse. Beobachtet zuerst ohne Brille, dann mit der schwachen Sammellinse davor.', 'Nehmt das weitsichtige Auge. Schaut zuerst ohne Brille. Legt dann die schwache Sammellinse davor.'],
      ['Verschiebt die Brillenlinse etwas, bis sich die Strahlen möglichst genau auf der Netzhaut treffen.', 'Schiebt die Brillenlinse etwas vor oder zurück. Die Strahlen sollen sich auf der Netzhaut treffen.'],
    ],
    fehler: [
      [['Die Strahlen treffen sich nicht in einem Punkt.', 'Die Strahlen treffen sich nicht in einem Punkt.'], ['Die äußeren Strahlen werden stärker gebrochen. Nehmt nur die drei mittleren Strahlen.', 'Nehmt nur die 3 Strahlen in der Mitte.']],
      [['Das ganze Bündel läuft schief.', 'Alle Strahlen gehen schief.'], ['Dreht die Linse, bis der mittlere Strahl ohne Knick hindurchgeht.', 'Dreht die Linse. Der mittlere Strahl soll gerade durchgehen.']],
    ],
    lehrkraft: {
      vorbereitung: ['Augen passend zu den eigenen Linsen zeichnen: Den Treffpunkt der Strahlen mit der Augenlinse allein markieren, dort liegt die Netzhaut des normalsichtigen Auges. Für das kurzsichtige und das weitsichtige Auge die Netzhaut dorthin zeichnen, wo sich die Strahlen mit der jeweiligen Brillenlinse treffen.', 'Niemanden wegen eines Sehfehlers oder einer Brille herausstellen. Nicht nach Brillenwerten fragen, keine Brillen einsammeln. Beispiele nur mit dem Modell besprechen.', 'Sehfehler sind häufig und sagen nichts über Können aus. Freiwillige Beiträge aus der Klasse sind willkommen.'],
      erwartung: ['Normal: Treffpunkt auf der Netzhaut. Kurzsichtig: davor. Weitsichtig: dahinter.', 'Zerstreuungslinse verschiebt den Treffpunkt nach hinten, Sammellinse nach vorn.', 'Vereinfachung: Das Modell schaut in die Ferne und stellt nicht scharf. Hornhaut und Augenlinse sind zu einer Linse zusammengefasst. Ein junges weitsichtiges Auge kann Fernes durch Anspannen der Augenlinse oft trotzdem scharf sehen.', 'Die Längen sind stark übertrieben: In Wirklichkeit ist ein Auge mit −3 dpt nur etwa 1 mm zu lang.'],
      typisch: ['Kurzsichtig wird mit „zu kurzem Auge“ verwechselt.', 'Vorstellung, die Brille mache das Bild nur größer oder kleiner.', 'Altersweitsichtigkeit (starre Augenlinse) wird mit dem zu kurzen Augapfel gleichgesetzt.'],
    },
  },
};

// Sehtafel, je nach Größe des Lichtflecks auf der Netzhaut (cm im Modell) unscharf
function tafelbild(unscharf) {
  const b = unscharf < 0.05 ? 0 : 2.5 + unscharf * 2.2, reihe = (y, g, wort) => `<text x="300" y="${y}" font-size="${g}" font-weight="700" text-anchor="middle" letter-spacing="${g * 0.35}" fill="#141a2e">${wort}</text>`;
  const inhalt = '<rect x="110" y="12" width="380" height="166" fill="#fff" stroke="#141a2e" stroke-width="4"/>' + reihe(80, 62, 'E F P') + reihe(126, 38, 'T O Z L') + reihe(162, 26, 'P E C F D');
  return '<rect width="600" height="190" fill="#cfd8e6"/>' + (b ? `<filter id="unscharf" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${b.toFixed(1)}"/></filter><g filter="url(#unscharf)">${inhalt}</g>` : inhalt);
}
