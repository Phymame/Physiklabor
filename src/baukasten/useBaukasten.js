import { computed, markRaw, reactive, watch, watchEffect } from 'vue';
import { NIVEAU, komma, zahlAus } from '../lib/anzeige.js';
import { useAbschnitte } from '../composables/useAbschnitte.js';
import { folgeNiveau } from '../composables/useNiveau.js';
import { useVersuchsstand } from '../composables/useVersuchsstand.js';
import BaukastenNachweis from './komponenten/BaukastenNachweis.vue';
import { passtAblesung, useAuswertung } from './auswertung.js';
import { erstellePruefstand, falschePlaetze } from './pruefstand.js';
import { zufallAus } from './rechnen.js';
import { definitionZu } from './register.js';
import { reglerwert, schritteVon, standFuer } from './stand.js';
import { baueBuehne } from './buehne.js';
import { TEXTE } from './texte.js';

/** Ablauf der Simulation für alle Versuche aus dem Baukasten. Was sie unterscheidet, steht in versuche/<id>/index.js. */
export function useBaukasten({ versuch, stand }) {
  const def = definitionZu(versuch);
  const { messen, beobachten, aufbau, lauf } = def;
  const SCHRITTE = schritteVon(def);
  const basis = useVersuchsstand({ versuch, stand, ...standFuer(versuch, def), meldung: TEXTE.meldung, Nachweis: BaukastenNachweis });
  const { S, ui, t, sage } = basis;
  Object.assign(ui, { zeit: 0, laeuft: false, teil: '', platz: '' });
  const schritt = computed(() => SCHRITTE[S.schritt - 1]);

  // ---------- Zustand am Tisch ----------
  const parameter = computed(() => def.parameter(zufallAus(S.code)));
  const regler = () => (def.regler || []).filter(r => (r.ab || 1) <= S.niveau);
  const ende = e => (lauf ? lauf.ende(e, parameter.value) : 0);
  function zustand(e, zeit) {
    const aufgebaut = !falschePlaetze(def, S.plaetze).length;
    const z = { e, p: parameter.value, zeit, fertig: !lauf || zeit >= ende(e) - 1e-9, plaetze: S.plaetze, aufgebaut, niveau: S.niveau, r: null };
    if (aufgebaut) z.r = def.rechne(e, z.p, zeit);
    return z;
  }
  const z = computed(() => zustand({ ...S.e }, ui.zeit));
  const soll = fall => { // richtige Beobachtung eines Falls, gerechnet am Ende des Ablaufs
    const e = { ...S.e, ...fall.einstellung };
    const r = def.rechne(e, parameter.value, lauf ? ende(e) : 0);
    return beobachten.soll(r, { ...zustand(e, ende(e)), r, fall });
  };
  const pruefstand = erstellePruefstand(S, def, soll);

  // ---------- 3D ----------
  const aufbaubild = reactive({ url: '' });
  const zeigeTisch = () => ui.szene?.zeige(z.value, ui.platz);
  function start(canvas) {
    const szene = baueBuehne(canvas, def, { beiPlatz: tippePlatz, beiZiehen: (id, wert) => stelle(id, wert) });
    ui.szene = szene && markRaw(szene);
    document.fonts?.ready.then(() => { if (ui.szene) { ui.szene.schriftDa(); zeigeTisch(); } });
    watchEffect(zeigeTisch);
    watch(schritt, () => { if (schritt.value.art === 'nachweis' && ui.szene) { zeigeTisch(); aufbaubild.url = ui.szene.bild(); } }, { immediate: true });
    window.labor = labor; // für Tests
  }

  // ---------- Ablauf mit Zeit ----------
  let letzteUhr = 0;
  function takt(uhr) {
    if (!ui.laeuft) return;
    const seit = Math.min(0.1, (uhr - letzteUhr) / 1000);
    letzteUhr = uhr;
    ui.zeit = Math.min(ende(S.e), ui.zeit + seit * (typeof lauf.tempo === 'function' ? lauf.tempo(S.e, parameter.value) : lauf.tempo || 1));
    if (ui.zeit >= ende(S.e)) ui.laeuft = false;
    else requestAnimationFrame(takt);
  }
  function starteLauf() {
    if (!z.value.aufgebaut) { ui.hinweis = t(TEXTE.aufbauZuerst); return; }
    ui.hinweis = '';
    if (ui.zeit >= ende(S.e)) ui.zeit = 0;
    ui.laeuft = true;
    letzteUhr = performance.now();
    requestAnimationFrame(takt);
  }
  const halte = () => { ui.laeuft = false; };
  const setzeZurueck = () => { ui.laeuft = false; ui.zeit = 0; };
  function springe(zeit = ende(S.e)) { ui.laeuft = false; ui.zeit = Math.min(zeit, ende(S.e)); } // für Tests

  // ---------- Bedienen ----------
  const verlauf = [];
  function stelle(id, wert) {
    const r = regler().find(q => q.id === id);
    if (!r) return;
    const neu = reglerwert(r, wert);
    if (neu === S.e[id]) return;
    if (verlauf.at(-1)?.id !== id) verlauf.push({ id, wert: S.e[id] });
    S.e[id] = neu;
    ui.hinweis = '';
    if (lauf && !r.laufend) setzeZurueck();
  }
  function setzeTeil(platz, teil) {
    if (schritt.value.art !== 'aufbauen') return;
    for (const p in S.plaetze) if (teil && S.plaetze[p] === teil) S.plaetze[p] = '';
    S.plaetze[platz] = teil;
    S.aufbau.ok = false;
    ui.teil = '';
    ui.meldung = {};
  }
  function tippePlatz(platz) {
    if (schritt.value.art !== 'aufbauen') { ui.hinweis = 'Umbauen kannst du im Schritt „Aufbauen“.'; return; }
    ui.hinweis = '';
    if (ui.teil) setzeTeil(platz, ui.teil);
    else if (S.plaetze[platz]) setzeTeil(platz, '');
    else ui.hinweis = `${t(aufbau.plaetze.find(p => p.id === platz).name)}: Wähle zuerst unten ein Teil.`;
  }
  const teile = () => aufbau.teile.filter(x => (x.ab || 1) <= S.niveau);
  const letzteAktion = () => (verlauf.length && schritt.value.art !== 'aufbauen' ? 'Einstellung' : '');
  function rueckgaengig() {
    const v = verlauf.pop();
    if (v) { S.e[v.id] = v.wert; if (lauf) setzeZurueck(); }
  }
  const warnung = () => (z.value.aufgebaut && schritt.value.art !== 'aufbauen' && def.gefahr?.(z.value)) || null;
  function status() {
    if (ui.szene === null) return '3D ist auf diesem Gerät nicht verfügbar. Nutze die Zeichnung.';
    if (ui.teil) return `${t(teile().find(x => x.id === ui.teil).name)} gewählt. Tippe auf einen gelben Platz.`;
    if (schritt.value.art === 'aufbauen') return 'Teil unten wählen, dann auf einen Platz tippen. Oder in der Liste auswählen.';
    const eigener = z.value.aufgebaut && def.status?.(z.value), gefahr = warnung();
    return [gefahr && t(gefahr), eigener ? t(eigener) : 'Ziehen dreht die Ansicht.'].filter(Boolean).join(' ');
  }
  function kasten() {
    if (schritt.value.art === 'aufbauen') {
      return teile().map(x => ({ id: `t-${x.id}`, art: 'material', text: t(x.name), da: Object.values(S.plaetze).includes(x.id) || ui.teil === x.id, tun: () => { ui.teil = ui.teil === x.id ? '' : x.id; } }));
    }
    if (!lauf || !['messen', 'beobachten'].includes(schritt.value.art)) return [];
    return [
      ui.laeuft ? { id: 'halt', text: 'Pause', tun: halte } : { id: 'start', text: ui.zeit > 0 && !z.value.fertig ? 'Weiterlaufen' : t(lauf.knopf || ['Start', 'Start']), tun: starteLauf },
      { id: 'zurueck', text: 'Zurücksetzen', aus: !ui.zeit, tun: setzeZurueck },
    ];
  }

  function pruefeAufbau() {
    const falsch = falschePlaetze(def, S.plaetze), leer = falsch.filter(p => !S.plaetze[p]);
    S.aufbau.versuche++;
    S.aufbau.ok = !falsch.length;
    if (S.aufbau.ok) return sage('aufbau', 'gut', t(TEXTE.aufbauOk));
    const besetzt = falsch.filter(p => S.plaetze[p]);
    S.aufbau.fehler.push(...besetzt);
    if (!besetzt.length) return sage('aufbau', 'fehler', `${t(TEXTE.aufbauLeer)} ${leer.map(p => t(aufbau.plaetze.find(q => q.id === p).name)).join(', ')}`);
    const eigener = aufbau.fehler?.(S.plaetze);
    return sage('aufbau', 'fehler', eigener ? t(eigener) : `${t(TEXTE.aufbauFalsch)} ${besetzt.map(p => t(aufbau.plaetze.find(q => q.id === p).name)).join(', ')}`);
  }

  // ---------- Messen ----------
  const messwertVon = g => (g.aus === 'regler' ? S.e[g.id] : g.aus === 'zeit' ? +ui.zeit.toFixed(3) : (g.wert ? g.wert(z.value.r, z.value) : z.value.r[g.id]));
  // texte: { Größe: Eingabe }. Liefert true, wenn der Messwert in der Tabelle steht.
  function trageEin(texte) {
    if (!z.value.aufgebaut) { sage('messen', 'fehler', t(TEXTE.aufbauZuerst)); return false; }
    if (lauf && !lauf.jederzeit && !z.value.fertig) { sage('messen', 'fehler', t(TEXTE.laeuft)); return false; }
    if (ui.laeuft) { halte(); sage('messen', 'tipp', t(TEXTE.angehalten)); return false; }
    const nicht = messen.messbar?.(z.value);
    if (nicht) { sage('messen', 'fehler', t(nicht)); return false; }
    const abzulesen = messen.groessen.filter(g => g.aus === 'ablesen');
    const wert = {};
    for (const g of messen.groessen) if (g.aus !== 'rechnen') wert[g.id] = g.aus === 'ablesen' ? zahlAus(texte[g.id]) : messwertVon(g);
    if (abzulesen.some(g => !Number.isFinite(wert[g.id]))) { sage('messen', 'fehler', t(TEXTE.zahl)); return false; }
    const falsch = abzulesen.filter(g => !passtAblesung(g.toleranz, wert[g.id], messwertVon(g)));
    if (falsch.length) {
      S.ablesefehler++;
      sage('messen', 'fehler', `${t(TEXTE.abgelesen)} ${falsch.map(g => t(g.name)).join(', ')}`);
      return false;
    }
    S.werte.push({ ...wert, e: { ...S.e }, ok: true });
    S.punkte = 0;
    S.rechnung = { versuche: S.rechnung.versuche || 0 };
    if (S.werte.length > 1 && !pruefstand.fair()) sage('messen', 'tipp', t(TEXTE.unfair));
    else sage('messen', 'gut', t(TEXTE.eingetragen));
    return true;
  }
  function loescheWert(i) {
    S.werte.splice(i, 1);
    S.punkte = 0;
    ui.meldung = {};
  }

  // ---------- Beobachten ----------
  const eingestellt = fall => z.value.aufgebaut && z.value.fertig && Object.entries(fall.einstellung).every(([k, wert]) => S.e[k] === wert);
  watch(() => beobachten && ['beobachten'].includes(schritt.value.art) && pruefstand.faelle().find(eingestellt)?.id, id => { if (id) S.gesehen[id] = true; }, { immediate: true });
  function beobachte(fall, feld, wert) {
    S.beob[fall][feld] = wert;
    S.beobGeprueft.geprueft = false;
  }
  function pruefeBeobachtung() {
    S.beobGeprueft.versuche++;
    S.beobGeprueft.geprueft = true;
    const ungesehen = pruefstand.faelle().filter(f => !S.gesehen[f.id]);
    const namen = liste => liste.map(f => t(f.name)).join(', ');
    if (ungesehen.length || !pruefstand.vollstaendig()) sage('beobachten', 'fehler', t(TEXTE.beobLeer) + (ungesehen.length ? ` ${namen(ungesehen)}` : ''));
    else if (pruefstand.falscheFaelle().length) sage('beobachten', 'fehler', `${t(TEXTE.beobFalsch)} ${namen(pruefstand.falscheFaelle())}`);
    else sage('beobachten', 'gut', t(TEXTE.beobOk));
  }

  // ---------- Schritte ----------
  function geheZu(nummer) {
    verlauf.length = 0;
    halte();
    S.schritt = nummer;
    Object.assign(ui, { teil: '', platz: '', meldung: {}, hinweis: '', abschnitt: 0, karte: '' });
  }
  function weiter() {
    geheZu(Math.min(SCHRITTE.length, S.schritt + 1));
    scrollTo({ top: 0 });
  }
  function setzeNiveau(niveau) {
    S.niveau = niveau;
    for (const r of def.regler || []) if ((r.ab || 1) > niveau) S.e[r.id] = r.start; // auf diesem Niveau fest
    for (const p in S.plaetze) if (S.plaetze[p] && !teile().some(x => x.id === S.plaetze[p])) S.plaetze[p] = '';
  }
  folgeNiveau(S, setzeNiveau);
  function hilfen() {
    const alle = def.hilfen[schritt.value.art] || [];
    const offen = alle.slice(0, S.hilfen[schritt.value.art] || 0).map(t);
    return { offen, weitere: offen.length < alle.length };
  }
  const oeffneHilfe = () => { S.hilfen[schritt.value.art] = (S.hilfen[schritt.value.art] || 0) + 1; };

  const auswertung = useAuswertung({ basis, pruefstand, deuten: def.deuten });
  const abschnitte = computed(() => {
    const { art } = schritt.value;
    if (art === 'aufbauen') return [{ art, pruefung: { id: 'pruefeAufbau', text: 'Aufbau prüfen', fertig: S.aufbau.ok, tun: pruefeAufbau } }];
    if (art === 'beobachten') return [{ art, pruefung: { id: 'pruefeBeob', text: 'Beobachtungen prüfen', fertig: pruefstand.beobachtet(), tun: pruefeBeobachtung } }];
    if (art === 'deuten') return [{ art, pruefung: { id: 'pruefeDeuten', text: 'Antworten prüfen', fertig: pruefstand.gedeutet(), tun: auswertung.pruefeDeutung } }];
    if (art !== 'auswerten') return [{ art }];
    const rechnen = { art: 'rechnen', pruefung: pruefstand.rechnungen().length ? { id: 'pruefeR', text: 'Rechnung prüfen', fertig: pruefstand.gerechnet(), tun: auswertung.pruefeRechnungen } : undefined };
    return [...(def.auswerten.diagramm ? [{ art: 'zeichnen' }] : []), ...(def.auswerten.rechnungen ? [rechnen] : [])];
  });
  const ablauf = useAbschnitte({ ui, abschnitte, weiter });

  const alsText = () => [
    `${def.titel}, ${S.kuerzel || 'ohne Kürzel'}, Startcode ${S.code}, Niveau ${NIVEAU[S.niveau]}`,
    ...pruefstand.pruefliste().map(({ name, ok, info }) => `${ok ? 'Erfüllt' : 'Offen'} – ${name}: ${info}`),
    ...(messen ? pruefstand.guteWerte().map(w => messen.groessen.map(g => `${g.kopf}: ${zelle(g, w[g.id])}`).join('; ')) : []),
    ...(beobachten ? pruefstand.faelle().map(f => `${f.name[0]}: ${beobachten.felder.map(x => feldtext(x, S.beob[f.id][x.id])).join(', ')}`) : []),
    `Eigener Text: ${S.text || '–'}`,
  ].join('\n');
  const zelle = (g, wert) => (typeof wert === 'number' ? komma(wert, g.stellen ?? 1) : wahltext(g.id, wert));
  const wahltext = (id, wert) => { const w = def.regler?.find(r => r.id === id)?.wahl?.find(([k]) => k === wert); return w ? t(w[1]) : String(wert ?? '–'); };
  const feldtext = (feld, wert) => { const w = feld.wahl.find(([k]) => k === wert); return w ? t(w[1]) : '–'; };

  const labor = {
    ...basis, ...pruefstand, ...auswertung, ...ablauf,
    versuch: { id: versuch }, V: { titel: def.titel, frage: def.frage }, def, teile: { messen, beobachten, auswerten: def.auswerten }, TEXTE, z, aufbaubild,
    frage: def.frage, offen: def.offen, fragen: def.deuten, glossar: def.glossar.map(([wort, satz, bild]) => ({ wort, satz: t(satz), bild })),
    schrittNamen: SCHRITTE.map(s => s.name),
    schrittFertig: nummer => pruefstand.fertig(SCHRITTE[nummer - 1].art),
    schrittKopf: () => ({ titel: t(schritt.value.titel), text: def.auftrag?.[ablauf.abschnitt.value.art] || (ablauf.abschnitt.value.art === 'rechnen' ? TEXTE.schritt.rechnen : TEXTE.schritt[schritt.value.art]) }),
    art: () => schritt.value.art,
    zeichnetGerade: () => ablauf.abschnitt.value.art === 'zeichnen',
    zeigtDiagramm: () => !!def.auswerten?.diagramm && ['auswerten', 'deuten'].includes(schritt.value.art),
    tischplan: () => ({ zustand: z.value }), gefahr: () => !!warnung(),
    regler, teileWahl: teile, stelle, setzeTeil, eingestellt, beobachte, trageEin, loescheWert, messwertVon, zelle, feldtext, wahltext,
    soll, springe, get szene() { return ui.szene; },
    start, status, kasten, letzteAktion, rueckgaengig, geheZu, weiter, setzeNiveau, hilfen, oeffneHilfe,
    Nachweis: BaukastenNachweis,
    speichern: () => basis.speichern(labor),
    speichereNachweis: () => basis.speichereNachweis(labor, def.titel),
    kopieren: () => basis.kopieren(alsText()),
    leeren() { basis.leeren(); setzeZurueck(); verlauf.length = 0; aufbaubild.url = ''; },
    async laden(datei) {
      if (!await basis.laden(datei)) return;
      setzeZurueck();
      aufbaubild.url = '';
      if (schritt.value.art === 'nachweis') S.schritt--;
    },
  };
  return labor;
}
