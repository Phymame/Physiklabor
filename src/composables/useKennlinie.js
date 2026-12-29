import { computed, reactive, watch, watchEffect } from 'vue';
import { Physik, TEXTE_KENNLINIE as TEXTE } from '../core/index.js';
import { NIVEAU, komma, zahlAus } from '../lib/anzeige.js';
import { WORTBILDER } from '../lib/kennlinie/bilder.js';
import { ANORDNUNG, BAUTEIL, BUCHSEN, GRUNDTEILE, SCHRITTE } from '../lib/kennlinie/konstanten.js';
import { erstellePruefstand } from '../lib/kennlinie/pruefstand.js';
import { fragenZu, standFuer } from '../lib/kennlinie/stand.js';
import KennlinienNachweis from '../components/kennlinie/KennlinienNachweis.vue';
import { useAbschnitte } from './useAbschnitte.js';
import { useVerlauf } from './useVerlauf.js';
import { useVersuchsstand } from './useVersuchsstand.js';

/** Ablauf der Kennlinien-Versuche. Texte und Fragen stehen in src/core/kennlinie-texte.js. */
export function useKennlinie({ versuch, stand }) {
  const V = TEXTE.versuche[versuch];
  const { teil } = V; // R oder L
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
    basis.starteSzene(canvas, { teile: Physik.TEILE, weg: ANORDNUNG, beiBuchse: buchse }, zeigeTisch);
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
    merkeAufbau(Physik.TEILE[geraet].name);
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
    return Object.entries(Physik.TEILE).map(([geraet, { name }]) => {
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
    if (niveau < 3) S.teile = [...new Set([...S.teile, ...GRUNDTEILE])];
    else if (!S.kabel.length && !pruefstand.werte().length) S.teile = ['netz'];
  }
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
  // Liefert true, wenn der Messwert in der Tabelle steht
  function trageEin(textU, textI) {
    const wert = { U: zahlAus(textU), I: zahlAus(textI) };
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
    const abgelesen = Physik.richtigAbgelesen(wert, anzeige.value);
    wert.ok = abgelesen.U && abgelesen.I;
    S.werte[teil].push(wert);
    S.punkte[teil] = 0;
    if (wert.ok) sage('messen', 'gut', t(TEXTE.meldung.eingetragen));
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

  // ---------- Auswerten ----------
  function setzeAchse(achse, groesse) {
    S.achsen[achse] = groesse;
    if (!S.achsen.x || !S.achsen.y) return;
    S.achsen.versuche++;
    if (pruefstand.achsenOk()) sage('achsen', 'gut', t(TEXTE.meldung.achsenOk));
    else sage('achsen', 'fehler', t(TEXTE.meldung.achsenNein));
  }
  function setzePunkt(U, I) {
    const ziel = pruefstand.naechsterPunkt();
    if (!ziel) return;
    const passtU = Math.abs(U - ziel.U) <= 0.45;
    const passtI = Math.abs(I - ziel.I) <= 6;
    if (passtU && passtI) {
      S.punkte[teil]++;
      sage('punkt', 'gut', t(TEXTE.meldung.punktOk));
    } else {
      S.punktfehler++;
      sage('punkt', 'fehler', t(TEXTE.meldung[passtU ? 'punktU' : passtI ? 'punktI' : 'punktNein']));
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

  // ---------- Deuten ----------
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

  // ---------- Hauptknopf ----------
  const PRUEFUNG = {
    aufbauen: () => ({ id: 'pruefeAufbau', text: 'Aufbau prüfen', fertig: S.aufbau.ok, tun: pruefeAufbau }),
    auswerten: () => (pruefstand.gezeichnet() && pruefstand.rechnungen().length
      ? { id: 'pruefeR', text: 'Rechnung prüfen', fertig: pruefstand.gerechnet(), tun: pruefeRechnungen } : undefined),
    deuten: () => ({ id: 'pruefeDeuten', text: 'Antworten prüfen', fertig: pruefstand.gedeutet(), tun: pruefeDeutung }),
  };
  const abschnitte = computed(() => [{ art: schritt.value.art, pruefung: PRUEFUNG[schritt.value.art]?.() }]);

  // ---------- Nachweis ----------
  const alsText = () => [
    `${V.titel}, ${S.kuerzel || 'ohne Kürzel'}, Startcode ${S.code}, Niveau ${NIVEAU[S.niveau]}`,
    ...pruefstand.pruefliste().map(({ name, ok, info }) => `${ok ? 'Erfüllt' : 'Offen'} – ${name}: ${info}`),
    `${BAUTEIL[teil]}: ${pruefstand.werte().map(w => `${komma(w.U)} V / ${komma(w.I, 0)} mA${w.ok ? '' : ' (falsch abgelesen)'}`).join('; ')}`,
    ...pruefstand.rechnungen().map(({ id, name }) => `${name}: ${S.rechnung[id]?.text || '–'} Ohm`),
    `Eigener Text: ${S.text || '–'}`,
  ].join('\n');

  const labor = {
    ...basis, ...pruefstand, ...useAbschnitte({ ui, abschnitte, weiter }),
    V, teil, fragen, anzeige, aufbaubild,
    frage: V.frage, offen: V.offen,
    glossar: TEXTE.glossar.map(([wort, extra, satz, bild]) => ({ wort, extra, satz, bild: WORTBILDER[bild] })),
    schrittNamen: SCHRITTE.map(s => s.name),
    schrittFertig: nummer => pruefstand.fertig(SCHRITTE[nummer - 1].art),
    schrittKopf: () => ({ titel: schritt.value.titel, text: TEXTE[`s${S.schritt}`] }),
    art: () => schritt.value.art,
    zeigtDiagramm: () => schritt.value.art === 'auswerten' || schritt.value.art === 'deuten',
    tischplan: () => ({ teile: S.teile, kabel: S.kabel, bauteil: teil, schalterZu: S.schalterZu }),
    gefahr: () => !!anzeige.value.sicherung,
    start, status, kasten, letzteAktion, rueckgaengig, buchse, geheZu, weiter, setzeNiveau, setzeDigital,
    entferneKabel, hilfen, oeffneHilfe, pruefeAufbau, stelleRegler, trageEin, loescheWert,
    setzeAchse, setzePunkt, rechne, pruefeRechnungen, deute, pruefeDeutung,
    Nachweis: KennlinienNachweis,
    speichern: () => basis.speichern(labor),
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
