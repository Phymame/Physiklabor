import { eineAus, ganzzahl, liste, textBis, zahlZwischen } from '../eingaben.js';
import { fragenZu } from '../kennlinie/stand.js';
import { messartZu } from '../messarten.js';
import { kennungEcht, kopfAus } from './stand.js';

// Annahmen zu den Geräten: Netzgerät bis 12 V, digitale Multimeter (20 V, 200 mA), Widerstand ab 100 Ω mit 2 W, Lampe 12 V / 0,1 A.
// Das Diagramm der Kennlinien reicht bis 13 V und 150 mA. Wer andere Geräte hat, senkt die Höchstspannung im Protokoll.
// Die Grenzen je Versuch stehen in src/lib/messarten.js.

/** Leerer Stand und Prüfung geladener Stände für die Messung mit echten Geräten */
export function messstandFuer(versuch, vorgabe) {
  const messart = messartZu(versuch);
  const { TEXTE, groessen } = messart;
  const { grenzen, auswertbar } = messart.echt;
  const { teil } = TEXTE.versuche[versuch]; // R, L oder D
  const kennung = kennungEcht(versuch);

  const neu = (niveau = vorgabe.niveau) => ({
    versuch: kennung, code: 'Gruppe', niveau, einfach: vorgabe.einfach, kuerzel: '', text: '', kopf: kopfAus(),
    vermutung: { [teil]: '' }, warum: '',
    gelesen: false, gesehen: false, // Sicherheitshinweise, Aufbau und Höchstspannung durch die Lehrkraft
    umax: grenzen.umax, aufschrift: '', vergleich: '', // vergleich: gemessener Widerstand in Ohm, nur bei der Lampe
    werte: { [teil]: [] },
    // ab hier wie in der Simulation
    achsen: { x: '', y: '', versuche: 0 }, punkte: { [teil]: 0 }, punktfehler: 0, rechnung: {}, deuten: {},
  });

  function lies(d) {
    if (!d || typeof d !== 'object' || d.versuch !== kennung) return null;
    const n = neu(ganzzahl(d.niveau, 1, 3));
    n.einfach = d.einfach === true;
    n.kuerzel = textBis(d.kuerzel, 20);
    n.text = textBis(d.text, 9000);
    n.vermutung[teil] = eineAus(d.vermutung?.[teil], Object.keys(TEXTE.vermutung));
    n.warum = textBis(d.warum, 5000);
    n.kopf = kopfAus(d.kopf);
    n.gelesen = d.gelesen === true;
    n.gesehen = d.gesehen === true;
    if (Number.isFinite(d.umax)) n.umax = zahlZwischen(d.umax, grenzen.umaxMin, grenzen.umaxMax);
    n.aufschrift = textBis(d.aufschrift, 40);
    n.vergleich = textBis(d.vergleich, 10);
    const inGrenzen = w => w.U >= 0 && w.U <= grenzen.umaxMax + grenzen.spielraum && w.I >= 0 && w.I <= grenzen.strom && (!grenzen.laenge || (w.l >= grenzen.laenge[0] && w.l <= grenzen.laenge[1]));
    n.werte[teil] = liste(d.werte?.[teil]).filter(w => groessen.every(({ id }) => Number.isFinite(w?.[id])) && inGrenzen(w))
      .map(w => ({ ...Object.fromEntries(groessen.map(({ id }) => [id, w[id]])), ok: auswertbar(w) }));
    const achsen = Object.keys(messart.ACHSEN);
    n.achsen = { x: eineAus(d.achsen?.x, achsen), y: eineAus(d.achsen?.y, achsen), versuche: ganzzahl(d.achsen?.versuche) };
    n.punkte[teil] = ganzzahl(d.punkte?.[teil]);
    n.punktfehler = ganzzahl(d.punktfehler);
    n.rechnung.versuche = ganzzahl(d.rechnung?.versuche);
    for (const k of ['k', 'g']) if (d.rechnung?.[k]) n.rechnung[k] = { text: textBis(d.rechnung[k].text, 20), geprueft: d.rechnung[k].geprueft === true };
    for (const f of fragenZu(versuch)) n.deuten[f.id] = eineAus(d.deuten?.[f.id], f.a.map(([wert]) => wert));
    n.deuten.versuche = ganzzahl(d.deuten?.versuche);
    n.deuten.geprueft = d.deuten?.geprueft === true;
    return n;
  }

  return { neu, lies };
}
