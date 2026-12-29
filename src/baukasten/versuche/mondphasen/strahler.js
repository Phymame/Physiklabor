// Strahler als Sonne im Modell: leuchtet nach +x, Mitte der Leuchtfläche bei (0,55 | hoehe | 0). Gibt das leuchtende Material zurück.
export function strahler(k, wohin, hoehe = 1.6, r = 0.85) {
  const schwarz = k.mat(0x23272f, { metalness: 0.4, roughness: 0.45 }), licht = new k.T.MeshBasicMaterial({ color: 0xffdf70 });
  k.zylinder(0.6, 0.12, schwarz, [0, 0.06, 0], wohin); k.zylinder(0.07, hoehe, schwarz, [0, hoehe / 2, 0], wohin);
  k.zylinder(0.28, 0.4, schwarz, [-0.3, hoehe, 0], wohin, { liegend: 'x' });
  k.zylinder(0.28, 0.6, k.mat(0x3b424e, { metalness: 0.4, roughness: 0.4, side: k.T.DoubleSide }), [0.2, hoehe, 0], wohin, { liegend: 'x', r2: r });
  k.zylinder(r * 0.94, 0.03, licht, [0.5, hoehe, 0], wohin, { liegend: 'x' });
  return licht;
}
