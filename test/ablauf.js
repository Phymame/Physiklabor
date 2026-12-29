// Kompletter Durchlauf im Browser: node test/ablauf.js [Bildordner]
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
  const url = 'http://127.0.0.1:4173/#kennlinie', br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const kontext = await br.newContext({ viewport: { width: 1200, height: 850 }, acceptDownloads: true }), s = await kontext.newPage(), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => m.type() === 'error' && !/favicon/.test(m.text() + m.location().url) && fehler.push(m.text()));
  const bild = async n => bilder && (await s.waitForTimeout(150), await s.screenshot({ path: path.join(bilder, n + '.png'), fullPage: true }));
  const S = () => s.evaluate(() => labor.S);
  await s.goto(url); await s.waitForTimeout(500); await bild('1');
  ok(await s.evaluate(() => !!labor.szene), '3D läuft');
  await s.fill('#code', 'BUCHE'); await s.click('#vR-prop'); await s.click('#vL-prop'); await s.click('#weiter');
  const tipp = async id => { const [x, y] = await s.evaluate(i => labor.szene.punkt(i), id); await s.mouse.click(x, y); await s.waitForTimeout(60); };
  for (const [a, b] of [['netz+', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1']]) { await tipp(a); await tipp(b); }
  ok((await S()).kabel.length === 4, 'Kabel per Tippen in 3D gesteckt'); await s.click('#pruefeAufbau');
  ok(/Voltmeter misst noch nichts/.test(await s.textContent('#panel')), 'fehlendes Voltmeterkabel erkannt');
  await s.click('#ansicht2d'); await s.focus('[data-buchse="volt-"]'); await s.keyboard.press('Enter'); await s.focus('[data-buchse="halter2"]'); await s.keyboard.press('Enter');
  await s.click('#pruefeAufbau'); ok((await S()).aufbau.ok, 'Aufbau richtig, letztes Kabel per Tastatur im Schaltplan'); await bild('2-plan');
  await s.click('#ansicht3d'); await s.mouse.move(300, 400); await bild('2');
  await s.click('#weiter');
  for (const p of ['R', 'L']) {
    await s.click('#bt' + p);
    for (const r of [0, 17, 33, 49, 65, 81, 97]) {
      await s.fill('#regler', String(r));
      const a = await s.evaluate(() => Physik.anzeige(labor.S));
      await s.fill('#eU', a.U.toFixed(1).replace('.', ',')); await s.fill('#eI', String(Math.round(a.I))); await s.click('#eintragen');
    }
  }
  await s.fill('#eU', '3'); await s.fill('#eI', '20'); await s.click('#eintragen');
  ok((await S()).ablesefehler === 1 && /Lies noch einmal ab/.test(await s.textContent('#panel')), 'falsche Ablesung erkannt'); await bild('3');
  await s.click('#s4'); await s.selectOption('#ax', 'I'); await s.selectOption('#ay', 'U'); ok(/keine U-I-Kennlinie/.test(await s.textContent('#panel')), 'vertauschte Achsen erkannt');
  await s.selectOption('#ax', 'U'); await s.selectOption('#ay', 'I');
  for (let i = 0; i < 6; i++) {
    const [U, I] = (await s.textContent('#panel')).match(/U = ([\d,]+) V, I = ([\d,]+) mA/).slice(1).map(x => parseFloat(x.replace(',', '.')));
    const b = await s.locator('#gitter').boundingBox(), f = b.width / 570; await s.mouse.click(b.x + (62 + U * 37) * f, b.y + (380 - I * 2.3) * f);
  }
  ok(await s.locator('#pruefeR').count() === 1, 'sechs Punkte per Klick gesetzt');
  const z = await S(), g = p => z.werte[p].filter(w => w.ok).sort((a, b) => a.U - b.U), l = g('L').filter(w => w.U >= 1), R = w => w.U / w.I * 1000;
  await s.fill('#r-R', (R(g('R').pop()) / 1000).toFixed(4)); await s.fill('#r-Lk', R(l[0]).toFixed(0)); await s.fill('#r-Lg', R(l.pop()).toFixed(0)); await s.click('#pruefeR');
  ok(/mit Milliampere gerechnet/.test(await s.textContent('#panel')), 'Einheitenfehler erkannt');
  await s.fill('#r-R', R(g('R').pop()).toFixed(0)); await s.click('#pruefeR'); await bild('4'); await s.click('#weiter');
  await s.click('#q1-gerade'); await s.click('#q2-konst'); await s.click('#q3-leer'); await s.click('#pruefeDeuten'); await s.click('#q3-heiss'); await s.click('#pruefeDeuten');
  await s.click('#satz0'); await s.keyboard.type(' größer die Stromstärke. <b>x</b>'); await bild('5'); await s.click('#weiter');
  await s.fill('#kuerzel', 'AB12'); await bild('6');
  ok(await s.locator('.nachweis .krit .ja').count() === 5, 'Nachweis: alle fünf Schritte erfüllt'); ok(await s.locator('.nachweis .text b').count() === 0, 'Schülertext wird nicht als HTML ausgeführt');
  const [dl] = await Promise.all([s.waitForEvent('download'), s.click('#speichern')]), dp = await dl.path(); ok(fs.readFileSync(dp, 'utf8').includes('Startcode BUCHE'), 'Datei gespeichert: ' + dl.suggestedFilename());
  await s.reload(); await s.waitForTimeout(300); ok((await S()).kuerzel === 'AB12', 'Stand nach Neuladen erhalten');
  for (const w of [360, 720]) { await s.setViewportSize({ width: w, height: 780 }); for (let i = 1; i <= 6; i++) { await s.click('#s' + i); const u = await s.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (u > 0) ok(false, `Schritt ${i} bei ${w}px zu breit: ${u}`); if (w === 360 && i === 3) await bild('handy3'); } }
  await s.emulateMedia({ colorScheme: 'dark' }); await s.click('#s2'); await bild('dunkel2');
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | ')); await br.close(); srv.kill();
})().catch(e => { console.error(e); process.exit(1); });
