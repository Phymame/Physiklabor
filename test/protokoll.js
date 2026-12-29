// Protokoll im echten Versuch: eintragen, prüfen, Nachweis, laden, getrennt von der Simulation. Aufruf: node test/protokoll.js [Ordner für Bilder]
const fs = require('fs'), path = require('path'), { standSpeichern, pruefeEchtesPdf, ok, mitApp } = require('./hilfe.js');
const bilder = process.argv[2];
const WERTE = {
  einfach: { offen: { lampe: 'aus' }, zu: { lampe: 'an' }, luecke: { lampe: 'aus' } },
  stoffe: { kupfer: ['ja', 'an'], eisen: ['ja', 'an'], alu: ['ja', 'an'], holz: ['nein', 'aus'], kunststoff: ['ja', 'aus'] },
  lampen: { reihe: { hell: 'dunkler', andere: 'aus' }, parallel: { hell: 'gleich', andere: 'an' } },
  und: '0001', oder: '0111', wechsel: '0110',
};
for (const [k, [vermutung, lampe]] of Object.entries(WERTE.stoffe)) WERTE.stoffe[k] = { vermutung, lampe };
for (const id of ['und', 'oder', 'wechsel']) WERTE[id] = Object.fromEntries([...WERTE[id]].map((w, i) => ['z' + i, { lampe: w === '1' ? 'an' : 'aus' }]));
WERTE.kisten = { kisteA: { lampe: 'an', schluss: 'ja' }, kisteB: { lampe: 'aus', schluss: 'nein' } };
const VERSUCHE = { einfach: ['einfach'], leiter: ['stoffe', 'kisten'], lampen: ['lampen'], undoder: ['und', 'oder'], wechselschaltung: ['wechsel'] };

