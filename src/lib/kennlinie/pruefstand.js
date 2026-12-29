import { Physik } from '../../core/index.js';
import { zahlAus } from '../anzeige.js';
import { MESSARTEN } from '../messarten.js';
import { FEHLERKURZ } from './konstanten.js';

/** Prüft, was im Stand S erledigt ist. teil: R, L oder D, fragen: Auswahlfragen zum Deuten */
export function erstellePruefstand(S, teil, fragen) {
  const { x, y, aufbereitet, pruefeReihe, naechster, rechenwerte, rechnungsnamen } = MESSARTEN[teil];

  // Messen
  const werte = () => S.werte[teil];
  const guteWerte = () => werte().filter(w => w.ok).map(aufbereitet).sort((a, b) => a[x] - b[x]);
  const messreihe = () => pruefeReihe(werte());
  const naechsterWert = () => naechster(werte().filter(w => w.ok));

  // Zeichnen: auf Niveau 1 und 2 genügen drei Punkte, den Rest ergänzt die App
  const punkteSoll = () => (S.niveau === 3 ? guteWerte().length : Math.min(3, guteWerte().length));
  const achsenOk = () => S.achsen.x === x && S.achsen.y === y;
  const gezeichnet = () => guteWerte().length > 0 && S.punkte[teil] >= punkteSoll();
  const naechsterPunkt = () => (achsenOk() && !gezeichnet() ? guteWerte()[S.punkte[teil]] : undefined);

  // Rechnen: zwei Werte vom Anfang und vom Ende der Messreihe
  function rechnungen() {
    const w = rechenwerte(guteWerte());
    if (w.length < 2) return [];
    return [{ id: 'k', name: rechnungsnamen.k, wert: w[0] }, { id: 'g', name: rechnungsnamen.g, wert: w[w.length - 1] }];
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
      ...(teil === 'D' ? [{ name: 'Fairer Vergleich', ok: messreihe().fair, info: messreihe().fair ? 'nur die Länge verändert, die Spannung blieb gleich' : 'die Spannung war nicht immer gleich' }] : []),
      { name: 'Auswerten', ok: fertig('auswerten'), info: `Punkte daneben gesetzt: ${S.punktfehler}, Rechnung geprüft: ${S.rechnung.versuche || 0} Mal, ${hilfen(4)}` },
      { name: 'Deuten', ok: gedeutet(), info: `Auswahlfragen geprüft: ${S.deuten.versuche || 0} Mal` },
    ];
  }

  return { werte, guteWerte, messreihe, naechsterWert, punkteSoll, achsenOk, gezeichnet, naechsterPunkt, rechnungen, rechnungStatus, gerechnet, gedeutet, fertig, pruefliste };
}
