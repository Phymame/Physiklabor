// Versuche aus dem Baukasten. Jeder Versuch ist ein Ordner in ./versuche/<id>/ mit kopf.js (fürs Menü, immer geladen)
// und index.js (alles andere, geladen erst beim Öffnen). Anleitung: docs/baukasten.md
import { MAPPE } from '../lib/nachweis/mappe.js';
import { UNTERLAGEN } from '../lib/unterlagen/texte.js';

const KOEPFE = import.meta.glob('./versuche/*/kopf.js', { eager: true, import: 'default' });
const INHALTE = import.meta.glob('./versuche/*/index.js', { import: 'default' });

export const BAUKASTEN = Object.values(KOEPFE).map(kopf => ({ ...kopf, art: 'baukasten' })).sort((a, b) => a.nr - b.nr);

const geladen = {};
export const definitionZu = id => geladen[id];

/** Lädt die Beschreibung eines Versuchs. Danach liefert definitionZu(id) sie sofort. */
export async function ladeVersuch(id) {
  if (geladen[id] || !BAUKASTEN.some(v => v.id === id)) return;
  const def = await INHALTE[`./versuche/${id}/index.js`]();
  MAPPE[id] = def.mappe;
  UNTERLAGEN[id] = { ...def.unterlagen, aufbauten: def.unterlagen.aufbauten.map((a, i) => ({ aufgabe: `aufbau${i || ''}`, ...a })) };
  geladen[id] = def;
}
