// Was Klasse 7 im echten Versuch einträgt. Textpaare: [Standard, einfache Sprache].
// Erwartete Werte kommen aus der Schaltungsberechnung. Abweichungen gelten als auffällig, nie als falsch.
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { STELLUNGEN, stellungsname } from '../stromkreis/konstanten.js';

const LAMPE = { id: 'lampe', name: ['Lampe', 'Lampe'], wahl: { an: ['an', 'an'], aus: ['aus', 'aus'] } };
const LEITET = { ja: ['leitet', 'leitet'], nein: ['leitet nicht', 'leitet nicht'] };
const anAus = an => (an ? 'an' : 'aus');
const zeileAus = (id, text, lampe) => ({ id, zellen: [text], soll: { lampe } });

// Muster der Lampe für die vier Schalterstellungen. Die Wechselschaltung hat zwei richtige, je nach Verkabelung.
function muster(aufgabe) {
  const { teile, muster: kabel } = Stromkreis.AUFGABEN[aufgabe];
  const an = Stromkreis.tabelle(aufgabe, { teile, kabel, entfernt: {}, code: '' }).map(z => z.an);
  return aufgabe === 'wechsel' ? [an, an.map(x => !x)] : [an];
}
const schaltertabelle = aufgabe => ({
  id: aufgabe, titel: TEXTE.aufgabe[aufgabe][0], kopf: ['Schalter 1', 'Schalter 2'], felder: [LAMPE],
  muster: muster(aufgabe).map(m => m.map(anAus)),
  zeilen: STELLUNGEN.map(([a, b], i) => ({ id: `z${i}`, zellen: [a, b].map(zu => (aufgabe === 'wechsel' ? 'Weg ' : '') + stellungsname(aufgabe, zu)) })),
});
const lampenkarte = (aufgabe, hell, andere) => ({ id: aufgabe, zellen: [TEXTE.aufgabe[aufgabe][0]], soll: { hell, andere } });

// karten: Felder untereinander statt als Tabelle; ab: erst ab diesem Niveau
export const PROTOKOLL = {
  einfach: {
    vorher: ['sicher'], fragen: ['zeichen', 'energie'],
    tabellen: [{ id: 'einfach', titel: 'Lampe und Schalter', kopf: ['Schalter'], felder: [LAMPE],
      zeilen: [zeileAus('offen', 'offen', 'aus'), zeileAus('zu', 'geschlossen', 'an'), zeileAus('luecke', 'geschlossen, ein Kabel ab', 'aus')] }],
  },
  leiter: {
    vorher: [], fragen: ['leiter'],
    tabellen: [
      { id: 'stoffe', titel: 'Gegenstände', kopf: ['Gegenstand'], felder: [{ id: 'vermutung', name: ['Vermutung: leitet?', 'Leitet er? Was glaubst du?'], wahl: { ja: ['ja', 'ja'], nein: ['nein', 'nein'] } }, LAMPE],
        // Ob die Lampe bei der Bleistiftmine sichtbar leuchtet, hängt von der Mine ab: beides ist in Ordnung.
        zeilen: Object.entries(Stromkreis.STOFFE).filter(([, s]) => !s.kiste).map(([id, { ab }]) => ({ id, ab, zellen: [TEXTE.stoffe[id]], soll: id === 'graphit' ? {} : { lampe: anAus(Stromkreis.leitet(id, '')) } })) },
      { id: 'kisten', titel: 'Kisten', kopf: ['Kiste'], karten: true,
        felder: [LAMPE, { id: 'schluss', name: ['Schluss: Der Inhalt …', 'Der Gegenstand in der Kiste …'], wahl: LEITET }, { id: 'idee', name: ['Was könnte es sein?', 'Was kann es sein?'], frei: true }, { id: 'inhalt', name: ['Inhalt nach dem Öffnen', 'Kiste auf: Das war drin'], frei: true }],
        zeilen: ['kisteA', 'kisteB'].map(id => ({ id, zellen: [TEXTE.stoffe[id]] })) },
    ],
  },
  lampen: {
    vorher: [], fragen: ['knoten'],
    tabellen: [{ id: 'lampen', titel: 'Zwei Lampen', kopf: ['Schaltung'], karten: true,
      felder: [
        { id: 'hell', name: ['Jede Lampe leuchtet im Vergleich zur einzelnen Lampe …', 'Vergleicht mit der Lampe vorne. Jede Lampe ist …'], wahl: { dunkler: ['deutlich dunkler', 'viel dunkler'], gleich: ['fast gleich hell', 'fast gleich hell'], heller: ['heller', 'heller'] } },
        { id: 'andere', name: ['Eine Lampe ist herausgedreht. Die andere …', 'Eine Lampe ist raus. Die andere …'], wahl: { an: ['leuchtet weiter', 'bleibt an'], aus: ['geht aus', 'geht aus'] } },
      ],
      zeilen: [lampenkarte('reihe', 'dunkler', 'aus'), lampenkarte('parallel', 'gleich', 'an')] }],
  },
  undoder: { vorher: [], fragen: ['alltag'], tabellen: [schaltertabelle('und'), schaltertabelle('oder')] },
  wechselschaltung: { vorher: [], fragen: ['wechsel'], tabellen: [schaltertabelle('wechsel')] },
};

export const zeilenVon = (tabelle, niveau) => tabelle.zeilen.filter(z => (z.ab || 1) <= niveau);
export const zeilenname = (tabelle, zeile) => zeile.zellen.map((z, i) => (tabelle.kopf.length > 1 ? `${tabelle.kopf[i]} ${z}` : z)).join(', ');
