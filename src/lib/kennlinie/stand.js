import { Physik, TEXTE_KENNLINIE as TEXTE } from '../../core/index.js';
import { codeAus, eineAus, ganzzahl, kabelZwischen, liste, neuerCode, textBis } from '../eingaben.js';
import { ACHSEN, FEHLERKURZ, GRUNDTEILE, SCHRITTE } from './konstanten.js';

export const fragenZu = versuch => TEXTE.versuche[versuch].deuten.map(id => TEXTE.deuten.find(f => f.id === id));

/** Leerer Stand und Prüfung geladener Stände für einen Versuch */
export function standFuer(versuch) {
  const { teil } = TEXTE.versuche[versuch]; // R oder L

  const neu = (niveau = 1, code = neuerCode()) => ({
    versuch, code, niveau, einfach: false, digital: false, digitalGenutzt: false, schritt: 1,
    vermutung: {}, warum: '',
    teile: niveau < 3 ? [...GRUNDTEILE] : ['netz'], kabel: [], prueffling: teil, regler: 0, schalterZu: true,
    aufbau: { versuche: 0, ok: false, fehler: [] }, hilfen: {}, // geöffnete Hilfen je Schritt
    werte: { [teil]: [] }, ablesefehler: 0,
    achsen: { x: '', y: '', versuche: 0 }, punkte: { [teil]: 0 }, punktfehler: 0,
    rechnung: {}, deuten: {}, text: '', kuerzel: '',
  });

  function lies(d) {
    if (!d || typeof d !== 'object' || d.versuch !== versuch || typeof d.code !== 'string' || !d.werte || !d.aufbau) return null;
    const n = neu(ganzzahl(d.niveau, 1, 3), codeAus(d.code));
    n.einfach = d.einfach === true;
    n.digital = d.digital === true;
    n.digitalGenutzt = n.digital || d.digitalGenutzt === true;
    n.schritt = ganzzahl(d.schritt, 1, SCHRITTE.length);
    n.regler = ganzzahl(d.regler, 0, 100);
    n.schalterZu = d.schalterZu !== false;
    n.vermutung[teil] = eineAus(d.vermutung?.[teil], Object.keys(TEXTE.vermutung));
    n.warum = textBis(d.warum, 5000);
    n.text = textBis(d.text, 9000);
    n.kuerzel = textBis(d.kuerzel, 20);
    n.teile = Object.keys(Physik.TEILE).filter(t => liste(d.teile).includes(t));
    n.kabel = kabelZwischen(d.kabel, n.teile.flatMap(t => Physik.TEILE[t].buchsen));
    n.aufbau = {
      versuche: ganzzahl(d.aufbau.versuche), ok: d.aufbau.ok === true,
      fehler: liste(d.aufbau.fehler).filter(f => Object.hasOwn(FEHLERKURZ, f)),
    };
    for (const [schritt, hilfen] of Object.entries(TEXTE.hilfen)) n.hilfen[schritt] = ganzzahl(d.hilfen?.[schritt], 0, hilfen.length);
    n.werte[teil] = liste(d.werte[teil]).filter(w => Number.isFinite(w?.U) && Number.isFinite(w?.I)).map(({ U, I, ok }) => ({ U, I, ok: ok === true }));
    n.ablesefehler = ganzzahl(d.ablesefehler);
    const groessen = Object.keys(ACHSEN);
    n.achsen = { x: eineAus(d.achsen?.x, groessen), y: eineAus(d.achsen?.y, groessen), versuche: ganzzahl(d.achsen?.versuche) };
    n.punkte[teil] = ganzzahl(d.punkte?.[teil]);
    n.punktfehler = ganzzahl(d.punktfehler);
    n.rechnung.versuche = ganzzahl(d.rechnung?.versuche);
    for (const k of ['k', 'g']) if (d.rechnung?.[k]) n.rechnung[k] = { text: textBis(d.rechnung[k].text, 20), geprueft: d.rechnung[k].geprueft === true };
    for (const f of fragenZu(versuch)) n.deuten[f.id] = eineAus(d.deuten?.[f.id], f.a.map(([wert]) => wert));
    n.deuten.versuche = ganzzahl(d.deuten?.versuche);
    n.deuten.geprueft = d.deuten?.geprueft === true;
    return n;
  }

  return { neu, lies };
}
