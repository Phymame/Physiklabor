// Der Kern (Berechnung, Texte, Kabelwege, 3D-Tisch) kommt ohne Vue aus und läuft auch in den Node-Tests.
// Hier wird er einmal geladen und benannt weitergegeben. Die Reihenfolge der Importe ist wichtig.
import './physik.js';
import './kabelweg.js';
import './stromkreis-physik.js';
import './kennlinie-texte.js';
import './draht-texte.js';
import './stromkreis-texte.js';
import './szene.js';

export const { Physik, Kabelweg, Stromkreis, KABELFARBEN, baueSzene } = window;
export const TEXTE_KENNLINIE = window.TEXTE;
export const TEXTE_DRAHT = window.TEXTE_DRAHT;
export const TEXTE_STROMKREIS = window.TEXTE7;
