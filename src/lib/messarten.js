// Was sich zwischen den Messversuchen unterscheidet: Kennlinie (U einstellen, I messen) und Draht (Länge einstellen, R bestimmen).
// Alles andere teilen sich die Versuche: Tisch, Verkabeln, Zeichnen, Rechnen, Deuten und das Protokoll des echten Versuchs.
import { Kabelweg, Physik, TEXTE_DRAHT, TEXTE_KENNLINIE } from '../core/index.js';
import { ACHSEN, ANORDNUNG, BUCHSEN } from './kennlinie/konstanten.js';

const GROESSE_U = { id: 'U', kopf: 'U in V', stellen: 2 };
const GROESSE_I = { id: 'I', kopf: 'I in mA', stellen: 1 };

const kennlinie = (ab, anteile) => ({
  TEXTE: TEXTE_KENNLINIE, ACHSEN, BUCHSEN, TEILE: Physik.TEILE, anordnung: ANORDNUNG,
  bereich: { U: 15, I: 150 }, // Endausschlag der Messgeräte
  einstellung: { regler: 0 }, // am Tisch zu Beginn
  groessen: [GROESSE_U, GROESSE_I], // Spalten der Messreihe, die erste wird eingestellt
  x: 'U', y: 'I', toleranz: { x: 0.45, y: 6 }, // Achsen und erlaubte Abweichung beim Setzen der Punkte
  aufbereitet: w => w,
  pruefeReihe: Physik.pruefeReihe,
  naechster: werte => [0, 2, 4, 6, 8, 10, 12].find(u => !werte.some(w => Math.abs(w.U - u) <= 0.7)), // Vorschlag auf Niveau 1
  rechenwerte: werte => werte.filter(({ U }) => U >= ab), // darunter fallen Ablesefehler zu stark ins Gewicht
  rechnungsnamen: { k: 'Bei kleiner Spannung', g: 'Bei großer Spannung' },
  echt: {
    grenzen: { umax: 12, umaxMin: 4, umaxMax: 12, spielraum: 0.5, strom: 150 }, anteile,
    // Ampere statt Milliampere abgelesen oder Stromkreis offen: bleibt in der Tabelle, kommt aber nicht ins Diagramm
    auswertbar: ({ U, I }) => U < 2 || I >= 2,
  },
});

const LAENGEN = [20, 100]; // cm, so weit reicht der Schieber
const TEILE_DRAHT = Object.fromEntries(['netz', 'ampere', 'volt', 'halter', 'schalter'].map(t => [t, Physik.TEILE[t]]));
TEILE_DRAHT.halter = { ...TEILE_DRAHT.halter, name: 'Messdraht' };

const draht = {
  TEXTE: TEXTE_DRAHT, LAENGEN, TEILE: TEILE_DRAHT, anordnung: Kabelweg.draht(TEILE_DRAHT),
  ACHSEN: { l: 'Länge ℓ in cm', R: ACHSEN.R, U: ACHSEN.U, I: ACHSEN.I },
  BUCHSEN: { ...BUCHSEN, halter1: 'Messdraht links', halter2: 'Messdraht rechts' },
  bereich: { U: 3, I: 150 },
  einstellung: { regler: 50, laenge: 50 }, // 1,5 V
  groessen: [{ id: 'l', kopf: 'ℓ in cm', stellen: 0 }, GROESSE_U, GROESSE_I],
  x: 'l', y: 'R', toleranz: { x: 3.5, y: 0.04 }, // y: Anteil der ganzen Achse, sie richtet sich nach den Werten
  aufbereitet: w => ({ ...w, R: 1000 * w.U / w.I }),
  pruefeReihe: Physik.pruefeLaengen,
  // Echter Versuch: absteigend, denn beim langen Draht fließt der kleinste Strom
  naechster: (werte, absteigend) => (absteigend ? [100, 80, 60, 40, 20] : [20, 40, 60, 80, 100]).find(l => !werte.some(w => Math.abs(w.l - l) <= 5)),
  rechenwerte: werte => werte,
  rechnungsnamen: { k: 'Kurzer Draht', g: 'Langer Draht' },
  // Annahme: Konstantandraht 0,1 mm (62 Ω je Meter) bei 1,5 V. Mit dickerem Draht fließt mehr Strom, deshalb bis 1000 mA.
  echt: { grenzen: { umax: 1.5, umaxMin: 0.5, umaxMax: 3, spielraum: 0.2, strom: 1000, laenge: [5, 200] }, auswertbar: ({ U, I }) => U > 0 && I >= 2 },
};

/** Messart je Bauteil: R Widerstand, L Glühlampe, D Messdraht */
export const MESSARTEN = {
  R: kennlinie(3, [0, 1, 2, 3, 4, 5, 6].map(n => n / 6)), // anteile: empfohlene Spannungen als Anteil der Höchstspannung
  L: kennlinie(1, [0, 0.5, 1, 2, 4, 6, 8, 10, 12].map(n => n / 12)),
  D: draht,
};
export const messartZu = versuch => MESSARTEN[(TEXTE_KENNLINIE.versuche[versuch] || TEXTE_DRAHT.versuche[versuch]).teil];

/** Höchster Wert der R-Achse: der nächste glatte Wert über dem größten Messwert */
export function achsenende(groesster) {
  const stufe = 10 ** Math.floor(Math.log10(Math.max(1, groesster)));
  return [1, 2, 4, 5, 8, 10].map(f => f * stufe).find(ende => ende >= groesster * 1.03) || 20 * stufe;
}
