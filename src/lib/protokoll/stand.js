import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { eineAus, ganzzahl, textBis } from '../eingaben.js';
import { antwortenZu } from '../stromkreis/stand.js';
import { PROTOKOLL } from './aufgaben.js';
import { zeichnungAus } from './zeichnung.js';

// Eigene Kennung: Speicherplatz und Dateien von Simulation und echtem Versuch können sich nie vermischen.
export const kennungEcht = versuch => `${versuch}-real`;
// Kopf des Arbeitsblatts, das Kürzel gehört zum Nachweis
export const kopfAus = d => ({ gruppe: textBis(d?.gruppe, 20), datum: textBis(d?.datum, 20) });
const geprueft = d => ({ geprueft: d?.geprueft === true, versuche: ganzzahl(d?.versuche) });

/** Leerer Stand und Prüfung geladener Stände. aufgaben: Schaltungen des Versuchs, vorgabe: zuletzt gewählte Einstellungen */
export function standFuer(versuch, aufgaben, vorgabe) {
  const { vorher, fragen, tabellen } = PROTOKOLL[versuch];
  const kennung = kennungEcht(versuch);

  const neu = (niveau = vorgabe.niveau) => ({
    versuch: kennung, code: 'Gruppe', niveau, einfach: vorgabe.einfach, kuerzel: '', vermutung: '', text: '', kopf: kopfAus(), zeichnung: [],
    gelesen: false, // Sicherheitshinweise
    gesehen: Object.fromEntries(aufgaben.map(a => [a, false])), // Lehrkraft hat den Aufbau gesehen
    beob: Object.fromEntries(tabellen.map(x => [x.id, Object.fromEntries(x.zeilen.map(z => [z.id, Object.fromEntries(x.felder.map(f => [f.id, '']))]))])),
    beobGeprueft: Object.fromEntries(tabellen.map(x => [x.id, geprueft()])),
    antwort: {}, gruppe: {}, // wie in der Simulation: Antworten je Frage, Prüfungen je Fragengruppe
  });

  function lies(d) {
    if (!d || typeof d !== 'object' || d.versuch !== kennung) return null;
    const n = neu(ganzzahl(d.niveau, 1, 3));
    n.einfach = d.einfach === true;
    n.kuerzel = textBis(d.kuerzel, 20);
    n.vermutung = textBis(d.vermutung, 5000);
    n.text = textBis(d.text, 9000);
    n.kopf = kopfAus(d.kopf);
    n.zeichnung = zeichnungAus(d.zeichnung);
    n.gelesen = d.gelesen === true;
    for (const a of aufgaben) n.gesehen[a] = d.gesehen?.[a] === true;
    for (const x of tabellen) {
      for (const z of x.zeilen) for (const f of x.felder) {
        const wert = d.beob?.[x.id]?.[z.id]?.[f.id];
        n.beob[x.id][z.id][f.id] = f.frei ? textBis(wert, 80) : eineAus(wert, Object.keys(f.wahl));
      }
      n.beobGeprueft[x.id] = geprueft(d.beobGeprueft?.[x.id]);
    }
    for (const g of [...vorher, ...fragen]) {
      n.gruppe[g] = geprueft(d.gruppe?.[g]);
      for (const f of TEXTE.fragen[g]) n.antwort[f.id] = eineAus(d.antwort?.[f.id], antwortenZu(f).map(([wert]) => wert));
    }
    return n;
  }

  return { neu, lies };
}
