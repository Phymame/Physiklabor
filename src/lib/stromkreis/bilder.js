// Kleine Zeichnungen als SVG-Inhalt. Proben und Dinge: 120 x 60, Wörterliste: 100 x 60
export const STOFFBILDER = {
  kupfer: '<path d="M4 30h24c0-26 12-26 12 0s-8 14-6 0 14-26 16 0-8 14-6 0 14-26 16 0-8 14-6 0 14-26 16 0h26" stroke="#c8682e" stroke-width="5"/>',
  eisen: '<path d="M10 16v28" stroke="#6d757e" stroke-width="7"/><path d="M12 24h78l24 6-24 6H12z" fill="#9aa2ab" stroke="#6d757e" stroke-width="2"/>',
  alu: '<path d="M8 14l18-4 20 5 22-6 20 6 24-4-3 18 4 18-22 3-20-4-24 5-18-5-20 3 3-17z" fill="#dfe5ec" stroke="#8b95a1" stroke-width="2"/><path d="M26 10l8 20-10 16M46 15l-12 15 14 19M68 9l-6 22 10 14M88 15l-26 16 28 17M108 29H90" stroke="#a9b2bd" stroke-width="2"/>',
  holz: '<rect x="8" y="20" width="98" height="20" rx="3" fill="#c08a4e" stroke="#7d5229" stroke-width="2"/><path d="M14 26c30-5 50 6 86 0M14 34c26 4 56-5 86 0" stroke="#8a5a2b" stroke-width="2"/><ellipse cx="107" cy="30" rx="5" ry="10" fill="#e0b67c" stroke="#7d5229" stroke-width="2"/>',
  kunststoff: '<rect x="4" y="16" width="112" height="28" rx="2" fill="#ffd84d" stroke="#141a2e" stroke-width="2"/><path d="M12 16v14M22 16v8M32 16v8M42 16v14M52 16v8M62 16v8M72 16v14M82 16v8M92 16v8M102 16v14" stroke="#141a2e" stroke-width="2"/>',
  glas: '<rect x="6" y="20" width="108" height="20" rx="4" fill="#c9ecf6" stroke="#5fb5cf" stroke-width="3"/><path d="M14 26h86" stroke="#fff" stroke-width="4"/>',
  graphit: '<path d="M32 18h56v24H32z" fill="#f2b705" stroke="#141a2e" stroke-width="2"/><path d="M32 18L14 27v6l18 9zM88 18l18 9v6l-18 9z" fill="#e0b67c" stroke="#141a2e" stroke-width="2"/><path d="M2 30h12M106 30h12" stroke="#2e3136" stroke-width="6"/>',
};

// Inhalt der Kisten
export const DINGBILDER = {
  schluessel: '<circle cx="44" cy="16" r="8" stroke="#b58a22" stroke-width="5"/><path d="M52 16h28v7m-9-7v6" stroke="#b58a22" stroke-width="5"/>',
  muenze: '<circle cx="60" cy="16" r="13" fill="#d9b04a" stroke="#8a6a1c" stroke-width="2"/><circle cx="60" cy="16" r="8" fill="#c9ced6" stroke="#8a6a1c" stroke-width="1"/>',
  radiergummi: '<path d="M40 8h22v16H40z" fill="#e2566a" stroke="none"/><path d="M62 8h18v16H62z" fill="#3f6fd1" stroke="none"/>',
  korken: '<path d="M44 6h32l-3 20H47z" fill="#c79a68" stroke="#8a6238" stroke-width="2"/><path d="M52 12h3m8 4h3m-12 5h3" stroke="#8a6238" stroke-width="2"/>',
};

export const WORTBILDER = {
  kreis: '<rect x="16" y="12" width="68" height="36"/><circle cx="50" cy="48" r="8" fill="#ffc400"/>',
  leiter: '<path d="M4 30h92" stroke="#c06a35" stroke-width="10"/><path d="M30 12h36m-9-7 9 7-9 7"/>',
  isolator: '<path d="M4 30h92" stroke="#35a07a" stroke-width="10"/><path d="M42 5l16 14m0-14L42 19" stroke="#c01530"/>',
  reihe: '<path d="M2 30h16M38 30h24M82 30h16"/><circle cx="28" cy="30" r="10"/><circle cx="72" cy="30" r="10"/>',
  parallel: '<path d="M2 30h16M82 30h16M18 14v32M82 14v32M18 14h22M60 14h22M18 46h22M60 46h22"/><circle cx="50" cy="14" r="10"/><circle cx="50" cy="46" r="10"/>',
  knoten: '<path d="M6 30h40M46 30l34-20M46 30l34 20"/><circle cx="46" cy="30" r="6" fill="#141a2e"/>',
  kurz: '<path d="M20 50V20h60v30" stroke="#c01530" stroke-width="5"/><g font-size="18" text-anchor="middle" fill="#141a2e" stroke="none"><text x="20" y="14">+</text><text x="80" y="14">–</text></g>',
};
