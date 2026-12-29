import { TEXTE_STROMKREIS } from './core/index.js';
import { BAUKASTEN } from './baukasten/register.js';
import { SCHRITTE } from './lib/kennlinie/konstanten.js';

// Neuer Versuch: hier eintragen. Das Menü sortiert nach Klasse und gruppiert nach Thema.
// art: Bausteine aus src/components/<art>/index.js
// Neue Versuche kommen als Ordner in src/baukasten/versuche/ dazu, siehe docs/baukasten.md.
const EINZELN = [
  { id: 'einfach', klasse: 7, thema: 'E-Lehre', art: 'stromkreis', titel: 'Einfacher Stromkreis', text: 'Wann leuchtet die Lampe? Mit Sicherheit und Schaltzeichen',
    bild: '<path d="M154 25H60v80h82M166 25h94v80h-82M154 8v34"/><path d="M166 16v18" stroke-width="9"/><circle cx="160" cy="105" r="18" fill="#ffc400"/><path d="M148 93l24 24m0-24l-24 24"/>' },
  { id: 'leiter', klasse: 7, thema: 'E-Lehre', art: 'stromkreis', titel: 'Leiter und Isolatoren', text: 'Gegenstände und verschlossene Kisten testen',
    bild: '<path d="M20 65h50M250 65h50"/><path d="M70 45v40M250 45v40" stroke-width="8"/><path d="M86 50v30" stroke="#6d757e" stroke-width="9"/><path d="M88 58h118l28 7-28 7H88z" fill="#9aa2ab" stroke="#6d757e" stroke-width="3"/>' },
  { id: 'lampen', klasse: 7, thema: 'E-Lehre', art: 'stromkreis', titel: 'Reihen- und Parallelschaltung', text: 'Zwei Lampen: Wie hell? Was passiert, wenn eine fehlt?',
    bild: '<path d="M10 65h24M66 65h28M126 65h24"/><circle cx="50" cy="65" r="16" fill="#ffc400"/><path d="M39 54l22 22m0-22l-22 22"/><circle cx="110" cy="65" r="16" fill="#ffc400"/><path d="M99 54l22 22m0-22l-22 22"/><path d="M176 65h24M286 65h24M200 30v70M286 30v70M200 30h27M259 30h27M200 100h27M259 100h27"/><circle cx="243" cy="30" r="16" fill="#ffc400"/><path d="M232 19l22 22m0-22l-22 22"/><circle cx="243" cy="100" r="16" fill="#ffc400"/><path d="M232 89l22 22m0-22l-22 22"/>' },
  { id: 'undoder', klasse: 7, thema: 'E-Lehre', art: 'stromkreis', titel: 'UND- und ODER-Schaltung', text: 'Sichere Maschine und Klingel an zwei Türen',
    bild: '<path d="M30 65h40M250 65h40M70 65V30h60M70 65v35h60M185 30h65v70h-65M130 30l50-18M130 100l50-18"/><circle cx="70" cy="65" r="6" fill="#141a2e"/><circle cx="250" cy="65" r="6" fill="#141a2e"/>' },
  { id: 'wechselschaltung', klasse: 7, thema: 'E-Lehre', art: 'stromkreis', titel: 'Wechselschaltung', text: 'Zusatzversuch: Treppenlicht von oben und unten schalten',
    bild: '<path d="M20 65h50l48-29M202 36l48 29h50M122 35h76M122 95h76"/><circle cx="70" cy="65" r="6" fill="#141a2e"/><circle cx="250" cy="65" r="6" fill="#141a2e"/>' },
  { id: 'drahtlaenge', klasse: 9, thema: 'E-Lehre', art: 'draht', titel: 'Widerstand und Drahtlänge', digital: true, text: 'Draht verlängern, Widerstand bestimmen, Diagramm zeichnen',
    bild: '<path d="M20 30v36M300 30v36"/><path d="M20 48h170" stroke="#c01530"/><path d="M190 48h110" stroke="#9aa2ab"/><path d="M182 14h16v22l-8 12-8-12z" fill="#1746d1"/><path d="M20 74h280v34H20z" fill="#ffd84d"/><path d="M48 74v14M76 74v14M104 74v14M132 74v14M160 74v20M188 74v14M216 74v14M244 74v14M272 74v14" stroke-width="3"/>' },
  { id: 'kennlinie-widerstand', klasse: 9, thema: 'E-Lehre', art: 'kennlinie', titel: 'Kennlinie eines Widerstands', digital: true, text: 'Spannung und Stromstärke messen, Diagramm zeichnen, R berechnen',
    bild: '<path d="M40 8v110h250"/><path d="M40 118L275 22" stroke="#1746d1"/>' },
  { id: 'kennlinie-lampe', klasse: 9, thema: 'E-Lehre', art: 'kennlinie', titel: 'Kennlinie einer Glühlampe', digital: true, text: 'Messen und mit der Geraden des Widerstands vergleichen',
    bild: '<path d="M40 8v110h250"/><path d="M40 118L275 22" stroke="#1746d1" stroke-dasharray="12 9"/><path d="M40 118C70 50 160 35 275 18" stroke="#c01530"/>' },
];

// Themen in der Reihenfolge des Lehrplans
const THEMEN = ['E-Lehre', 'Optik', 'Wärme', 'Magnetismus', 'Elektromagnetismus', 'Energie', 'Radioaktivität', 'Bewegung', 'Kraft und Arbeit'];
export const VERSUCHE = [...EINZELN, ...BAUKASTEN];

// Worum es in einer Klassenstufe geht, für die Klassenauswahl
const INHALT = { 7: 'zu Strom, Licht, Wärme und Magneten', 8: 'zu Optik und Elektromagnetismus', 9: 'zu Widerstand, Leistung und Energie', 10: 'zu Strahlung, Bewegung und Kräften' };

export const KLASSEN = [...new Set(VERSUCHE.map(v => v.klasse))].sort((a, b) => a - b).map(klasse => {
  const versuche = VERSUCHE.filter(v => v.klasse === klasse);
  const themen = [...new Set(versuche.map(v => v.thema))].sort((a, b) => THEMEN.indexOf(a) - THEMEN.indexOf(b)).map(name => ({ name, versuche: versuche.filter(v => v.thema === name) }));
  const text = `${versuche.length} ${versuche.length === 1 ? 'Versuch' : 'Versuche'} ${INHALT[klasse] || ''}`.trim();
  return { klasse, id: `klasse-${klasse}`, text, themen };
});
export const klasseZu = id => KLASSEN.find(k => k.id === id) || null;

export const istMessung = versuch => versuch.art !== 'stromkreis' && versuch.art !== 'baukasten'; // Messwerte statt Beobachtungen
export const versuchZu = id => VERSUCHE.find(v => v.id === id) || null;

export const schrittzahl = ({ id, art, schritte }) => schritte || (art === 'stromkreis' ? TEXTE_STROMKREIS.versuche[id].schritte : SCHRITTE).length;

// Schritt, bis zu dem auf diesem Gerät gearbeitet wurde (0: noch nicht begonnen)
export function begonnen(id) {
  try {
    const schritt = Math.round(+JSON.parse(localStorage.getItem(`physiklabor-${id}-1`)).schritt);
    return schritt > 1 && schritt < 20 ? schritt : 0;
  } catch {
    return 0;
  }
}
