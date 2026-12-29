// Startmenü im Browser: Reihenfolge, Hin- und Herwechseln, Zurück-Taste, Aufräumen. Aufruf: node test/menue.js [Ordner für Bilder]
const fs = require('fs'), path = require('path'), { ok, mitApp } = require('./hilfe.js');
const bilder = process.argv[2], anzahl = 8 + fs.readdirSync(path.join(__dirname, '../src/baukasten/versuche')).length;
mitApp(async ({ browser: br, adresse: url }) => {
  const s = await br.newPage({ viewport: { width: 1200, height: 850 } }), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => /Too many active WebGL|context/i.test(m.text()) && !/Context Lost/i.test(m.text()) && fehler.push(m.text()));
  const bild = n => bilder && s.screenshot({ path: path.join(bilder, `menue-${n}.png`), fullPage: true }), titel = () => s.textContent('h1');
  try {
    await s.goto(url); await s.waitForSelector('.klasse');
    ok(await s.locator('.karte').count() === 0, 'Start zeigt zuerst nur die Klassen'); await bild('klassen');
    const klassen = await s.locator('.klasse').evaluateAll(a => a.map(x => x.id)), z = klassen.map(k => +k.match(/\d+/)[0]), ids = [], klasseVon = {};
    ok(z.length > 1 && z.every((k, i) => !i || z[i - 1] < k), 'Klassen aufsteigend: ' + klassen.join(', '));
    for (const k of klassen) {
      await s.click('#' + k); await s.waitForSelector('.karte'); if (k === klassen[0]) await bild('neu');
      ok(await s.locator('.karte em').count() === 0, k + ': neues Gerät, nichts begonnen');
      for (const id of await s.locator('.karte').evaluateAll(a => a.map(x => x.querySelector('a').hash.slice(1)))) { ids.push(id); klasseVon[id] = k; }
      await s.goBack(); await s.waitForSelector('.klasse'); ok(await s.evaluate(() => document.querySelectorAll('.karte').length) === 0, k + ': Zurück-Taste führt zur Klassenauswahl');
    }
    await s.click('a[href="#datenschutz"]'); await s.waitForSelector('.textseite'); ok(await titel() === 'Datenschutzhinweise' && /Datenschutz/.test(await s.title()), 'Datenschutzhinweise vom Start aus erreichbar'); await bild('datenschutz');
    await s.reload(); ok(await titel() === 'Datenschutzhinweise', 'Datenschutzhinweise haben eine eigene Adresse');
    await s.setViewportSize({ width: 360, height: 760 }); ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Datenschutzhinweise passen auf 360 px'); await s.setViewportSize({ width: 1200, height: 850 });
    await s.click('#zumMenue'); await s.waitForSelector('.klasse');
    ok(new Set(ids).size === anzahl, `alle ${anzahl} Versuche erreichbar`);
    for (const id of ids) {
      await s.evaluate(h => { location.hash = h; }, klasseVon[id]); await s.waitForSelector('#v-' + id); const name = await s.textContent(`.karte:has(#v-${id}) strong`); await s.click('#v-' + id); await s.waitForSelector('#schritte button');
      ok(await titel() === name && await s.evaluate(() => !!labor.szene), `${id} öffnet mit 3D-Tisch`);
      await s.click('#zumMenue'); await s.waitForSelector('.karte'); ok(await s.evaluate(() => document.activeElement.id) === 'v-' + id, `${id}: zurück bei seiner Klasse, Fokus auf dem Knopf Simulation`);
    }
    await s.evaluate(h => { location.hash = h; }, klasseVon['kennlinie-lampe']); await s.click('#v-kennlinie-lampe'); await s.click('#s3'); await s.goBack(); await s.waitForSelector('.karte'); ok(/Schritt 3/.test(await s.textContent('.karte:has(#v-kennlinie-lampe)')) , 'Zurück-Taste führt ins Menü, Fortschritt sichtbar'); await bild('begonnen');
    await s.click('#v-kennlinie-lampe'); ok(await s.getAttribute('#s3', 'aria-current') === 'step', 'Versuch geht dort weiter');
    for (let i = 0; i < 20; i++) { const id = ids[i % ids.length]; await s.evaluate(h => { location.hash = h; }, id); await s.waitForFunction(h => document.querySelector('#app').dataset.seite === h, id); }
    await s.evaluate(() => { location.hash = 'undoder'; }); await s.waitForFunction(() => document.querySelector('#app').dataset.seite === 'undoder'); await s.click('#s1');
    ok(await s.evaluate(() => { const g = document.querySelector('#c3d').getContext('webgl2') || document.querySelector('#c3d').getContext('webgl'); return !g.isContextLost(); }), '3D läuft nach 20 Wechseln noch');
    await s.click('#ansicht2d'); await s.click('[data-buchse="bat+"]'); await s.click('[data-buchse="s1a"]'); ok(await s.evaluate(() => labor.S.bau.und.kabel.length) === 1, 'Klicks wirken nur einmal'); // ein alter Versuch würde die Auswahl gleich wieder aufheben
    await s.reload(); await s.waitForSelector('#schritte button'); ok(/UND- und ODER/.test(await titel()), 'Neuladen bleibt im Versuch');
    await s.goto(url + '#gibtsnicht'); await s.reload(); ok(await s.locator('.klasse').count() === klassen.length, 'unbekannte Adresse zeigt die Klassenauswahl');
    await s.click('#' + klassen[0]); await s.waitForSelector('.karte'); await s.setViewportSize({ width: 360, height: 760 }); ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'passt auf 360 px'); await bild('handy');
  } catch (e) { ok(false, String(e.stack).slice(0, 700)); }
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | '));
});
