// Zwischenstand als eigenständige HTML-Datei: lesbar und später wieder ladbar. Den Nachweis der Simulation macht src/lib/nachweis/pdf.js.
const escape = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function cssOhneSchriften() {
  return [...document.styleSheets].flatMap(blatt => {
    try {
      return [...blatt.cssRules].map(regel => regel.cssText).filter(css => !css.startsWith('@font-face'));
    } catch {
      return [];
    }
  }).join('\n');
}

export async function speichereHtml({ titel, dateiname, inhalt, daten, downloads }) {
  const json = JSON.stringify(daten).replace(/</g, '\\u003c');
  const html = `<!DOCTYPE html><html lang="de" data-theme="light"><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width"><title>${escape(titel)}</title><style>${cssOhneSchriften()}</style>`
    + `<body style="padding:16px"><div class="nachweis">${inhalt}</div>`
    + `<script type="application/json" id="daten">${json}<\/script></body></html>`;
  return gibAus(new Blob([html], { type: 'text/html' }), dateiname, downloads);
}

/** Übergibt eine Datei zum Speichern, im Artefakt über dessen eigene Funktion */
export function gibAus(blob, dateiname, downloads) {
  if (downloads) return downloads.save({ filename: dateiname, data: blob });
  if (window.claude?.use) throw new Error('Speichern ist hier nicht erlaubt');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = dateiname;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

// Liefert die Daten aus einem gespeicherten Nachweis oder null
export async function liesHtml(datei) {
  try {
    if (datei.size > 5e6) return null;
    const dokument = new DOMParser().parseFromString(await datei.text(), 'text/html');
    return JSON.parse(dokument.getElementById('daten').textContent);
  } catch {
    return null;
  }
}
