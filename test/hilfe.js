// Gemeinsames für die Browsertests: baut die App in einen eigenen Ordner, startet Server und Browser und räumt danach auf.
// Findet Playwright seinen Browser nicht, hilft CHROMIUM=/pfad/zu/chromium.
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path');
const wurzel = path.join(__dirname, '..');

function ok(bedingung, text) {
  console.log((bedingung ? 'ok   ' : 'FEHLER ') + text);
  if (!bedingung) process.exitCode = 1;
}

async function mitApp(test) {
  const { build, preview } = await import('vite');
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'physiklabor-'));
  let server, browser;
  try {
    await build({ root: wurzel, logLevel: 'error', build: { outDir: ordner, emptyOutDir: true } });
    server = await preview({ root: wurzel, logLevel: 'error', build: { outDir: ordner }, preview: { host: '127.0.0.1', port: 4173 } });
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
    // Das Niveau ist in den Tests schon gewählt. Mit frisch() öffnet sich die App wie beim ersten Mal, mit dem Niveau-Dialog.
    const frisch = browser.newContext.bind(browser);
    browser.newContext = async optionen => {
      const kontext = await frisch(optionen);
      await kontext.addInitScript(() => { if (!sessionStorage.getItem('physiklabor-niveau')) sessionStorage.setItem('physiklabor-niveau', '1'); });
      return kontext;
    };
    await test({ browser, frisch, adresse: `http://127.0.0.1:${server.httpServer.address().port}/` });
  } catch (e) {
    ok(false, String(e.stack).slice(0, 900));
  } finally {
    await browser?.close();
    await server?.close();
    fs.rmSync(ordner, { recursive: true, force: true });
  }
}

// Führt tun() bei offener Karte „Einstellungen“ aus und schließt sie danach wieder.
async function mitEinstellungen(s, tun) {
  if (!await s.locator('#niveau').count()) await s.click('#einstellungen');
  await tun();
  if (await s.locator('#niveau').count()) await s.click('#einstellungen');
}

// Speichert den Nachweis der Simulation und liefert Name und Text des PDF. Der Text braucht pdftotext (poppler), sonst ist er null.
async function speicherePdf(s, klick, ziel) {
  const [d] = await Promise.all([s.waitForEvent('download', { timeout: 20000 }), klick('#speichern')]), datei = await d.path(), roh = require('fs').readFileSync(datei);
  if (ziel) require('fs').copyFileSync(datei, ziel);
  const lauf = require('child_process').spawnSync('pdftotext', ['-layout', datei, '-'], { encoding: 'utf8' });
  return { name: d.suggestedFilename(), echt: roh.subarray(0, 5).toString() === '%PDF-', text: lauf.status === 0 ? lauf.stdout.replace(/\s+/g, ' ') : null };
}
// Zum Ansehen: PDF_ORDNER=… legt die erzeugten PDFs dort ab
const bilderPdf = name => process.env.PDF_ORDNER && require("path").join(process.env.PDF_ORDNER, name + ".pdf");
// Drückt „Stand speichern“ in den Einstellungen und liefert den Download (ladbare HTML-Datei).
async function standSpeichern(s) {
  let d;
  await mitEinstellungen(s, async () => { [d] = await Promise.all([s.waitForEvent('download'), s.click('#zwischenstand')]); });
  return d;
}
// Prüft das PDF im echten Versuch. worte: müssen im Text stehen
async function pruefeEchtesPdf(s, id, worte) {
  const pdf = await speicherePdf(s, q => s.click(q), bilderPdf(`${id}-echt`)), fehlt = pdf.text ? worte.filter(w => !pdf.text.includes(w)) : [];
  ok(pdf.echt && /^Physik_Echter-Versuch-/.test(pdf.name) && !fehlt.length, `${id}: PDF für die Mappe ${pdf.name}${fehlt.length ? `, es fehlt: ${fehlt}` : ''}`);
}
module.exports = { standSpeichern, pruefeEchtesPdf, speicherePdf, bilderPdf, ok, mitApp, mitEinstellungen };
