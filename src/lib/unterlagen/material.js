import { UNTERLAGEN } from './texte.js';

const passt = (niveau, eintrag) => (eintrag.ab || 1) <= niveau;

// Materialliste eines Versuchs. gruppen: Menge für die ganze Klasse statt für eine Gruppe
export function materialFuer(versuch, niveau, gruppen = null) {
  return UNTERLAGEN[versuch].material
    .filter(m => passt(niveau, m) && (gruppen || !m.klasse))
    .map(m => ({ ...m, anzahl: gruppen && !m.klasse ? m.anzahl * gruppen : m.anzahl }));
}

// Sicherheitshinweise als Textpaare
export const sicherheitFuer = (versuch, niveau) => UNTERLAGEN[versuch].sicherheit.filter(s => passt(niveau, s)).map(s => s.text || s);

// Zeilen einer Tabelle auf dem Arbeitsblatt
export const zeilenFuer = (tabelle, niveau) => tabelle.zeilen.filter(z => passt(niveau, z)).map(z => z.zeile || z);
