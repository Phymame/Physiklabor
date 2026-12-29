import { codeAus, eineAus, ganzzahl, liste, neuerCode, textBis } from '../lib/eingaben.js';

export const schritteVon = def => [
  { art: 'vermuten', name: 'Vermuten', titel: ['Was vermutest du?', 'Was glaubst du?'] },
  { art: 'aufbauen', name: 'Aufbauen', titel: ['Baue den Versuch auf', 'Baue den Versuch auf'] },
  def.messen ? { art: 'messen', name: 'Messen', titel: ['Miss und trage ein', 'Miss und schreibe auf'] } : { art: 'beobachten', name: 'Beobachten', titel: ['Beobachte und trage ein', 'Schau genau hin'] },
  ...(def.auswerten ? [{ art: 'auswerten', name: 'Auswerten', titel: ['Werte deine Messung aus', 'Was sagen deine Zahlen?'] }] : []),
  { art: 'deuten', name: 'Deuten', titel: ['Was bedeutet das Ergebnis?', 'Was bedeutet das?'] },
  { art: 'nachweis', name: 'Nachweis', titel: ['Dein Versuchsnachweis', 'Dein Versuchsnachweis'] },
];

export const startwerte = def => Object.fromEntries((def.regler || []).map(r => [r.id, r.start]));
export const wahlwerte = r => r.wahl.map(([wert]) => wert);
/** Wert eines Reglers in erlaubter Form */
export function reglerwert(r, wert) {
  if (r.wahl) return wahlwerte(r).includes(wert) ? wert : r.start;
  if (typeof wert !== 'number' || !Number.isFinite(wert)) return r.start;
  return +Math.max(r.min, Math.min(r.max, r.min + Math.round((wert - r.min) / r.schritt) * r.schritt)).toFixed(6);
}

const auswahl = (def, d) => ({ ...Object.fromEntries(def.deuten.map(f => [f.id, eineAus(d?.[f.id], f.a.map(([w]) => w))])), versuche: ganzzahl(d?.versuche), geprueft: d?.geprueft === true });
const rechnungen = d => Object.fromEntries([['versuche', ganzzahl(d?.versuche)], ...Object.entries(d && typeof d === 'object' ? d : {}).slice(0, 20)
  .filter(([k, r]) => /^[a-z0-9]{1,12}$/i.test(k) && r && typeof r === 'object').map(([k, r]) => [k, { text: textBis(r.text, 20), geprueft: r.geprueft === true }])]);
const beobachtungen = (faelle, felder, d) => Object.fromEntries(faelle.map(f => [f.id, Object.fromEntries(felder.map(x => [x.id, eineAus(d?.[f.id]?.[x.id], x.wahl.map(([w]) => w))]))]));
const messwerte = (groessen, d) => liste(d).filter(w => w && groessen.filter(g => g.aus !== 'rechnen').every(g => Number.isFinite(w[g.id]) || (g.aus === 'regler' && typeof w[g.id] === 'string' && w[g.id].length < 30)));

function gemeinsam(n, d) {
  n.einfach = d.einfach === true;
  n.warum = textBis(d.warum, 5000);
  n.text = textBis(d.text, 9000);
  n.kuerzel = textBis(d.kuerzel, 20);
  n.punkte = ganzzahl(d.punkte);
  n.punktfehler = ganzzahl(d.punktfehler);
}

