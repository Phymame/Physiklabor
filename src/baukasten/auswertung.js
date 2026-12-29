import { erlaubt } from './rechnen.js';
import { TEXTE } from './texte.js';

/** Bedienen beim Zeichnen, Rechnen und Deuten, gleich in Simulation und echtem Versuch */
export function useAuswertung({ basis: { S, ui, t, sage }, pruefstand, deuten }) {
  function setzeAchse(achse, groesse) {
    S.achsen[achse] = groesse;
    if (!S.achsen.x || !S.achsen.y) return;
    S.achsen.versuche++;
    sage('achsen', ...(pruefstand.achsenOk() ? ['gut', t(TEXTE.achsenOk)] : ['fehler', t(TEXTE.achsenNein)]));
  }
  function setzePunkt(rechts, oben) {
    const ziel = pruefstand.naechsterPunkt();
    if (!ziel) return;
    const { x, y } = pruefstand.diagramm, achsen = pruefstand.achsen();
    const passt = Math.abs(rechts - ziel[x]) <= achsen.rechts.ende * 0.03 && Math.abs(oben - ziel[y]) <= achsen.oben.ende * 0.04;
    if (passt) S.punkte++;
    else S.punktfehler++;
    sage('punkt', ...(passt ? ['gut', t(TEXTE.punktOk)] : ['fehler', t(TEXTE.punktNein)]));
  }
  const rechne = (id, text) => { S.rechnung[id] = { text, geprueft: false }; };
  function pruefeRechnungen() {
    S.rechnung.versuche = (S.rechnung.versuche || 0) + 1;
    const meldung = {};
    for (const r of pruefstand.rechnungen()) {
      S.rechnung[r.id] = { text: '', ...S.rechnung[r.id], geprueft: true };
      const ergebnis = pruefstand.rechnungStatus(r);
      meldung[`r${r.id}`] = ergebnis === 'ok' ? ['gut', t(TEXTE.rechnungOk)] : ['fehler', t(ergebnis === 'leer' ? TEXTE.leer : ergebnis === 'falsch' ? TEXTE.rechnungFalsch : ergebnis)];
    }
    ui.meldung = meldung;
  }
  function deute(frage, wert) {
    S.deuten[frage] = wert;
    S.deuten.geprueft = false;
    delete ui.meldung[frage];
  }
  function pruefeDeutung() {
    S.deuten.versuche = (S.deuten.versuche || 0) + 1;
    S.deuten.geprueft = true;
    ui.meldung = Object.fromEntries(deuten.map(f => [f.id, S.deuten[f.id] === f.r ? ['gut', t(TEXTE.richtig)] : ['fehler', t(f.t)]]));
  }
  return { setzeAchse, setzePunkt, rechne, pruefeRechnungen, deute, pruefeDeutung };
}
export const passtAblesung = (toleranz, wert, soll) => Math.abs(wert - soll) <= erlaubt(toleranz, soll);
