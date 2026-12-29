// Gespeicherte oder geladene Stände können verändert sein: nur bekannte Werte in erwarteter Form übernehmen.
export const zahlZwischen = (wert, min, max) => (wert !== null && Number.isFinite(+wert) ? Math.max(min, Math.min(max, +wert)) : min);
export const ganzzahl = (wert, min = 0, max = 9999) => Math.round(zahlZwischen(wert, min, max));
export const textBis = (wert, laenge) => (typeof wert === 'string' ? wert.slice(0, laenge) : '');
export const eineAus = (wert, erlaubt) => (erlaubt.includes(wert) ? wert : '');
export const liste = wert => (Array.isArray(wert) ? wert.slice(0, 200) : []);
export const kabelZwischen = (wert, buchsen) => liste(wert).filter(k => Array.isArray(k) && k.length === 2 && k[0] !== k[1] && k.every(b => buchsen.includes(b)));

const ZEICHEN = 'ABCDEFGHKLMNPRSTUVWXYZ23456789'; // ohne leicht verwechselbare Zeichen
export const neuerCode = () => Array.from({ length: 4 }, () => ZEICHEN[Math.floor(Math.random() * ZEICHEN.length)]).join('');
export const codeAus = wert => textBis(wert, 8).toUpperCase() || neuerCode();
