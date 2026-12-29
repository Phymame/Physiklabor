// Kennlinie mit echten Geräten: messen, zeichnen, rechnen, deuten, Nachweis. Aufruf: node test/messprotokoll.js [Ordner für Bilder]
const fs = require('fs'), path = require('path'), os = require('os'), { standSpeichern, pruefeEchtesPdf, ok, mitApp } = require('./hilfe.js');
const bilder = process.argv[2], K = x => String(x).replace('.', ',');
const LAUF = {
  'kennlinie-widerstand': { teil: 'R', I: U => U / 0.12, deuten: ['q1-gerade', 'q2-konst'], niveau: 1, breite: 1200 },
  'kennlinie-lampe': { teil: 'L', I: U => 100 * (U / 12) ** 0.55, deuten: ['q4-flacher', 'q3-heiss'], niveau: 3, breite: 390 },
};
mitApp(async ({ browser: br, adresse: url }) => {
  const kontext = await br.newContext({ viewport: { width: 1200, height: 850 }, acceptDownloads: true }), s = await kontext.newPage(), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => /error|warning/.test(m.type()) && !/favicon|GL|GPU/i.test(m.text() + m.location().url) && fehler.push(m.text()));
  const bild = (n, ganz = false) => bilder && s.screenshot({ path: path.join(bilder, `m-${n}.png`), fullPage: ganz }), text = q => s.textContent(q);
  const seite = async h => { await s.evaluate(x => { location.hash = x; }, h); await s.waitForFunction(x => document.querySelector('#app').dataset.seite === x, h); };
  const lager = k => s.evaluate(x => localStorage.getItem(x), k), trage = async (U, I) => { await s.fill('#eU', K(U)); await s.fill('#eI', K(I)); await s.click('#eintragen'); };
  const speichere = async knopf => { const [d] = await Promise.all([s.waitForEvent('download'), s.click(knopf)]), ziel = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-')), d.suggestedFilename()); await d.saveAs(ziel); return ziel; };
  const messwerte = () => s.evaluate(() => Object.values(labor.S.werte)[0]);

  // Stand der Simulation: darf sich durch die echte Messung nie ändern
  await s.goto(url + '#kennlinie-lampe'); await s.waitForSelector('#schritte'); await s.click('#s2'); await s.click('#ansicht2d'); await s.click('[data-buchse="netz+"]'); await s.click('[data-buchse="ampere+"]'); await s.waitForTimeout(50);
  const vorher = await lager('physiklabor-kennlinie-lampe-1'); await s.click('#einstellungen'); const simDatei = await speichere('#zwischenstand'); let datei;

  for (const [id, { teil, I, deuten, niveau, breite }] of Object.entries(LAUF)) {
    const N = id + ': '; await s.setViewportSize({ width: breite, height: 850 }); await seite(id + '/real'); await s.click('#einstellungen'); await s.click(`.niveau:has(#niveau-${niveau})`); await s.click('#einstellungen'); await s.click('#teil-protokoll');
    ok(await s.locator('#gitter').count() === 0, N + 'ohne Messwerte noch kein Diagramm'); await bild(id + '-start');
    await s.click(`#v${teil}-prop`); await s.fill('#warum', 'Weil <b>so</b>'); await s.fill('#aufschrift', 'Test'); await s.check('#gelesen'); await s.check('#gesehen');
    if (teil === 'R') {
      await s.fill('#umax', '40'); await s.press('#umax', 'Tab'); ok(await s.inputValue('#umax') === '12', N + 'Höchstspannung auf 12 V begrenzt');
      await s.fill('#umax', '6'); await s.press('#umax', 'Tab'); await trage(8, 60); ok(/Höchstspannung von 6,0 V/.test(await text('#messen')) && (await messwerte()).length === 0, N + 'Wert über der Höchstspannung wird nicht eingetragen');
      await s.fill('#umax', '12'); await s.press('#umax', 'Tab'); await trage(4, 0.03); ok(/0,06 A sind 60 mA/.test(await text('#messen')) && await s.locator('#auffaellig').count() === 1, N + 'Ampere statt Milliampere fällt auf'); await s.click('#ww0');
      await trage(-2, 5); ok(/Minus/.test(await text('#messen')), N + 'Minus wird erklärt'); ok(/ungefähr 0,0 V/.test(await text('#messen')), N + 'Vorschlag für den nächsten Wert');
    }
    for (const U of teil === 'R' ? [0, 2, 4, 6, 8, 10] : [0, 0.5, 1, 2, 4, 6, 8, 10]) await trage(U, I(U).toFixed(1));
    ok(!/Messreihe ist vollständig/.test(await text('#messen')), N + 'Messreihe ohne Höchstspannung ist noch offen'); await trage(12.03, I(12.03).toFixed(1)); ok(/Messreihe ist vollständig/.test(await text('#messen')) && await s.locator('#auffaellig').count() === 0, N + 'Messreihe vollständig und unauffällig');
    await trage(5, (I(5) * 1.6).toFixed(1)); ok(/übrigen Werten: 5,0 V/.test(await text('#auffaellig')), N + 'Ausreißer wird benannt'); await s.locator('#messen').scrollIntoViewIfNeeded(); await bild(id + '-messen', breite < 860);
    await s.click('#ww' + ((await messwerte()).length - 1));
    await s.selectOption('#ax', 'U'); await s.selectOption('#ay', 'I'); let n = 0;
    for (; n < 20 && await s.locator('#gitter').count(); n++) {
      const [U, i] = (await text('#auswerten')).match(/U = ([\d,]+) V, I = ([\d,]+) mA/).slice(1).map(x => parseFloat(x.replace(',', '.')));
      await s.locator('#gitter').evaluate(e => e.scrollIntoView({ block: 'center' })); const b = await s.locator('#gitter').boundingBox(), f = b.width / 570, x = b.x + (62 + U * 37) * f, y = b.y + (380 - i * 2.3) * f;
      if (!n) ok(await s.evaluate(([a, c]) => !!document.elementFromPoint(a, c)?.closest('#gitter'), [x, y]), N + 'Diagramm liegt frei'); await s.mouse.click(x, y);
    }
    ok(n === (niveau === 3 ? (await messwerte()).length : 3), N + n + ' Punkte ohne Fehlversuch gesetzt');
    const w = (await messwerte()).filter(x => x.U >= (teil === 'R' ? 3 : 1)).sort((a, b) => a.U - b.U), R = x => (x.U / x.I * 1000).toFixed(0);
    await s.fill('#r-k', R(w[0])); await s.fill('#r-g', String(w.at(-1).U / w.at(-1).I).replace('.', ',')); await s.click('#pruefeR'); ok(/Milliampere gerechnet/.test(await text('#auswerten')), N + 'mA nicht umgerechnet wird erklärt'); await s.fill('#r-g', R(w.at(-1))); await s.click('#pruefeR');
    if (teil === 'L') {
      ok(await s.locator('#auswerten svg text', { hasText: 'zum Vergleich' }).count() === 0, N + 'ohne eigenen Wert keine Vergleichslinie'); await s.click('#eigenerR'); ok(await s.inputValue('#vergleich') === '120' && await s.locator('#auswerten svg text', { hasText: 'zum Vergleich' }).count() === 1, N + 'Widerstand aus dem eigenen Protokoll als Vergleich');
    }
    await s.locator('#auswerten').scrollIntoViewIfNeeded(); await bild(id + '-auswerten');
    for (const d of deuten) await s.click('#' + d); await s.click('#pruefeDeuten'); await s.fill('#text', 'Ergebnis <i>hier</i>');
    ok(await s.evaluate(() => labor.pruefliste().every(p => p.ok)), N + 'Protokoll vollständig ' + JSON.stringify(await s.evaluate(() => labor.pruefliste().filter(p => !p.ok))));
    ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), N + 'kein seitliches Scrollen');
    await s.click('#zumNachweis'); ok(/Echter Versuch: Kennlinie/.test(await text('#nachweis')) && await s.locator('#nachweis .text b, #nachweis .text i').count() === 0 && await s.locator('#nachweis svg path').count() > 20, N + 'Nachweis mit Diagramm, Text nicht als HTML'); await bild(id + '-nachweis', true);
    await s.fill('#kuerzel', 'AB'); await pruefeEchtesPdf(s, id, ['Messwerte', 'I in mA', 'Diagramm', 'Ω', 'Merke:']); const herunter = await standSpeichern(s); datei = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-')), herunter.suggestedFilename()); await herunter.saveAs(datei); ok(new RegExp(`^${id}-real-`).test(path.basename(datei)) && /Echter Versuch/.test(fs.readFileSync(datei, 'utf8')), N + 'gespeichert als ' + path.basename(datei));
  }
  await s.setViewportSize({ width: 1200, height: 850 }); const stand = await s.evaluate(() => JSON.stringify(labor.S)); await s.reload(); await s.waitForSelector('.blatt'); ok(await s.evaluate(() => JSON.stringify(labor.lies ? 0 : labor.S.werte)) === JSON.stringify(JSON.parse(stand).werte), 'Messwerte nach Neuladen erhalten');
  await s.click('#einstellungen'); await s.click('#neubeginn'); await s.click('#neuja'); ok((await messwerte()).length === 0, 'Neu beginnen leert die Messreihe');
  if (!await s.locator('#laden').count()) await s.click('#einstellungen'); await s.setInputFiles('#laden', simDatei); await s.waitForSelector('#karte .meldung.fehler'); ok((await messwerte()).length === 0, 'Datei der Simulation wird abgelehnt');
  await s.setInputFiles('#laden', datei); await s.waitForFunction(() => labor.S.werte.L.length === 9); ok(await s.evaluate(() => labor.pruefliste().every(p => p.ok)), 'gespeicherte Messung wieder geladen');

  ok(await lager('physiklabor-kennlinie-lampe-1') === vorher, 'Stand der Simulation ist Zeichen für Zeichen unverändert');
  await seite('kennlinie-lampe'); await s.click('#einstellungen'); await s.setInputFiles('#laden', datei); await s.waitForSelector('#karte .meldung.fehler'); ok(await s.evaluate(() => labor.S.kabel.length) === 1, 'Datei des echten Versuchs wird in der Simulation abgelehnt');
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | '));
});
