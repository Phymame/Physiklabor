// Durchläufe Niveau 2 (einfache Sprache, Touch, Unterbrechung mit Datei) und Niveau 3 (alles selbst holen): node test/niveaus.js [R|L] [Bildordner]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const wurzel = path.join(__dirname, '..'), [, , TEIL = 'R', bilder] = process.argv, NAME = { R: 'widerstand', L: 'lampe' }[TEIL];
const typ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const ok = (b, s) => { console.log((b ? 'ok   ' : 'FEHLER ') + s); if (!b) process.exitCode = 1; };
const KABEL = [['netz+', 'schalter1'], ['schalter2', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
async function lauf(br, url, niveau) {
  const N = `Niveau ${niveau}: `, touch = niveau === 2;
  const opt = { viewport: touch ? { width: 390, height: 800 } : { width: 1200, height: 850 }, hasTouch: touch, isMobile: touch, acceptDownloads: true };
  let k = await br.newContext(opt), s = await k.newPage(); const fehler = [];
  const horch = () => { s.setDefaultTimeout(5000); s.on('pageerror', e => fehler.push(e.message)); };
  const S = () => s.evaluate(() => labor.S), text = () => s.textContent('#panel'), klick = q => touch ? s.tap(q) : s.click(q);
  const bild = n => bilder && s.screenshot({ path: path.join(bilder, `n${TEIL}${niveau}-${n}.png`), fullPage: true });
  horch(); await s.goto(url); await s.selectOption('#niveau', String(niveau)); await s.fill('#code', 'MOND' + niveau);
  if (touch) { await klick('#einfach'); ok(/Was glaubst du/.test(await text()), N + 'einfache Sprache aktiv'); }
  await klick(`#v${TEIL}-prop`); await klick('#weiter');
  if (!touch) { ok((await S()).teile.length === 1 && await s.locator('.muster').count() === 0, N + 'nur Netzgerät, keine Vorlage'); await klick('#pruefeAufbau'); ok(/Es fehlt noch/.test(await text()), N + 'fehlendes Teil gemeldet'); for (const t of ['ampere', 'volt', 'halter', 'schalter']) await klick('#t-' + t); }
  for (const [a, b] of touch ? [['netz+', 'ampere+'], ...KABEL.slice(2)] : KABEL) for (const id of [a, b]) {
    if (touch) { await s.locator('#c3d').scrollIntoViewIfNeeded(); const [x, y] = await s.evaluate(i => labor.szene.punkt(i), id); await s.touchscreen.tap(x, y); }
    else { if (id === 'netz+') await klick('#ansicht2d'); await klick(`[data-buchse="${id}"]`); }
  }
  await klick('#pruefeAufbau'); ok((await S()).aufbau.ok, N + 'Aufbau richtig'); await klick('#weiter');
  if (!touch) { await klick('#schalten'); await s.fill('#regler', '50'); ok(await s.evaluate(() => Physik.anzeige(labor.S).I < 0.01), N + 'offener Schalter unterbricht den Strom'); await klick('#schalten'); }
  await s.check('#digital'); await s.uncheck('#digital');
  { for (const r of [4, 20, 36, 52, 68, 84, 100]) { await s.fill('#regler', String(r)); const a = await s.evaluate(() => Physik.anzeige(labor.S)); await s.fill('#eU', a.U.toFixed(1).replace('.', ',')); await s.fill('#eI', String(Math.round(a.I))); await klick('#eintragen'); } }
  ok(await s.locator('#s3', { hasText: '✓' }).count() === 1, N + 'Messreihe vollständig'); await bild('messen');
  if (touch) { // Ende der Stunde: speichern, auf anderem Gerät weitermachen
    const vorher = await S(), [dl] = await Promise.all([s.waitForEvent('download'), klick('#speichern')]), datei = fs.readFileSync(await dl.path());
    await k.close(); k = await br.newContext(opt); s = await k.newPage(); horch(); await s.goto(url);
    await s.setInputFiles('#laden', { name: 'x.html', mimeType: 'text/html', buffer: Buffer.from('<p>nichts</p>') }); await s.waitForSelector('.meldung.fehler'); ok(true, N + 'fremde Datei abgelehnt');
    await s.setInputFiles('#laden', { name: 'y.html', mimeType: 'text/html', buffer: Buffer.from(datei.toString().replaceAll('kennlinie-' + NAME, 'kennlinie-anders')) }); ok(await s.locator('#regler').count() === 0, N + 'Stand aus anderem Versuch abgelehnt');
    await s.setInputFiles('#laden', { name: 'stand.html', mimeType: 'text/html', buffer: datei }); await s.waitForSelector('#regler');
    const nach = await S(); ok(JSON.stringify(nach.werte) === JSON.stringify(vorher.werte) && nach.schritt === 3 && nach.aufbau.ok, N + 'Stand auf neuem Gerät fortgesetzt');
    const boese = { ...vorher, schritt: 'x', niveau: '<img>', achsen: { x: '<b>', y: 1 }, kabel: [['a', 'b'], 7], aufbau: { versuche: '<img src=x onerror=window.boese=1>', fehler: ['toString'] }, rechnung: { versuche: '<i>' } };
    await klick('#s1'); await s.setInputFiles('#laden', { name: 'b.html', mimeType: 'text/html', buffer: Buffer.from(`<script id="daten" type="application/json">${JSON.stringify(boese).replace(/</g, '\\u003c')}</script>`) }); await s.waitForFunction(() => labor.S.kabel.length === 0);
    await klick('#s6'); ok(await s.locator('#nachweis i, #nachweis img[src=x]').count() === 0 && !await s.evaluate(() => window.boese), N + 'manipulierte Datei bleibt harmlos');
    await klick('#s1'); await s.setInputFiles('#laden', { name: 'stand.html', mimeType: 'text/html', buffer: datei }); await s.waitForSelector('#regler');
  }
  await klick('#s4'); await s.selectOption('#ax', 'U'); await s.selectOption('#ay', 'I');
  let n = 0;
  for (; n < 20 && await s.locator('#gitter').count(); n++) {
    const [U, I] = (await text()).match(/U = ([\d,]+) V, I = ([\d,]+) mA/).slice(1).map(x => parseFloat(x.replace(',', '.')));
    await s.locator('#gitter').scrollIntoViewIfNeeded(); const b = await s.locator('#gitter').boundingBox(), f = b.width / 570, x = b.x + (62 + U * 37) * f, y = b.y + (380 - I * 2.3) * f;
    touch ? await s.touchscreen.tap(x, y) : await s.mouse.click(x, y);
  }
  ok(n === (niveau === 3 ? 7 : 3), N + n + ' Punkte gesetzt');
  const z = await S(), l = z.werte[TEIL].filter(w => w.ok && w.U >= (TEIL === 'R' ? 3 : 1)).sort((a, b) => a.U - b.U), R = w => (w.U / w.I * 1000).toFixed(0);
  await s.fill('#r-k', R(l[0])); await s.fill('#r-g', R(l.pop())); await klick('#pruefeR'); await bild('auswerten'); await klick('#weiter');
  const Q = TEIL === 'R' ? ['#q1-kurve', '#q1-gerade', '#q2-konst'] : ['#q4-auch', '#q4-flacher', '#q3-heiss']; await klick(Q[0]); await klick('#pruefeDeuten'); await bild('deuten'); await klick(Q[1]); await klick(Q[2]); await klick('#pruefeDeuten'); await s.fill('#text', 'Die Lampe wird heiß und R steigt.'); await klick('#weiter');
  ok(await s.locator('.nachweis .krit .ja').count() === 5, N + 'Nachweis vollständig'); ok(/Digitalanzeige genutzt/.test(await s.textContent('#nachweis')), N + 'Nachweis nennt genutzte Digitalanzeige');
  ok(await s.locator('#nachweis img').count() === 1, N + '3D-Bild im Nachweis');
  if (touch) { await klick('#glossarKnopf'); await bild('woerter'); }
  ok(await s.evaluate(() => { const r = document.querySelector('#s6').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }), N + 'aktiver Schritt sichtbar');
  await klick('#neufrage'); await klick('#neuja'); ok((await S()).werte[TEIL].length === 0 && (await S()).schritt === 1, N + 'Gerät für die Nächsten geleert');
  ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), N + 'kein seitliches Scrollen'); ok(!fehler.length, N + 'keine Browserfehler ' + fehler.join(' | ')); await k.close();
}
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(wurzel, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': typ[path.extname(f)] || 'text/plain' }); r.end(d); }); }).listen(0);
  const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), url = 'http://localhost:' + srv.address().port + '/index.html#kennlinie-' + NAME;
  const e = await Promise.allSettled([lauf(br, url, 2), lauf(br, url, 3)]);
  for (const x of e) if (x.status === 'rejected') ok(false, String(x.reason).slice(0, 500));
  await br.close(); srv.close();
})();
