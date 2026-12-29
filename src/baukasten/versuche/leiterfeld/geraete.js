// Gemeinsame Modelle für leiterfeld, elektromagnet und elektromotor: Netzgerät mit Buchsen und Kabel mit fester Farbe je Pol.
export const ROT = 0xc01530, BLAU = 0x1746d1;

/** Netzgerät, 2,6 breit, Vorderseite bei z = 0,8. Buchsen: Minus bei x = -0,5, Plus bei x = 0,5, Höhe 0,45. Anzeige mit .zeige('2,5 A') */
export function netzgeraet(k, wohin) {
  const g = k.gruppe([0, 0, 0], wohin);
  k.box(2.6, 1.7, 1.5, 0xdfe3e8, [0, 0.95, 0], g); k.box(2.46, 1.56, 0.08, 0x2b3446, [0, 0.95, 0.75], g);
  for (const x of [-1.05, 1.05]) for (const z of [-0.55, 0.55]) k.zylinder(0.12, 0.1, 0x222222, [x, 0.05, z], g);
  for (const x of [-0.7, 0.7]) k.zylinder(0.05, 0.25, 0x222222, [x, 1.9, 0], g);
  k.box(1.55, 0.09, 0.16, 0x222222, [0, 2.04, 0], g);
  for (let i = 0; i < 5; i++) k.box(0.02, 0.6, 0.08, 0x8b93a0, [1.31, 1, -0.4 + i * 0.2], g);
  const feld = k.tafel(1.35, 0.6, (s, w, h, wort) => {
    s.fillStyle = '#10200f'; s.fillRect(0, 0, w, h); s.fillStyle = '#7dff8a'; s.font = `bold 52px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(wort, w / 2, h / 2 + 3, w - 12);
  }, [-0.4, 1.3, 0.8], g);
  feld.neu('0,0 A');
  k.zylinder(0.21, 0.16, 0xdfe3e8, [0.78, 1.3, 0.86], g, { liegend: 'z' }); k.box(0.04, 0.2, 0.02, ROT, [0.78, 1.36, 0.95], g);
  for (const [x, farbe, wort] of [[-0.5, BLAU, '−'], [0.5, ROT, '+']]) {
    k.zylinder(0.13, 0.14, farbe, [x, 0.45, 0.84], g, { liegend: 'z' });
    k.tafel(0.3, 0.3, (s, w, h) => { s.fillStyle = '#fff'; s.font = `bold 38px ${k.SCHRIFT}`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText(wort, w / 2, h / 2); }, [x, 0.77, 0.8], g, { durchsichtig: true }).neu();
  }
  g.zeige = wort => feld.neu(wort);
  return g;
}

/** Kabel [[punkte, farbe], …] mit Steckern an beiden Enden als eine Gruppe, die man zeigen oder verstecken kann */
export function kabelsatz(k, liste) {
  const g = k.gruppe();
  for (const [punkte, farbe] of liste) {
    k.kabel(punkte, farbe, 0.05, g);
    for (const ende of [punkte[0], punkte.at(-1)]) k.kugel(0.1, farbe, ende, g);
  }
  return g;
}

/** Ein Teil am falschen Platz kleiner zeigen, damit nichts ineinander steckt */
export const passend = (teil, richtig, faktor = 0.5) => teil.scale.setScalar(richtig ? 1 : faktor);