mitApp(async ({ browser: br, adresse: url }) => {
  const kontext = await br.newContext({ viewport: { width: 1200, height: 850 }, acceptDownloads: true }), s = await kontext.newPage(), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => /error|warning/.test(m.type()) && !/favicon|GL|GPU/i.test(m.text() + m.location().url) && fehler.push(m.text()));
  const bild = (n, ganz = false) => bilder && s.screenshot({ path: path.join(bilder, `p-${n}.png`), fullPage: ganz });
  const seite = async h => { await s.evaluate(x => { location.hash = x; }, h); await s.waitForFunction(x => document.querySelector('#app').dataset.seite === x, h); };
  const lager = k => s.evaluate(x => localStorage.getItem(x), k);
  const speichere = async knopf => { const [d] = await Promise.all([s.waitForEvent('download'), s.click(knopf)]); const ziel = path.join(await fs.promises.mkdtemp(path.join(require('os').tmpdir(), 'pl-')), d.suggestedFilename()); await d.saveAs(ziel); return ziel; };

  // Vorher in der Simulation etwas tun: Dieser Stand darf sich nie ändern.
  await s.goto(url + '#einfach'); await s.waitForSelector('#schritte'); await s.click('#s2'); await s.click('#ansicht2d'); await s.click('[data-buchse="bat+"]'); await s.click('[data-buchse="s1a"]'); await s.waitForTimeout(50);
  const vorher = await lager('physiklabor-einfach-1'); await s.click('#einstellungen'); const simDatei = await speichere('#zwischenstand');

  for (const [id, tabellen] of Object.entries(VERSUCHE)) {
    await seite(id + '/real'); await s.click('#teil-protokoll'); await s.fill('#vermutung', 'Wir vermuten <b>etwas</b>');
    if (id === 'einfach') { await s.click('#pruefe-einfach'); ok(/fehlen noch/.test(await s.textContent('#beob-einfach')), 'unvollständige Tabelle wird erkannt'); }
    for (const c of await s.locator('.bestaetigung input').all()) await c.check();
    for (const x of tabellen) {
      for (const [z, felder] of Object.entries(WERTE[x])) for (const [f, w] of Object.entries(felder)) await s.selectOption(`#b-${x}-${z}-${f}`, w);
      await s.click('#pruefe-' + x); ok(/passen zusammen/.test(await s.textContent('#beob-' + x)), `${id}, ${x}: Beobachtungen passen`);
    }
    for (const g of await s.evaluate(() => [...labor.protokoll.vorher, ...labor.protokoll.fragen])) {
      for (const f of await s.evaluate(x => window.TEXTE7.fragen[x].map(({ id, r }) => [id, r]), g)) await s.click(`#${f[0]}-${f[1]}`);
      await s.click('#pf-' + g);
    }
    await s.fill('#text', 'Unser Ergebnis <i>steht</i> hier.'); await bild(id);
    ok(await s.evaluate(() => labor.pruefliste().every(p => p.ok)), id + ': Protokoll vollständig, ohne ein virtuelles Kabel');
    await s.click('#zumNachweis'); ok(/Echter Versuch/.test(await s.textContent('#nachweis')) && await s.locator('#nachweis .text b, #nachweis .text i').count() === 0, id + ': Nachweis gekennzeichnet, Text nicht als HTML'); await pruefeEchtesPdf(s, id, ['Echter Versuch: ', 'Forscherfrage', 'Unsere Vermutung', 'Durchführung', 'Beobachtungen', 'Für die Lehrkraft', 'Merke:', ...(id === 'lampen' ? ['Reihenschaltung deutlich'] : [])]); if (id === 'leiter') await bild('nachweis', true);
  }
  // Auffällige Beobachtung bleibt stehen
  await seite('undoder/real'); await s.click('#teil-protokoll'); await s.selectOption('#b-und-z1-lampe', 'an'); ok(await s.locator('#beob-und .meldung').count() === 0, 'geänderter Wert muss neu geprüft werden'); await s.click('#pruefe-und');
  ok(/auffällig: Schalter 1 zu, Schalter 2 offen/.test(await s.textContent('#beob-und')) && await s.inputValue('#b-und-z1-lampe') === 'an', 'Abweichung wird benannt, der Wert bleibt'); await s.locator('#beob-und').scrollIntoViewIfNeeded(); await bild('auffaellig');

  // Speichern, leeren, laden
  await seite('einfach/real'); await s.click('#teil-protokoll'); await s.click('#zumNachweis'); await s.fill('#kuerzel', 'AB, CD'); const datei = path.join(await fs.promises.mkdtemp(path.join(require('os').tmpdir(), 'pl-')), 'einfach-real-AB.html'), herunter = await standSpeichern(s); await herunter.saveAs(datei);
  ok(/^einfach-real-/.test(herunter.suggestedFilename()) && /Echter Versuch: Einfacher Stromkreis/.test(fs.readFileSync(datei, 'utf8')), 'Datei gespeichert: ' + path.basename(datei));
  await s.emulateMedia({ media: 'print' }); ok(await s.isVisible('#nachweis') && !await s.isVisible('#speichern') && !await s.isVisible('#zumProtokoll'), 'gedruckt wird nur der Nachweis'); await s.emulateMedia({ media: 'screen' });
  await s.reload(); await s.waitForSelector('.blatt'); ok(await s.evaluate(() => labor.S.kuerzel) === 'AB, CD', 'Protokoll nach Neuladen erhalten');
  await s.click('#einstellungen'); await s.click('#neubeginn'); await s.click('#neuja'); ok(await s.evaluate(() => labor.S.vermutung + labor.S.beob.einfach.zu.lampe) === '', 'Neu beginnen leert das Protokoll');
  await s.click('#einstellungen').catch(() => {}); if (!await s.locator('#laden').count()) await s.click('#einstellungen');
  await s.setInputFiles('#laden', simDatei); await s.waitForSelector('#karte .meldung.fehler'); ok(await s.evaluate(() => labor.S.versuch) === 'einfach-real', 'Datei der Simulation wird im echten Versuch abgelehnt');
  await s.setInputFiles('#laden', datei); await s.waitForFunction(() => labor.S.kuerzel === 'AB, CD'); ok(await s.evaluate(() => labor.S.beob.einfach.zu.lampe) === 'an', 'gespeichertes Protokoll wieder geladen');

  // Simulation unberührt
  ok(await lager('physiklabor-einfach-1') === vorher, 'Stand der Simulation ist Zeichen für Zeichen unverändert');
  await seite('einfach'); ok(await s.evaluate(() => labor.S.bau.einfach.kabel.length) === 1 && await s.getAttribute('#s2', 'aria-current') === 'step', 'Simulation geht mit ihrem Kabel weiter');
  await s.click('#einstellungen'); await s.setInputFiles('#laden', datei); await s.waitForSelector('#karte .meldung.fehler'); ok(await s.evaluate(() => labor.S.bau.einfach.kabel.length) === 1, 'Datei des echten Versuchs wird in der Simulation abgelehnt');

  await seite('leiter/real'); await s.setViewportSize({ width: 360, height: 780 }); await s.click('#teil-protokoll'); ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Protokoll passt auf 360 px'); await s.locator('#beob-stoffe').scrollIntoViewIfNeeded(); await bild('handy');
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | '));
});
