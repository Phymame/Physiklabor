import { createApp, markRaw, onUnmounted, reactive, watch } from 'vue';
import { baueSzene } from '../core/index.js';
import { liesHtml, speichereHtml } from '../lib/datei.js';

const NICHT_GESPEICHERT = 'Speichern hat hier nicht geklappt. Im Schritt „Nachweis“ kannst du alles als Text kopieren.';
const NICHT_KOPIERT = 'Kopieren wurde blockiert. Markiere den Text von Hand.';

/**
 * Gemeinsame Grundlage aller Versuche: Stand halten, sichern, als Nachweis speichern und wieder laden.
 *
 * versuch   Kennung aus src/versuche.js
 * stand     Stand, der nach einer Aktualisierung der Seite übernommen wird
 * neu       (niveau) => leerer Stand
 * lies      (daten) => geprüfter Stand oder null
 * meldung   Texte `gespeichert`, `geladen`, `ladefehler`
 * Nachweis  Komponente, die den Nachweis zeigt
 */
export function useVersuchsstand({ versuch, stand, neu, lies, meldung, Nachweis }) {
  const speicherplatz = `physiklabor-${versuch}-1`;
  const S = reactive(lies(stand) || ausBrowser() || neu());
  const ui = reactive({
    wahl: null, // gewählte erste Buchse
    meldung: {}, // { Bereich: [Art, Text] }
    hinweis: '', // einmaliger Text in der Statuszeile
    ansicht: '3d',
    szene: undefined, // undefined: noch nicht gestartet, null: 3D nicht verfügbar
    loeschfrage: '', // wo gefragt wird: karte oder nachweis
    karte: '', // auf dem Tisch: einstellungen oder woerter
    abschnitt: 0, // Aufgabe innerhalb des Schritts
  });
  let downloads = null;
  window.claude?.use?.('downloads').then(d => { downloads = d; }, () => {});

  watch(S, () => {
    try { localStorage.setItem(speicherplatz, JSON.stringify(S)); } catch { /* privater Modus: ohne Sicherung weiter */ }
  }, { deep: true });

  function ausBrowser() {
    try { return lies(JSON.parse(localStorage.getItem(speicherplatz))); } catch { return null; }
  }

  function ersetze(neuerStand) {
    for (const feld of Object.keys(S)) delete S[feld];
    Object.assign(S, neuerStand);
    Object.assign(ui, { wahl: null, meldung: {}, hinweis: '', loeschfrage: '', karte: '', abschnitt: 0 });
  }

  const t = paar => paar[S.einfach ? 1 : 0]; // [Standardsprache, einfache Sprache]
  const sage = (bereich, art, text) => { ui.meldung = { [bereich]: [art, text] }; };

  // Der Nachweis wird auch dann gebraucht, wenn er gerade nicht zu sehen ist.
  function nachweisHtml(labor) {
    const huelle = document.createElement('div');
    const app = createApp(Nachweis);
    app.provide('labor', labor);
    app.mount(huelle);
    const html = huelle.innerHTML;
    app.unmount();
    return html;
  }

  async function speichern(labor) {
    const name = S.kuerzel || S.code;
    try {
      await speichereHtml({
        titel: `Versuchsnachweis ${name}`,
        dateiname: `${versuch}-${name.replace(/[^\wäöüÄÖÜß-]+/g, '_')}.html`,
        inhalt: nachweisHtml(labor), daten: S, downloads,
      });
      sage('nachweis', 'gut', t(meldung.gespeichert));
    } catch {
      sage('nachweis', 'fehler', NICHT_GESPEICHERT);
    }
  }

  async function kopieren(text) {
    try {
      await navigator.clipboard.writeText(text);
      sage('nachweis', 'gut', 'Kopiert.');
    } catch {
      sage('nachweis', 'fehler', NICHT_KOPIERT);
    }
  }

  // Liefert true, wenn die Datei ein Stand aus diesem Versuch war
  async function laden(datei) {
    const neuerStand = datei && lies(await liesHtml(datei));
    if (!neuerStand) {
      if (datei) sage('laden', 'fehler', t(meldung.ladefehler));
      return false;
    }
    ersetze(neuerStand);
    ui.hinweis = t(meldung.geladen);
    return true;
  }

  const leeren = () => ersetze({ ...neu(S.niveau), einfach: S.einfach });

  const schalteKarte = name => { ui.karte = ui.karte === name ? '' : name; };

  function ergaenzeSatz(satz) {
    S.text += (S.text && !/\s$/.test(S.text) ? '\n' : '') + satz;
  }

  // zeige: zeichnet den Tisch neu
  function starteSzene(canvas, optionen, zeige) {
    const szene = baueSzene(canvas, optionen);
    ui.szene = szene && markRaw(szene);
    document.fonts?.ready.then(() => { if (ui.szene) zeige(); }); // Schilder mit der richtigen Schrift
  }

  onUnmounted(() => {
    ui.szene?.beende();
    ui.szene = null;
  });

  return { S, ui, t, sage, speichern, kopieren, laden, leeren, ergaenzeSatz, schalteKarte, starteSzene };
}
