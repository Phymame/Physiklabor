// Startmenü nach Klassenstufen und Wechsel zwischen Menü und Versuchen (alles in einer Seite, Adresse über #name).
{
'use strict';
// Neuer Versuch: hier eintragen. Das Menü sortiert nach Klasse und gruppiert nach Thema.
const VERSUCHE = [
  { id: 'einfach', klasse: 7, thema: 'E-Lehre', starter: 'stromkreis', titel: 'Einfacher Stromkreis', text: 'Wann leuchtet die Lampe? Mit Sicherheit und Schaltzeichen',
    bild: '<path d="M154 25H60v80h82M166 25h94v80h-82M154 8v34"/><path d="M166 16v18" stroke-width="9"/><circle cx="160" cy="105" r="18" fill="#ffc400"/><path d="M148 93l24 24m0-24l-24 24"/>' },
  { id: 'leiter', klasse: 7, thema: 'E-Lehre', starter: 'stromkreis', titel: 'Leiter und Isolatoren', text: 'Gegenstände und verschlossene Kisten testen',
    bild: '<path d="M20 65h50M250 65h50"/><path d="M70 45v40M250 45v40" stroke-width="8"/><path d="M86 50v30" stroke="#6d757e" stroke-width="9"/><path d="M88 58h118l28 7-28 7H88z" fill="#9aa2ab" stroke="#6d757e" stroke-width="3"/>' },
  { id: 'lampen', klasse: 7, thema: 'E-Lehre', starter: 'stromkreis', titel: 'Reihen- und Parallelschaltung', text: 'Zwei Lampen: Wie hell? Was passiert, wenn eine fehlt?',
    bild: '<path d="M10 65h24M66 65h28M126 65h24"/><circle cx="50" cy="65" r="16" fill="#ffc400"/><path d="M39 54l22 22m0-22l-22 22"/><circle cx="110" cy="65" r="16" fill="#ffc400"/><path d="M99 54l22 22m0-22l-22 22"/><path d="M176 65h24M286 65h24M200 30v70M286 30v70M200 30h27M259 30h27M200 100h27M259 100h27"/><circle cx="243" cy="30" r="16" fill="#ffc400"/><path d="M232 19l22 22m0-22l-22 22"/><circle cx="243" cy="100" r="16" fill="#ffc400"/><path d="M232 89l22 22m0-22l-22 22"/>' },
  { id: 'undoder', klasse: 7, thema: 'E-Lehre', starter: 'stromkreis', titel: 'UND- und ODER-Schaltung', text: 'Sichere Maschine und Klingel an zwei Türen',
    bild: '<path d="M30 65h40M250 65h40M70 65V30h60M70 65v35h60M185 30h65v70h-65M130 30l50-18M130 100l50-18"/><circle cx="70" cy="65" r="6" fill="#141a2e"/><circle cx="250" cy="65" r="6" fill="#141a2e"/>' },
  { id: 'wechselschaltung', klasse: 7, thema: 'E-Lehre', starter: 'stromkreis', titel: 'Wechselschaltung', text: 'Zusatzversuch: Treppenlicht von oben und unten schalten',
    bild: '<path d="M20 65h50l48-29M202 36l48 29h50M122 35h76M122 95h76"/><circle cx="70" cy="65" r="6" fill="#141a2e"/><circle cx="250" cy="65" r="6" fill="#141a2e"/>' },
  { id: 'kennlinie-widerstand', klasse: 9, thema: 'E-Lehre', starter: 'kennlinie', titel: 'Kennlinie eines Widerstands', digital: true, text: 'Spannung und Stromstärke messen, Diagramm zeichnen, R berechnen',
    bild: '<path d="M40 8v110h250"/><path d="M40 118L275 22" stroke="#1746d1"/>' },
  { id: 'kennlinie-lampe', klasse: 9, thema: 'E-Lehre', starter: 'kennlinie', titel: 'Kennlinie einer Glühlampe', digital: true, text: 'Messen und mit der Geraden des Widerstands vergleichen',
    bild: '<path d="M40 8v110h250"/><path d="M40 118L275 22" stroke="#1746d1" stroke-dasharray="12 9"/><path d="M40 118C70 50 160 35 275 18" stroke="#c01530"/>' },
];
const app = document.getElementById('app');
let laeuft = null; // { id, ende, versuch }

function begonnen(id) { // Schritt, bis zu dem auf diesem Gerät gearbeitet wurde
  try { const n = Math.round(+JSON.parse(localStorage.getItem(`physiklabor-${id}-1`)).schritt); return n > 1 && n < 20 ? n : 0; } catch { return 0; }
}
const karte = v => { const n = begonnen(v.id); return `<li><a class="karte" href="#${v.id}" id="v-${v.id}"><svg viewBox="0 0 320 130" aria-hidden="true" fill="none" stroke="#141a2e" stroke-width="4">${v.bild}</svg><strong>${v.titel}</strong><span>${v.text}</span>${n ? `<em>Begonnen, weiter bei Schritt ${n}</em>` : ''}</a></li>`; };
const menue = () => `<header><div class="kopf"><h1 tabindex="-1">Physiklabor</h1><p>Wähle deine Klassenstufe und dann einen Versuch.</p></div></header>
<main class="menue">${[...new Set(VERSUCHE.map(v => v.klasse))].sort((a, b) => a - b).map(k => `<section aria-labelledby="k${k}"><h2 id="k${k}">Klasse ${k}</h2><div>${[...new Set(VERSUCHE.filter(v => v.klasse === k).map(v => v.thema))].map(th => `<h3>${th}</h3><ul>${VERSUCHE.filter(v => v.klasse === k && v.thema === th).map(karte).join('')}</ul>`).join('')}</div></section>`).join('')}</main>
<footer><p>Prototyp. Ohne Anmeldung, alles bleibt in diesem Browser gespeichert.</p></footer>`;

const geruest = v => `<header><div class="kopf"><a class="zurueck" id="zumMenue" href="#start">Alle Versuche</a><h1 tabindex="-1">${v.titel}</h1><p id="frage"></p>
<div class="optionen">
<label for="niveau">Niveau <select id="niveau"><option value="1">Kreis – geführt</option><option value="2">Dreieck – teilweise geführt</option><option value="3">Quadrat – offen</option></select></label>
<label class="schalter"><input type="checkbox" id="einfach">Einfache Sprache</label>
${v.digital ? '<label class="schalter"><input type="checkbox" id="digital">Digitalanzeige</label>' : ''}
<button id="vorlesen" type="button">Vorlesen</button>
<button id="glossarKnopf" type="button" aria-expanded="false" aria-controls="glossar">Wörter</button>
</div></div></header>
<nav aria-label="Versuchsschritte"><ol id="schritte"></ol></nav>
<section id="glossar" hidden aria-label="Wörterliste"></section>
<main id="main">
<section id="bild" aria-label="Versuchstisch">
  <div id="tisch">
    <div class="leiste"><div class="umschalter" role="group" aria-label="Ansicht"><button id="ansicht3d" type="button">3D-Ansicht</button><button id="ansicht2d" type="button">Schaltplan</button></div>
    <div id="blick" class="umschalter" role="group" aria-label="Blickrichtung"><button id="bSchraeg" type="button">Schräg</button><button id="bOben" type="button">Oben</button><button id="bVorn" type="button">Vorn</button><button id="bPlus" type="button" aria-label="Näher heran">+</button><button id="bMinus" type="button" aria-label="Weiter weg">−</button></div></div>
    <canvas id="c3d" aria-label="3D-Ansicht des Aufbaus. Mit der Tastatur bitte die Ansicht Schaltplan nutzen."></canvas>
    <div id="plan" hidden></div>
    <p id="status" role="status"></p>
    <div id="kasten" role="group" aria-label="Geräte bedienen"></div>
  </div>
  <div id="diagramm" hidden></div>
</section>
<section id="panel" aria-live="off"></section>
</main>
<footer><p>Prototyp. Alles bleibt in diesem Browser gespeichert. Es werden keine Daten an eine Schule oder Lehrkraft übertragen.</p></footer>`;

function zeigeSeite(id, stand) {
  const v = VERSUCHE.find(x => x.id === id), erster = !app.dataset.seite, vorher = laeuft?.id;
  if (app.dataset.seite === (v?.id || 'start')) return;
  laeuft?.ende.abort(); laeuft = null;
  app.dataset.seite = v?.id || 'start';
  document.title = v ? `${v.titel} – Physiklabor` : 'Physiklabor';
  app.innerHTML = v ? geruest(v) : menue();
  if (v) { const ende = new AbortController(); laeuft = { id: v.id, ende }; laeuft.versuch = window.STARTER[v.starter]({ versuch: v.id, signal: ende.signal, stand }); }
  if (erster) return;
  scrollTo(0, 0); (document.getElementById('v-' + vorher) || app.querySelector('h1')).focus({ preventScroll: !!v });
}
const ausAdresse = () => location.hash.slice(1);
const start = d => { zeigeSeite(ausAdresse() || d?.seite, d?.stand); addEventListener('hashchange', () => zeigeSeite(ausAdresse())); };
window.claude?.hot?.snapshot?.(() => ({ seite: laeuft?.id, stand: laeuft?.versuch?.S }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
