// Niveau beim Öffnen wählen, gilt für die ganze Sitzung; dazu: keine Unterlagen-Seite scrollt am Fenster. Aufruf: node test/niveauwahl.js [Ordner für Bilder]
const path = require('path'), { ok, mitApp } = require('./hilfe.js');
const bilder = process.argv[2];
mitApp(async ({ browser: br, frisch, adresse: url }) => {
  const fehler = [], bild = (s, n) => bilder && s.screenshot({ path: path.join(bilder, `nw-${n}.png`) });
  const neu = async k => { const s = await k.newPage(); s.setDefaultTimeout(5000); s.on('pageerror', e => fehler.push(e.message)); return s; };
  const k = await frisch({ viewport: { width: 1200, height: 850 } }), s = await neu(k);
  const dialog = () => s.locator('#niveauDialog[open]').count();
  const seite = async h => { await s.evaluate(x => { location.hash = x; }, h); await s.waitForFunction(x => document.querySelector('#app').dataset.seite === x, h); };
  const niveau = () => s.evaluate(() => labor.S.niveau);

  await s.goto(url); await s.waitForSelector('#niveauDialog'); await bild(s, 'dialog');
  ok(await s.isDisabled('#niveauFertig') && await s.locator('#niveauDialog :checked').count() === 0, 'Dialog beim Öffnen, nichts vorgewählt');
  for (let i = 0; i < 3; i++) await s.keyboard.press('Escape');
  await s.waitForTimeout(100); ok(await dialog() === 1, 'Escape umgeht die Wahl nicht');
  await s.click('.niveau:has(#niveau-3)'); await s.click('#niveauFertig'); ok(await dialog() === 0 && await s.evaluate(() => document.activeElement.tagName) === 'H1', 'nach der Wahl zu, Fokus auf der Überschrift');
  for (const h of ['einfach', 'kennlinie-lampe', 'leiter/real', 'kennlinie-widerstand/real']) { await seite(h); ok(await niveau() === 3, h + ': Niveau der Sitzung'); }
  await seite('kennlinie-lampe'); ok(await s.evaluate(() => labor.S.teile.length) === 1, 'Quadrat: Geräte selbst holen');

  await s.click('#einstellungen'); ok(await s.locator('#karte header, #karteZu').count() === 0 && await s.evaluate(() => getComputedStyle(document.querySelector('#karte')).borderTopWidth) === '1px', 'Einstellungen mit Rand, ohne Kopfzeile'); await bild(s, 'karte');
  await s.click('.niveau:has(#niveau-2)'); await s.click('#einstellungen'); ok(await s.locator('#karte').count() === 0, 'Zahnrad schließt die Einstellungen');
  for (const h of ['einfach', 'leiter/real']) { await seite(h); ok(await niveau() === 2, h + ': am Zahnrad geändert, gilt auch hier'); }
  await s.reload(); await s.waitForSelector('.blatt'); ok(await dialog() === 0 && await niveau() === 2, 'nach Neuladen keine neue Frage');

  // Neuer Tab, neue Sitzung: wieder fragen, der gespeicherte Stand folgt der Wahl
  const z = await neu(k); await z.goto(url + '#datenschutz'); await z.waitForSelector('.textseite'); ok(await z.locator('#niveauDialog').count() === 0, 'Datenschutz ohne Wahl lesbar');
  ok(await z.locator('a[href="mailto:mail.meister@gmx.net"]').count() === 1, 'E-Mail-Adresse in den Datenschutzhinweisen');
  await z.setViewportSize({ width: 360, height: 640 }); await z.goto(url + '#einfach'); await z.waitForSelector('#niveauDialog'); await bild(z, 'dialog-handy');
  await z.click('.niveau:has(#niveau-1)'); await z.click('#niveauFertig'); ok(await z.evaluate(() => labor.S.niveau) === 1, 'neue Sitzung: gewähltes Niveau statt des gespeicherten'); await z.close();

  // Nur der Inhalt scrollt, nie das Fenster
  const zuHoch = [];
  for (const id of ['einfach', 'leiter', 'lampen', 'undoder', 'wechselschaltung', 'kennlinie-widerstand', 'kennlinie-lampe']) {
    await seite(id + '/real');
    for (const q of ['#teil-aufbau', '#teil-blatt', '#teil-lehrkraft', '#teil-protokoll', '#zumNachweis']) {
      await s.click(q); if (await s.evaluate(() => document.documentElement.scrollHeight > innerHeight)) zuHoch.push(id + q);
    }
  }
  ok(!zuHoch.length, 'echter Versuch: Fenster scrollt nicht ' + zuHoch.join(', '));
  await seite('einfach/real'); await s.click('#teil-protokoll'); await bild(s, 'protokoll');
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | '));
});
