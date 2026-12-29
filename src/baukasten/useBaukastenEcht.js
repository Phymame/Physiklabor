import { NIVEAU, komma, zahlAus } from '../lib/anzeige.js';
import { useVersuchsstand } from '../composables/useVersuchsstand.js';
import BaukastenEchtNachweis from './komponenten/BaukastenEchtNachweis.vue';
import { useAuswertung } from './auswertung.js';
import { ergaenzt, erstelleEchtPruefstand } from './pruefstand.js';
import { definitionZu } from './register.js';
import { echtStandFuer, echtVon } from './stand.js';
import { TEXTE } from './texte.js';

/** Echter Versuch aus dem Baukasten: Die Gruppe trägt ein, was sie gemessen oder beobachtet hat. */
export function useBaukastenEcht({ versuch, stand, vorgabe }) {
  const def = definitionZu(versuch.id);
  const teile = echtVon(def);
  const { messen, beobachten } = teile;
  const basis = useVersuchsstand({ versuch: `${versuch.id}-real`, stand, ...echtStandFuer(versuch.id, def, vorgabe), meldung: TEXTE.meldung, Nachweis: BaukastenEchtNachweis });
  const { S, ui, t, sage } = basis;
  const pruefstand = erstelleEchtPruefstand(S, def, teile, f => beobachten.sollEcht?.(f) || {});

  // Größen mit fester Auswahl (zum Beispiel ein Stoff) kommen als Text, alles andere als Zahl
  const wahlVon = g => g.wahl || (g.aus === 'regler' && def.regler.find(r => r.id === g.id)?.wahl) || null;
  const eingaben = messen?.groessen.filter(g => g.aus !== 'rechnen') || [];
  function trageEin(texte) {
    const wert = Object.fromEntries(eingaben.map(g => [g.id, wahlVon(g) ? texte[g.id] : zahlAus(texte[g.id])]));
    if (eingaben.some(g => (wahlVon(g) ? !wert[g.id] : !Number.isFinite(wert[g.id])))) { sage('messen', 'fehler', t(TEXTE.zahl)); return false; }
    const daneben = eingaben.filter(g => g.grenzen && (wert[g.id] < g.grenzen[0] || wert[g.id] > g.grenzen[1]));
    if (daneben.length) {
      const g = daneben[0];
      sage('messen', 'fehler', `${g.kopf}: ${t([`Erwartet wird ein Wert von ${komma(g.grenzen[0], g.stellen ?? 1)} bis ${komma(g.grenzen[1], g.stellen ?? 1)}. Prüft Komma und Einheit.`, `Der Wert muss zwischen ${komma(g.grenzen[0], g.stellen ?? 1)} und ${komma(g.grenzen[1], g.stellen ?? 1)} sein. Stimmt das Komma?`])}`);
      return false;
    }
    S.werte.push({ ...wert, ok: true });
    S.punkte = 0;
    ui.meldung = {};
    return true;
  }
  function loescheWert(i) {
    S.werte.splice(i, 1);
    S.punkte = 0;
    ui.meldung = {};
  }
  const wahltext = (id, wert) => { const g = messen?.groessen.find(q => q.id === id), w = g && wahlVon(g)?.find(([k]) => k === wert); return w ? t(w[1]) : String(wert ?? '–'); };
  const zelle = (g, wert) => (typeof wert === 'number' ? komma(wert, g.stellen ?? 1) : wahltext(g.id, wert));
  const feldtext = (feld, wert) => { const w = feld.wahl.find(([k]) => k === wert); return w ? t(w[1]) : '–'; };

  const alsText = () => [
    `${def.titel}, echter Versuch, ${S.kuerzel || 'ohne Kürzel'}, Niveau ${NIVEAU[S.niveau]}`,
    ...pruefstand.pruefliste().map(({ name, ok, info }) => `${ok ? 'Erfüllt' : 'Offen'} – ${name}: ${info}`),
    ...(messen ? S.werte.map(w => ergaenzt(messen.groessen, w)).map(w => messen.groessen.map(g => `${g.kopf}: ${zelle(g, w[g.id])}`).join('; ')) : []),
    ...(beobachten ? pruefstand.faelle().map(f => `${f.name[0]}: ${beobachten.felder.map(x => feldtext(x, S.beob[f.id][x.id])).join(', ')}`) : []),
    `Eigener Text: ${S.text || '–'}`,
  ].join('\n');

  const labor = {
    ...basis, ...pruefstand, ...useAuswertung({ basis, pruefstand, deuten: def.deuten }),
    versuch, def, teile, TEXTE, echt: true, V: { titel: def.titel, frage: def.frage, offen: def.offen }, offen: def.offen, fragen: def.deuten,
    eingaben, wahlVon, trageEin, loescheWert, zelle, feldtext, wahltext,
    zeichnetGerade: () => true,
    beobachte(fall, feld, wert) { S.beob[fall][feld] = wert; S.beobGeprueft.geprueft = false; },
    pruefeBeobachtung() {
      S.beobGeprueft.versuche++;
      S.beobGeprueft.geprueft = true;
      const n = pruefstand.auffaellig();
      if (!pruefstand.vollstaendig()) sage('beobachten', 'fehler', t(TEXTE.beobLeer));
      else if (n.length) sage('beobachten', 'tipp', `${t(['Das ist auffällig. Wiederholt den Versuch und fragt eure Lehrkraft:', 'Das ist komisch. Macht es noch einmal:'])} ${n.map(f => t(f.name)).join(', ')}`);
      else sage('beobachten', 'gut', t(['Eure Beobachtungen passen zusammen.', 'Das passt gut zusammen!']));
    },
    Nachweis: BaukastenEchtNachweis,
    speichern: () => basis.speichern(labor),
    speichereNachweis: () => basis.speichereNachweis(labor, `Echter Versuch: ${def.titel}`),
    kopieren: () => basis.kopieren(alsText()),
  };
  return labor;
}
