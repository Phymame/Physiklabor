import { TEXTE_STROMKREIS as TEXTE } from '../core/index.js';
import { NIVEAU } from '../lib/anzeige.js';
import { PROTOKOLL, zeilenVon, zeilenname } from '../lib/protokoll/aufgaben.js';
import { erstellePruefstand } from '../lib/protokoll/pruefstand.js';
import { kennungEcht, standFuer } from '../lib/protokoll/stand.js';
import ProtokollNachweis from '../components/protokoll/ProtokollNachweis.vue';
import { useVersuchsstand } from './useVersuchsstand.js';

/** Echter Versuch mit Beobachtungen: eigener Stand neben der Simulation. Für die Kennlinien gibt es useMessprotokoll. */
export function useProtokoll({ versuch, stand, aufgaben, vorgabe }) {
  const V = TEXTE.versuche[versuch.id];
  const protokoll = PROTOKOLL[versuch.id];
  const basis = useVersuchsstand({ versuch: kennungEcht(versuch.id), stand, ...standFuer(versuch.id, aufgaben, vorgabe), meldung: TEXTE.meldung, Nachweis: ProtokollNachweis });
  const { S } = basis;
  const pruefstand = erstellePruefstand(S, versuch.id, aufgaben);
  const nochmalGeprueft = bisher => ({ geprueft: true, versuche: (bisher?.versuche || 0) + 1 });

  const alsText = () => [
    `${V.titel}, echter Versuch, ${S.kuerzel || 'ohne Kürzel'}, Niveau ${NIVEAU[S.niveau]}`,
    ...pruefstand.pruefliste().map(({ name, ok, info }) => `${ok ? 'Erfüllt' : 'Offen'} – ${name}: ${info}`),
    `Vermutung: ${S.vermutung || '–'}`,
    ...protokoll.tabellen.flatMap(x => zeilenVon(x, S.niveau).map(z => `${zeilenname(x, z)}: ${x.felder.map(f => labor.wertText(f, S.beob[x.id][z.id][f.id])).join(', ')}`)),
    `Eigener Text: ${S.text || '–'}`,
  ].join('\n');

  const labor = {
    ...basis, ...pruefstand,
    versuch, V, protokoll, aufgaben, offen: V.offen,
    buchse() {}, // Schaltpläne werden hier nur angesehen
    wertText: (feld, wert) => (feld.frei ? wert : feld.wahl[wert]?.[0]) || '–',
    trageEin(tabelle, zeile, feld, wert) {
      S.beob[tabelle][zeile][feld] = wert;
      S.beobGeprueft[tabelle].geprueft = false;
    },
    pruefeBeobachtung(tabelle) { S.beobGeprueft[tabelle] = nochmalGeprueft(S.beobGeprueft[tabelle]); },
    antworte(gruppe, frage, wert) {
      S.antwort[frage] = wert;
      if (S.gruppe[gruppe]) S.gruppe[gruppe].geprueft = false;
    },
    pruefeFragen(gruppe) { S.gruppe[gruppe] = nochmalGeprueft(S.gruppe[gruppe]); },
    Nachweis: ProtokollNachweis,
    speichern: () => basis.speichern(labor), // Zwischenstand
    speichereNachweis: () => basis.speichereNachweis(labor, `Echter Versuch: ${V.titel}`),
    kopieren: () => basis.kopieren(alsText()),
  };
  return labor;
}