/** Leerer Stand und Prüfung geladener Stände der Simulation */
export function standFuer(id, def) {
  const { regler = [], messen, beobachten } = def;
  const neu = (niveau = 1, code = neuerCode()) => ({
    versuch: id, code, niveau, einfach: false, schritt: 1, vermutung: '', warum: '',
    plaetze: Object.fromEntries(def.aufbau.plaetze.map(p => [p.id, ''])), aufbau: { versuche: 0, ok: false, fehler: [] }, hilfen: {},
    e: startwerte(def), werte: [], ablesefehler: 0,
    ...(beobachten && { beob: beobachtungen(beobachten.faelle, beobachten.felder), gesehen: {}, beobGeprueft: { geprueft: false, versuche: 0 } }),
    achsen: { x: '', y: '', versuche: 0 }, punkte: 0, punktfehler: 0, rechnung: {}, deuten: {}, text: '', kuerzel: '',
  });
  function lies(d) {
    if (!d || typeof d !== 'object' || d.versuch !== id || typeof d.code !== 'string') return null;
    const n = neu(ganzzahl(d.niveau, 1, 3), codeAus(d.code));
    gemeinsam(n, d);
    n.schritt = ganzzahl(d.schritt, 1, schritteVon(def).length);
    n.vermutung = eineAus(d.vermutung, def.vermutung.antworten.map(([w]) => w));
    for (const p of def.aufbau.plaetze) n.plaetze[p.id] = eineAus(d.plaetze?.[p.id], def.aufbau.teile.map(t => t.id));
    n.aufbau = { versuche: ganzzahl(d.aufbau?.versuche), ok: d.aufbau?.ok === true, fehler: liste(d.aufbau?.fehler).filter(f => def.aufbau.plaetze.some(p => p.id === f)) };
    for (const { art } of schritteVon(def)) n.hilfen[art] = ganzzahl(d.hilfen?.[art], 0, (def.hilfen[art] || []).length);
    for (const r of regler) n.e[r.id] = reglerwert(r, d.e?.[r.id]);
    if (messen) {
      n.werte = messwerte(messen.groessen, d.werte).map(w => ({
        ...Object.fromEntries(messen.groessen.filter(g => g.aus !== 'rechnen').map(g => [g.id, w[g.id]])),
        e: Object.fromEntries(regler.map(r => [r.id, reglerwert(r, w.e?.[r.id])])), ok: w.ok === true,
      }));
    }
    if (beobachten) {
      n.beob = beobachtungen(beobachten.faelle, beobachten.felder, d.beob);
      for (const f of beobachten.faelle) if (d.gesehen?.[f.id] === true) n.gesehen[f.id] = true;
      n.beobGeprueft = { geprueft: d.beobGeprueft?.geprueft === true, versuche: ganzzahl(d.beobGeprueft?.versuche) };
    }
    n.ablesefehler = ganzzahl(d.ablesefehler);
    const ids = (messen?.groessen || []).map(g => g.id);
    n.achsen = { x: eineAus(d.achsen?.x, ids), y: eineAus(d.achsen?.y, ids), versuche: ganzzahl(d.achsen?.versuche) };
    n.rechnung = rechnungen(d.rechnung);
    n.deuten = auswahl(def, d.deuten);
    return n;
  }
  return { neu, lies };
}

/** Was im echten Versuch gemessen oder beobachtet wird: wie in der Simulation, wenn def.echt nichts anderes sagt */
export function echtVon(def) {
  const echt = def.echt || {};
  return {
    ...echt,
    messen: def.messen && { ...def.messen, ...echt.messen, groessen: (echt.messen?.groessen || def.messen.groessen) },
    beobachten: def.beobachten && { ...def.beobachten, ...echt.beobachten },
    auswerten: echt.auswerten === undefined ? def.auswerten : echt.auswerten,
  };
}

/** Stand des echten Versuchs */
export function echtStandFuer(id, def, vorgabe) {
  const { messen, beobachten } = echtVon(def);
  const neu = (niveau = vorgabe.niveau) => ({
    versuch: `${id}-real`, niveau, einfach: vorgabe.einfach, gelesen: false, gesehen: false, vermutung: '', warum: '',
    werte: [], ...(beobachten && { beob: beobachtungen(beobachten.faelle, beobachten.felder) }), beobGeprueft: { geprueft: false, versuche: 0 },
    punkte: 0, punktfehler: 0, rechnung: {}, deuten: {}, text: '', kuerzel: '',
  });
  function lies(d) {
    if (!d || typeof d !== 'object' || d.versuch !== `${id}-real`) return null;
    const n = neu(ganzzahl(d.niveau, 1, 3));
    gemeinsam(n, d);
    n.gelesen = d.gelesen === true;
    n.gesehen = d.gesehen === true;
    n.vermutung = eineAus(d.vermutung, def.vermutung.antworten.map(([w]) => w));
    if (messen) n.werte = messwerte(messen.groessen, d.werte).map(w => ({ ...Object.fromEntries(messen.groessen.filter(g => g.aus !== 'rechnen').map(g => [g.id, w[g.id]])), ok: true }));
    if (beobachten) n.beob = beobachtungen(beobachten.faelle, beobachten.felder, d.beob);
    n.beobGeprueft = { geprueft: d.beobGeprueft?.geprueft === true, versuche: ganzzahl(d.beobGeprueft?.versuche) };
    n.rechnung = rechnungen(d.rechnung);
    n.deuten = auswahl(def, d.deuten);
    return n;
  }
  return { neu, lies };
}
