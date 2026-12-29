import { NIVEAUS } from '../niveaus.js';

export const HOECHSTENS = 40; // Sätze je Niveau
export const ZETTEL = [
  { id: 'aufbau', name: 'Material und Aufbau' },
  { id: 'blatt', name: 'Arbeitsblatt' },
  { id: 'protokoll', name: 'Protokoll mit Sicherheit und Fragen' },
];

export const neueAuswahl = einfach => ({
  anzahl: { 1: 1, 2: 1, 3: 1 }, einfach: { 1: einfach, 2: einfach, 3: einfach },
  zettel: { aufbau: true, blatt: true, protokoll: true }, lehrkraft: true,
});

export const anzahlAus = (wert, bisher = 0) => (Number.isFinite(parseInt(wert, 10)) ? Math.max(0, Math.min(HOECHSTENS, parseInt(wert, 10))) : bisher);

/** Alle Zettel in Druckreihenfolge: Lehrkraft, dann je Niveau vollständige Sätze, damit man sie nicht sortieren muss */
export function stapelAus({ anzahl, einfach, zettel, lehrkraft }) {
  const arten = ZETTEL.filter(z => zettel[z.id]).map(z => z.id);
  const saetze = NIVEAUS.flatMap(({ wert }) => Array.from({ length: anzahl[wert] }, () => arten.map(art => ({ art, niveau: wert, einfach: einfach[wert] }))).flat());
  const hoechstes = Math.max(1, ...NIVEAUS.map(n => n.wert).filter(n => anzahl[n])); // dessen Material enthält das der anderen
  return [...(lehrkraft ? [{ art: 'lehrkraft', niveau: hoechstes, einfach: false }] : []), ...saetze];
}
