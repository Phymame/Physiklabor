// Echter Versuch im Browser: Umschalten, Material, Niveau, Druck. Aufruf: node test/unterlagen.js [Ordner für Bilder]
const path = require('path'), { ok, mitApp } = require('./hilfe.js');
const bilder = process.argv[2], VERSUCHE = ['einfach', 'leiter', 'lampen', 'undoder', 'wechselschaltung', 'drahtlaenge', 'kennlinie-widerstand', 'kennlinie-lampe'];
mitApp(async ({ browser: br, adresse: url }) => {
  const s = await br.newPage({ viewport: { width: 1200, height: 850 } }), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => /error|warning/.test(m.type()) && !/favicon|GL|GPU/i.test(m.text() + m.location().url) && fehler.push(m.text()));
  const bild = n => bilder && s.screenshot({ path: path.join(bilder, `echt-${n}.png`), fullPage: true }), text = () => s.textContent('.blatt');
  const zuBreit = () => s.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  await s.goto(url + '#einfach'); await s.waitForSelector('#schritte'); await s.click('#ansicht2d'); await s.click('[data-buchse="bat+"]'); await s.click('#s2'); ok(await s.locator('.modus').count() === 0, 'kein Umschalter mehr in der App Bar'); await s.click('#zumMenue'); await s.click('.karte:has(#v-einfach) strong'); ok(new URL(s.url()).hash === '#klasse-7', 'Klick auf die Karte selbst startet nichts'); await s.click('#v-einfach-real'); await s.waitForSelector('.blatt');
  ok(new URL(s.url()).hash === '#einfach/real' && await s.locator('canvas').count() === 0, 'Knopf „Echter Versuch“ zeigt die Unterlagen unter eigener Adresse, ohne 3D');
  await s.reload(); await s.waitForSelector('.blatt'); ok(true, 'direkter Link öffnet den echten Versuch');
  await s.click('#zumMenue'); await s.waitForSelector('.karte'); ok(await s.evaluate(() => document.activeElement.id) === 'v-einfach-real', 'zurück im Menü liegt der Fokus auf dem Knopf „Echter Versuch“'); await s.click('#v-einfach'); await s.waitForSelector('#schritte'); ok(await s.getAttribute('#s2', 'aria-current') === 'step', 'Simulation geht dort weiter, wo sie war');

  for (const id of VERSUCHE) {
    await s.evaluate(h => { location.hash = h; }, id + '/real'); await s.waitForFunction(h => document.querySelector('#app').dataset.seite === h, id + '/real');
    ok(await s.locator('.sicherheit li').count() >= 4 && await s.locator('.material li').count() >= 3 && await s.isVisible('.planflaeche svg'), id + ': Sicherheit, Material und Schaltplan'); await bild(id + '-aufbau');
    await s.click('#teil-blatt'); ok(await s.locator('.ausfuellen').count() >= 1, id + ': Arbeitsblatt'); await bild(id + '-blatt');
    await s.click('#teil-lehrkraft'); ok(/Erwartetes Ergebnis/.test(await text()), id + ': Lehrkraft'); ok((await s.locator('.blatt>.blattkarte').evaluateAll(k => k.map(x => x.querySelector('h3').textContent))).join() === 'Material für die Klasse,Vor der Stunde,Alle Zettel drucken', id + ': Karten für Material (oben) und Drucken (unten)'); await bild(id + '-lehrkraft');
  }
  await s.evaluate(() => { location.hash = 'lampen/real'; }); await s.waitForFunction(() => document.querySelector('#app').dataset.seite === 'lampen/real');
  await s.click('#teil-lehrkraft'); await s.fill('#gruppen', '6'); await s.press('#gruppen', 'Tab'); ok(/12 × gleiche Lampen/.test(await text()) && /1 × Vergleichslampe/.test(await text()), 'Mengen für 6 Gruppen, Vergleichslampe nur einmal');
  await s.evaluate(() => { location.hash = 'undoder/real'; }); await s.waitForFunction(() => document.querySelector('#app').dataset.seite === 'undoder/real');
  await s.click('#einstellungen'); await s.click('.niveau:has(#niveau-2)'); await bild('einstellungen'); ok(await s.locator('.planflaeche>svg').count() === 0 && await s.locator('.schaltung ol').count() === 0, 'Niveau Dreieck: Plan für UND und ODER erst als Hilfe'); await s.click('#einstellungen'); await s.click('#plan-und'); ok(await s.locator('.planflaeche>svg').count() === 1 && await s.locator('.schaltung ol').count() === 1, 'Hilfe zeigt den Plan und die Schritte dieser Schaltung');
  await s.click('#schaltung-oder'); ok(await s.locator('#plan-oder').count() === 1, 'die zweite Schaltung bleibt verborgen');
  await s.click('#einstellungen'); await s.click('#einfach'); await s.press('#einfach', 'Escape'); ok(await s.locator('#karte').count() === 0 && await s.evaluate(() => document.activeElement.id) === 'einstellungen', 'Escape schließt die Einstellungen, Fokus zurück am Zahnrad');
  await s.reload(); await s.waitForSelector('.blatt'); await s.click('#einstellungen'); ok(await s.isChecked('#einfach') && await s.isChecked('#niveau-2'), 'Niveau und einfache Sprache bleiben gemerkt');

  await s.emulateMedia({ media: 'print' }); ok(!await s.isVisible('.kopf') && !await s.isVisible('#drucken') && !await s.isVisible('.tabs') && !await s.isVisible('#karte') && await s.isVisible('.blatt'), 'gedruckt wird nur das Blatt'); await s.emulateMedia({ media: 'screen' }); await s.click('#einstellungen');
  if (bilder) for (const teil of ['aufbau', 'blatt']) { await s.emulateMedia({ media: 'screen' }); await s.evaluate(() => { location.hash = 'kennlinie-lampe/real'; }); await s.waitForTimeout(200); await s.click('#teil-' + teil); await s.emulateMedia({ media: null, colorScheme: 'dark' }); await s.pdf({ path: path.join(bilder, teil + '.pdf'), format: 'A4' }); }
  await s.emulateMedia({ media: 'screen', colorScheme: 'light' });
  for (const w of [360, 720, 900]) { await s.setViewportSize({ width: w, height: 780 });
    for (const id of VERSUCHE) { await s.evaluate(h => { location.hash = h; }, id + '/real'); await s.waitForFunction(h => document.querySelector('#app').dataset.seite === h, id + '/real'); for (const teil of await s.locator('.tabs button').evaluateAll(b => b.map(x => x.id.slice(5)))) { await s.click('#teil-' + teil); const u = await zuBreit(); if (u > 0) ok(false, `${id}, ${teil} bei ${w}px zu breit: ${u}`); if (w === 360 && id === 'kennlinie-lampe') await bild('handy-' + teil); } } }
  await s.setViewportSize({ width: 360, height: 780 }); await s.evaluate(() => { location.hash = 'kennlinie-lampe'; }); await s.waitForSelector('#schritte'); await bild('handy-simulation'); ok(await zuBreit() <= 0, 'Simulation passt auf 360 px');
  await s.emulateMedia({ colorScheme: 'dark' }); await s.setViewportSize({ width: 1200, height: 850 }); await bild('simulation-dunkel'); await s.evaluate(() => { location.hash = 'kennlinie-lampe/real'; }); await s.waitForSelector('.blatt'); await bild('dunkel');
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | '));
});
