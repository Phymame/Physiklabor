// Kompletter Durchlauf Kennlinie, Niveau 1: node test/ablauf.js [R|L] [Bildordner]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const wurzel = path.join(__dirname, '..'), [, , TEIL = 'R', bilder] = process.argv, NAME = { R: 'widerstand', L: 'lampe' }[TEIL];
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const ok = (b, s) => { console.log((b ? 'ok   ' : 'FEHLER ') + s); if (!b) process.exitCode = 1; };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(wurzel, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(0);
  const url = 'http://localhost:' + srv.address().port + '/index.html#kennlinie-' + NAME, br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const kontext = await br.newContext({ viewport: { width: 1200, height: 850 }, acceptDownloads: true }), s = await kontext.newPage(), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => m.type() === 'error' && !/favicon/.test(m.text() + m.location().url) && fehler.push(m.text()));
  const bild = async n => bilder && (await s.waitForTimeout(150), await s.screenshot({ path: path.join(bilder, 'k' + TEIL + n + '.png'), fullPage: true }));
  const S = () => s.evaluate(() => labor.S);
  await s.goto(url); await s.waitForTimeout(500); await bild('1');
  ok(await s.evaluate(() => !!labor.szene), '3D läuft');
  await s.fill('#code', 'BUCHE'); await s.click(`#v${TEIL}-prop`); await s.click('#weiter');
  const tipp = async id => { const [x, y] = await s.evaluate(i => labor.szene.punkt(i), id); await s.mouse.click(x, y); await s.waitForTimeout(60); };
  for (const [a, b] of [['netz+', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1']]) { await tipp(a); await tipp(b); }
  ok((await S()).kabel.length === 4, 'Kabel per Tippen in 3D gesteckt'); await s.click('#pruefeAufbau');
  ok(/Voltmeter misst noch nichts/.test(await s.textContent('#panel')), 'fehlendes Voltmeterkabel erkannt');
  await s.click('#ansicht2d'); await s.focus('[data-buchse="volt-"]'); await s.keyboard.press('Enter'); await s.focus('[data-buchse="halter2"]'); await s.keyboard.press('Enter');
  await s.click('#pruefeAufbau'); ok((await S()).aufbau.ok, 'Aufbau richtig, letztes Kabel per Tastatur im Schaltplan'); await bild('2-plan');
  await s.click('#ansicht3d'); await s.mouse.move(300, 400); await bild('2');
  await s.click('#weiter');
  {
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
  for (let i = 0; i < 3; i++) {
    const [U, I] = (await s.textContent('#panel')).match(/U = ([\d,]+) V, I = ([\d,]+) mA/).slice(1).map(x => parseFloat(x.replace(',', '.')));
    const b = await s.locator('#gitter').boundingBox(), f = b.width / 570; await s.mouse.click(b.x + (62 + U * 37) * f, b.y + (380 - I * 2.3) * f);
  }
  ok(await s.locator('#pruefeR').count() === 1, 'drei Punkte per Klick gesetzt');
  const z = await S(), l = z.werte[TEIL].filter(w => w.ok && w.U >= (TEIL === 'R' ? 3 : 1)).sort((a, b) => a.U - b.U), R = w => w.U / w.I * 1000;
  await s.fill('#r-k', (R(l[0]) / 1000).toFixed(4)); await s.fill('#r-g', R(l.pop()).toFixed(0)); await s.click('#pruefeR');
  ok(/mit Milliampere gerechnet/.test(await s.textContent('#panel')), 'Einheitenfehler erkannt');
  await s.fill('#r-k', R(l[0]).toFixed(0)); await s.click('#pruefeR'); await bild('4'); await s.click('#weiter');
  ok(/Widerstand zum Vergleich/.test(await s.textContent('#diagramm')) === (TEIL === 'L'), 'Vergleichslinie nur bei der Lampe');
  const Q = TEIL === 'R' ? ['#q1-gerade', '#q2-steigt', '#q2-konst'] : ['#q4-flacher', '#q3-leer', '#q3-heiss']; await s.click(Q[0]); await s.click(Q[1]); await s.click('#pruefeDeuten'); ok(await s.locator('.meldung.fehler').count() === 1, 'falsche Deutung erklärt'); await s.click(Q[2]); await s.click('#pruefeDeuten');
  await s.click('#satz0'); await s.keyboard.type(' größer die Stromstärke. <b>x</b>'); await bild('5'); await s.click('#weiter');
  await s.fill('#kuerzel', 'AB12'); await bild('6');
  ok(await s.locator('.nachweis .krit .ja').count() === 5, 'Nachweis: alle fünf Schritte erfüllt'); ok(await s.locator('.nachweis .text b').count() === 0, 'Schülertext wird nicht als HTML ausgeführt');
  const [dl] = await Promise.all([s.waitForEvent('download'), s.click('#speichern')]), dp = await dl.path(); ok(fs.readFileSync(dp, 'utf8').includes('Startcode BUCHE'), 'Datei gespeichert: ' + dl.suggestedFilename());
  await s.reload(); await s.waitForTimeout(300); ok((await S()).kuerzel === 'AB12', 'Stand nach Neuladen erhalten');
  for (const w of [360, 720]) { await s.setViewportSize({ width: w, height: 780 }); for (let i = 1; i <= 6; i++) { await s.click('#s' + i); const u = await s.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (u > 0) ok(false, `Schritt ${i} bei ${w}px zu breit: ${u}`); if (w === 360 && i === 3) await bild('handy3'); } }
  await s.emulateMedia({ colorScheme: 'dark' }); await s.click('#s2'); await bild('dunkel2');
  ok(!fehler.length, 'keine Browserfehler ' + fehler.join(' | ')); await br.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
