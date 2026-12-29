import { komma, zahlAus } from '../anzeige.js';
import { erstellePruefstand } from '../kennlinie/pruefstand.js';
import { MESSARTEN } from '../messarten.js';

export const PFLICHT = 7; // verschiedene Messwerte
const TOLERANZ = { R: 0.1, L: 0.2, D: 0.15 };
const AB = 1; // V, darunter ist der Ablesefehler zu groß für einen Vergleich

export function median(zahlen) {
  const z = [...zahlen].sort((a, b) => a - b), m = z.length >> 1;
  return z.length % 2 ? z[m] : (z[m - 1] + z[m]) / 2;
}
/** Widerstand in Ohm aus einer ganzen Messreihe, unempfindlich gegen einzelne Ausreißer */
export function widerstandAus(werte) {
  const w = werte.filter(({ U, I }) => U >= AB && I > 0);
  return w.length ? median(w.map(({ U, I }) => 1000 * U / I)) : null;
}

/**
 * Messwerte, die nicht zu den übrigen passen. Verglichen wird nur mit der eigenen Messreihe, nie mit einem Sollwert.
 * Widerstand: U : I ist überall gleich. Draht: U : I geteilt durch die Länge ist überall gleich. Glühlampe: I wächst wie eine Potenz von U, die Hochzahl kommt aus den Messwerten.
 */
export function auffaelligeWerte(teil, werte) {
  const { auswertbar } = MESSARTEN[teil].echt;
  if (teil === 'D') {
    const gut = werte.filter(auswertbar), jeCm = w => w.U / w.I / w.l, m = gut.length >= 3 ? median(gut.map(jeCm)) : 0;
    return werte.filter(w => !auswertbar(w) || (m && Math.abs(jeCm(w) / m - 1) > TOLERANZ.D));
  }
  const brauchbar = werte.filter(w => w.U >= AB && w.I > 0 && auswertbar(w));
  let erwartet = null;
  if (brauchbar.length >= 4) {
    if (teil === 'R') {
      const R = widerstandAus(brauchbar);
      erwartet = U => 1000 * U / R;
    } else {
      const steigungen = brauchbar.flatMap((a, i) => brauchbar.slice(i + 1).filter(b => Math.abs(a.U - b.U) > 0.4).map(b => Math.log(a.I / b.I) / Math.log(a.U / b.U)));
      if (steigungen.length) {
        const n = median(steigungen), k = median(brauchbar.map(w => Math.log(w.I) - n * Math.log(w.U)));
        erwartet = U => Math.exp(k + n * Math.log(U));
      }
    }
  }
  return werte.filter(w => !auswertbar(w) || (erwartet && brauchbar.includes(w) && Math.abs(w.I / erwartet(w.U) - 1) > TOLERANZ[teil]));
}

