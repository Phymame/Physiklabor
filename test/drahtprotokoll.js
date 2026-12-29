// Drahtversuch mit echten Geräten: Protokoll, Arbeitsblatt, Druck, Nachweis. Aufruf: node test/drahtprotokoll.js [Ordner für Bilder]
const fs = require('fs'), path = require('path'), os = require('os'), { standSpeichern, pruefeEchtesPdf, ok, mitApp } = require('./hilfe.js');
const bilder = process.argv[2], K = x => String(x).replace('.', ',');
const strom = (l, jeMeter = 62) => +(1500 / (jeMeter * l / 100 + 0.1)).toFixed(1);

async function lauf(br, url, { niveau, breite, jeMeter }) {
  const N = `Niveau ${niveau}, ${jeMeter} Ω/m: `, k = await br.newContext({ viewport: { width: breite, height: 850 }, acceptDownloads: true }), s = await k.newPage(), fehler = []; s.setDefaultTimeout(5000);
  s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => /error|warning/.test(m.type()) && !/favicon|GL|GPU/i.test(m.text() + m.location().url) && fehler.push(m.text()));
  const bild = (n, ganz = false) => bilder && s.screenshot({ path: path.join(bilder, `dp${niveau}-${n}.png`), fullPage: ganz }), text = q => s.textContent(q), werte = () => s.evaluate(() => labor.S.werte.D);
  const trage = async (l, U, I) => { for (const [f, w] of [['l', l], ['U', U], ['I', I]]) await s.fill('#e' + f, K(w)); await s.click('#eintragen'); };
  await s.goto(url + '#drahtlaenge/real'); await s.waitForSelector('.blatt'); await s.click('#einstellungen'); await s.click(`.niveau:has(#niveau-${niveau})`); await s.click('#einstellungen');
  ok(/Konstantandraht/.test(await text('.blatt')) && /nie weniger als 20 cm/.test(await text('.sicherheit')) && await s.locator('.planflaeche>svg').count() === (niveau === 3 ? 0 : 1), N + 'Material, Sicherheit und Schaltplan nach Niveau'); await bild('aufbau', true);
  await s.click('#teil-protokoll'); await s.click('#vD-prop'); await s.fill('#warum', 'Weil <b>so</b>'); await s.fill('#aufschrift', 'Konstantan'); await s.check('#gelesen'); await s.check('#gesehen');
  ok(await s.inputValue('#umax') === '1.5', N + 'Vorgabe 1,5 V'); if (niveau === 1) ok(/ungefähr 100 cm/.test(await text('#messen')), N + 'beginnt beim langen Draht');
  await trage(0.4, 1.5, 60); ok(/in Zentimetern/.test(await text('#messen')) && !(await werte()).length, N + 'Meter statt Zentimeter wird erklärt');
  await trage(100, 3, 24); ok(/mehr als eure Höchstspannung von 1,5 V/.test(await text('#messen')) && !(await werte()).length, N + 'zu hohe Spannung');
  for (const l of [100, 80, 60, 40]) await trage(l, 1.5, strom(l, jeMeter)); await trage(20, 0.8, +(strom(20, jeMeter) * 0.8 / 1.5).toFixed(1)); ok(/nur die Länge/.test(await text('#messen .meldung.tipp')), N + 'unfairer Vergleich wird benannt'); await s.click('#ww4');
  await trage(20, 1.49, strom(20, jeMeter)); ok(/Messreihe ist vollständig/.test(await text('#messen')) && !await s.locator('#auffaellig').count(), N + 'Messreihe vollständig und unauffällig');
  await trage(50, 1.5, +(strom(50, jeMeter) * 1.6).toFixed(1)); ok(/übrigen Werten: 50 cm/.test(await text('#auffaellig')), N + 'Ausreißer wird benannt'); await s.locator('#messen').scrollIntoViewIfNeeded(); await bild('messen'); await s.click('#ww5');
  const w = (await werte()).sort((a, b) => a.l - b.l), R = x => 1000 * x.U / x.I; await s.fill('#r-k', K(R(w[0]).toFixed(2))); await s.fill('#r-g', K(R(w[4]).toFixed(2))); await s.click('#pruefeR');
  ok(await s.evaluate(() => !!(document.querySelector('#pruefeR').compareDocumentPosition(document.querySelector('#ax')) & 4)), N + 'Prüfknopf steht bei der Rechnung, vor dem Zeichnen');
  await s.selectOption('#ax', 'l'); await s.selectOption('#ay', 'R'); let n = 0;
  for (; n < 12 && await s.locator('#gitter').count(); n++) {
    const [l, r] = (await text('#auswerten')).match(/ℓ = ([\d.,]+) cm, R = ([\d,]+) Ω/).slice(1).map(x => parseFloat(x.replace(',', '.'))), ende = Math.max(...await s.locator('#gitter g text[text-anchor=end]').evaluateAll(t => t.map(x => +x.textContent.replace(',', '.'))));
    await s.locator('#gitter').evaluate(e => e.scrollIntoView({ block: 'center' })); const b = await s.locator('#gitter').boundingBox(), f = b.width / 570; await s.mouse.click(b.x + (62 + l * 481 / 110) * f, b.y + (380 - r * 345 / ende) * f);
  }
  ok(n === (niveau === 3 ? 5 : 3), `${N}${n} Punkte ohne Fehlversuch gesetzt`); await s.locator('#auswerten').scrollIntoViewIfNeeded(); await bild('auswerten', true);
  for (const d of ['d1-gerade', 'd2-drei', 'd3-stoss']) await s.click('#' + d); await s.click('#pruefeDeuten'); await s.fill('#text', 'Ergebnis <i>hier</i>');
  ok(await s.evaluate(() => labor.pruefliste().every(p => p.ok)), N + 'Protokoll vollständig ' + JSON.stringify(await s.evaluate(() => labor.pruefliste().filter(p => !p.ok))));
  ok(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), N + 'kein seitliches Scrollen');
  await s.emulateMedia({ media: 'print' }); const druck = await s.innerText('.blatt'); ok(/ℓ in cm/.test(druck) && /Konstantan/.test(druck) && /Weil/.test(druck) && await s.isVisible('.protokolldruck svg'), N + 'Protokoll gedruckt mit Werten und Diagramm'); await s.emulateMedia({ media: null }); if (bilder) await s.pdf({ path: path.join(bilder, `dp${niveau}-protokoll.pdf`), format: 'A4' }); await s.emulateMedia({ media: 'screen' });

  // Arbeitsblatt zeigt dieselben Einträge und schreibt in denselben Stand
  await s.click('#teil-blatt'); ok(await s.inputValue('#wl0') === '100' && await s.inputValue('#wU4') === '1,49', N + 'Arbeitsblatt zeigt die Werte des Protokolls'); await s.fill('#wl5', '30'); await s.fill('#wU5', '1,5'); await s.press('#wU5', 'Tab'); ok((await werte()).length === 5, N + 'halbe Spalte wartet'); await s.fill('#wI5', K(strom(30, jeMeter))); await s.press('#wI5', 'Tab'); ok((await werte()).length === 6, N + 'ganze Spalte wird übernommen'); await bild('blatt', true);
  for (const f of ['l', 'U', 'I']) { await s.fill(`#w${f}5`, ''); await s.press(`#w${f}5`, 'Tab'); } ok((await werte()).length === 5, N + 'geleerte Spalte wird gelöscht');
  await s.click('#blattLeer'); ok(/R in Ω/.test(await text('.blatt')) && /Länge ℓ nach rechts/.test(await text('.blatt')), N + 'leeres Blatt passt zum Draht'); await s.emulateMedia({ media: null }); const pdf = await s.pdf({ path: bilder ? path.join(bilder, `dp${niveau}-blatt.pdf`) : undefined, format: 'A4' }); await s.emulateMedia({ media: 'screen' }); ok((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length === 2, N + 'leeres Blatt passt auf zwei Seiten');
  await s.click('#teil-lehrkraft'); ok(/Konstantandraht/.test(await text('.blatt')), N + 'Lehrkraftseite'); await bild('lehrkraft', true);

  // Punkte sind nach einem gelöschten Wert neu zu setzen, deshalb hier nur Speichern und Laden prüfen
  await s.click('#teil-protokoll'); await s.click('#zumNachweis'); ok(/Echter Versuch: Widerstand und Drahtlänge/.test(await text('#nachweis')) && !await s.locator('#nachweis .text b, #nachweis .text i').count(), N + 'Nachweis, Text nicht als HTML'); await bild('nachweis', true);
  await s.fill('#kuerzel', 'AB'); await pruefeEchtesPdf(s, 'drahtlaenge-' + N.replace(/\W+/g, ''), ['Messwerte', 'ℓ in cm', 'Noch nicht fertig: Auswerten']); const d = await standSpeichern(s), datei = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'dp-')), d.suggestedFilename()); await d.saveAs(datei); ok(/^drahtlaenge-real-AB/.test(path.basename(datei)), N + 'gespeichert als ' + path.basename(datei));
  const vorher = JSON.stringify(await werte()); await s.evaluate(() => localStorage.clear()); await s.reload(); await s.waitForSelector('.blatt'); ok(!(await werte()).length, N + 'neues Gerät beginnt leer'); await s.click('#einstellungen'); await s.setInputFiles('#laden', datei); await s.waitForFunction(() => labor.S.werte.D.length === 5); ok(JSON.stringify(await werte()) === vorher, N + 'gespeicherte Messung wieder geladen');
  await s.evaluate(() => { location.hash = 'drahtlaenge'; }); await s.waitForSelector('#schritte'); await s.click('#einstellungen'); await s.setInputFiles('#laden', datei); await s.waitForSelector('#karte .meldung.fehler'); ok(await s.evaluate(() => !labor.S.werte.D.length), N + 'Simulation lehnt die Datei ab');
  ok(!fehler.length, N + 'keine Browserfehler ' + fehler.join(' | ')); await k.close();
}
mitApp(async ({ browser, adresse }) => {
  const laeufe = [{ niveau: 1, breite: 1200, jeMeter: 62 }, { niveau: 2, breite: 390, jeMeter: 16 }, { niveau: 3, breite: 900, jeMeter: 62 }];
  for (const x of await Promise.allSettled(laeufe.map(l => lauf(browser, adresse, l)))) if (x.status === 'rejected') ok(false, String(x.reason).slice(0, 700));
});
