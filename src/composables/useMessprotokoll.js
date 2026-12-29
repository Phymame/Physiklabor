import { NIVEAU, genau, komma, zahlAus } from '../lib/anzeige.js';
import { BAUTEIL } from '../lib/kennlinie/konstanten.js';
import { fragenZu } from '../lib/kennlinie/stand.js';
import { messartZu } from '../lib/messarten.js';
import { erstelleMesspruefstand, widerstandAus } from '../lib/protokoll/messpruefstand.js';
import { messstandFuer } from '../lib/protokoll/messstand.js';
import { kennungEcht } from '../lib/protokoll/stand.js';
import MessNachweis from '../components/protokoll/MessNachweis.vue';
import { useAuswertung } from './useAuswertung.js';
import { useVersuchsstand } from './useVersuchsstand.js';

const MELDUNG = {
  negativ: ['Vor dem Wert steht ein Minus. Schaltet das Netzgerät aus und vertauscht am Messgerät die beiden Kabel.', 'Da steht ein Minus. Netzgerät aus. Dann die 2 Kabel am Messgerät tauschen.'],
  spannung: umax => [`Das ist mehr als eure Höchstspannung von ${umax} V. Dreht die Spannung zurück.`, `Das ist zu viel. Ihr dürft nur bis ${umax} V. Dreht zurück.`],
  strom: grenze => [`Das sind mehr als ${grenze} mA. Prüft das Komma und die Einheit. Stimmt der Wert, dreht den Regler auf 0 und sagt eurer Lehrkraft Bescheid.`, `Das ist zu viel Strom. Stimmt das Komma? Wenn ja: Regler auf 0 und Bescheid sagen.`],
  laenge: ([von, bis]) => [`Die Länge muss zwischen ${von} und ${bis} cm liegen. Gebt sie in Zentimetern an.`, `Die Länge geht von ${von} bis ${bis} cm. Schreibt Zentimeter, nicht Meter.`],
  wenig: ['Die Stromstärke ist sehr klein, der Wert kommt nicht ins Diagramm. Habt ihr in Ampere statt in Milliampere abgelesen? 0,06 A sind 60 mA. Ist es wirklich so wenig, prüft den Stromkreis.', 'Der Strom ist sehr klein. Der Wert kommt nicht ins Diagramm. Steht da A oder mA? 0,06 A sind 60 mA. Sonst: Prüft die Kabel.'],
};

/** Messversuch mit echten Geräten (Kennlinie oder Draht): Die Gruppe trägt ihre Messwerte ein, Auswertung wie in der Simulation. */
export function useMessprotokoll({ versuch, stand, vorgabe }) {
  const messart = messartZu(versuch.id);
  const { TEXTE, groessen } = messart;
  const { grenzen, auswertbar } = messart.echt;
  const V = TEXTE.versuche[versuch.id];
  const { teil } = V;
  const fragen = fragenZu(versuch.id);
  const basis = useVersuchsstand({ versuch: kennungEcht(versuch.id), stand, ...messstandFuer(versuch.id, vorgabe), meldung: TEXTE.meldung, Nachweis: MessNachweis });
  const { S, ui, t, sage } = basis;
  const pruefstand = erstelleMesspruefstand(S, teil, fragen);

  // Trägt einen Messwert ein oder ersetzt den an der Stelle i. texte: Eingabe je Größe. Liefert true, wenn er in der Tabelle steht.
  function setzeWert(i, texte) {
    const wert = Object.fromEntries(groessen.map(({ id }) => [id, zahlAus(texte[id])]));
    const grund = pruefstand.unmoeglich(wert);
    if (grund) {
      const meldung = { zahl: () => TEXTE.meldung.zahl, negativ: () => MELDUNG.negativ, spannung: () => MELDUNG.spannung(komma(S.umax)), strom: () => MELDUNG.strom(grenzen.strom), laenge: () => MELDUNG.laenge(grenzen.laenge) };
      sage('messen', 'fehler', t(meldung[grund]()));
      return false;
    }
    wert.ok = auswertbar(wert); // ok wie in der Simulation: kommt ins Diagramm
    S.werte[teil].splice(i, 1, wert); // hinter dem Ende: anhängen
    S.punkte[teil] = 0;
    if (wert.ok && teil === 'D' && pruefstand.guteWerte().length > 1 && !pruefstand.messreihe().fair) sage('messen', 'tipp', t(TEXTE.meldung.unfair));
    else if (wert.ok) sage('messen', 'gut', t(TEXTE.meldung.eingetragen));
    else sage('messen', 'tipp', t(MELDUNG.wenig));
    return true;
  }
  const trageEin = texte => setzeWert(S.werte[teil].length, texte);
  function loescheWert(i) {
    S.werte[teil].splice(i, 1);
    S.punkte[teil] = 0;
    ui.meldung = {};
  }
  function setzeUmax(text) {
    const wert = zahlAus(text);
    if (Number.isFinite(wert)) S.umax = Math.max(grenzen.umaxMin, Math.min(grenzen.umaxMax, wert));
  }

  // Hat dieselbe Gruppe auf diesem Gerät schon den Widerstand gemessen?
  function eigenerWiderstand() {
    if (teil !== 'L') return null;
    try {
      const d = JSON.parse(localStorage.getItem(`physiklabor-${kennungEcht('kennlinie-widerstand')}-1`));
      const R = widerstandAus(messstandFuer('kennlinie-widerstand', vorgabe).lies(d)?.werte.R || []);
      return R && Math.round(R);
    } catch { return null; }
  }

  const alsText = () => [
    `${V.titel}, echter Versuch, ${S.kuerzel || 'ohne Kürzel'}, Niveau ${NIVEAU[S.niveau]}`,
    ...pruefstand.pruefliste().map(({ name, ok, info }) => `${ok ? 'Erfüllt' : 'Offen'} – ${name}: ${info}`),
    `${BAUTEIL[teil]}${S.aufschrift && ` (${S.aufschrift})`}: ${pruefstand.werte().map(w => `${teil === 'D' ? `${genau(w.l)} cm: ` : ''}${komma(w.U, 2)} V / ${komma(w.I)} mA`).join('; ') || '–'}`,
    ...pruefstand.rechnungen().map(({ id, name }) => `${name}: ${S.rechnung[id]?.text || '–'} Ohm`),
    `Eigener Text: ${S.text || '–'}`,
  ].join('\n');

  const labor = {
    ...basis, ...pruefstand, ...useAuswertung({ basis, pruefstand, teil, fragen }),
    versuch, V, teil, messart, TEXTE, fragen, imProtokoll: true, offen: V.offen,
    zeichnetGerade: () => true,
    art: () => 'auswerten', // das Diagramm ist immer bedienbar
    buchse() {}, // der Schaltplan wird hier nur angesehen
    trageEin, setzeWert, loescheWert, setzeUmax, eigenerWiderstand,
    Nachweis: MessNachweis,
    speichern: () => basis.speichern(labor), // Zwischenstand
    speichereNachweis: () => basis.speichereNachweis(labor, `Echter Versuch: ${V.titel}`),
    kopieren: () => basis.kopieren(alsText()),
  };
  return labor;
}
