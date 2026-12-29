import { MESSARTEN, achsenende } from '../lib/messarten.js';

/** Zeichnen, Rechnen und Deuten einer Messreihe. Simulation und echter Versuch werten gleich aus. */
export function useAuswertung({ basis: { S, ui, t, sage }, pruefstand, teil, fragen }) {
  const { TEXTE, x, y, toleranz } = MESSARTEN[teil];
  // Höchster Wert nach oben, beim Draht passend zu den eigenen Werten
  const obenEnde = () => (teil === 'D' ? achsenende(Math.max(0, ...pruefstand.guteWerte().map(w => w.R))) : 150);

  function setzeAchse(achse, groesse) {
    S.achsen[achse] = groesse;
    if (!S.achsen.x || !S.achsen.y) return;
    S.achsen.versuche++;
    if (pruefstand.achsenOk()) sage('achsen', 'gut', t(TEXTE.meldung.achsenOk));
    else sage('achsen', 'fehler', t(TEXTE.meldung.achsenNein));
  }
  function setzePunkt(rechts, oben) {
    const ziel = pruefstand.naechsterPunkt();
    if (!ziel) return;
    const passtX = Math.abs(rechts - ziel[x]) <= toleranz.x;
    const passtY = Math.abs(oben - ziel[y]) <= toleranz.y * (teil === 'D' ? obenEnde() : 1);
    if (passtX && passtY) {
      S.punkte[teil]++;
      sage('punkt', 'gut', t(TEXTE.meldung.punktOk));
    } else {
      S.punktfehler++;
      sage('punkt', 'fehler', t(TEXTE.meldung[passtX ? 'punktU' : passtY ? 'punktI' : 'punktNein']));
    }
  }
  function rechne(id, text) {
    S.rechnung[id] = { text, geprueft: false };
  }
  function pruefeRechnungen() {
    S.rechnung.versuche = (S.rechnung.versuche || 0) + 1;
    const meldung = {};
    for (const r of pruefstand.rechnungen()) {
      S.rechnung[r.id] = { text: '', ...S.rechnung[r.id], geprueft: true };
      const ergebnis = pruefstand.rechnungStatus(r);
      meldung[`r${r.id}`] = ergebnis === 'ok' ? ['gut', t(TEXTE.meldung.rechnungOk)] : ['fehler', t(TEXTE.meldung[ergebnis])];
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
    ui.meldung = Object.fromEntries(fragen.map(f => [f.id, S.deuten[f.id] === f.r ? ['gut', t(TEXTE.meldung.richtig)] : ['fehler', t(f.t)]]));
  }

  return { obenEnde, setzeAchse, setzePunkt, rechne, pruefeRechnungen, deute, pruefeDeutung };
}