/** Prüfungen für die echte Messung. Zeichnen, Rechnen und Deuten prüft der Prüfstand der Simulation. */
export function erstelleMesspruefstand(S, teil, fragen) {
  const kern = erstellePruefstand(S, teil, fragen);
  const { werte, gezeichnet, gerechnet, gedeutet } = kern;
  const { grenzen, anteile } = MESSARTEN[teil].echt;
  const mitLaenge = teil === 'D';

  function messreihe() {
    if (mitLaenge) {
      const r = kern.messreihe();
      return { anzahl: r.anzahl, bis: r.bis, fair: r.fair, ok: r.ok, ziele: [[r.genug, `5 verschiedene Längen (${r.anzahl})`], [r.unten, 'Länge bis 30 cm'], [r.oben, 'Länge ab 90 cm'], [r.luecken, 'Keine Lücke über 30 cm'], [r.fair, 'Spannung immer gleich']] };
    }
    const { umax } = S, u = werte().map(w => w.U).sort((a, b) => a - b);
    const versch = u.filter((x, i) => !i || x - u[i - 1] > 0.02 * umax);
    const luecke = Math.max(0, ...versch.slice(1).map((x, i) => x - versch[i]));
    const grenzen = { unten: 0.2 * umax, oben: 0.85 * umax, luecke: 0.27 * umax };
    const ziele = [
      [versch.length >= PFLICHT, `${PFLICHT} verschiedene Werte (${versch.length})`],
      [versch.length > 0 && versch[0] <= grenzen.unten, `Wert bis ${komma(grenzen.unten)} V`],
      [versch.length > 0 && versch.at(-1) >= grenzen.oben, `Wert ab ${komma(grenzen.oben)} V`],
      [versch.length > 1 && luecke <= grenzen.luecke, `Keine Lücke über ${komma(grenzen.luecke)} V`],
    ];
    return { anzahl: versch.length, bis: versch.at(-1) || 0, ziele, ok: ziele.every(([ok]) => ok) };
  }
  const naechsterWert = () => (mitLaenge ? MESSARTEN.D.naechster(werte().filter(w => w.ok), true) : naechsteSpannung());
  const naechsteSpannung = () => anteile.map(a => a * S.umax).find((u, i, alle) => {
    const abstand = Math.min(...alle.filter(x => x !== u).map(x => Math.abs(x - u)));
    return !werte().some(w => Math.abs(w.U - u) <= abstand * 0.4);
  });
  const auffaellig = () => auffaelligeWerte(teil, werte());
  const auffaelligBei = () => auffaellig().map(w => (mitLaenge ? `${w.l} cm` : `${komma(w.U)} V`)).join(', ');

  /** Grund, warum ein Messwert nicht eingetragen wird, oder '' */
  function unmoeglich({ l, U, I }) {
    if (!Number.isFinite(U) || !Number.isFinite(I) || (mitLaenge && !Number.isFinite(l))) return 'zahl';
    if (U < 0 || I < 0) return 'negativ';
    if (U > S.umax + grenzen.spielraum) return 'spannung';
    if (mitLaenge && (l < grenzen.laenge[0] || l > grenzen.laenge[1])) return 'laenge';
    return I > grenzen.strom ? 'strom' : '';
  }
  // Gemessener Widerstand zum Vergleich mit der Lampe
  function vergleichR() {
    const R = zahlAus(S.vergleich);
    return R >= 30 && R <= 2000 ? R : null;
  }

  function pruefliste() {
    const reihe = messreihe();
    return [
      { name: 'Sicherheit', ok: S.gelesen, info: S.gelesen ? 'Hinweise gelesen' : 'nicht bestätigt' },
      { name: 'Vermuten', ok: !!S.vermutung[teil], info: S.vermutung[teil] ? 'Vermutung aufgestellt' : 'keine Vermutung' },
      { name: 'Aufbauen', ok: S.gesehen, info: S.gesehen ? `Aufbau und Höchstspannung ${komma(S.umax)} V von der Lehrkraft gesehen (Angabe der Gruppe)` : 'Aufbau nicht bestätigt' },
      { name: 'Messen', ok: reihe.ok, info: `${reihe.anzahl} verschiedene ${mitLaenge ? `Längen bis ${reihe.bis} cm` : `Werte bis ${komma(reihe.bis)} V`}, ${auffaellig().length ? `auffällig bei ${auffaelligBei()}` : 'keine auffälligen Werte'}` },
      ...(mitLaenge ? [{ name: 'Fairer Vergleich', ok: reihe.fair, info: reihe.fair ? 'nur die Länge verändert, die Spannung blieb gleich' : 'die Spannung war nicht immer gleich' }] : []),
      { name: 'Auswerten', ok: gezeichnet() && gerechnet(), info: `Punkte daneben gesetzt: ${S.punktfehler}, Rechnung geprüft: ${S.rechnung.versuche || 0} Mal` },
      { name: 'Deuten', ok: gedeutet(), info: `Auswahlfragen geprüft: ${S.deuten.versuche || 0} Mal` },
    ];
  }

  return { ...kern, messreihe, naechsterWert, auffaellig, auffaelligBei, unmoeglich, vergleichR, pruefliste };
}
