// Jeden Tab einzeln drucken und alle Zettel auf einmal: node test/sammeldruck.js [Ordner für Bilder und PDF]
const path = require('path'), { ok, mitApp } = require('./hilfe.js');
const bilder = process.argv[2], KLASSE7 = ['einfach', 'leiter', 'lampen', 'undoder', 'wechselschaltung'], KLASSE9 = ['drahtlaenge', 'kennlinie-widerstand', 'kennlinie-lampe'];
mitApp(async ({ browser: br, adresse: url }) => {
  const s = await br.newPage({ viewport: { width: 1200, height: 850 } }), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => /error|warning/.test(m.type()) && !/favicon|GL|GPU/i.test(m.text() + m.location().url) && fehler.push(m.text()));
  await s.addInitScript(() => { window.gedruckt = 0; window.print = () => { window.gedruckt += 1; }; });
  const seite = async h => { await s.goto(url + '#' + h + '/real'); await s.waitForFunction(x => document.querySelector('#app').dataset.seite === x, h + '/real'); };
  const papier = async tun => { await s.emulateMedia({ media: 'print' }); await tun(); await s.emulateMedia({ media: 'screen' }); };
  const seiten = async (n) => { await s.emulateMedia({ media: null }); const p = await s.pdf({ format: 'A4', path: bilder ? path.join(bilder, n + '.pdf') : undefined }); await s.emulateMedia({ media: 'screen' }); return (p.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length; };
  const setze = async (id, n) => { await s.fill('#saetze-' + id, String(n)); await s.press('#saetze-' + id, 'Tab'); };
  const arten = () => s.locator('.stapel .zettel').evaluateAll(z => z.map(x => x.dataset.art + (x.dataset.art === 'lehrkraft' ? '' : x.dataset.niveau)));

  // ---------- Jeder Tab einzeln ----------
  for (const id of [...KLASSE7, ...KLASSE9]) {
    await seite(id);
    for (const teil of ['aufbau', 'protokoll', 'blatt', 'lehrkraft']) {
      await s.click('#teil-' + teil); const vorher = await s.evaluate(() => window.gedruckt); await s.click('#drucken');
      ok(await s.evaluate(() => window.gedruckt) === vorher + 1, `${id}, ${teil}: Drucken-Knopf druckt`);
      await papier(async () => ok((await s.innerText('.blatt')).length > 200 && !await s.locator('.blatt :is(button,textarea,select,input:not([type=checkbox])):visible').count(), `${id}, ${teil}: Papier hat Inhalt und keine Bedienelemente`));
      if (teil === 'protokoll') await seiten('protokoll-leer-' + id);
    }
  }
  await seite('einfach'); await s.click('#teil-protokoll'); await s.fill('#vermutung', 'Unsere <b>Idee</b>'); await s.check('#gelesen'); await s.check('#gesehen-einfach');
  for (const f of await s.locator('.blatt fieldset.frage').all()) await f.locator('input').first().check(); for (const f of await s.locator('.blatt select').all()) await f.selectOption({ index: 1 }); await s.fill('#text', 'Unser Ergebnis');
  const fragen = await s.locator('.blatt fieldset.frage').count();
  await papier(async () => { const t = await s.innerText('.blatt'); ok(t.includes('Unsere <b>Idee</b>') && t.includes('Unser Ergebnis') && (t.match(/×/g) || []).length === fragen + 2, 'Protokoll gedruckt: Texte, Häkchen und alle Antworten der Gruppe'); ok(!await s.isVisible('#vermutung'), 'ohne Eingabefelder'); }); await seiten('protokoll-ausgefuellt');
  await seite('kennlinie-widerstand'); await s.click('#teil-protokoll'); for (const [u, i] of [['0', '0'], ['2', '20'], ['4', '40,5']]) { await s.fill('#eU', u); await s.fill('#eI', i); await s.click('#eintragen'); } await s.locator('.blatt fieldset.frage input').first().check(); await s.fill('#warum', 'Weil');
  await papier(async () => { const t = await s.innerText('.blatt'); ok(/40,5/.test(t) && /Weil/.test(t) && /×/.test(t) && await s.isVisible('.protokolldruck .gitter'), 'Kennlinie gedruckt: Messwerte, Vermutung und Diagramm zum Zeichnen'); }); await seiten('protokoll-kennlinie');

  // ---------- Alle Zettel auf einmal ----------
  await seite('undoder'); await s.click('#teil-protokoll'); await s.fill('#vermutung', 'GEHEIM'); await s.click('#teil-lehrkraft');
  await setze(1, 2); await setze(2, 4); await setze(3, 0); if (bilder) await s.locator('.blatt').screenshot({ path: path.join(bilder, 'auswahl.png') });
  ok(/18 Zettel für die Gruppen und 1 Zettel für die Lehrkraft/.test(await s.textContent('#druckuebersicht')), 'Übersicht zählt 2 Sätze Kreis und 4 Sätze Dreieck');
  await s.evaluate(() => { window.gedruckt = 0; }); await s.click('#alleDrucken'); await s.waitForFunction(() => window.gedruckt === 1);
  ok((await arten()).join() === ['lehrkraft', ...Array(2).fill(['aufbau1', 'blatt1', 'protokoll1']).flat(), ...Array(4).fill(['aufbau2', 'blatt2', 'protokoll2']).flat()].join(), 'Reihenfolge: Lehrkraft, dann ganze Sätze je Niveau');
  await papier(async () => {
    ok(!await s.isVisible('main') && await s.isVisible('.stapel'), 'gedruckt wird nur der Stapel');
    ok(!/GEHEIM/.test(await s.innerText('.stapel')) && !/×\s*(Wir|Unsere)/.test(await s.innerText('.stapel')), 'keine Einträge der Gruppe auf den Zetteln');
    ok(await s.locator('.zettel[data-art=aufbau][data-niveau="1"] .muster svg').count() === 4 && await s.locator('.zettel[data-art=aufbau][data-niveau="2"] .muster svg').count() === 0, 'Schaltplan bei Kreis, bei Dreieck planen die Gruppen selbst');
    ok(await s.locator('.zettel #sammeldruck').count() === 0, 'Lehrkraftseite ohne Druckauswahl');
  });
  ok(await seiten('stapel') >= 19, 'jeder Zettel beginnt auf einer neuen Seite');
  await s.click('#teil-lehrkraft'); ok(await s.locator('.stapel').count() === 0, 'danach ist der Stapel wieder weg');
  await s.uncheck('#zettel-protokoll'); await s.uncheck('#zettel-blatt'); await s.uncheck('#zettel-lehrkraft'); await setze(2, 0); await s.click('#mehr-3'); await s.click('#weniger-1'); await s.check('#einfach-3'); await s.click('#alleDrucken'); await s.waitForSelector('.stapel', { state: 'attached' });
  ok((await arten()).join() === 'aufbau1,aufbau3', 'einzelne Zettel abwählbar, Knöpfe ändern die Anzahl');
  await s.keyboard.press('Shift'); await setze(1, 99); ok(await s.inputValue('#saetze-1') === '40', 'höchstens 40 Sätze'); await setze(1, 0); await setze(3, 0); ok(await s.isDisabled('#alleDrucken'), 'ohne Auswahl kein Druck');
  for (const id of [...KLASSE7, ...KLASSE9]) { await seite(id); await s.click('#teil-lehrkraft'); await s.click('#alleDrucken'); await s.waitForSelector('.stapel', { state: 'attached' }); ok((await arten()).length === 10, id + ': alle Zettel in drei Niveaus'); await seiten('alles-' + id); await s.keyboard.press('Shift'); }
  await s.setViewportSize({ width: 360, height: 780 }); ok(await s.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, 'Auswahl passt auf 360 px'); if (bilder) await s.screenshot({ path: path.join(bilder, 'auswahl-handy.png'), fullPage: true });
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | '));
});
