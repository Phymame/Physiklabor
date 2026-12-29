export const NIVEAU = { 1: 'Kreis (geführt)', 2: 'Dreieck (teilweise geführt)', 3: 'Quadrat (offen)' };
export const SCHRIFT = 'Atkinson Hyperlegible Next,Verdana,sans-serif';
export const TINTE = '#141a2e';

export const komma = (zahl, stellen = 1) => zahl.toFixed(stellen).replace('.', ',');
export const genau = zahl => komma(zahl, Number.isInteger(+(zahl * 10).toFixed(6)) ? 1 : 2); // eine Stelle, zwei nur wenn abgelesen
export const genauOhneNull = zahl => String(+zahl.toFixed(2)).replace('.', ',');
export const zahlAus = text => parseFloat(String(text).trim().replace(',', '.'));
export const heute = () => new Date().toLocaleDateString('de-DE');

// Attribute für Text in Zeichnungen
export const schrift = (groesse = 16, anker = 'middle') => ({ 'font-size': groesse, 'text-anchor': anker, fill: TINTE, stroke: 'none' });
export const alsPfad = punkte => 'M' + punkte.map(p => p.join(' ')).join('L');
