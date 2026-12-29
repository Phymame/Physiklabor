// Prüft, was in einem Versuch aus dem Baukasten erledigt ist. Die Simulation und der echte Versuch nutzen dieselben Teile.
import { zahlAus } from '../lib/anzeige.js';
import { erlaubt } from './rechnen.js';

const ab = niveau => eintrag => (eintrag.ab || 1) <= niveau;
const jeNiveau = (wert, niveau) => (wert && typeof wert === 'object' ? wert[niveau] : wert);

/** Falsch besetzte Plätze. Ein Platz darf mehrere richtige Teile haben. */
export const falschePlaetze = (def, plaetze) => def.aufbau.plaetze.filter(p => ![def.aufbau.loesung[p.id]].flat().includes(plaetze[p.id])).map(p => p.id);
/** Alle Plätze richtig besetzt, für Skizzen */
export function richtigePlaetze(def) {
  const belegt = new Set();
  return Object.fromEntries(def.aufbau.plaetze.map(p => {
    const teil = [def.aufbau.loesung[p.id]].flat().find(t => !belegt.has(t));
    belegt.add(teil);
    return [p.id, teil];
  }));
}

/** Werte aus mehreren Reglern oder eine berechnete Spalte dazu */
export const ergaenzt = (groessen, w) => groessen.filter(g => g.aus === 'rechnen').reduce((neu, g) => ({ ...neu, [g.id]: g.berechne(neu) }), { ...w });

/** Messreihe, Diagramm, Rechnung, Fragen. teile: { messen, beobachten, auswerten, deuten } */
export function erstelleAuswertung(S, def, echt = false) {
  const { messen, beobachten, auswerten, deuten } = def;
  const x = messen?.x;
  const werte = () => S.werte;
  const guteWerte = () => S.werte.filter(w => w.ok).map(w => ergaenzt(messen.groessen, w)).sort((a, b) => (typeof a[x] === 'number' ? a[x] - b[x] : 0));

  function ziele() { // [erfüllt, Textpaar]
    if (!messen) return [];
    const gute = guteWerte(), verschieden = new Set(gute.map(w => w[x])), soll = jeNiveau(messen.mindest, S.niveau);
    const g = messen.groessen.find(q => q.id === x);
    const liste = [[verschieden.size >= soll, [`${soll} verschiedene Werte (${verschieden.size})`, `${soll} verschiedene Werte (${verschieden.size})`]]];
    if (messen.spanne && (!echt || messen.spanneEcht)) {
      const [von, bis] = messen.spanne, zahlen = [...verschieden];
      liste.push([zahlen.some(z => z <= von) && zahlen.some(z => z >= bis), [`${g.kopf}: ein Wert bis ${String(von).replace('.', ',')} und einer ab ${String(bis).replace('.', ',')}`, `${g.kopf}: ein Wert bis ${String(von).replace('.', ',')} und einer ab ${String(bis).replace('.', ',')}`]]);
    }
    if (!echt && messen.gleich?.some(id => (def.regler.find(r => r.id === id).ab || 1) <= S.niveau)) liste.push([gute.length > 0 && fair(), messen.gleichText || ['Nur eine Größe verändert, alles andere blieb gleich', 'Nur eine Sache geändert']]);
    return [...liste, ...(messen.ziele?.(gute) || [])];
  }
  const fair = () => (messen?.gleich || []).every(id => new Set(guteWerte().map(w => w.e?.[id])).size <= 1);
  const gemessen = () => !messen || ziele().every(([ok]) => ok);
  const naechsterWert = () => (messen?.vorschlag || []).find(v => !S.werte.some(w => w.ok && (typeof v === 'number' ? Math.abs(w[x] - v) < 1e-6 : w[x] === v)));

  // Beobachten
  const faelle = () => (beobachten?.faelle || []).filter(ab(S.niveau));
  const vollstaendig = () => faelle().every(f => beobachten.felder.every(q => S.beob[f.id][q.id]));

  // Zeichnen: auf Niveau 1 und 2 genügen drei Punkte, den Rest ergänzt die App
  const diagramm = auswerten?.diagramm;
  const punkteSoll = () => (S.niveau === 3 ? Math.min(6, guteWerte().length) : Math.min(3, guteWerte().length));
  const achsen = () => {
    const gute = guteWerte(), hol = a => (typeof a === 'function' ? a(gute) : a);
    return { rechts: hol(diagramm.rechts), oben: hol(diagramm.oben) };
  };
  const achsenOk = () => echt || S.niveau < 3 || (S.achsen.x === diagramm.x && S.achsen.y === diagramm.y);
  const gezeichnet = () => !diagramm || (guteWerte().length > 1 && S.punkte >= punkteSoll());
  const naechsterPunkt = () => (diagramm && achsenOk() && !gezeichnet() ? guteWerte()[S.punkte] : undefined);

  const rechnungen = () => {
    if (!auswerten?.rechnungen) return [];
    if (messen && guteWerte().length < 2) return [];
    return auswerten.rechnungen(messen ? guteWerte() : []).filter(ab(S.niveau));
  };
  function rechnungStatus(r) { // 'ok', 'leer', 'falsch' oder das Textpaar einer typischen Falle
    const text = S.rechnung[r.id]?.text;
    if (!text) return 'leer';
    const wert = zahlAus(text), passt = (soll, toleranz = r.toleranz ?? { rel: 0.03 }) => Math.abs(wert - soll) <= erlaubt(toleranz, soll);
    if (passt(r.wert)) return 'ok';
    return (r.fallen || []).find(([falle]) => passt(falle))?.[1] || 'falsch';
  }
  const gerechnet = () => {
    if (!auswerten?.rechnungen) return true;
    const alle = rechnungen();
    return alle.length > 0 && alle.every(r => S.rechnung[r.id]?.geprueft && rechnungStatus(r) === 'ok');
  };
  const gedeutet = () => !!S.deuten.geprueft && deuten.every(f => S.deuten[f.id] === f.r);

  return { werte, guteWerte, ziele, fair, gemessen, naechsterWert, faelle, vollstaendig, diagramm, punkteSoll, achsen, achsenOk, gezeichnet, naechsterPunkt, rechnungen, rechnungStatus, gerechnet, gedeutet };
}

