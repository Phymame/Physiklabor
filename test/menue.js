// Startmenü im Browser: Reihenfolge, Hin- und Herwechseln, Zurück-Taste, Aufräumen. Aufruf: node test/menue.js [Ordner für Bilder]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const wurzel = path.join(__dirname, '..'), bilder = process.argv[2];
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const ok = (b, s) => { console.log((b ? 'ok   ' : 'FEHLER ') + s); if (!b) process.exitCode = 1; };
(async () => {
  const srv = spawn(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '4173'], { cwd: wurzel, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch('http://127.0.0.1:4173')).ok) break; } catch {}
    await new Promise(r => setTimeout(r, 100));
  }
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), url = 'http://127.0.0.1:4173/';
  const s = await br.newPage({ viewport: { width: 1200, height: 850 } }), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => /Too many active WebGL|context/i.test(m.text()) && !/Context Lost/i.test(m.text()) && fehler.push(m.text()));
  const bild = n => bilder && s.screenshot({ path: path.join(bilder, `menue-${n}.png`), fullPage: true }), titel = () => s.textContent('h1');
  try {
    await s.goto(url); await s.waitForSelector('.karte');
    const klassen = await s.locator('.menue h2').allTextContents(), z = klassen.map(k => +k.match(/\d+/)[0]);
    ok(z.length > 1 && z.every((k, i) => !i || z[i - 1] < k), 'Klassen aufsteigend: ' + klassen.join(', '));
    ok(await s.locator('.karte em').count() === 0, 'neues Gerät: nichts begonnen'); await bild('neu');
    const ids = await s.locator('.karte').evaluateAll(a => a.map(x => x.hash.slice(1)));
    for (const id of ids) {
      const name = await s.textContent(`#v-${id} strong`); await s.click('#v-' + id); await s.waitForSelector('#schritte button');
      ok(await titel() === name && await s.evaluate(() => !!labor.szene), `${id} öffnet mit 3D-Tisch`);
      await s.click('#zumMenue'); await s.waitForSelector('.karte'); ok(await s.evaluate(() => document.activeElement.id) === 'v-' + id, `${id}: zurück im Menü, Fokus auf der Karte`);
    }
    await s.click('#v-kennlinie-lampe'); await s.click('#s3'); await s.goBack(); await s.waitForSelector('.karte'); ok(/Schritt 3/.test(await s.textContent('#v-kennlinie-lampe')) , 'Zurück-Taste führt ins Menü, Fortschritt sichtbar'); await bild('begonnen');
    await s.click('#v-kennlinie-lampe'); ok(await s.getAttribute('#s3', 'aria-current') === 'step', 'Versuch geht dort weiter');
    for (let i = 0; i < 20; i++) { const id = ids[i % ids.length]; await s.evaluate(h => { location.hash = h; }, id); await s.waitForFunction(h => document.querySelector('#app').dataset.seite === h, id); }
    await s.evaluate(() => { location.hash = 'undoder'; }); await s.waitForFunction(() => document.querySelector('#app').dataset.seite === 'undoder'); await s.click('#s1');
    ok(await s.evaluate(() => { const g = document.querySelector('#c3d').getContext('webgl2') || document.querySelector('#c3d').getContext('webgl'); return !g.isContextLost(); }), '3D läuft nach 20 Wechseln noch');
    await s.click('#ansicht2d'); await s.click('[data-buchse="bat+"]'); await s.click('[data-buchse="s1a"]'); ok(await s.evaluate(() => labor.S.bau.und.kabel.length) === 1, 'Klicks wirken nur einmal'); // ein alter Versuch würde die Auswahl gleich wieder aufheben
    await s.reload(); await s.waitForSelector('#schritte button'); ok(/UND- und ODER/.test(await titel()), 'Neuladen bleibt im Versuch');
    await s.goto(url + '#gibtsnicht'); await s.reload(); ok(await s.locator('.karte').count() === ids.length, 'unbekannte Adresse zeigt das Menü');
    await s.setViewportSize({ width: 360, height: 760 }); ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'passt auf 360 px'); await bild('handy');
  } catch (e) { ok(false, String(e.stack).slice(0, 700)); }
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | ')); await br.close(); srv.kill();
})();
