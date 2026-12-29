export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const neuerCode = () => Array.from({ length: 4 }, () => 'ABCDEFGHKLMNPRSTUVWXYZ23456789'[Math.floor(Math.random() * 30)]).join('');
export const NIVEAU = { 1: 'Kreis (geführt)', 2: 'Dreieck (teilweise geführt)', 3: 'Quadrat (offen)' };

export function cssOhneFonts() {
  return [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].map(r => r.cssText).filter(r => !r.startsWith('@font-face')); } catch { return []; } }).join('\n');
}

export async function speichereHtml({ title, filename, inner, daten, downloads }) {
  const html = `<!DOCTYPE html><html lang="de" data-theme="light"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><style>${cssOhneFonts()}</style><body style="padding:16px"><div class="nachweis">${inner}</div><script type="application/json" id="daten">${JSON.stringify(daten).replace(/</g, '\\u003c')}<\/script></body></html>`;
  const blob = new Blob([html], { type: 'text/html' });
  if (downloads) await downloads.save({ filename, data: blob });
  else if (window.claude?.use) throw 0;
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
}

export async function liesHtmlStand(datei, lies) {
  try {
    if (datei.size < 5e6) return lies(JSON.parse(new DOMParser().parseFromString(await datei.text(), 'text/html').getElementById('daten').textContent));
  } catch {}
  return null;
}

export function ersetze(ziel, quelle) {
  for (const k of Object.keys(ziel)) delete ziel[k];
  Object.assign(ziel, quelle);
}
