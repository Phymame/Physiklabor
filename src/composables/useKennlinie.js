import { computed, reactive, watch, watchEffect } from 'vue';
import { Physik } from '../core/index.js';
import { NIVEAU, genau, komma, zahlAus } from '../lib/anzeige.js';
import { WORTBILDER } from '../lib/kennlinie/bilder.js';
import { BAUTEIL, GRUNDTEILE, SCHRITTE as SCHRITTE_KENNLINIE, SCHRITTE_DRAHT } from '../lib/kennlinie/konstanten.js';
import { erstellePruefstand } from '../lib/kennlinie/pruefstand.js';
import { fragenZu, standFuer } from '../lib/kennlinie/stand.js';
import { messartZu } from '../lib/messarten.js';
import KennlinienNachweis from '../components/kennlinie/KennlinienNachweis.vue';
import { useAbschnitte } from './useAbschnitte.js';
import { useAuswertung } from './useAuswertung.js';
import { folgeNiveau } from './useNiveau.js';
import { useVerlauf } from './useVerlauf.js';
import { useVersuchsstand } from './useVersuchsstand.js';

/** Ablauf der Messversuche: Kennlinien und Draht. Was sie unterscheidet, steht in src/lib/messarten.js, die Texte in src/core/. */
export function useKennlinie({ versuch, stand }) {
  const messart = messartZu(versuch);
  const { TEXTE, TEILE, BUCHSEN } = messart;
  const V = TEXTE.versuche[versuch];
  const { teil } = V; // R, L oder D
  const mitDraht = teil === 'D';
  const SCHRITTE = mitDraht ? SCHRITTE_DRAHT : SCHRITTE_KENNLINIE;
  const fragen = fragenZu(versuch);
  const basis = useVersuchsstand({ versuch, stand, ...standFuer(versuch), meldung: TEXTE.meldung, Nachweis: KennlinienNachweis });
  const { S, ui, t, sage } = basis;
  const verlauf = useVerlauf();
  const pruefstand = erstellePruefstand(S, teil, fragen);

  // ---------- Tisch ----------
  const aufbaubild = reactive({ url: '' }); // 3D-Bild für den Nachweis
  const anzeige = computed(() => Physik.anzeige(S)); // was die Messgeräte zeigen
  const schritt = computed(() => SCHRITTE[S.schritt - 1]);
  const amTisch = () => schritt.value.art === 'aufbauen' || schritt.value.art === 'messen';

  const zeigeTisch = () => ui.szene?.zeige(S, anzeige.value, ui.wahl);
  function fotografiere() {
    if (schritt.value.art === 'nachweis' && ui.szene) aufbaubild.url = ui.szene.bild();
  }

  function start(canvas) {
    basis.starteSzene(canvas, { teile: TEILE, weg: messart.anordnung, bereich: messart.bereich, beiBuchse: buchse, beiSchieber: mitDraht ? amSchieber : undefined }, zeigeTisch);
    watchEffect(zeigeTisch);
    watch(schritt, fotografiere, { immediate: true });
    window.labor = { S, get szene() { return ui.szene; } }; // für Tests
  }

  // ---------- Bedienen ----------
  function merkeAufbau(was) {
    const { ok } = S.aufbau;
    const teile = [...S.teile];
    const kabel = [...S.kabel];
    verlauf.merke(was, () => {
      Object.assign(S, { teile, kabel });
      aufbauGeaendert();
      if (schritt.value.art === 'aufbauen') S.aufbau.ok = ok;
    });
  }
  // Nach dem Neuladen ist der Verlauf leer, dann geht beim Aufbauen immer noch das letzte Kabel ab.
  const letzteAktion = () => (ui.wahl ? 'gewählte Buchse' : verlauf.letzte()?.was || (schritt.value.art === 'aufbauen' && S.kabel.length ? 'Kabel' : ''));
  function rueckgaengig() {
    ui.hinweis = '';
    if (ui.wahl) ui.wahl = null;
    else if (verlauf.letzte()) verlauf.nimmZurueck();
    else if (letzteAktion()) {
      S.kabel.pop();
      aufbauGeaendert();
    }
  }

  function aufbauGeaendert() {
    ui.wahl = null;
    if (schritt.value.art !== 'aufbauen') return;
    S.aufbau.ok = false;
    ui.meldung = {};
  }

  // Getippt auf eine Buchse (3D oder Schaltplan)
  function buchse(id) {
    ui.hinweis = '';
    if (!amTisch()) ui.hinweis = 'Kabel steckst du im Schritt „Aufbauen“.';
    else if (!ui.wahl) ui.wahl = id;
    else if (ui.wahl === id) ui.wahl = null;
    else {
      if (!S.kabel.some(k => k.includes(id) && k.includes(ui.wahl))) {
        merkeAufbau('Kabel');
        S.kabel.push([ui.wahl, id]);
      }
      aufbauGeaendert();
    }
  }
  function entferneKabel(i) {
    merkeAufbau('Kabel');
    S.kabel.splice(i, 1);
    aufbauGeaendert();
  }
  function holeOderRaeumeWeg(geraet) {
    merkeAufbau(TEILE[geraet].name);
    if (S.teile.includes(geraet)) {
      S.teile = S.teile.filter(g => g !== geraet);
      S.kabel = S.kabel.filter(k => !k.some(b => Physik.TEILE[geraet].buchsen.includes(b)));
    } else S.teile.push(geraet);
    aufbauGeaendert();
  }

  function status() {
    if (anzeige.value.sicherung) return 'Die Sicherung hat ausgelöst: Kurzschluss! Prüfe deine Kabel.';
    if (ui.wahl) return `${BUCHSEN[ui.wahl]} gewählt. Tippe auf die zweite Buchse.`;
    if (ui.szene === null) return '3D ist auf diesem Gerät nicht verfügbar. Nutze den Schaltplan.';
    if (mitDraht && schritt.value.art === 'messen' && ui.ansicht === '3d') return `ℓ = ${S.laenge} cm. Zieh am blauen Schieber.`;
    return ui.ansicht === '3d' ? 'Ziehen dreht den Tisch. Tippen wählt eine Buchse.' : 'Wähle zwei Buchsen, um sie zu verbinden.';
  }

  function schalte() {
    const vorher = S.schalterZu;
    verlauf.merke('Schalter', () => { S.schalterZu = vorher; });
    S.schalterZu = !vorher;
  }

  // Knöpfe unter dem Tisch
  function kasten() {
    if (!amTisch()) return [];
    return Object.entries(TEILE).map(([geraet, { name }]) => {
      const da = S.teile.includes(geraet);
      const bedienung = da && geraet === 'schalter' && {
        art: 'kipp', id: 'schalten', name, amGeraet: true, stellung: S.schalterZu ? 'geschlossen' : 'offen', rechts: S.schalterZu, an: S.schalterZu, tun: schalte,
      };
      return { art: 'material', id: `t-${geraet}`, text: name, da, tun: () => holeOderRaeumeWeg(geraet), bedienung };
    });
  }

  // ---------- Schritte ----------
  function geheZu(nummer) {
    verlauf.vergiss();
    S.schritt = nummer;
    Object.assign(ui, { wahl: null, meldung: {}, hinweis: '', abschnitt: 0, karte: '' });
  }
  function weiter() {
    geheZu(Math.min(SCHRITTE.length, S.schritt + 1));
    scrollTo({ top: 0 });
  }
  function setzeNiveau(niveau) {
    verlauf.vergiss(); // das Niveau bestimmt, welche Geräte da sind
    S.niveau = niveau;
    if (mitDraht && niveau === 1) S.regler = messart.einstellung.regler; // geführt: feste Spannung
    if (niveau < 3) S.teile = [...new Set([...S.teile, ...GRUNDTEILE])];
    else if (!S.kabel.length && !pruefstand.werte().length) S.teile = ['netz'];
  }
  folgeNiveau(S, setzeNiveau);
  function setzeDigital(an) {
    S.digital = an;
    if (an) S.digitalGenutzt = true;
  }
  function hilfen() {
    const alle = TEXTE.hilfen[S.schritt] || [];
    const offen = alle.slice(0, S.hilfen[S.schritt] || 0).map(t);
    return { offen, weitere: offen.length < alle.length };
  }
  function oeffneHilfe() {
    S.hilfen[S.schritt] = (S.hilfen[S.schritt] || 0) + 1;
  }

  function pruefeAufbau() {
    const { ok, fehler } = Physik.pruefeAufbau(S);
    S.aufbau.versuche++;
    S.aufbau.ok = ok;
    if (!ok) S.aufbau.fehler.push(fehler);
    sage('aufbau', ok ? 'gut' : 'fehler', t(TEXTE.aufbau[ok ? 'ok' : fehler]));
  }

  // ---------- Messen ----------
  function stelleRegler(wert) {
    const vorher = S.regler;
    verlauf.merke('Regler', () => { S.regler = vorher; }, `regler-${S.werte[teil].length}`); // bis zum nächsten Messwert eine Aktion
    S.regler = Math.max(0, Math.min(100, wert));
  }
  function stelleLaenge(wert) {
    const vorher = S.laenge;
    const [kurz, lang] = messart.LAENGEN;
    verlauf.merke('Schieber', () => { S.laenge = vorher; }, `laenge-${S.werte[teil].length}`);
    S.laenge = Math.max(kurz, Math.min(lang, Math.round(wert)));
  }
  function amSchieber(wert) {
    ui.hinweis = '';
    if (amTisch()) stelleLaenge(wert);
  }
  // Liefert true, wenn der Messwert in der Tabelle steht. Die Länge kommt vom Schieber.
  function trageEin(textU, textI) {
    const wert = { ...(mitDraht && { l: S.laenge }), U: zahlAus(textU), I: zahlAus(textI) };
    if (!Number.isFinite(wert.U) || !Number.isFinite(wert.I)) {
      sage('messen', 'fehler', t(TEXTE.meldung.zahl));
      return false;
    }
    const aufbau = Physik.pruefeAufbau(S);
    if (!aufbau.ok) {
      sage('messen', 'fehler', `${t(TEXTE.meldung.aufbauFalsch)} ${t(TEXTE.aufbau[aufbau.fehler])}`);
      return false;
    }
    S.aufbau.ok = true;
    const nichtMessbar = mitDraht && (anzeige.value.I < 2 ? 'keinStrom' : anzeige.value.I > messart.bereich.I && 'anschlag');
    if (nichtMessbar) {
      sage('messen', 'fehler', t(TEXTE.meldung[nichtMessbar]));
      return false;
    }
    const abgelesen = Physik.richtigAbgelesen(wert, anzeige.value, ...(mitDraht ? [0.06, 2] : []));
    wert.ok = abgelesen.U && abgelesen.I;
    S.werte[teil].push(wert);
    S.punkte[teil] = 0;
    if (wert.ok && mitDraht && pruefstand.guteWerte().length > 1 && !pruefstand.messreihe().fair) sage('messen', 'tipp', t(TEXTE.meldung.unfair));
    else if (wert.ok) sage('messen', 'gut', t(TEXTE.meldung.eingetragen));
    else {
      S.ablesefehler++;
      const falsch = abgelesen.U ? 'nurI' : abgelesen.I ? 'nurU' : 'beide';
      sage('messen', 'fehler', t(TEXTE.meldung[falsch]));
    }
    return true;
  }
  function loescheWert(i) {
    S.werte[teil].splice(i, 1);
    S.punkte[teil] = 0;
    ui.meldung = {};
  }

  // ---------- Auswerten und Deuten ----------
  const auswertung = useAuswertung({ basis, pruefstand, teil, fragen });
  const { pruefeRechnungen, pruefeDeutung } = auswertung;

  // ---------- Hauptknopf ----------
  const rechnung = () => ({ id: 'pruefeR', text: 'Rechnung prüfen', fertig: pruefstand.gerechnet(), tun: pruefeRechnungen });
  const PRUEFUNG = {
    aufbauen: () => ({ id: 'pruefeAufbau', text: 'Aufbau prüfen', fertig: S.aufbau.ok, tun: pruefeAufbau }),
    auswerten: () => ((pruefstand.gezeichnet() || mitDraht) && pruefstand.rechnungen().length ? rechnung() : undefined),
    deuten: () => ({ id: 'pruefeDeuten', text: 'Antworten prüfen', fertig: pruefstand.gedeutet(), tun: pruefeDeutung }),
  };
  const abschnitte = computed(() => [
    { art: schritt.value.art, pruefung: PRUEFUNG[schritt.value.art]?.() },
    ...(mitDraht && schritt.value.art === 'auswerten' ? [{ art: 'zeichnen' }] : []), // beim Draht: erst rechnen, dann zeichnen
  ]);

  // ---------- Nachweis ----------
  const alsText = () => [
    `${V.titel}, ${S.kuerzel || 'ohne Kürzel'}, Startcode ${S.code}, Niveau ${NIVEAU[S.niveau]}`,
    ...pruefstand.pruefliste().map(({ name, ok, info }) => `${ok ? 'Erfüllt' : 'Offen'} – ${name}: ${info}`),
    `${BAUTEIL[teil]}: ${pruefstand.werte().map(w => `${mitDraht ? `${w.l} cm: ` : ''}${genau(w.U)} V / ${komma(w.I, 0)} mA${w.ok ? '' : ' (falsch abgelesen)'}`).join('; ')}`,
    ...pruefstand.rechnungen().map(({ id, name }) => `${name}: ${S.rechnung[id]?.text || '–'} Ohm`),
    `Eigener Text: ${S.text || '–'}`,
  ].join('\n');

  const ablauf = useAbschnitte({ ui, abschnitte, weiter });
  const labor = {
    ...basis, ...pruefstand, ...auswertung, ...ablauf,
    V, teil, messart, TEXTE, fragen, anzeige, aufbaubild,
    frage: V.frage, offen: V.offen,
    glossar: TEXTE.glossar.map(([wort, extra, satz, bild]) => ({ wort, extra, satz, bild: WORTBILDER[bild] })),
    schrittNamen: SCHRITTE.map(s => s.name),
    schrittFertig: nummer => pruefstand.fertig(SCHRITTE[nummer - 1].art),
    schrittKopf: () => ({ titel: schritt.value.titel, text: ablauf.abschnitt.value.art === 'zeichnen' ? TEXTE.s4zeichnen : TEXTE[`s${S.schritt}`] }),
    art: () => schritt.value.art,
    zeichnetGerade: () => ablauf.abschnitt.value.art === 'zeichnen',
    zeigtDiagramm: () => schritt.value.art === 'auswerten' || schritt.value.art === 'deuten',
    tischplan: () => ({ teile: S.teile, kabel: S.kabel, bauteil: teil, schalterZu: S.schalterZu, laenge: S.laenge }),
    gefahr: () => !!anzeige.value.sicherung,
    start, status, kasten, letzteAktion, rueckgaengig, buchse, geheZu, weiter, setzeNiveau, setzeDigital,
    entferneKabel, hilfen, oeffneHilfe, pruefeAufbau, stelleRegler, stelleLaenge, trageEin, loescheWert,
    Nachweis: KennlinienNachweis,
    speichern: () => basis.speichern(labor), // Zwischenstand
    speichereNachweis: () => basis.speichereNachweis(labor, V.titel),
    kopieren: () => basis.kopieren(alsText()),
    leeren() {
      basis.leeren();
      verlauf.vergiss();
      aufbaubild.url = '';
    },
    async laden(datei) {
      if (!await basis.laden(datei)) return;
      verlauf.vergiss();
      aufbaubild.url = '';
      if (schritt.value.art === 'nachweis') S.schritt--; // erst ansehen, dann abgeben
    },
  };
  return labor;
}
