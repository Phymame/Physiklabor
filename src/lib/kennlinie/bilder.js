const buchstabe = (x, y, s) => `<circle cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" fill="#141a2e" stroke="none">${s}</text>`;

// Zeichnungen für die Wörterliste als SVG-Inhalt, 100 x 60
export const WORTBILDER = {
  volt: `<path d="M4 30h32M64 30h32"/>${buchstabe(50, 30, 'V')}<path d="M36 30h0M64 30h0"/>`,
  ampere: `<path d="M4 30h32M64 30h32"/>${buchstabe(50, 30, 'A')}`,
  rwert: '<path d="M4 30h22M74 30h22"/><rect x="26" y="20" width="48" height="20"/>',
  kennlinie: '<path d="M14 6v44h78"/><path d="M14 50C22 26 50 18 88 12" stroke="#c01530"/>',
  reihe: '<path d="M2 30h12M44 30h12M86 30h12"/><rect x="14" y="22" width="30" height="16"/><rect x="56" y="22" width="30" height="16"/>',
  parallel: '<path d="M2 30h16M82 30h16M18 14v32M82 14v32M18 14h16M66 14h16M18 46h16M66 46h16"/><rect x="34" y="7" width="32" height="14"/><rect x="34" y="39" width="32" height="14"/>',
  draht: '<path d="M8 22v16M92 22v16"/><path d="M8 26h84" stroke="#c01530"/><path d="M8 38h84v12H8zM22 38v5M36 38v5M50 38v5M64 38v5M78 38v5" stroke-width="2"/>',
  schieber: '<path d="M8 40h42" stroke="#c01530"/><path d="M50 40h42" stroke="#9aa2ab" stroke-width="2"/><path d="M42 12h16v14l-8 12-8-12z"/>',
  prop: '<path d="M14 6v44h78"/><path d="M14 50L88 10" stroke="#1746d1"/>',
};
