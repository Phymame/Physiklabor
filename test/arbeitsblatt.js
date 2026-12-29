// Arbeitsblatt in der App ausfüllen, leer und ausgefüllt drucken: node test/arbeitsblatt.js [Ordner für Bilder]
const path = require('path'), fs = require('fs'), os = require('os'), { standSpeichern, pruefeEchtesPdf, ok, mitApp } = require('./hilfe.js');
const bilder = process.argv[2], KLASSE7 = ['einfach', 'leiter', 'lampen', 'undoder', 'wechselschaltung'], KLASSE9 = ['kennlinie-widerstand', 'kennlinie-lampe'];
mitApp(async ({ browser: br, adresse: url }) => {
  const kontext = await br.newContext({ viewport: { width: 1200, height: 850 }, acceptDownloads: true }), s = await kontext.newPage(), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => /error|warning/.test(m.type()) && !/favicon|GL|GPU/i.test(m.text() + m.location().url) && fehler.push(m.text()));
  const bild = n => bilder && s.screenshot({ path: path.join(bilder, `a-${n}.png`), fullPage: true }), S = () => s.evaluate(() => JSON.parse(JSON.stringify(labor.S)));
  const seite = async h => { await s.goto(url + '#' + h + '/real'); await s.waitForFunction(x => document.querySelector('#app').dataset.seite === x, h + '/real'); await s.click('#teil-blatt'); };
  const druck = async tun => { await s.emulateMedia({ media: 'print' }); await tun(); await s.emulateMedia({ media: 'screen' }); };
  const pdf = async n => { if (!bilder) return; await s.emulateMedia({ media: null }); await s.pdf({ path: path.join(bilder, `a-${n}.pdf`), format: 'A4' }); await s.emulateMedia({ media: 'screen' }); };

  for (const id of KLASSE7) {
    await seite(id); await s.fill('#kuerzel', 'AB'); await s.fill('#blattGruppe', '3'); await s.fill('#blattDatum', '8.1.'); await s.fill('#vermutung', 'Meine <b>Idee</b>');
    const felder = await s.locator('.ausfuellen select').all(); for (const f of felder) await f.selectOption({ index: 1 }); for (const f of await s.locator('.ausfuellen input').all()) await f.fill('Metall'); await s.fill('#text', 'Ergebnis der Gruppe');
    ok(felder.length >= 3 && await s.evaluate(() => labor.protokoll.tabellen.every(x => labor.vollstaendig(x))), `${id}: alle Tabellen in der App ausgefüllt`);
    await druck(async () => ok(!await s.isVisible('#vermutung') && !await s.isVisible('.ausfuellen select') && await s.isVisible('.nurdruck.text >> text=Meine <b>Idee</b>') && await s.isVisible('.nurdruck.text >> text=Ergebnis der Gruppe') && await s.isVisible('.ausfuellen .nurdruck >> nth=0') && !await s.isVisible('#blattWeiter'), id + ': gedruckt stehen die Einträge ohne Eingabefelder')); await bild(id); await pdf(id);
    const wert = await s.inputValue('.ausfuellen select >> nth=0'), feld = await s.getAttribute('.ausfuellen select >> nth=0', 'id'); await s.click('#blattWeiter');
    ok(await s.inputValue('#vermutung') === 'Meine <b>Idee</b>' && await s.inputValue('#' + feld) === wert && await s.inputValue('#text') === 'Ergebnis der Gruppe', id + ': dieselben Einträge im Protokoll');
    await s.selectOption('#' + feld, ''); await s.click('#teil-blatt'); ok(await s.inputValue('#' + feld) === '', id + ': Änderung im Protokoll steht auf dem Blatt');
    await s.click('#blattLeer'); await druck(async () => ok(!/Idee|Ergebnis der Gruppe/.test(await s.textContent('.blatt')) && await s.isVisible('.linien') && !await s.isVisible('.blattwahl'), id + ': leeres Blatt trotz Einträgen druckbar')); if (id === 'einfach') await pdf('leer');
  }
  // Schaltplan zeichnen
  await seite('einfach'); const b = async () => { await s.locator('#zeichenfeld').evaluate(e => e.scrollIntoView({ block: 'center' })); return s.locator('#zeichenfeld').boundingBox(); };
  const ziehe = async (...p) => { const r = await b(); await s.mouse.move(r.x + p[0][0] * r.width, r.y + p[0][1] * r.height); await s.mouse.down(); for (const [x, y] of p.slice(1)) await s.mouse.move(r.x + x * r.width, r.y + y * r.height, { steps: 5 }); await s.mouse.up(); };
  await ziehe([0.1, 0.2], [0.9, 0.2]); await ziehe([0.9, 0.2], [0.9, 0.8]); await s.click('#linieFrei'); await ziehe([0.1, 0.2], [0.2, 0.6], [0.5, 0.9]); let z = (await S()).zeichnung;
  ok(z.length === 3 && z[0].length === 4 && z[2].length > 8, 'gerade Linien und Freihand gezeichnet'); await bild('zeichnung'); await pdf('zeichnung'); await s.click('#strichZurueck'); ok((await S()).zeichnung.length === 2, 'letzter Strich zurückgenommen');
  await s.reload(); await s.waitForSelector('.blatt'); ok((await S()).zeichnung.length === 2 && (await S()).kopf.gruppe === '3', 'Zeichnung und Kopf nach dem Neuladen erhalten');
  await s.click('#teil-protokoll'); await s.click('#zumNachweis'); ok(await s.locator('#nachweis polyline').count() === 2, 'Zeichnung steht im Nachweis');
  await pruefeEchtesPdf(s, 'einfach-zeichnung', ['Unser Schaltplan']); const d = await standSpeichern(s), datei = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ab-')), 'x.html'); await d.saveAs(datei); await s.click('#neufrage'); await s.click('#neuja'); ok((await S()).zeichnung.length === 0 && (await S()).kopf.gruppe === '', 'Leeren entfernt auch Zeichnung und Kopf');
  await s.click('#einstellungen'); await s.setInputFiles('#laden', datei); await s.waitForFunction(() => labor.S.zeichnung.length === 2); ok(true, 'Zeichnung aus der Datei geladen');

  for (const id of KLASSE9) {
    await seite(id); const teil = id.endsWith('lampe') ? 'L' : 'R', werte = async () => (await S()).werte[teil], trage = async (i, U, I) => { await s.fill('#wU' + i, U); await s.fill('#wI' + i, I); await s.press('#wI' + i, 'Tab'); };
    await s.selectOption('#blattVermutung', 'prop'); await s.fill('#warum', 'Darum'); await s.fill('#aufschrift', 'Test');
    await druck(async () => ok(await s.isVisible('.gitter') && await s.isVisible('.nurdruck-tabelle'), id + ': ohne Messwerte druckt das leere Diagramm'));
    await s.fill('#wU0', '2'); await s.press('#wU0', 'Tab'); ok((await werte()).length === 0 && await s.inputValue('#wU0') === '2', id + ': halber Messwert wartet'); await s.fill('#wI0', '20'); await s.press('#wI0', 'Tab'); ok((await werte()).length === 1, id + ': vollständiger Messwert steht in der Messreihe');
    await trage(1, '40', '50'); ok((await werte()).length === 1 && /Höchstspannung/.test(await s.textContent('#blattMessen .meldung')) && await s.inputValue('#wU1') === '40', id + ': zu hohe Spannung wird erklärt, Eingabe bleibt zum Verbessern'); await s.fill('#wU1', '4'); await s.press('#wU1', 'Tab'); ok((await werte())[1]?.U === 4, id + ': verbessert und übernommen');
    let i = 2; for (const U of [6, 8, 10, 12]) await trage(i++, String(U), teil === 'R' ? String(U * 10) : (20 * (U / 2) ** 0.55).toFixed(1).replace('.', ',')); if (teil === 'L') await trage(1, '4', '29,3');
    await s.fill('#wI2', '61,5'); await s.press('#wI2', 'Tab'); ok((await werte()).length === 6 && (await werte())[2].I === 61.5, id + ': Messwert in seiner Spalte geändert'); if (teil === 'L') { await s.fill('#wI2', '36,6'); await s.press('#wI2', 'Tab'); }
    await s.fill('#wU5', ''); await s.fill('#wI5', ''); await s.press('#wI5', 'Tab'); ok((await werte()).length === 5, id + ': geleerte Spalte entfernt den Messwert'); await trage(5, '12', teil === 'R' ? '120' : '53,6');
    await s.selectOption('#ax', 'U'); await s.selectOption('#ay', 'I'); await s.evaluate(t => { labor.S.punkte[t] = 3; }, teil); await s.fill('#r-k', '100'); await s.fill('#r-g', '100'); await s.click('#pruefeR');
    await druck(async () => ok(await s.isVisible('#auswerten svg') && !await s.isVisible('.gitter') && !await s.isVisible('#r-k') && /100/.test(await s.textContent('.nurdruck-tabelle')), id + ': ausgefüllt druckt das eigene Diagramm und die Rechnung')); await bild(id); await pdf(id);
    await s.click('#blattWeiter'); ok(await s.locator('#messen tbody tr').count() === 6, id + ': dieselben Messwerte im Protokoll');
  }
  await s.setViewportSize({ width: 360, height: 780 });
  for (const id of [...KLASSE7, ...KLASSE9]) { await seite(id); const u = await s.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(u <= 0, `${id}: Blatt passt auf 360 px`); if (/leiter|lampe$/.test(id)) await bild('handy-' + id); }
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | '));
});
