export const VERSUCHE = [
  { id: 'stromkreis', klasse: 7, starter: 'stromkreis', titel: 'Stromkreise', thema: 'Wann leuchtet die Lampe? Leiter und Isolatoren, Reihen- und Parallelschaltung',
    bild: '<path d="M154 25H60v80h82M166 25h94v80h-82M154 8v34"/><path d="M166 16v18" stroke-width="9"/><circle cx="160" cy="105" r="18" fill="#ffc400"/><path d="M148 93l24 24m0-24l-24 24"/>' },
  { id: 'schalter', klasse: 7, starter: 'stromkreis', titel: 'Schaltungen mit zwei Schaltern', thema: 'Maschine, Klingel, Treppenlicht: UND, ODER und Wechselschaltung',
    bild: '<path d="M30 65h40M250 65h40M70 65V30h60M70 65v35h60M185 30h65v70h-65M130 30l50-18M130 100l50-18"/><circle cx="70" cy="65" r="6" fill="#141a2e"/><circle cx="250" cy="65" r="6" fill="#141a2e"/>' },
  { id: 'kennlinie', klasse: 9, starter: 'kennlinie', titel: 'U-I-Kennlinie', digital: true, thema: 'Spannung und Stromstärke bei Widerstand und Glühlampe messen',
    bild: '<path d="M40 8v110h250"/><path d="M40 118L275 22" stroke="#1746d1"/><path d="M40 118C70 50 160 35 275 18" stroke="#c01530"/>' },
];

export function begonnen(id) {
  try { const n = Math.round(+JSON.parse(localStorage.getItem(`physiklabor-${id}-1`)).schritt); return n > 1 && n < 20 ? n : 0; } catch { return 0; }
}

export function versuchZu(id) {
  return VERSUCHE.find(v => v.id === id) || null;
}
