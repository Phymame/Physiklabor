import { Stromkreis } from '../../core/index.js';

export const BUCHSEN = {
  'bat+': 'Batterie (+)', 'bat-': 'Batterie (–)',
  s1a: 'Schalter 1 links', s1b: 'Schalter 1 rechts', s2a: 'Schalter 2 links', s2b: 'Schalter 2 rechts',
  l1a: 'Lampe 1 links', l1b: 'Lampe 1 rechts', l2a: 'Lampe 2 links', l2b: 'Lampe 2 rechts',
  pa: 'Probenhalter links', pb: 'Probenhalter rechts',
  w1m: 'Wechselschalter 1 einzelne Buchse', w1a: 'Wechselschalter 1 Weg A', w1b: 'Wechselschalter 1 Weg B',
  w2m: 'Wechselschalter 2 einzelne Buchse', w2a: 'Wechselschalter 2 Weg A', w2b: 'Wechselschalter 2 Weg B',
};
export const MIT_TABELLE = ['und', 'oder', 'wechsel']; // Aufgaben mit Schaltertabelle
export const STELLUNGEN = [[0, 0], [1, 0], [0, 1], [1, 1]]; // Zeilen der Tabelle: Schalter 1, Schalter 2
export const stellungsname = (aufgabe, zu) => (aufgabe === 'wechsel' ? 'AB'[zu] : zu ? 'zu' : 'offen');

const anordnungen = {};
export const anordnungVon = aufgabe => (anordnungen[aufgabe] ||= Stromkreis.anordnung(aufgabe));
