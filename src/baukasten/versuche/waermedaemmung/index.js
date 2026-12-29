// Wärmedämmung: 200 g heißes Wasser im Becherglas mit Deckel, 15 Minuten im Zimmer. Abkühlung nach Newton: T = Raum + (T0 − Raum) · e^(−G · t / C).
// G in W/°C sind Richtwerte für ein Becherglas dieser Größe mit Deckel. Vereinfachung: überall im Glas gleiche Temperatur, Raumtemperatur bleibt fest.
import { kreis, linie, pfad, text } from '../../zeichnen.js';
import { becher2, becherglas, glasthermometer, heizplatte, heizplatte2, leer2, stativ, stativ2, stoppuhr, thermometer2, uhr2 } from '../thermometer/waermemodelle.js';

const ENDE = 900, C = 200 * 4.19 + 42, G = { ohne: 0.36, alu: 0.26, folie: 0.18, wolle: 0.13 }; // s, J/°C, W/°C
const KLEMME = 5.9, LAENGE = 5.3, UNTEN = 0.14;
const HUELLE = [['ohne', ['ohne Hülle', 'ohne Hülle']], ['alu', ['Alufolie', 'Alufolie']], ['folie', ['Luftpolsterfolie', 'Luftpolsterfolie']], ['wolle', ['Wolle', 'Wolle']]];
const zahl = x => String(x).replace('.', ',');
const minuten = s => `${Math.floor(s / 60 + 1e-6)}:${String(Math.floor(s % 60 + 1e-6)).padStart(2, '0')}`;

