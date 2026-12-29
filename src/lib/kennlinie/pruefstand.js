import { Physik } from '../../core/index.js';
import { zahlAus } from '../anzeige.js';
import { FEHLERKURZ } from './konstanten.js';

const ZIELWERTE = [0, 2, 4, 6, 8, 10, 12]; // empfohlene Spannungen auf Niveau 1
const AB_SPANNUNG = { R: 3, L: 1 }; // darunter fallen Ablesefehler beim Rechnen zu stark ins Gewicht

/** Prüft, was im Stand S erledigt ist. teil: R oder L, fragen: Auswahlfragen zum Deuten */
export function erstellePruefstand(S, teil, fragen) {
  // Messen
  const werte = () => S.werte[teil];
  const guteWerte = () => werte().filter(w => w.ok).sort((a, b) => a.U - b.U);
  const messreihe = () => Physik.pruefeReihe(werte());
  const naechsteSpannung = () => ZIELWERTE.find(u => !werte().some(w => w.ok && Math.abs(w.U - u) <= 0.7));

  // Zeichnen: auf Niveau 1 und 2 genügen drei Punkte, den Rest ergänzt die App
  const punkteSoll = () => (S.niveau === 3 ? guteWerte().length : Math.min(3, guteWerte().length));
  const achsenOk = () => S.achsen.x === 'U' && S.achsen.y === 'I';
  const gezeichnet = () => guteWerte().length > 0 && S.punkte[teil] >= punkteSoll();
  const naechsterPunkt = () => (achsenOk() && !gezeichnet() ? guteWerte()[S.punkte[teil]] : undefined);

  // Rechnen: einmal bei kleiner und einmal bei großer Spannung
  function rechnungen() {
    const w = guteWerte().filter(({ U }) => U >= AB_SPANNUNG[teil]);
    if (w.length < 2) return [];
    return [{ id: 'k', name: 'Bei kleiner Spannung', wert: w[0] }, { id: 'g', name: 'Bei großer Spannung', wert: w[w.length - 1] }];
  }
  function rechnungStatus({ id, wert }) {
    const text = S.rechnung[id]?.text;
    return text ? Physik.pruefeR(zahlAus(text), wert.U, wert.I) : 'leer';
  }
  const gerechnet = () => rechnungen().length === 2 && rechnungen().every(r => S.rechnung[r.id]?.geprueft && rechnungStatus(r) === 'ok');

  const gedeutet = () => !!S.deuten.geprueft && fragen.every(f => S.deuten[f.id] === f.r);

  const FERTIG = {
    vermuten: () => !!S.vermutung[teil],
    aufbauen: () => S.aufbau.ok,
    messen: () => messreihe().ok,
    auswerten: () => gezeichnet() && gerechnet(),
    deuten: () => gedeutet() && S.text.trim().length > 15,
    nachweis: () => false,
  };
  const fertig = art => FERTIG[art]();

  function pruefliste() {
    const hilfen = schritt => `${S.hilfen[schritt] || 0} Hilfen`;
    const fehler = [...new Set(S.aufbau.fehler)].map(f => FEHLERKURZ[f]).join(', ');
    return [
      { name: 'Vermuten', ok: fertig('vermuten'), info: 'Vermutung aufgestellt' },
      { name: 'Aufbauen', ok: fertig('aufbauen'), info: `${S.aufbau.versuche} Mal geprüft, ${hilfen(2)}${fehler && `, Fehler unterwegs: ${fehler}`}` },
      { name: 'Messen', ok: fertig('messen'), info: `${messreihe().anzahl} verschiedene Werte, ${S.ablesefehler} falsche Ablesungen, ${hilfen(3)}${S.digitalGenutzt ? ', Digitalanzeige genutzt' : ''}` },
      { name: 'Auswerten', ok: fertig('auswerten'), info: `Punkte daneben gesetzt: ${S.punktfehler}, Rechnung geprüft: ${S.rechnung.versuche || 0} Mal, ${hilfen(4)}` },
      { name: 'Deuten', ok: gedeutet(), info: `Auswahlfragen geprüft: ${S.deuten.versuche || 0} Mal` },
    ];
  }

  return { werte, guteWerte, messreihe, naechsteSpannung, punkteSoll, achsenOk, gezeichnet, naechsterPunkt, rechnungen, rechnungStatus, gerechnet, gedeutet, fertig, pruefliste };
}
