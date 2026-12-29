import { computed, reactive, watchEffect } from 'vue';
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../core/index.js';
import { NIVEAU } from '../lib/anzeige.js';
import { WORTBILDER } from '../lib/stromkreis/bilder.js';
import { BUCHSEN, MIT_TABELLE, anordnungVon } from '../lib/stromkreis/konstanten.js';
import { erstellePruefstand } from '../lib/stromkreis/pruefstand.js';
import { standFuer } from '../lib/stromkreis/stand.js';
import StromkreisNachweis from '../components/stromkreis/StromkreisNachweis.vue';
import { useAbschnitte } from './useAbschnitte.js';
import { folgeNiveau } from './useNiveau.js';
import { useVerlauf } from './useVerlauf.js';
import { useVersuchsstand } from './useVersuchsstand.js';

const { AUFGABEN, STOFFE, TEILE } = Stromkreis;

/** Ablauf der Stromkreis-Versuche. Schritte und Texte stehen in src/core/stromkreis-texte.js. */
export function useStromkreis({ versuch, stand }) {
  const V = TEXTE.versuche[versuch];
  const basis = useVersuchsstand({ versuch, stand, ...standFuer(versuch), meldung: TEXTE.meldung, Nachweis: StromkreisNachweis });
  const { S, ui, t, sage } = basis;
  const verlauf = useVerlauf();
  const pruefstand = erstellePruefstand(S, V.schritte);

  const setzeNiveau = niveau => { S.niveau = niveau; };
  folgeNiveau(S, setzeNiveau);

  // ---------- Tisch ----------
  const tisch = reactive({ schalter: {}, entfernt: {}, stoff: null }); // Stellungen, herausgedrehte Lampen, Probe im Halter
  const schritt = computed(() => V.schritte[S.schritt - 1]);
  const bau = computed(() => S.bau[S.aktiv]);
  const teile = computed(() => AUFGABEN[S.aktiv].teile);
  const zustand = computed(() => ({ teile: teile.value, kabel: bau.value.kabel, code: S.code, ...tisch }));
  const ergebnis = computed(() => Stromkreis.loese(zustand.value));
  const steckbar = () => schritt.value.art === 'bau';
  const testet = () => schritt.value.art === 'stoffe' || schritt.value.art === 'kisten';

  function raeumeAuf() {
    verlauf.vergiss();
    Object.assign(tisch, { schalter: {}, entfernt: {}, stoff: null });
    Object.assign(ui, { wahl: null, meldung: {}, hinweis: '', abschnitt: 0, karte: '' });
  }

  function zeigeTisch() {
    ui.szene?.zeige(zustand.value, {
      ...ergebnis.value,
      stoff: tisch.stoff,
      vorrat: testet() ? pruefstand.proben(schritt.value.art) : pruefstand.probenliste(),
      offen: Object.fromEntries(pruefstand.probenliste().map(k => [k, S.stoffe[k]?.offen])),
      inhalt: { kisteA: pruefstand.inhalt('kisteA'), kisteB: pruefstand.inhalt('kisteB') },
    }, ui.wahl);
  }

  function start(canvas) {
    basis.starteSzene(canvas, {
      teile: TEILE, weg: { ORT: Stromkreis.ORT, wege3d: anordnungVon(S.aktiv).wege3d }, beiBuchse: buchse,
      stoffe: V.mitCode ? Object.keys(STOFFE) : [], stoffnamen: TEXTE.stoffe,
    }, zeigeTisch);
    watchEffect(zeigeTisch);
    window.labor = { S, get szene() { return ui.szene; }, get hell() { return ergebnis.value.hell; } }; // für Tests
  }

  // ---------- Bedienen ----------
  function merkeKabel() {
    const b = bau.value;
    const { ok } = b;
    const kabel = [...b.kabel];
    verlauf.merke('Kabel', () => {
      b.kabel = kabel;
      kabelGeaendert();
      b.ok = ok;
    });
  }
  function merkeStellung(was, art, teil) {
    const vorher = tisch[art][teil];
    verlauf.merke(was, () => { tisch[art][teil] = vorher; });
  }
  function setzeProbe(stoff) {
    const vorher = tisch.stoff;
    if (vorher !== stoff) verlauf.merke('Probe', () => { tisch.stoff = vorher; });
    tisch.stoff = stoff;
  }
  // Nach dem Neuladen ist der Verlauf leer, dann geht beim Bauen immer noch das letzte Kabel ab.
  const letzteAktion = () => (ui.wahl ? 'gewählte Buchse' : verlauf.letzte()?.was || (steckbar() && bau.value.kabel.length ? 'Kabel' : ''));
  function rueckgaengig() {
    ui.hinweis = '';
    if (ui.wahl) ui.wahl = null;
    else if (verlauf.letzte()) verlauf.nimmZurueck();
    else if (letzteAktion()) {
      bau.value.kabel.pop();
      kabelGeaendert();
    }
  }

  function kabelGeaendert() {
    bau.value.ok = false;
    ui.meldung = {};
    ui.wahl = null;
    ui.abschnitt = 0;
  }

  // Getippt auf eine Buchse (3D oder Schaltplan) oder auf eine Probe am Tisch ("stoff:holz")
  function buchse(id) {
    ui.hinweis = '';
    if (id.startsWith('stoff:')) {
      if (!testet()) ui.hinweis = 'Die Proben testest du in den nächsten Schritten.';
      else {
        legeEin(id.slice(6));
        ui.hinweis = ui.meldung.stoff?.[1] || '';
      }
      return;
    }
    if (!steckbar()) return;
    if (!ui.wahl) ui.wahl = id;
    else if (ui.wahl === id) ui.wahl = null;
    else {
      const { kabel } = bau.value;
      if (!kabel.some(k => k.includes(id) && k.includes(ui.wahl))) {
        merkeKabel();
        kabel.push([ui.wahl, id]);
      }
      kabelGeaendert();
    }
  }

  function entferneKabel(i) {
    merkeKabel();
    bau.value.kabel.splice(i, 1);
    kabelGeaendert();
  }

  function status() {
    const dreiD = ui.szene !== null && ui.ansicht === '3d';
    if (ergebnis.value.kurz) return 'Kurzschluss! Kabel und Batterie werden heiß. Entferne ein Kabel.';
    if (ui.wahl) return `${BUCHSEN[ui.wahl]} gewählt. Tippe auf die zweite Buchse.`;
    if (testet()) return dreiD ? 'Ziehen dreht den Tisch. Du kannst die Proben rechts antippen.' : 'Lege die Proben mit den Knöpfen ein.';
    if (!steckbar()) return 'In diesem Schritt werden keine Kabel gesteckt.';
    if (ui.szene === null) return '3D ist auf diesem Gerät nicht verfügbar. Nutze den Schaltplan.';
    return dreiD ? 'Ziehen dreht den Tisch. Tippen wählt eine Buchse.' : 'Wähle zwei Buchsen, um sie zu verbinden.';
  }

  // Knöpfe unter dem Tisch
  function kasten() {
    const { schalter, entfernt, stoff } = tisch;
    const knoepfe = [];
    if (testet()) {
      if (stoff && ui.szene && ui.ansicht === '3d') knoepfe.push({ id: 'nah', text: 'Probe aus der Nähe', tun: () => ui.szene.blick('probe') });
      knoepfe.push({ id: 'raus', text: `${stoff ? TEXTE.stoffe[stoff] : 'Probe'} herausnehmen`, aus: !stoff, tun: () => setzeProbe(null) });
    }
    if (!steckbar()) return knoepfe;
    for (const teil of teile.value) {
      const { name } = TEILE[teil];
      const kipp = { art: 'kipp', id: `k-${teil}`, name };
      const an = !!schalter[teil];
      const schalte = () => {
        merkeStellung('Schalter', 'schalter', teil);
        schalter[teil] = !schalter[teil];
      };
      if (teil.startsWith('schalter')) knoepfe.push({ ...kipp, stellung: an ? 'geschlossen' : 'offen', rechts: an, an, tun: schalte });
      if (teil.startsWith('wechsel')) knoepfe.push({ ...kipp, stellung: `Weg ${an ? 'B' : 'A'}`, rechts: an, tun: schalte });
      if (teil.startsWith('lampe') && teile.value.includes('lampe2')) {
        knoepfe.push({
          ...kipp, stellung: entfernt[teil] ? 'herausgedreht' : 'eingedreht', rechts: !entfernt[teil], an: !entfernt[teil],
          tun: () => {
            merkeStellung('Lampe', 'entfernt', teil);
            entfernt[teil] = !entfernt[teil];
          },
        });
      }
    }
    return knoepfe;
  }

  // ---------- Schritte ----------
  function geheZu(nummer) {
    S.schritt = nummer;
    S.aktiv = schritt.value.a;
    raeumeAuf();
  }
  function weiter() {
    geheZu(Math.min(V.schritte.length, S.schritt + 1));
    scrollTo({ top: 0 });
  }

  // ---------- Schaltung ----------
  const mitVorlage = () => S.niveau === 1 || (S.niveau === 2 && !MIT_TABELLE.includes(S.aktiv));
  const zeigtVorlage = () => mitVorlage() || bau.value.hilfen >= 3;
  // Wer die Vorlage schon sieht, braucht die dritte Hilfe („Baue nach Plan“) nicht.
  const hilfenMoeglich = () => Math.max(bau.value.hilfen, mitVorlage() ? 2 : 3);
  const oeffneHilfe = () => { bau.value.hilfen++; };
  function hilfen() {
    if (abschnitt.value.art !== 'bauen') return { offen: [], weitere: false };
    const offen = [...TEXTE.hilfen[S.aktiv], TEXTE.hilfen.plan].slice(0, bau.value.hilfen).map(t);
    return { offen, weitere: bau.value.hilfen < hilfenMoeglich() };
  }

  function pruefeSchaltung() {
    const { ok, fehler } = Stromkreis.pruefe(S.aktiv, bau.value.kabel);
    bau.value.versuche++;
    bau.value.ok = ok;
    if (!ok) bau.value.fehler.push(fehler);
    sage('bau', ok ? 'gut' : 'fehler', t(TEXTE.pruefung[ok ? 'ok' : fehler]));
  }

  // ---------- Fragen und Tabelle ----------
  const nochmalGeprueft = bisher => ({ geprueft: true, versuche: (bisher?.versuche || 0) + 1 });

  function antworte(gruppe, frage, wert) {
    S.antwort[frage] = wert;
    if (S.gruppe[gruppe]) S.gruppe[gruppe].geprueft = false;
  }
  function pruefeFragen(gruppe) {
    S.gruppe[gruppe] = nochmalGeprueft(S.gruppe[gruppe]);
  }

  function trageEin(zeile, wert) {
    S.tab[S.aktiv][zeile] = wert;
    if (S.tabGeprueft[S.aktiv]) S.tabGeprueft[S.aktiv].geprueft = false;
    ui.meldung = {};
  }
  function pruefeTabelle() {
    if (!bau.value.ok) return sage('tab', 'fehler', t(TEXTE.meldung.tabelleErst));
    S.tabGeprueft[S.aktiv] = nochmalGeprueft(S.tabGeprueft[S.aktiv]);
    const ok = pruefstand.tabelleOk(S.aktiv);
    sage('tab', ok ? 'gut' : 'fehler', t(TEXTE.meldung[ok ? 'tabelleOk' : 'tabelleNein']));
  }

  // ---------- Proben und Kisten ----------
  function legeEin(stoff) {
    ui.hinweis = '';
    if (!S.bau.probe.ok) return sage('stoff', 'fehler', t(TEXTE.meldung.erstbauen));
    if (!STOFFE[stoff].kiste && !S.stoffe[stoff]?.v) return sage('stoff', 'fehler', t(TEXTE.meldung.erstvermuten));
    setzeProbe(stoff);
    S.stoffe[stoff] = { ...S.stoffe[stoff], getestet: true };
    ui.meldung = {};
  }
  function vermute(stoff, wert) {
    S.stoffe[stoff] = { ...S.stoffe[stoff], v: wert };
  }
  function beobachte(stoff, wert) {
    S.stoffe[stoff].b = wert;
    if (wert && !pruefstand.beobachtet(stoff)) S.stoffFehler++;
    if (STOFFE[stoff].kiste) S.stoffe[stoff].v = ''; // neuer Befund, neuer Schluss
  }
  function oeffneKiste(kiste) {
    S.stoffe[kiste].offen = true;
    setzeProbe(kiste);
  }

  // ---------- Abschnitte und Hauptknopf ----------
  const abschnitte = computed(() => {
    const { art, a, f } = schritt.value;
    const liste = [];
    if (art === 'bau') {
      liste.push({ art: 'bauen', pruefung: { id: 'pruefe', text: 'Schaltung prüfen', fertig: bau.value.ok, tun: pruefeSchaltung } });
      if (MIT_TABELLE.includes(a)) liste.push({ art: 'tabelle', pruefung: { id: 'pruefeTab', text: 'Tabelle prüfen', fertig: pruefstand.tabelleOk(a), tun: pruefeTabelle } });
    }
    if (f) liste.push({ art: 'fragen', pruefung: { id: `pf-${f}`, text: 'Antworten prüfen', fertig: pruefstand.fragenOk(f), tun: () => pruefeFragen(f) } });
    return liste.length ? liste : [{ art }];
  });
  const { abschnitt, abschnittText, hauptknopf } = useAbschnitte({ ui, abschnitte, weiter });

  function schrittKopf() {
    const { art, id, titel, f } = schritt.value;
    const extra = art === 'bau' && TEXTE.abschnitt[abschnitt.value.art === 'fragen' ? f : abschnitt.value.art];
    return extra ? { titel: extra[0], text: extra[1] } : { titel, text: TEXTE.schritt[id] };
  }

  // ---------- Nachweis ----------
  const alsText = () => [
    `${V.titel}, ${S.kuerzel || 'ohne Kürzel'}${V.mitCode ? `, Startcode ${S.code}` : ''}, Niveau ${NIVEAU[S.niveau]}`,
    ...pruefstand.pruefliste().map(({ name, ok, info }) => `${ok ? 'Erfüllt' : 'Offen'} – ${name}: ${info}`),
    `Eigener Text: ${S.text || '–'}`,
  ].join('\n');

  const labor = {
    ...basis, ...pruefstand,
    V, tisch, schritt, bau, ergebnis,
    frage: V.frage, offen: V.offen,
    glossar: TEXTE.glossar.filter(([, , bild]) => V.woerter.includes(bild)).map(([wort, satz, bild]) => ({ wort, satz, bild: WORTBILDER[bild] })),
    schrittNamen: V.schritte.map(s => s.name),
    schrittFertig: nummer => pruefstand.fertig(V.schritte[nummer - 1]),
    schrittKopf, abschnitt, abschnittText, hauptknopf,
    gefahr: () => ergebnis.value.kurz,
    art: () => schritt.value.art,
    zeigtDiagramm: () => false,
    tischplan: () => ({ aufgabe: S.aktiv, kabel: bau.value.kabel }),
    start, status, kasten, letzteAktion, rueckgaengig, buchse, geheZu, weiter,
    setzeNiveau,
    entferneKabel, zeigtVorlage, hilfen, oeffneHilfe, pruefeSchaltung,
    antworte, pruefeFragen, trageEin, pruefeTabelle,
    legeEin, vermute, beobachte, oeffneKiste,
    Nachweis: StromkreisNachweis,
    speichern: () => basis.speichern(labor), // Zwischenstand
    speichereNachweis: () => basis.speichereNachweis(labor, V.titel),
    kopieren: () => basis.kopieren(alsText()),
    leeren() {
      basis.leeren();
      raeumeAuf();
      ui.szene?.blick('schraeg');
    },
    async laden(datei) {
      if (!await basis.laden(datei)) return;
      const { hinweis } = ui;
      raeumeAuf();
      ui.hinweis = hinweis;
    },
  };
  return labor;
}
