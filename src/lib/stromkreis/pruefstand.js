import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { MIT_TABELLE } from './konstanten.js';

const { AUFGABEN, INHALT, STOFFE } = Stromkreis;

/** Prüft, was im Stand S fachlich erledigt ist. Grundlage sind Verhalten und Beobachtung, keine Musterlösung. */
export function erstellePruefstand(S, schritte) {
  // Proben und Kisten
  const probenliste = () => Object.keys(STOFFE).filter(k => STOFFE[k].ab <= S.niveau);
  const proben = art => probenliste().filter(k => !!STOFFE[k].kiste === (art === 'kisten'));
  const leitet = k => Stromkreis.leitet(k, S.code);
  const inhalt = k => Stromkreis.inhalt(k, S.code);
  const beobachtet = k => !!S.stoffe[k]?.b && (S.stoffe[k].b === 'ja') === leitet(k);
  const schlussPasst = k => !!S.stoffe[k]?.v && (INHALT[S.stoffe[k].v] !== null) === leitet(k);
  const probeOk = k => beobachtet(k) && (!STOFFE[k].kiste || S.stoffe[k].offen);

  // Fragen und Tabellen
  const fragenOk = g => !!S.gruppe[g]?.geprueft && TEXTE.fragen[g].every(f => S.antwort[f.id] === f.r);
  function tabelleOk(a) {
    if (!S.tabGeprueft[a]?.geprueft || !S.bau[a].ok) return false;
    const soll = Stromkreis.tabelle(a, { teile: AUFGABEN[a].teile, kabel: S.bau[a].kabel, entfernt: {}, code: S.code });
    return soll.every(({ an }, i) => S.tab[a][i] === (an ? 'an' : 'aus'));
  }

  const probenOk = art => S.bau.probe.ok && proben(art).every(probeOk);
  const ERFUELLT = {
    sicher: s => fragenOk(s.f),
    bau: s => S.bau[s.a].ok && (!MIT_TABELLE.includes(s.a) || tabelleOk(s.a)) && (!s.f || fragenOk(s.f)),
    stoffe: () => probenOk('stoffe'),
    kisten: () => probenOk('kisten'),
    text: s => fragenOk(s.f),
    nachweis: () => false,
  };
  const erfuellt = s => ERFUELLT[s.art](s);
  // Der freie Text zählt nur für den Haken in der Leiste, bewerten muss ihn die Lehrkraft.
  const fertig = s => erfuellt(s) && (s.art !== 'text' || S.text.trim().length > 15);

  // Angaben für den Nachweis
  const fragenInfo = g => `Fragen ${S.gruppe[g]?.versuche || 0} Mal geprüft`;
  const tabellenInfo = a => `Tabelle ${S.tabGeprueft[a]?.versuche || 0} Mal geprüft`;
  const probenInfo = art => `${proben(art).filter(probeOk).length} von ${proben(art).length} richtig untersucht`;
  function bauInfo(a) {
    const { ok, versuche, hilfen, fehler } = S.bau[a];
    const unterwegs = [...new Set(fehler)].map(f => TEXTE.fehlerkurz[f]).join(', ');
    return `${TEXTE.aufgabe[a][0]} ${ok ? 'gelöst' : 'offen'} (${versuche} Mal geprüft, ${hilfen} Hilfen${unterwegs && `, unterwegs: ${unterwegs}`})`;
  }
  const INFO = {
    sicher: s => fragenInfo(s.f),
    bau: s => [bauInfo(s.a), MIT_TABELLE.includes(s.a) && tabellenInfo(s.a), s.f && fragenInfo(s.f)].filter(Boolean).join('; '),
    stoffe: () => `${probenInfo('stoffe')}, falsche Beobachtungen insgesamt: ${S.stoffFehler}`,
    kisten: () => probenInfo('kisten'),
    text: s => fragenInfo(s.f),
  };
  const pruefliste = () => schritte.filter(s => s.art !== 'nachweis').map(s => ({ name: s.name, ok: erfuellt(s), info: INFO[s.art](s) }));

  return { probenliste, proben, leitet, inhalt, beobachtet, schlussPasst, fragenOk, tabelleOk, fertig, pruefliste };
}