export default {
  titel: 'Was hält warm?',
  frage: ['Welche Hülle hält heißes Wasser am längsten warm?', 'In welcher Hülle bleibt heißes Wasser lange warm?'],
  parameter: zufall => ({ raum: zufall(18, 22, 1), f: zufall(0.95, 1.05, 0.01) }), // Raumtemperatur, kleine Unterschiede der Gläser
  regler: [
    { id: 'huelle', name: ['Hülle um das Becherglas', 'Hülle um das Glas'], start: 'ohne', wahl: HUELLE },
    { id: 'T0', name: ['Temperatur am Anfang', 'So heiß ist das Wasser am Anfang'], einheit: '°C', min: 60, max: 80, schritt: 5, start: 70 },
  ],
  rechne: (e, p, zeit) => ({ T: p.raum + (e.T0 - p.raum) * Math.exp(-G[e.huelle] * p.f * zeit / C) }),
  lauf: { ende: () => ENDE, tempo: 100, knopf: ['15 Minuten warten', '15 Minuten warten'] },

  vermutung: {
    frage: ['Vier gleiche Gläser mit heißem Wasser stehen im Zimmer. In welcher Hülle ist das Wasser nach 15 Minuten am wärmsten?', '4 Gläser mit heißem Wasser stehen im Zimmer. Wo ist das Wasser nach 15 Minuten am wärmsten?'],
    antworten: HUELLE.map(([w, [a, b]]) => [w, w === 'ohne' ? ['Ohne Hülle', 'Ohne Hülle.'] : [`In ${a}`, `In ${b}.`]]),
  },
  aufbau: {
    plaetze: [{ id: 'halter', name: ['Klemme am Stativ', 'Klemme am Stativ'] }, { id: 'mitte', name: ['Auf dem Korkuntersetzer', 'Auf dem Untersetzer aus Kork'] }, { id: 'tisch', name: ['Vorne auf dem Tisch', 'Vorne auf dem Tisch'] }],
    teile: [
      { id: 'uhr', name: ['Stoppuhr', 'Stoppuhr'] }, { id: 'ofen', name: ['Heizplatte', 'Heizplatte'], ab: 2 },
      { id: 'thermo', name: ['Thermometer', 'Thermometer'] }, { id: 'becher', name: ['Glas mit heißem Wasser und Deckel', 'Glas mit heißem Wasser und Deckel'] },
    ],
    loesung: { halter: 'thermo', mitte: 'becher', tisch: 'uhr' },
    fehler: p => (Object.values(p).includes('ofen') ? ['Das Wasser soll von allein abkühlen. Eine Heizplatte würde das stören.', 'Das Wasser soll kalt werden. Die Heizplatte stört dabei.'] : null),
  },
  messen: {
    x: 'huelle',
    groessen: [
      { id: 'huelle', aus: 'regler', name: ['Hülle', 'Hülle'], kopf: 'Hülle' },
      { id: 'T0', aus: 'regler', name: ['Temperatur am Anfang', 'Temperatur am Anfang'], kopf: 'Anfang in °C', stellen: 0, grenzen: [25, 95] },
      { id: 'T', aus: 'ablesen', name: ['Temperatur nach 15 Minuten', 'Temperatur nach 15 Minuten'], kopf: 'nach 15 min in °C', stellen: 0, toleranz: 1, grenzen: [10, 95] },
      { id: 'ab', aus: 'rechnen', name: ['Abnahme der Temperatur', 'So viel kälter'], kopf: 'Abnahme in °C', stellen: 0, berechne: w => w.T0 - w.T },
    ],
    mindest: 4, gleich: ['T0'], gleichText: ['Die Temperatur am Anfang war immer gleich', 'Am Anfang war das Wasser immer gleich heiß'],
    vorschlag: ['ohne', 'alu', 'folie', 'wolle'], probe: HUELLE.map(([huelle]) => ({ huelle })),
    anzeigen: z => [{ art: 'thermometer', name: ['Thermometer', 'Thermometer'], wert: z.r.T, min: 40, max: 80, strich: 1, zahl: 10, einheit: '°C' }, { art: 'bild', name: ['Stoppuhr', 'Stoppuhr'], flaeche: '0 0 240 90', svg: `<rect x="4" y="4" width="232" height="82" rx="10" fill="#dfe9d2" stroke="#141a2e" stroke-width="3"/>${text(120, 57, `${minuten(z.zeit)} min`, { 'font-size': 36, 'font-weight': 700 })}` }],
  },
  auswerten: {
    rechnungen(werte) {
      const hol = (h, sonst) => werte.findLast(w => w.huelle === h) || sonst, ohne = hol('ohne', werte[0]), wolle = hol('wolle', werte.at(-1)), viel = ohne.T0 - ohne.T, wenig = wolle.T0 - wolle.T;
      const minus = (id, w, wo, wo2) => ({ id, name: [`Um wie viel Grad hat sich das Wasser ${wo} abgekühlt?`, `Das Wasser ${wo2}: Wie viel Grad kälter ist es geworden?`], einheit: '°C', wert: w.T0 - w.T, toleranz: { abs: 0.5 },
        ansatz: { 1: [`${zahl(w.T0)} °C − ${zahl(w.T)} °C`, `Rechne: ${zahl(w.T0)} − ${zahl(w.T)}`], 2: ['Temperatur am Anfang minus Temperatur nach 15 Minuten', 'Temperatur am Anfang minus Temperatur am Ende'], 3: ['Nimm die Werte aus deiner Tabelle.', 'Nimm deine Werte aus der Tabelle.'] },
        fallen: [[w.T, ['Das ist die Temperatur am Ende. Gefragt ist, um wie viel sie gesunken ist.', 'Das ist die Temperatur am Ende. Ziehe sie vom Anfang ab.']], [w.T0 + w.T, ['Du hast zusammengezählt. Gesucht ist der Unterschied.', 'Nicht plus, sondern minus.']]] });
      const liste = [minus('ohne', ohne, 'ohne Hülle', 'ohne Hülle'), minus('wolle', wolle, 'in der Wolle', 'in der Wolle')];
      if (wenig > 0 && viel > wenig) liste.push({ id: 'mal', ab: 2, name: ['Wie viel Mal so stark hat sich das Wasser ohne Hülle abgekühlt wie das in der Wolle?', 'Ohne Hülle ist die Abnahme größer. Wie viel Mal so groß ist sie wie in der Wolle?'], einheit: 'Mal', wert: viel / wenig, toleranz: { abs: 0.1, rel: 0.05 },
        ansatz: ['Teile die Abnahme ohne Hülle durch die Abnahme in der Wolle.', 'Teile: Abnahme ohne Hülle durch Abnahme in der Wolle.'],
        fallen: [[wenig / viel, ['Du hast falsch herum geteilt. Die größere Abnahme kommt zuerst.', 'Falsch herum! Die große Zahl kommt zuerst.']], [viel - wenig, ['Du hast abgezogen. Gefragt ist, wie viel Mal so groß die Abnahme ist.', 'Nicht minus rechnen. Du musst teilen.']]].filter(([w]) => Math.abs(w - viel / wenig) > Math.max(0.1, 0.05 * viel / wenig)) });
      return liste;
    },
  },
  deuten: [
    { id: 'd1', f: ['Warum bleibt das Wasser in Wolle lange warm?', 'In Wolle bleibt das Wasser lange warm. Warum?'], r: 'luft', t: ['Was steckt zwischen den Fasern der Wolle und in den Blasen der Luftpolsterfolie?', 'Was ist in den Blasen der Folie? Was ist zwischen den Fäden der Wolle?'], a: [['macht', ['Wolle erzeugt Wärme und gibt sie an das Wasser ab', 'Wolle macht Wärme.']], ['kalt', ['Wolle lässt die Kälte nicht hinein', 'Wolle hält die Kälte draußen.']], ['luft', ['In der Wolle ist Luft eingeschlossen, und die leitet Wärme schlecht', 'In der Wolle ist viel Luft. Luft leitet Wärme schlecht.']]] },
    { id: 'd2', f: ['Ein leerer Wollpullover liegt seit gestern im Zimmer bei 20 °C. Du steckst ein Thermometer hinein. Was zeigt es nach einer Stunde an?', 'Im Zimmer sind 20 °C. Dort liegt ein Pullover aus Wolle, niemand hat ihn an. Ein Thermometer steckt darin. Was zeigt es nach 1 Stunde?'], r: 'raum', t: ['Im Pullover steckt niemand, der Wärme abgibt.', 'Niemand steckt im Pullover. Woher soll Wärme kommen?'], a: [['raum', ['Etwa 20 °C', 'Etwa 20 °C.']], ['mehr', ['Etwa 30 °C, weil Wolle wärmt', 'Etwa 30 °C. Wolle macht warm.']], ['weniger', ['Etwa 10 °C, weil Wolle die Wärme wegnimmt', 'Etwa 10 °C. Wolle nimmt Wärme weg.']]] },
    { id: 'd3', f: ['Du wickelst ein Eis am Stiel mit Verpackung in einen Wollschal. Was passiert im warmen Zimmer?', 'Du wickelst ein verpacktes Eis in einen Schal aus Wolle. Es ist warm im Zimmer. Was passiert?'], r: 'langsam', t: ['Wärme will vom warmen Zimmer zum kalten Eis. Was tut die Wolle dabei?', 'Die Wärme geht vom Zimmer zum Eis. Was macht die Wolle?'], a: [['schnell', ['Es schmilzt schneller, weil Wolle wärmt', 'Es schmilzt schneller.']], ['langsam', ['Es schmilzt langsamer, weil wenig Wärme durch die Wolle kommt', 'Es schmilzt langsamer. Durch die Wolle kommt wenig Wärme.']], ['gleich', ['Es schmilzt genauso schnell wie ohne Schal', 'Es schmilzt genauso schnell.']]] },
  ],
  offen: {
    1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Am wärmsten blieb das Wasser in …', 'Wolle hält warm, weil …']],
    2: [['Vergleiche die vier Hüllen und erkläre, welche Rolle die Luft dabei spielt.', 'Vergleiche die 4 Hüllen. Warum ist Luft wichtig?'], []],
    3: [['Jemand sagt: „Ein dicker Pullover macht warm.“ Erkläre, was daran nicht stimmt und was der Pullover wirklich tut.', 'Jemand sagt: „Ein dicker Pullover macht warm.“ Was ist daran falsch? Was tut der Pullover wirklich?'], []],
  },
  hilfen: {
    aufbauen: [['Das Thermometer muss durch den Deckel ins Wasser reichen.', 'Das Thermometer hängt im Wasser.'], ['Für einen fairen Vergleich brauchst du auch immer die gleiche Zeit.', 'Du wartest immer gleich lange. Was brauchst du dafür?']],
    messen: [['Wähle eine Hülle, warte 15 Minuten im Zeitraffer und lies dann das Thermometer ab.', 'Wähle eine Hülle. Tippe auf „15 Minuten warten“. Lies dann das Thermometer ab.'], ['Verändere nur die Hülle. Die Temperatur am Anfang bleibt bei allen vier Messungen gleich.', 'Ändere nur die Hülle. Am Anfang ist das Wasser immer gleich heiß.']],
    auswerten: [['Je weniger die Temperatur sinkt, desto besser hält die Hülle warm.', 'Wird das Wasser nur wenig kälter? Dann hält die Hülle gut warm.']],
  },
  glossar: [
    ['Wärmedämmung', ['Eine Hülle, durch die nur wenig Wärme nach außen kommt.', 'Eine Hülle. Durch sie geht nur wenig Wärme.'], '<path d="M36 12v36h28V12"/><path d="M24 10q-6 5 0 10t0 10 0 10 0 10M76 10q6 5 0 10t0 10 0 10 0 10" stroke="#a8713a" stroke-width="6"/>'],
    ['Luftpolster', ['Eingeschlossene Luft, die sich kaum bewegen kann.', 'Luft in kleinen Blasen. Sie kann nicht weg.'], '<path d="M8 44h84"/><path d="M12 44a10 12 0 0 1 20 0M36 44a10 12 0 0 1 20 0M60 44a10 12 0 0 1 20 0"/>'],
    ['fairer Vergleich', ['Nur eine Sache ist anders, alles andere bleibt gleich.', 'Du änderst nur eine Sache.'], '<path d="M18 14v34h24V14M58 14v34h24V14M18 28h24M58 28h24"/><path d="M52 12v38M88 12v38" stroke="#a8713a" stroke-width="5"/>'],
  ],
  mappe: {
    weg: ['Ich habe heißes Wasser in verschiedenen Hüllen 15 Minuten stehen lassen und die Temperatur danach gemessen. Wassermenge, Anfangstemperatur und Zeit waren immer gleich.', 'Ich habe heißes Wasser in verschiedene Hüllen gestellt. Nach 15 Minuten habe ich die Temperatur gemessen. Wasser und Zeit waren immer gleich.'],
    echt: ['Wir haben warmes Wasser in verschiedenen Hüllen 15 Minuten stehen lassen und die Temperatur danach gemessen. Wassermenge, Anfangstemperatur und Zeit waren immer gleich.', 'Wir haben warmes Wasser in verschiedene Hüllen gestellt. Nach 15 Minuten haben wir die Temperatur gemessen. Wasser und Zeit waren immer gleich.'],
    merke: ['Wolle und Luftpolsterfolie halten warm, weil sie Luft einschließen. Eingeschlossene Luft leitet Wärme schlecht. Eine Hülle erzeugt keine Wärme, sie lässt nur weniger hinaus.', 'In Wolle und Luftpolsterfolie ist viel Luft. Diese Luft leitet Wärme schlecht. Die Hülle macht keine Wärme. Sie lässt nur wenig Wärme hinaus.'],
  },

  kamera: { schraeg: [-0.12, 1.2, 16], oben: [0, 0.3, 15], vorn: [0, 1.42, 14], ziel: [0.3, 3.1, 0] },
  szene(k) {
    const { T } = k;
    k.tisch(10.6, 6.6);
    const kork = k.zylinder(1.45, UNTEN, 0xc79a62, [0, UNTEN / 2, -0.3]); kork.material.roughness = 1;
    const st = stativ(k, undefined, { hoehe: 6.2, klemme: KLEMME, dx: 2.8 }); st.position.set(-2.8, 0, -0.3);
    k.platz('halter', [0, KLEMME, -0.3], { marke: 0.7 }); k.platz('mitte', [0, UNTEN, -0.3]); k.platz('tisch', [3, 0, 1.4]);
    const becher = k.teil('becher'), R = 1.05, H = 2.45, glas = becherglas(k, becher, { r: R, h: H, strich: 0.75, voll: 2 });
    glas.wasser(1.5);
    k.zylinder(R + 0.16, 0.08, 0xb08a5a, [0, H + 0.05, 0], becher); k.zylinder(0.2, 0.02, 0x6f5433, [0, H + 0.1, 0], becher); // Deckel aus Pappe mit Loch
    // Hüllen: stehen um das Glas, der Deckel liegt frei darüber
    const huellen = { alu: k.gruppe([0, 0, 0], becher), folie: k.gruppe([0, 0, 0], becher), wolle: k.gruppe([0, 0, 0], becher) }, hoch = H - 0.12;
    const alu = new T.CylinderGeometry(R + 0.09, R + 0.09, hoch, 60, 16, true), ort = alu.attributes.position;
    for (let i = 0; i < ort.count; i++) { const n = i % 61 % 60 + 60 * Math.floor(i / 61), f = 1 + 0.035 * Math.abs(Math.sin(n * n * 12.9898 + n * 78.233)) - 0.01; ort.setX(i, ort.getX(i) * f); ort.setZ(i, ort.getZ(i) * f); } // zerknittert
    alu.computeVertexNormals();
    const silber = new T.Mesh(alu, k.mat(0xd3dae2, { metalness: 0.3, roughness: 0.2, flatShading: true, side: T.DoubleSide })); silber.position.y = hoch / 2; huellen.alu.add(silber);
    const folie = k.zylinder(R + 0.1, hoch, k.mat(0xe6f3ff, { transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false }), [0, hoch / 2, 0], huellen.folie, { offen: true }); folie.renderOrder = 5;
    const reihen = 11, spalten = 30, noppen = new T.InstancedMesh(new T.SphereGeometry(0.105, 12, 8), k.mat(0xffffff, { transparent: true, opacity: 0.6, roughness: 0.08 }), reihen * spalten), lage = new T.Object3D();
    for (let i = 0; i < reihen * spalten; i++) { const y = Math.floor(i / spalten), w = (i % spalten + (y % 2) / 2) * 2 * Math.PI / spalten; lage.position.set((R + 0.12) * Math.cos(w), 0.13 + y * (hoch - 0.24) / (reihen - 1), (R + 0.12) * Math.sin(w)); lage.updateMatrix(); noppen.setMatrixAt(i, lage.matrix); }
    noppen.renderOrder = 6; huellen.folie.add(noppen);
    const strick = k.tafel(7, hoch, (c, b, h) => { // rechte Maschen
      c.fillStyle = '#b5651d'; c.fillRect(0, 0, b, h); const m = b / 48, n = m * 0.8; c.lineCap = 'round';
      for (let x = 0; x < 48; x++) for (let y = -1; y < h / n + 1; y++) for (const [farbe, dick] of [['#8f4c12', m * 0.46], ['#d98a3d', m * 0.3]]) { c.strokeStyle = farbe; c.lineWidth = dick; c.beginPath(); c.moveTo((x + 0.18) * m, y * n); c.lineTo((x + 0.5) * m, (y + 0.95) * n); c.lineTo((x + 0.82) * m, y * n); c.stroke(); }
    }, [0, hoch / 2, 0], huellen.wolle, { px: 200 }).neu();
    strick.geometry.dispose(); strick.geometry = new T.CylinderGeometry(R + 0.27, R + 0.27, hoch - 0.2, 48, 1, true);
    for (const y of [0.11, hoch - 0.08]) { const wulst = k.ring(R + 0.17, 0.13, 0xb8722c, [0, y, 0], huellen.wolle); wulst.rotation.x = Math.PI / 2; }
    const haenge = k.gruppe([0, 0, 0], k.teil('thermo')), thermo = glasthermometer(k, [0, -LAENGE, 0], haenge, { laenge: LAENGE + 0.2, skala: { von: 0, bis: 110, unten: 2.5, oben: 5 } });
    const uhr = stoppuhr(k, k.teil('uhr')); heizplatte(k, [0, 0, 0], k.teil('ofen'));
    return z => {
      const p = z.plaetze, r = z.r, haengt = p.halter === 'thermo';
      haenge.rotation.z = haengt ? 0 : Math.PI / 2; haenge.position.set(haengt ? 0 : -LAENGE / 2, haengt ? 0 : 0.16, 0);
      for (const id of ['becher', 'uhr', 'ofen']) if (p.halter === id) k.teil(id).position.set(-2.8, 0, 1.9); // passt nicht in die Klemme, steht daneben
      for (const id in huellen) huellen[id].visible = !!r && z.e.huelle === id;
      uhr.zeige(minuten(r ? z.zeit : 0));
      thermo.temperatur(r ? r.T : haengt && p.mitte === 'becher' ? z.e.T0 : 20);
    };
  },
  plan(z) {
    const p = z.plaetze, r = z.r, y = T => 205 - T * 1.55, h = r ? z.e.huelle : 'ohne', B = 116, reihe = Array.from({ length: 8 }, (_, i) => i);
    let s = linie(20, 366, 580, 366) + stativ2(110, 366, 350, 22, 250) + `<rect x="170" y="354" width="160" height="11" fill="#c79a62" stroke="#141a2e" stroke-width="2"/>`;
    const teile = {
      becher: (x, yb) => becher2(x, yb, B, 112, 70) + linie(x - 68, yb - 116, x + 68, yb - 116, { 'stroke-width': 7, stroke: '#9b7040' }),
      thermo: (x, yb, haengt) => (haengt ? thermometer2(x, 332, 14, y(r ? r.T : z.e.T0)) + [0, 20, 40, 60, 80, 100].map(T => linie(x + 6, y(T), x + 18, y(T), { 'stroke-width': 2 }) + text(x + 22, y(T) + 5, T, { 'text-anchor': 'start', 'font-size': 15 })).join('') + text(x + 56, y(100) + 5, '°C', { 'text-anchor': 'start', 'font-size': 15 })
        : `<g transform="translate(${x} ${yb - 14}) rotate(90)">${thermometer2(0, 50, -50, 5)}</g>`),
      uhr: (x, yb) => uhr2(x, yb, minuten(r ? z.zeit : 0)), ofen: (x, yb) => heizplatte2(x, yb, 120, false),
    };
    if (p.mitte) s += teile[p.mitte](250, 353); else s += leer2(250, 336);
    if (h === 'wolle') for (const sx of [-1, 1]) s += pfad(`M${250 + sx * 71} 246${reihe.map((i) => `q${sx * (i % 2 ? -11 : 11)} 6.5 0 13`).join('')}`, { stroke: '#a8713a', 'stroke-width': 14, 'stroke-linecap': 'round' });
    if (h === 'folie') for (const sx of [-1, 1]) s += linie(250 + sx * 64, 243, 250 + sx * 64, 352, { 'stroke-width': 2 }) + reihe.map(i => kreis(250 + sx * 71, 250 + i * 13.5, 6.5, { fill: '#eaf5ff', 'stroke-width': 1.8 })).join('');
    if (h === 'alu') for (const sx of [-1, 1]) s += pfad(`M${250 + sx * 65} 243${reihe.map((i) => `l${sx * (i % 2 ? -4 : 4)} 13.5`).join('')}`, { stroke: '#8d959f', 'stroke-width': 5 });
    if (p.halter) s += p.halter === 'thermo' ? teile.thermo(250, 0, true) : teile[p.halter](p.halter === 'becher' ? 85 : 65, 366); else s += leer2(250, 22);
    if (p.tisch) s += teile[p.tisch](480, 366); else s += leer2(480, 346);
    return r ? s + text(350, 200, h === 'ohne' ? 'ohne Hülle' : `Hülle: ${HUELLE.find(q => q[0] === h)[1][0]}`, { 'text-anchor': 'start' }) + text(350, 224, `Zimmer: ${z.p.raum} °C`, { 'text-anchor': 'start', 'font-size': 15 }) : s;
  },
  status: z => { const h = z.e.huelle === 'ohne' ? 'Ohne Hülle' : `Hülle: ${HUELLE.find(q => q[0] === z.e.huelle)[1][0]}`; return z.fertig ? [`${h}. 15 Minuten sind um. Lies das Thermometer ab.`, `${h}. Die Zeit ist um. Lies das Thermometer ab.`] : [`${h}, Anfang ${z.e.T0} °C, im Zimmer sind ${z.p.raum} °C.`, `${h}. Das Wasser hat am Anfang ${z.e.T0} °C.`]; },
  gefahr: z => (z.r.T >= 60 ? ['Das Wasser ist sehr heiß: Verbrühungsgefahr.', 'Achtung, heiß! Du kannst dich verbrennen.'] : null),

  echt: { rechenauftrag: ['Berechnet für jede Hülle, um wie viel Grad die Temperatur gesunken ist.', 'Rechnet für jede Hülle: Temperatur am Anfang minus Temperatur am Ende.'] },
  unterlagen: {
    material: [
      { id: 'becher', name: 'gleiche Bechergläser, 250 ml', anzahl: 4 }, { id: 'deckel', name: 'Deckel aus Pappe mit Loch', anzahl: 4 }, { id: 'thermo', name: 'Thermometer', anzahl: 4, hinweis: 'oder ein Thermometer, das zügig umgesteckt wird' },
      { id: 'wasser', name: 'warmes Wasser, höchstens 60 °C, je Glas 200 ml', anzahl: 4, hinweis: 'gibt die Lehrkraft aus' }, { id: 'wolle', name: 'Wollschal oder Wollsocke', anzahl: 1 }, { id: 'folie', name: 'Luftpolsterfolie', anzahl: 1 }, { id: 'alu', name: 'Alufolie', anzahl: 1 },
      { id: 'gummi', name: 'Gummibänder', anzahl: 3 }, { id: 'uhr', name: 'Stoppuhr', anzahl: 1 },
    ],
    sicherheit: [
      ['Das Wasser hat höchstens 60 °C. Auch daran kann man sich verbrühen. Die Lehrkraft gießt ein, die Gläser bleiben auf dem Tisch stehen.', 'Das Wasser ist heiß, höchstens 60 °C. Nur die Lehrkraft gießt ein. Lasst die Gläser stehen.'],
      ['Die Thermometer sind aus Glas und machen die Gläser kopflastig. Haltet sie fest oder klemmt sie an ein Stativ.', 'Thermometer sind aus Glas. Sie können kippen. Haltet sie fest.'],
      ['Wischt verschüttetes Wasser sofort auf.', 'Wasser auf dem Boden? Wischt es gleich weg.'],
    ],
    aufbauten: [{ auftrag: ['Bereitet vier gleiche Bechergläser vor: eines ohne Hülle, die anderen mit Alufolie, Luftpolsterfolie und Wolle.', 'Nehmt 4 gleiche Gläser. Ein Glas bleibt ohne Hülle. Die anderen bekommen Alufolie, Luftpolsterfolie und Wolle.'], schritte: [
      ['Wickelt jede Hülle um ein Glas und befestigt sie mit einem Gummiband.', 'Wickelt die Hüllen um die Gläser. Macht sie mit Gummibändern fest.'],
      ['Stellt alle Gläser nebeneinander auf eine Unterlage, nicht in die Sonne und nicht an die Heizung.', 'Stellt alle Gläser nebeneinander. Nicht in die Sonne und nicht an die Heizung.'],
      ['Legt Deckel und Thermometer bereit.', 'Legt Deckel und Thermometer bereit.']] }],
    durchfuehrung: [
      ['Lasst in jedes Glas gleich viel warmes Wasser gießen, legt die Deckel auf und messt sofort die Temperatur am Anfang.', 'In jedes Glas kommt gleich viel warmes Wasser. Deckel drauf. Messt gleich die Temperatur.'],
      ['Startet die Stoppuhr und wartet 15 Minuten. Stellt die Gläser dabei nicht um.', 'Startet die Uhr. Wartet 15 Minuten. Lasst die Gläser stehen.'],
      ['Rührt kurz um und messt in allen Gläsern noch einmal die Temperatur.', 'Rührt kurz um. Messt in jedem Glas noch einmal.'],
    ],
    fehler: [
      [['Die Gläser hatten am Anfang verschiedene Temperaturen.', 'Das Wasser war am Anfang nicht überall gleich warm.'], ['Gießt alle Gläser direkt nacheinander aus derselben Kanne ein. Vergleicht die Abnahme, nicht die Endtemperatur.', 'Gießt alle Gläser schnell nacheinander ein. Vergleicht, wie viel kälter das Wasser wurde.']],
      [['Alle Gläser sind fast gleich warm geblieben.', 'Alle Gläser sind fast gleich warm.'], ['Wartet länger und prüft, ob alle Deckel gut schließen.', 'Wartet länger. Liegen alle Deckel richtig?']],
    ],
    lehrkraft: {
      vorbereitung: ['Wasser auf höchstens 60 °C mischen und selbst eingießen.', 'Hüllen vorher zuschneiden, die Alufolie einlagig, die Luftpolsterfolie zweilagig.', 'Die Wartezeit für die Vermutung und das Protokoll nutzen.'],
      erwartung: ['Ohne Hülle sinkt die Temperatur am stärksten, dann folgen Alufolie, Luftpolsterfolie und Wolle.', 'Simulation bei 70 °C am Anfang: ohne Hülle etwa 15 °C Abnahme in 15 Minuten, Alufolie 12 °C, Luftpolsterfolie 8 °C, Wolle 6 °C. Bei 60 °C am Anfang sind es etwa 12, 9, 7 und 5 °C.', 'Die Werte der Hüllen sind Richtwerte. Wie dick und wie locker die Hülle ist, macht viel aus. Wolle und Luftpolsterfolie können auch die Plätze tauschen.', 'Temperaturunterschiede stehen hier in °C, weil Kelvin in Klasse 7 meist noch nicht bekannt ist.'],
      typisch: ['„Wolle erzeugt Wärme.“ Frage 2 beim Deuten zielt darauf: Ein leerer Pullover hat Zimmertemperatur.', '„Kälte dringt ein.“ Es fließt nur Wärme vom warmen Wasser in das kühle Zimmer.', 'Alufolie wird überschätzt, weil sie aus der Küche bekannt ist. Sie hält nur wenig Wärmestrahlung und ein wenig Luft zurück.'],
    },
  },
};
