// Rückgängig auf dem Tisch und Einstellungen unter dem Zahnrad: node test/bedienung.js [Ordner für Bilder]
const path = require('path'), { ok, mitApp } = require('./hilfe.js');
const bilder = process.argv[2];
mitApp(async ({ browser: br, adresse: url }) => {
  const s = await br.newPage({ viewport: { width: 1200, height: 850 } }), fehler = []; s.setDefaultTimeout(5000); s.on('pageerror', e => fehler.push(e.message));
  const bild = n => bilder && s.screenshot({ path: path.join(bilder, `bedienung-${n}.png`) }), S = () => s.evaluate(() => JSON.parse(JSON.stringify(labor.S)));
  const zurueck = () => s.click('#rueckgaengig'), aus = () => s.isDisabled('#rueckgaengig'), titel = () => s.getAttribute('#rueckgaengig', 'title');
  const verbinde = async (...paare) => { for (const id of paare.flat()) await s.click(`[data-buchse="${id}"]`); };
  const oeffne = async id => { await s.goto(url + '#' + id); await s.waitForSelector('#schritte'); await s.click('#ansicht2d'); };

  await oeffne('einfach'); await s.click('#s2'); ok(await aus() && await s.locator('#zurueck').count() === 0, 'ohne Aktion nichts zum Zurücknehmen, alter Knopf weg');
  await s.click('[data-buchse="bat+"]'); await zurueck(); ok(await aus(), 'gewählte Buchse abgewählt');
  await verbinde(['bat+', 's1a'], ['s1b', 'l1a'], ['l1b', 'bat-']); await s.click('#pruefe'); ok((await S()).bau.einfach.ok, 'Schaltung richtig');
  await s.click('#k-schalter1'); ok(await titel() === 'Rückgängig: Schalter', 'Name der letzten Aktion am Knopf'); await zurueck(); ok(/offen/.test(await s.textContent('#k-schalter1')) && (await S()).bau.einfach.ok, 'Schalter wieder offen, geprüfte Schaltung bleibt richtig');
  await zurueck(); let b = (await S()).bau.einfach; ok(b.kabel.length === 2 && !b.ok, 'letztes Kabel weg, neu zu prüfen');
  await verbinde(['l1b', 'bat-']); await s.reload(); await s.waitForSelector('#schritte'); await s.click('#ansicht2d'); await zurueck(); ok((await S()).bau.einfach.kabel.length === 2, 'geht nach dem Neuladen mit dem letzten Kabel weiter');
  await s.click('.kabel button >> nth=0'); ok((await S()).bau.einfach.kabel.length === 1, 'Kabel über die Liste entfernt'); await zurueck(); b = (await S()).bau.einfach; ok(b.kabel.length === 2 && b.kabel[0].join() === 'bat+,s1a', 'entferntes Kabel kommt an seine Stelle zurück');

  await oeffne('kennlinie-widerstand'); await s.click('#s2'); if (!(await S()).teile.includes('schalter')) await s.click('#t-schalter'); const teile = (await S()).teile.length;
  await verbinde(['netz+', 'schalter1'], ['schalter2', 'ampere+']); await s.click('#t-schalter'); ok((await S()).kabel.length === 0, 'Schalter weggeräumt, seine Kabel auch');
  ok(await s.locator('#schalten').count() === 0 && await s.getAttribute('#t-schalter', 'aria-pressed') === 'false', 'ohne Schalter auch kein Kippschalter'); await bild('material-1200');
  await zurueck(); let k = await S(); ok(k.teile.length === teile && k.kabel.length === 2, 'Gerät und Kabel wieder da'); const zu = (await S()).schalterZu; ok(await s.locator('#t-schalter + #schalten').count() === 1, 'Kippschalter hängt am Material Schalter'); await s.click('#schalten'); ok((await S()).schalterZu !== zu && /offen|geschlossen/.test(await s.textContent('#schalten')), 'Kippschalter schaltet und nennt die Stellung'); await bild('kipp-1200'); await s.setViewportSize({ width: 360, height: 760 }); await s.locator('#kasten').scrollIntoViewIfNeeded(); await bild('kipp-360'); ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Knöpfe passen auf 360 px'); await s.setViewportSize({ width: 1200, height: 850 }); await zurueck();
  await s.click('#einstellungen'); await s.click('.niveau:has(#niveau-3)'); await s.click('#einstellungen'); await zurueck(); k = await S(); ok(k.kabel.length === 1, 'nach dem Niveauwechsel nur noch Kabel');
  await s.click('#s3'); await s.waitForSelector('#regler'); ok(await aus(), 'neuer Schritt beginnt mit leerem Verlauf');
  const vorher = (await S()).regler; for (const r of [20, 40, 60]) await s.fill('#regler', String(r)); await zurueck(); ok((await S()).regler === vorher && await aus(), 'Ziehen am Regler zählt als eine Aktion');

  for (const [w, h] of [[1200, 850], [360, 760]]) for (const seite of ['einfach', 'kennlinie-lampe', 'einfach/real']) {
    await s.setViewportSize({ width: w, height: h }); await s.goto(url + '#' + seite); await s.waitForSelector('#einstellungen'); const N = `${seite} bei ${w} px: `;
    await s.click('#einstellungen'); await bild(`${seite.replace('/', '-')}-${w}`);
    const l = await s.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), z = r('#einstellungen'), k = r('#karte'); return { abstand: k.top - z.bottom, rechts: k.right - z.right, links: k.left, unten: innerHeight - k.bottom }; });
    ok(l.abstand >= 0 && l.abstand <= 10 && Math.abs(l.rechts) <= 1 && l.links >= 0 && l.unten >= 0, N + 'Karte direkt unter dem Zahnrad ' + JSON.stringify(l));
    await s.click('h1'); ok(await s.locator('#karte').count() === 0, N + 'Tipp daneben schließt'); await s.click('#einstellungen'); await s.keyboard.press('Escape'); ok(await s.locator('#karte').count() === 0 && await s.evaluate(() => document.activeElement.id) === 'einstellungen', N + 'Escape schließt');
    if (!seite.includes('/')) { await bild(`tisch-${seite}-${w}`); const frei = await s.evaluate(() => { const r = [...document.querySelectorAll('.umschalter,#rueckgaengig,#blick')].map(e => e.getBoundingClientRect()); return r.length === 3 && r.every((a, i) => r.every((b, j) => i === j || a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)); }); ok(frei, N + 'Knöpfe auf dem Tisch überlappen nicht'); }
  }
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | '));
});
