import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { codeAus, eineAus, ganzzahl, kabelZwischen, liste, neuerCode, textBis } from '../eingaben.js';
import { MIT_TABELLE } from './konstanten.js';

const { AUFGABEN, INHALT, STOFFE, TEILE } = Stromkreis;

export const antwortenZu = frage => (frage.a === 'zeichen' ? Object.entries(TEXTE.zeichen) : frage.a);
export const aufgabenVon = schritte => [...new Set(schritte.map(s => s.a))];
export const gruppenVon = schritte => schritte.flatMap(s => s.f || []);

/** Leerer Stand und Prüfung geladener Stände für einen Versuch */
export function standFuer(versuch) {
  const { schritte } = TEXTE.versuche[versuch];
  const aufgaben = aufgabenVon(schritte);

  const neu = (niveau = 1, code = neuerCode()) => ({
    versuch, code, niveau, einfach: false, schritt: 1, aktiv: schritte[0].a, text: '', kuerzel: '',
    bau: Object.fromEntries(aufgaben.map(a => [a, { kabel: [], ok: false, versuche: 0, fehler: [], hilfen: 0 }])),
    stoffe: {}, // je Probe v: Vermutung oder Schluss, b: Beobachtung, getestet, offen
    stoffFehler: 0,
    antwort: {}, gruppe: {}, // Antworten je Frage, Prüfungen je Fragengruppe
    tab: Object.fromEntries(MIT_TABELLE.map(a => [a, ['', '', '', '']])), tabGeprueft: {},
  });

  const geprueft = d => ({ geprueft: d?.geprueft === true, versuche: ganzzahl(d?.versuche) });

  function liesBau(aufgabe, d) {
    const kabel = kabelZwischen(d?.kabel, AUFGABEN[aufgabe].teile.flatMap(t => TEILE[t].buchsen));
    return {
      kabel, ok: d?.ok === true && Stromkreis.pruefe(aufgabe, kabel).ok,
      versuche: ganzzahl(d?.versuche),
      fehler: liste(d?.fehler).filter(f => Object.hasOwn(TEXTE.fehlerkurz, f)),
      hilfen: ganzzahl(d?.hilfen, 0, 3),
    };
  }

  const liesProbe = (stoff, d) => ({
    v: eineAus(d.v, STOFFE[stoff].kiste ? Object.keys(INHALT) : ['ja', 'nein']),
    b: eineAus(d.b, ['ja', 'nein']), getestet: d.getestet === true, offen: d.offen === true,
  });

  function lies(d) {
    if (!d || typeof d !== 'object' || d.versuch !== versuch || typeof d.code !== 'string') return null;
    const n = neu(ganzzahl(d.niveau, 1, 3), codeAus(d.code));
    n.einfach = d.einfach === true;
    n.schritt = ganzzahl(d.schritt, 1, schritte.length);
    n.aktiv = schritte[n.schritt - 1].a;
    n.text = textBis(d.text, 9000);
    n.kuerzel = textBis(d.kuerzel, 20);
    n.stoffFehler = ganzzahl(d.stoffFehler);
    for (const a of aufgaben) n.bau[a] = liesBau(a, d.bau?.[a]);
    for (const k in STOFFE) if (d.stoffe?.[k]) n.stoffe[k] = liesProbe(k, d.stoffe[k]);
    for (const g of gruppenVon(schritte)) {
      n.gruppe[g] = geprueft(d.gruppe?.[g]);
      for (const f of TEXTE.fragen[g]) n.antwort[f.id] = eineAus(d.antwort?.[f.id], antwortenZu(f).map(([wert]) => wert));
    }
    for (const a of MIT_TABELLE) {
      n.tab[a] = n.tab[a].map((_, i) => eineAus(d.tab?.[a]?.[i], ['an', 'aus']));
      n.tabGeprueft[a] = geprueft(d.tabGeprueft?.[a]);
    }
    return n;
  }

  return { neu, lies };
}
