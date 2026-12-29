import { ganzzahl, liste } from '../eingaben.js';

export const ZEICHENFLAECHE = { breite: 560, hoehe: 260, striche: 200, zahlen: 800 };

/** Geladene Zeichnung: nur Folgen ganzer Zahlen innerhalb der Fläche */
export const zeichnungAus = wert => liste(wert)
  .filter(s => Array.isArray(s) && s.length >= 4 && s.length <= ZEICHENFLAECHE.zahlen + 2 && s.length % 2 === 0 && s.every(Number.isFinite))
  .map(s => s.map((zahl, i) => ganzzahl(zahl, 0, i % 2 ? ZEICHENFLAECHE.hoehe : ZEICHENFLAECHE.breite)));