export function erstellePruefstand(S, def, soll) {
  const kern = erstelleAuswertung(S, def);
  const { beobachten } = def;
  const passtFeld = (fall, feld) => S.beob[fall.id][feld.id] === soll(fall)[feld.id];
  const falscheFaelle = () => kern.faelle().filter(f => !beobachten.felder.every(x => passtFeld(f, x)));
  const beobachtet = () => S.beobGeprueft.geprueft && kern.vollstaendig() && kern.faelle().every(f => S.gesehen[f.id]) && !falscheFaelle().length;

  const FERTIG = {
    vermuten: () => !!S.vermutung,
    aufbauen: () => S.aufbau.ok,
    messen: () => kern.gemessen(),
    beobachten: () => beobachtet(),
    auswerten: () => kern.gezeichnet() && kern.gerechnet(),
    deuten: () => kern.gedeutet() && S.text.trim().length > 15,
    nachweis: () => false,
  };
  function pruefliste() {
    const hilfen = art => `${S.hilfen[art] || 0} Hilfen`;
    const fehler = [...new Set(S.aufbau.fehler)].map(id => def.aufbau.plaetze.find(p => p.id === id).name[0]).join(', ');
    return [
      { name: 'Vermuten', ok: FERTIG.vermuten(), info: S.vermutung ? 'Vermutung aufgestellt' : 'keine Vermutung' },
      { name: 'Aufbauen', ok: FERTIG.aufbauen(), info: `${S.aufbau.versuche} Mal geprüft, ${hilfen('aufbauen')}${fehler && `, unterwegs falsch: ${fehler}`}` },
      ...(def.messen
        ? [{ name: 'Messen', ok: FERTIG.messen(), info: `${kern.guteWerte().length} richtige Messwerte, ${S.ablesefehler} falsche Ablesungen, ${hilfen('messen')}${def.messen.gleich?.length ? `, ${kern.fair() ? 'fairer Vergleich' : 'mehr als eine Größe verändert'}` : ''}` }]
        : [{ name: 'Beobachten', ok: FERTIG.beobachten(), info: `${kern.faelle().filter(f => S.gesehen[f.id]).length} von ${kern.faelle().length} Fällen eingestellt, ${S.beobGeprueft.versuche} Mal geprüft, ${hilfen('beobachten')}` }]),
      ...(def.auswerten ? [{ name: 'Auswerten', ok: FERTIG.auswerten(), info: [def.auswerten.diagramm && `Punkte daneben gesetzt: ${S.punktfehler}`, def.auswerten.rechnungen && `Rechnung geprüft: ${S.rechnung.versuche || 0} Mal`, hilfen('auswerten')].filter(Boolean).join(', ') }] : []),
      { name: 'Deuten', ok: kern.gedeutet(), info: `Auswahlfragen geprüft: ${S.deuten.versuche || 0} Mal` },
    ];
  }
  return { ...kern, falscheFaelle, beobachtet, fertig: art => FERTIG[art](), pruefliste };
}

/** Echter Versuch: Die App kennt den Aufbau nicht. Abweichungen gelten als auffällig, nie als falsch. */
export function erstelleEchtPruefstand(S, def, teile, sollEcht) {
  const kern = erstelleAuswertung(S, { ...teile, deuten: def.deuten }, true);
  const auffaellig = () => {
    if (teile.beobachten) return kern.faelle().filter(f => { const soll = sollEcht(f); return teile.beobachten.felder.some(x => soll[x.id] !== undefined && S.beob[f.id][x.id] && S.beob[f.id][x.id] !== soll[x.id]); });
    return teile.messen.auffaellig?.(S.werte.map(w => ergaenzt(teile.messen.groessen, w))) || [];
  };
  const beobachtet = () => S.beobGeprueft.geprueft && kern.vollstaendig();
  const erfasst = () => (teile.messen ? kern.gemessen() : beobachtet());
  function pruefliste() {
    const n = auffaellig().length;
    return [
      { name: 'Sicherheit', ok: S.gelesen, info: S.gelesen ? 'Hinweise gelesen' : 'nicht bestätigt' },
      { name: 'Vermuten', ok: !!S.vermutung, info: S.vermutung ? 'Vermutung aufgestellt' : 'keine Vermutung' },
      { name: 'Aufbauen', ok: S.gesehen, info: S.gesehen ? 'Aufbau von der Lehrkraft gesehen (Angabe der Gruppe)' : 'Aufbau nicht bestätigt' },
      { name: teile.messen ? 'Messen' : 'Beobachten', ok: erfasst(), info: `${teile.messen ? `${S.werte.length} Messwerte` : kern.vollstaendig() ? 'vollständig' : 'unvollständig'}, ${n ? `${n} auffällig` : 'nichts auffällig'}` },
      ...(teile.auswerten ? [{ name: 'Auswerten', ok: kern.gezeichnet() && kern.gerechnet(), info: `Rechnung geprüft: ${S.rechnung.versuche || 0} Mal` }] : []),
      { name: 'Deuten', ok: kern.gedeutet(), info: `Auswahlfragen geprüft: ${S.deuten.versuche || 0} Mal` },
    ];
  }
  return { ...kern, auffaellig, beobachtet, erfasst, pruefliste };
}
