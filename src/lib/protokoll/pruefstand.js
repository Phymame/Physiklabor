import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { PROTOKOLL, zeilenVon, zeilenname } from './aufgaben.js';

/** Prüft, ob Beobachtungen vollständig sind und zusammenpassen. Den echten Aufbau kennt die App nicht. */
export function erstellePruefstand(S, versuch, aufgaben) {
  const { vorher, fragen, tabellen } = PROTOKOLL[versuch];

  const vollstaendig = x => zeilenVon(x, S.niveau).every(z => x.felder.every(f => f.frei || S.beob[x.id][z.id][f.id]));

  // Zeilen, die nicht zur verlangten Schaltung oder nicht zueinander passen
  function auffaellig(x) {
    const zeilen = zeilenVon(x, S.niveau), werte = z => S.beob[x.id][z.id];
    if (x.muster) {
      const abweichend = m => zeilen.filter((z, i) => werte(z).lampe !== m[i]);
      return x.muster.map(abweichend).reduce((a, b) => (b.length < a.length ? b : a));
    }
    if (x.id === 'kisten') return zeilen.filter(z => (werte(z).lampe === 'an') !== (werte(z).schluss === 'ja'));
    return zeilen.filter(z => Object.entries(z.soll).some(([feld, soll]) => werte(z)[feld] !== soll));
  }
  const auffaelligeNamen = x => auffaellig(x).map(z => zeilenname(x, z)).join('; ');
  const beobachtet = x => S.beobGeprueft[x.id].geprueft && vollstaendig(x);
  const fragenOk = g => !!S.gruppe[g]?.geprueft && TEXTE.fragen[g].every(f => S.antwort[f.id] === f.r);

  function pruefliste() {
    const frage = (name, g) => ({ name, ok: fragenOk(g), info: `Fragen ${S.gruppe[g]?.versuche || 0} Mal geprüft` });
    const NAMEN = { sicher: 'Fragen zur Sicherheit', zeichen: 'Schaltzeichen' };
    return [
      { name: 'Sicherheit', ok: S.gelesen, info: S.gelesen ? 'Hinweise gelesen' : 'nicht bestätigt' },
      ...vorher.map(g => frage(NAMEN[g], g)),
      ...aufgaben.map(a => ({ name: TEXTE.aufgabe[a][0], ok: S.gesehen[a], info: S.gesehen[a] ? 'Aufbau von der Lehrkraft gesehen (Angabe der Gruppe)' : 'Aufbau nicht bestätigt' })),
      ...tabellen.map(x => ({
        name: `Beobachtungen ${x.titel}`, ok: beobachtet(x),
        info: !vollstaendig(x) ? 'unvollständig' : !beobachtet(x) ? 'nicht geprüft' : auffaellig(x).length ? `auffällig bei ${auffaelligeNamen(x)}` : 'unauffällig',
      })),
      ...fragen.map(g => frage(NAMEN[g] || 'Deuten', g)),
    ];
  }

  return { vollstaendig, auffaellig, auffaelligeNamen, beobachtet, fragenOk, pruefliste };
}
