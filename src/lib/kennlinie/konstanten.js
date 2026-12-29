import { Kabelweg, Physik } from '../../core/index.js';

export const BAUTEIL = { R: 'Widerstand', L: 'Glühlampe', D: 'Messdraht' };
export const FARBE = { R: '#1746d1', L: '#c01530', D: '#0b6e4f' };
export const BUCHSEN = {
  'netz+': 'Netzgerät (+)', 'netz-': 'Netzgerät (–)', 'ampere+': 'Amperemeter (+)', 'ampere-': 'Amperemeter (–)',
  'volt+': 'Voltmeter (+)', 'volt-': 'Voltmeter (–)', halter1: 'Bauteil links', halter2: 'Bauteil rechts',
  schalter1: 'Schalter 1', schalter2: 'Schalter 2', zusatz1: 'Zusatzwiderstand 1', zusatz2: 'Zusatzwiderstand 2',
};
export const GRUNDTEILE = ['netz', 'ampere', 'volt', 'halter'];
export const MUSTERKABEL = [['netz+', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
export const ACHSEN = { U: 'Spannung U in V', I: 'Stromstärke I in mA', R: 'Widerstand R in Ω', t: 'Zeit t in s' };
export const ACHSKURZ = { U: 'U in V', I: 'I in mA', R: 'R in Ω', t: 't in s', l: 'ℓ in cm' };
export const FEHLERKURZ = {
  fehlt_netz: 'Netzgerät fehlte', fehlt_halter: 'Bauteil fehlte', fehlt_ampere: 'Amperemeter fehlte', fehlt_volt: 'Voltmeter fehlte',
  kurzschluss: 'Kurzschluss', offen: 'Stromkreis offen',
  ampere_parallel: 'Amperemeter parallel', ampere_ohne: 'Amperemeter ohne Strom', ampere_falsch: 'Amperemeter an falscher Stelle', ampere_pol: 'Amperemeter verpolt',
  volt_reihe: 'Voltmeter in Reihe', volt_ohne: 'Voltmeter nicht angeschlossen', volt_falsch: 'Voltmeter an falscher Stelle', volt_pol: 'Voltmeter verpolt',
};
export const SCHRITTE = [
  { art: 'vermuten', name: 'Vermuten', titel: 'Was vermutest du?' },
  { art: 'aufbauen', name: 'Aufbauen', titel: 'Baue die Schaltung auf' },
  { art: 'messen', name: 'Messen', titel: 'Miss die Kennlinie' },
  { art: 'auswerten', name: 'Auswerten', titel: 'Zeichne und rechne' },
  { art: 'deuten', name: 'Deuten', titel: 'Was bedeutet das Ergebnis?' },
  { art: 'nachweis', name: 'Nachweis', titel: 'Dein Versuchsnachweis' },
];

// Beim Drahtversuch heißen zwei Schritte anders.
export const SCHRITTE_DRAHT = SCHRITTE.map(s => ({ ...s, titel: { messen: 'Miss verschiedene Längen', auswerten: 'Rechne und zeichne' }[s.art] || s.titel }));

export const ANORDNUNG = Kabelweg.kennlinie(Physik.TEILE); // Orte und Kabelwege für 3D und Schaltplan
