// Drahtversuch in allen drei Niveaus, von der Vermutung bis zum Nachweis: node test/draht.js [Bildordner]
const fs = require('fs'), path = require('path'), { speicherePdf, bilderPdf, ok, mitApp, mitEinstellungen } = require('./hilfe.js');
const bilder = process.argv[2], K = x => String(x).replace('.', ',');
const KABEL = [['netz+', 'schalter1'], ['schalter2', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
const OHNE_SCHALTER = [['netz+', 'ampere+'], ...KABEL.slice(2)];

async function lauf(br, url, niveau) {
  const N = `Niveau ${niveau}: `, touch = niveau === 2, kontext = { viewport: touch ? { width: 390, height: 800 } : { width: 1200, height: 850 }, hasTouch: touch, isMobile: touch, acceptDownloads: true };
  let k = await br.newContext(kontext), s = await k.newPage(); const fehler = [];
  const horch = () => { s.setDefaultTimeout(5000); s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => /error|warning/.test(m.type()) && !/favicon|GL|GPU/i.test(m.text() + m.location().url) && fehler.push(m.text())); };
  const S = () => s.evaluate(() => labor.S), text = () => s.textContent('#panel'), bild = async n => bilder && (await s.waitForTimeout(150), s.screenshot({ path: path.join(bilder, `d${niveau}-${n}.png`), fullPage: true }));
  const klick = async q => { if (!touch) return s.click(q); if (/#(weiter|naechster)/.test(q)) await s.waitForTimeout(500); return s.tap(q); };
  const tippe = async ([x, y]) => (touch ? s.touchscreen.tap(x, y) : s.mouse.click(x, y));
  const miss = async (l, dU = 0, dI = 0) => { await s.fill('#laenge', String(l)); const a = await s.evaluate(() => Physik.anzeige(labor.S)); await s.fill('#eU', K((a.U + dU).toFixed(2))); await s.fill('#eI', K(Math.round(a.I + dI))); await klick('#eintragen'); };

  const vollstaendig = async () => await s.locator('#s3', { hasText: 'erledigt' }).count() === 1 && await s.locator('#panel .krit .nein').count() === 0;

  horch(); await s.goto(url + '#drahtlaenge'); await s.waitForSelector('#schritte'); await mitEinstellungen(s, async () => { await s.check('#niveau-' + niveau); if (touch) await klick('#einfach'); });
  await s.fill('#code', 'LINDE' + niveau); ok(/Der Draht wird länger/.test(await text()), N + 'Vermutung zum Draht'); await klick('#vD-prop'); await bild('1'); await klick('#weiter');

  // ---------- Aufbauen ----------
  if (niveau === 3) { ok(await s.locator('#t-zusatz').count() === 0, N + 'nur passende Geräte zur Auswahl'); for (const t of ['ampere', 'volt', 'halter', 'schalter']) await klick('#t-' + t); }
  const kabel = niveau === 3 ? KABEL : OHNE_SCHALTER;
  for (const [i, [a, b]] of kabel.entries()) for (const id of [a, b]) {
    if (niveau === 1 && i === 4) { if (id === a) await klick('#ansicht2d'); await s.focus(`[data-buchse="${id}"]`); await s.keyboard.press('Enter'); } else { await s.locator('#c3d').scrollIntoViewIfNeeded(); await tippe(await s.evaluate(x => labor.szene.punkt(x), id)); await s.waitForTimeout(40); }
  }
  ok((await S()).kabel.length === kabel.length, N + 'alle Kabel gesteckt' + (niveau === 1 ? ', das letzte per Tastatur' : ' durch Tippen in 3D')); if (niveau === 1) { await bild('2-plan'); await klick('#ansicht3d'); }
  await klick('#pruefeAufbau'); ok((await S()).aufbau.ok, N + 'Aufbau richtig'); await bild('2'); await klick('#weiter');

  // ---------- Messen ----------
  ok(await s.locator('#regler').count() === (niveau === 1 ? 0 : 1), N + (niveau === 1 ? 'Spannung ist fest' : 'Spannung einstellbar'));
  if (niveau === 1) {
    const [x, y] = await s.evaluate(() => labor.szene.schieberpunkt()), vorher = (await S()).laenge; await s.mouse.move(x, y); await s.mouse.down(); await s.mouse.move(x + 60, y, { steps: 4 }); await s.mouse.up();
    const l = (await S()).laenge; ok(l > vorher + 5 && l < vorher + 35, `${N}Schieber in 3D gezogen: ${vorher} auf ${l} cm`); await klick('#rueckgaengig'); ok((await S()).laenge === vorher, N + 'Rückgängig stellt die Länge zurück');
    await s.focus('#laenge'); await s.keyboard.press('ArrowRight'); ok((await S()).laenge === vorher + 1, N + 'Länge per Tastatur'); ok(/Nächste Länge: 20 cm/.test(await text()), N + 'Vorschlag für die nächste Länge');
    await miss(30, 0.5, 40); ok((await S()).ablesefehler === 1 && /Beide Werte passen nicht/.test(await text()), N + 'falsche Ablesung erkannt'); await klick('#ww0');
  }
  if (niveau === 3) {
    await klick('#schalten'); await miss(50); ok(/kein messbarer Strom/.test(await text()) && !(await S()).werte.D.length, N + 'offener Schalter wird erklärt'); await klick('#schalten');
    await s.fill('#regler', '100'); await miss(20); ok(/am Anschlag/.test(await text()) && !(await S()).werte.D.length, N + 'Messbereich überschritten'); await s.fill('#regler', '50');
  }
  for (const l of [20, 40, 60, 80]) await miss(l);
  ok(!/Messreihe ist vollständig|alles gemessen/.test(await text()), N + 'vier Längen genügen nicht');
  if (niveau > 1) { await s.fill('#regler', '80'); await miss(100); ok(/nur die Länge/i.test(await s.textContent('#panel .meldung.tipp')) && !await vollstaendig(), N + 'andere Spannung: unfairer Vergleich wird benannt'); await klick('#ww4'); await s.fill('#regler', '50'); }
  await miss(100); ok(await vollstaendig(), N + 'Messreihe vollständig'); await bild('3');

  if (touch) { // Ende der Stunde: speichern, auf anderem Gerät weitermachen
    const vorher = await S(), dl = await new Promise((gut, schlecht) => mitEinstellungen(s, async () => gut((await Promise.all([s.waitForEvent('download'), klick('#zwischenstand')]))[0])).catch(schlecht)), datei = fs.readFileSync(await dl.path());
    await k.close(); k = await br.newContext(kontext); s = await k.newPage(); horch(); await s.goto(url + '#kennlinie-lampe'); await klick('#einstellungen'); const lade = (name, buffer) => s.setInputFiles('#laden', { name, mimeType: 'text/html', buffer });
    await lade('a.html', datei); await s.waitForSelector('.meldung.fehler'); ok(true, N + 'andere Versuche lehnen die Datei ab');
    await s.evaluate(() => { location.hash = 'drahtlaenge'; }); await s.waitForFunction(() => document.querySelector('#app').dataset.seite === 'drahtlaenge'); await klick('#einstellungen');
    const boese = { ...vorher, laenge: '<b>', regler: 1e9, niveau: 2, kabel: 7, werte: { D: [{ l: '<i>', U: 1, I: 1, ok: true }, { U: 1, I: 2 }, null] }, aufbau: { fehler: ['toString'] } };
    await lade('b.html', Buffer.from(`<script id="daten" type="application/json">${JSON.stringify(boese).replace(/</g, '\\u003c')}</script>`)); await s.waitForFunction(() => labor.S.regler === 100); ok(await s.evaluate(() => [labor.S.laenge, labor.S.regler, labor.S.werte.D.length].join()) === '20,100,0', N + 'manipulierte Datei wird bereinigt');
    await klick('#einstellungen'); await lade('c.html', datei); await s.waitForFunction(() => labor.S.werte.D.length === 5); ok(JSON.stringify((await S()).werte) === JSON.stringify(vorher.werte) && (await S()).schritt === 3, N + 'Stand auf neuem Gerät fortgesetzt');
  }

  // ---------- Rechnen und Zeichnen ----------
  await klick('#weiter'); ok(/Aufgabe 1 von 2/.test(await text()) && await s.locator('#ax').count() === 0, N + 'zuerst rechnen');
  const w = (await S()).werte.D, R = x => 1000 * x.U / x.I; await s.fill('#r-k', K((R(w[0]) / 1000).toFixed(5))); await s.fill('#r-g', K(R(w[4]).toFixed(1))); await klick('#pruefeR'); ok(/Milliampere|mA zuerst A/.test(await text()), N + 'mA nicht umgerechnet wird erklärt');
  await s.fill('#r-k', K(R(w[0]).toFixed(1))); await klick('#pruefeR'); ok(await s.locator('#widerstaende tbody tr').count() === 5, N + 'App ergänzt die übrigen Widerstände'); await bild('4-rechnen'); await klick('#naechster');
  await s.selectOption('#ax', 'R'); await s.selectOption('#ay', 'l'); ok(await s.locator('#panel .meldung.fehler').count() === 1, N + 'vertauschte Achsen erkannt'); await s.selectOption('#ax', 'l'); await s.selectOption('#ay', 'R');
  const punkt = async () => { const [l, r] = (await text()).match(/ℓ = (\d+) cm, R = ([\d,]+) Ω/).slice(1).map(x => parseFloat(x.replace(',', '.'))); await s.locator('#gitter').scrollIntoViewIfNeeded(); const b = await s.locator('#gitter').boundingBox(), f = b.width / 570, ende = Math.max(...await s.locator('#gitter g text[text-anchor=end]').evaluateAll(t => t.map(x => +x.textContent.replace(',', '.')))); return [b.x + (62 + l * 481 / 110) * f, b.y + (380 - r * 345 / ende) * f]; };
  if (niveau === 1) { const [x, y] = await punkt(); await s.mouse.click(x, y - 90); ok(/Die Länge stimmt/.test(await text()), N + 'falsche Höhe erklärt'); }
  let n = 0; for (; n < 12 && await s.locator('#gitter').count(); n++) await tippe(await punkt());
  ok(n === (niveau === 3 ? 5 : 3), `${N}${n} Punkte gesetzt`); ok(/Ausgleichsgerade/.test(await s.textContent('#diagramm')), N + 'Ausgleichsgerade erscheint'); await bild('4'); await klick('#weiter');

  // ---------- Deuten und Nachweis ----------
  await klick('#d1-kurve'); await klick('#d2-drei'); await klick('#d3-weg'); await klick('#pruefeDeuten'); ok(await s.locator('#panel .meldung.fehler').count() === 2, N + 'zwei falsche Deutungen erklärt'); await klick('#d1-gerade'); await klick('#d3-stoss'); await klick('#pruefeDeuten'); await s.fill('#text', 'Je länger der Draht, desto <b>größer</b> R.'); await bild('5'); await klick('#weiter');
  ok(await s.locator('.nachweis .krit .ja').count() === 6, N + 'Nachweis: alle sechs Punkte erfüllt'); ok(await s.locator('.nachweis .text b').count() === 0 && await s.locator('#nachweis img').count() === 1, N + 'Text nicht als HTML, 3D-Bild dabei'); await bild('6');
  await s.fill('#kuerzel', 'AB'); const pdf = await speicherePdf(s, klick, bilderPdf(N.replace(/\W+/g, '') + '-draht')); ok(pdf.echt && /^Physik_Widerstand-und-Drahtlaenge_AB\.pdf$/.test(pdf.name), N + 'gespeichert als ' + pdf.name); ok(!pdf.text || ['ℓ in cm', 'Ω', 'Merke:', 'Seite 1 von'].every(w => pdf.text.includes(w)), N + 'PDF fasst den Versuch zusammen');
  if (touch) { await klick('#glossarKnopf'); await bild('woerter'); await klick('#karteZu'); }
  await s.reload(); await s.waitForSelector('#schritte'); ok((await S()).werte.D.length === 5, N + 'Stand nach Neuladen erhalten');
  for (const b of touch ? [360] : [720, 1200]) { await s.setViewportSize({ width: b, height: 780 }); for (let i = 1; i <= 6; i++) { await klick('#s' + i); const zuviel = await s.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (zuviel > 0) ok(false, `${N}Schritt ${i} bei ${b}px zu breit: ${zuviel}`); } }
  await klick('#s3'); await s.emulateMedia({ colorScheme: 'dark' }); await bild('dunkel');
  ok(!fehler.length, N + 'keine Browserfehler ' + fehler.join(' | ')); await k.close();
}
mitApp(async ({ browser, adresse }) => {
  for (const x of await Promise.allSettled([1, 2, 3].map(n => lauf(browser, adresse, n)))) if (x.status === 'rejected') ok(false, String(x.reason).slice(0, 600));
});
