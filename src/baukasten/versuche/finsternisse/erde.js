// Stark vereinfachte Umrisse der Kontinente als [Länge, Breite] in Grad, für den Globus und die Zeichnungen
const LAND = [
  [[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-60, 52], [-68, 44], [-81, 31], [-81, 25], [-97, 26], [-97, 18], [-88, 16], [-78, 8], [-88, 13], [-105, 20], [-117, 32], [-125, 45], [-135, 58], [-160, 58]], // Nordamerika
  [[-78, 9], [-60, 10], [-50, 0], [-35, -7], [-40, -22], [-55, -35], [-65, -45], [-70, -54], [-75, -48], [-71, -20], [-81, -5]], // Südamerika
  [[-50, 60], [-25, 70], [-20, 81], [-60, 81], [-55, 70]], // Grönland
  [[-6, 36], [10, 37], [12, 33], [32, 31], [43, 12], [51, 11], [40, -5], [35, -23], [20, -35], [12, -17], [9, 3], [-8, 5], [-17, 15], [-10, 30]], // Afrika
  [[-9, 37], [-9, 43], [-1, 44], [-4, 48], [8, 54], [12, 56], [6, 60], [20, 70], [60, 69], [100, 77], [140, 73], [178, 68], [160, 60], [140, 52], [122, 39], [121, 28], [108, 20], [104, 3], [98, 14], [90, 22], [80, 9], [72, 20], [60, 25], [52, 14], [43, 14], [35, 30], [36, 36], [27, 37], [22, 38], [13, 45], [16, 39], [9, 44], [0, 38]], // Europa und Asien
  [[114, -22], [130, -12], [142, -11], [153, -27], [147, -39], [135, -34], [116, -34]], // Australien
];
export function erdkarte(c, w, h) {
  c.fillStyle = '#5b9bd5'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#5f9e4c';
  for (const f of LAND) { c.beginPath(); f.forEach(([l, b], i) => c[i ? 'lineTo' : 'moveTo']((l + 180) / 360 * w, (90 - b) / 180 * h)); c.fill(); }
  c.fillStyle = '#f2f6fa'; c.fillRect(0, h * 0.9, w, h * 0.1);
}
/** Europa und Afrika auf einer Scheibe (Blick auf 20° Ost), als SVG */
export function umriss(x, y, r) {
  const rad = Math.PI / 180;
  return [LAND[3], LAND[4].filter(([l]) => l < 105)].map(f => `<path d="M${f.map(([l, b]) => `${(x + r * Math.cos(b * rad) * Math.sin((l - 20) * rad)).toFixed(1)} ${(y - r * Math.sin(b * rad)).toFixed(1)}`).join('L')}z" fill="#5f9e4c"/>`).join('');
}
