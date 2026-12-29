// Die fünf Versuche der Klasse 7 im Browser: Niveau 1 (3D, Maus), 2 (Handy, Touch, einfache Sprache, Zwischenstand), 3 (Schaltplan, Tastatur)
// Aufruf: node test/stromkreis-ablauf.js [einfach|leiter|lampen|undoder|wechselschaltung|alle] [Niveau 1-3 oder 0 für alle] [Ordner für Bilder]
const fs = require('fs'), path = require('path'), { speicherePdf, bilderPdf, ok, mitApp, mitEinstellungen } = require('./hilfe.js');
const [, , WAS = 'alle', NIV = '0', bilder] = process.argv, C = require('../src/core/stromkreis-physik.js');
const LOESUNG = { sicher: ['g1-nein', 'g2-ja', 'g3-nein'], zeichen: ['z1-batterie', 'z2-lampe', 'z3-schalter'], energie: ['d1-gleich', 'd2-energie'], leiter: ['l1-metall', 'l2-iso'], reihe: ['p1-dunkler', 'p2-aus'], parallel: ['p1b-gleich', 'p3-an'], knoten: ['d3-teilt', 'p4-parallel'], alltag: ['c1-oder', 'c2-und'], wechsel: ['w1-sperre'] };
const SCHRITTE = { einfach: 4, leiter: 5, lampen: 4, undoder: 4, wechselschaltung: 3 }; // mit Nachweis
const kern = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, [x.v || '', x.b || '', !!x.getestet, !!x.offen]]));
const gleich = (a, b) => { const g = require('util').isDeepStrictEqual(kern(a), kern(b)); if (!g) console.log(JSON.stringify([kern(a), kern(b)])); return g; };
async function lauf(br, basis, was, niveau) {
  const url = `${basis}#${was}`, N = `${was} ${niveau}: `, touch = niveau === 2, code = 'EICHE' + niveau, opt = { viewport: touch ? { width: 390, height: 800 } : { width: 1200, height: 850 }, hasTouch: touch, isMobile: touch, acceptDownloads: true };
  let k = await br.newContext(opt), s = await k.newPage(); const fehler = [];
  const horch = () => { s.setDefaultTimeout(5000); s.on('pageerror', e => fehler.push(e.message)); }; horch();
  const S = () => s.evaluate(() => labor.S), text = () => s.textContent('#panel'), klick = async q => { if (!touch) return s.click(q); if (/#(weiter|naechster)/.test(q)) await s.waitForTimeout(500); return s.tap(q); } /* sonst zählt es als Doppeltipp */, hell = () => s.evaluate(() => labor.hell);
  const bild = n => bilder && s.screenshot({ path: path.join(bilder, `${was}${niveau}-${n}.png`), fullPage: true });
  const fragen = async g => { for (const x of LOESUNG[g]) await klick('#' + x); await klick('#pf-' + g); };
  const kabel = async liste => { for (const paar of liste) for (const id of paar) {
    if (niveau === 3) { await s.focus(`[data-buchse="${id}"]`); await s.keyboard.press('Enter'); continue; }
    await s.locator('#c3d').scrollIntoViewIfNeeded(); const [x, y] = await s.evaluate(i => labor.szene.punkt(i), id); touch ? await s.touchscreen.tap(x, y) : await s.mouse.click(x, y);
  } };
  const baue = async a => { await kabel(C.AUFGABEN[a].muster); await klick('#pruefe'); if (!(await S()).bau[a].ok) ok(false, N + a + ' nicht gelöst: ' + JSON.stringify((await S()).bau[a])); };
  const abschluss = async () => {
    await s.fill('#text', 'Die Lampe leuchtet nur im geschlossenen Kreis. <b>x</b>'); await klick('#weiter');
    ok(await s.locator('.nachweis .krit .ja').count() === SCHRITTE[was] - 1, N + 'Nachweis vollständig'); ok(await s.locator('.nachweis .text b').count() === 0, N + 'Text bleibt Text'); await bild('nachweis');
    await s.fill('#kuerzel', 'AB'); const pdf = await speicherePdf(s, klick, bilderPdf(`${was}-${niveau}`)); ok(pdf.echt && /^Physik_.+_AB\.pdf$/.test(pdf.name) && (!pdf.text || ['Forscherfrage', 'Aufbau', 'Merke:', 'Für die Lehrkraft', '<b>x</b>'].every(w => pdf.text.includes(w))), N + 'PDF für die Mappe: ' + pdf.name);
    const vorher = JSON.stringify(await S()); await s.reload(); await s.waitForSelector('#nachweis'); ok(JSON.stringify((await S()).bau) === JSON.stringify(JSON.parse(vorher).bau), N + 'Stand nach Neuladen erhalten');
    await s.setViewportSize({ width: touch ? 360 : 720, height: 800 }); for (let i = 1; i <= SCHRITTE[was]; i++) { await klick('#s' + i); if (await s.evaluate(() => document.documentElement.scrollWidth > innerWidth)) ok(false, `${N}Schritt ${i} zu breit`); }
    await klick('#neufrage'); await klick('#neuja'); ok((await S()).schritt === 1 && Object.values((await S()).bau).every(b => !b.kabel.length), N + 'Gerät geleert'); ok(!fehler.length, N + 'keine Browserfehler ' + fehler.join(' | ')); await k.close();
  };
  await s.goto(url); await mitEinstellungen(s, async () => { await s.check('#niveau-' + niveau); if (touch) await klick('#einfach'); });
  if (niveau === 3 && was !== 'leiter') await klick('#ansicht2d');
  if (was === 'einfach') {
    await klick('#g1-ja'); await klick('#pf-sicher'); ok(/230 V/.test(await text()), N + 'falsche Sicherheitsantwort wird erklärt'); await fragen('sicher'); await klick('#weiter');
    ok(await s.locator('.muster').count() === (niveau === 3 ? 0 : 1), N + 'Vorlage passend zum Niveau');
    if (niveau === 1) { await kabel([['bat+', 'bat-']]); ok(/Kurzschluss/.test(await s.textContent('#status')), N + 'Kurzschluss sofort gemeldet'); await klick('#rueckgaengig'); }
    await baue('einfach'); ok((await hell()).lampe1 < 0.01, N + 'Lampe aus bei offenem Schalter'); await klick('#k-schalter1'); ok((await hell()).lampe1 > 0.9, N + 'Lampe an bei geschlossenem Schalter'); await klick('#naechster'); await fragen('zeichen'); await bild('bau'); await klick('#weiter');
    await fragen('energie'); await bild('deuten'); return abschluss();
  }
  if (was === 'undoder' || was === 'wechselschaltung') {
    for (const a of was === 'undoder' ? ['und', 'oder'] : ['wechsel']) {
      ok(await s.locator('.muster').count() === (niveau === 1 ? 1 : 0), `${N}${a}: Vorlage passend zum Niveau`);
      if (a !== 'oder' && touch) { for (let i = 0; i < 3; i++) await klick('#hilfe'); ok(await s.locator('.muster').count() === 1, N + 'dritte Hilfe zeigt den Schaltplan'); }
      await baue(a); await klick('#naechster'); const art = a === 'wechsel' ? 'wechsel' : 'schalter';
      for (const [i, z] of [[0, 0], [1, 0], [0, 1], [1, 1]].entries()) {
        for (const n of [1, 2]) { const q = `#k-${art}${n}`, an = /geschlossen\s*$|B\s*$/.test(await s.textContent(q)); if (an !== !!z[n - 1]) await klick(q); }
        await s.selectOption('#w-' + i, (await hell()).lampe1 > 0.05 ? 'an' : 'aus');
      }
      await klick('#pruefeTab'); ok(await s.locator('#s' + (await S()).schritt).textContent().then(x => x.includes('erledigt')), `${N}${a}: Tabelle aus Beobachtung richtig`);
      const w0 = await s.inputValue('#w-0'); await s.selectOption('#w-0', w0 === 'an' ? 'aus' : 'an'); await klick('#pruefeTab'); ok(await s.locator('.meldung.fehler').count() === 1, `${N}${a}: falsche Tabelle erkannt`); await s.selectOption('#w-0', w0); await klick('#pruefeTab');
      await bild(a); await klick('#weiter');
    }
    await fragen(was === 'undoder' ? 'alltag' : 'wechsel'); return abschluss();
  }
  if (was === 'lampen') {
    const H = {};
    for (const a of ['reihe', 'parallel']) {
      ok(await s.locator('.muster').count() === (niveau === 3 ? 0 : 1), `${N}${a}: Vorlage passend zum Niveau`);
      await baue(a); await klick('#naechster'); H[a] = (await hell()).lampe1; ok(await s.locator('.vergleich figure').count() === 3, `${N}${a}: Vergleichslampe sichtbar`);
      await klick('#k-lampe1'); const h = (await hell()).lampe2; ok(a === 'reihe' ? h < 0.01 : h > 0.8, `${N}${a}: andere Lampe ${a === 'reihe' ? 'geht aus' : 'bleibt an'}`); await klick('#k-lampe1');
      await fragen(a); await bild(a); await klick('#weiter');
    }
    ok(H.reihe < H.parallel / 2, N + 'Reihe dunkler als parallel'); await fragen('knoten'); return abschluss();
  }
  await s.fill('#code', code); if (niveau === 3) await klick('#ansicht2d'); await bild('aufbau');
  await klick('#s2'); await s.selectOption('#v-kupfer', 'ja'); await klick('#e-kupfer'); ok(/zuerst/.test(await text()), N + 'Testen erst nach dem Aufbau'); await klick('#s1'); await baue('probe'); await klick('#weiter');
  const imHalter = () => s.locator('.stoff.aktiv b').textContent().catch(() => '');
  if (niveau === 1) { // Proben direkt auf dem 3D-Tisch antippen
    const tippe = async x => { await s.locator('#c3d').scrollIntoViewIfNeeded(); const [a, b] = await s.evaluate(i => labor.szene.punkt(i), 'stoff:' + x); await s.mouse.click(a, b); };
    await tippe('eisen'); ok(await s.locator('.stoff.aktiv').count() === 0 && /Vermute/.test(await s.textContent('#status')), N + 'erst vermuten, dann einlegen');
    await tippe('kupfer'); ok(await imHalter() === 'Kupferdraht', N + 'Probe am 3D-Tisch eingelegt');
  }
  for (const x of Object.keys(C.STOFFE).filter(x => C.STOFFE[x].ab <= niveau && !C.STOFFE[x].kiste)) {
    if (await s.isEnabled('#v-' + x)) await s.selectOption('#v-' + x, 'ja'); await klick('#e-' + x);
    const an = (await hell()).lampe1 > 0.05; if (an !== C.leitet(x, code) || await s.locator('.stoff .lampenbild svg[aria-label="Lampe leuchtet"]').count() !== +an) ok(false, N + x);
    await s.selectOption('#b-' + x, an ? 'ja' : 'nein'); if (niveau === 1) { await klick('#nah'); await s.locator('#c3d').scrollIntoViewIfNeeded(); if (bilder) await s.locator('#c3d').screenshot({ path: path.join(bilder, `nah-${x}.png`) }); }
  }
  await s.selectOption('#b-holz', 'ja'); ok((await S()).stoffFehler === 1, N + 'falsche Beobachtung erkannt'); await s.selectOption('#b-holz', 'nein');
  await klick('#weiter');
  for (const x of ['kisteA', 'kisteB']) {
    const drin = C.inhalt(x, code), leitet = C.leitet(x, code), anders = Object.keys(C.INHALT).find(i => (C.INHALT[i] !== null) !== leitet);
    ok(await s.locator('#v-' + x).count() === 0 && await s.isDisabled('#b-' + x), `${N}${x}: ohne Test kein Schluss möglich`);
    await klick('#e-' + x); if (niveau === 1 && bilder) await s.locator('#c3d').screenshot({ path: path.join(bilder, `nah-${x}.png`) });
    await s.selectOption('#b-' + x, (await hell()).lampe1 > 0.05 ? 'ja' : 'nein'); await s.selectOption('#v-' + x, anders); ok(await s.locator('#o-' + x).count() === 0, `${N}${x}: unpassender Schluss öffnet nicht`);
    await s.selectOption('#v-' + x, drin); await klick('#o-' + x); ok(/Genau getroffen/.test(await text()) && (await S()).stoffe[x].offen, `${N}${x}: geöffnet (${drin})`); if (niveau === 1 && bilder) await s.locator('#c3d').screenshot({ path: path.join(bilder, `nah-${x}-offen.png`) });
  }
  await bild('kisten');
  if (touch) {
    await klick('#einstellungen'); const [dl] = await Promise.all([s.waitForEvent('download'), klick('#zwischenstand')]), datei = fs.readFileSync(await dl.path()), vorher = await S();
    await k.close(); k = await br.newContext(opt); s = await k.newPage(); horch(); await s.goto(url); await klick('#einstellungen');
    const lade = b => s.setInputFiles('#laden', { name: 'x.html', mimeType: 'text/html', buffer: b });
    await lade(Buffer.from('<script id="daten" type="application/json">{"code":"A","werte":{},"aufbau":{}}</script>')); await s.waitForSelector('.meldung.fehler'); ok(true, N + 'Datei aus anderem Versuch abgelehnt');
    const boese = { ...vorher, schritt: 9, niveau: '<b>', stoffFehler: '<img src=x onerror=boese=1>', bau: { probe: { kabel: [['x', '<i>']], ok: true, versuche: '<u>', fehler: ['toString'] } }, gruppe: { leiter: { versuche: '<u>' } }, tab: 5 };
    await lade(Buffer.from(`<script id="daten" type="application/json">${JSON.stringify(boese).replace(/</g, '\\u003c')}</script>`)); await s.waitForSelector('#nachweis'); ok(!(await S()).bau.probe.ok && await s.locator('#nachweis u, #nachweis img').count() === 0, N + 'manipulierte Datei bleibt harmlos');
    await klick('#s1'); await klick('#einstellungen'); await lade(datei); await s.waitForSelector('#e-kisteA'); ok(gleich((await S()).stoffe, vorher.stoffe) && (await S()).bau.probe.ok, N + 'Zwischenstand fortgesetzt');
  }
  await klick('#s4'); await fragen('leiter'); await abschluss();
}
mitApp(async ({ browser: br, adresse: basis }) => {
  const laeufe = Object.keys(SCHRITTE).filter(w => WAS === 'alle' || w === WAS).flatMap(w => [1, 2, 3].filter(n => +NIV === 0 || n === +NIV).map(n => () => lauf(br, basis, w, n)));
  // höchstens drei Läufe gleichzeitig, sonst bremst die Software-Grafik
  const warte = [...laeufe], ergebnis = []; await Promise.all([1, 2, 3].map(async () => { while (warte.length) ergebnis.push((await Promise.allSettled([warte.shift()()]))[0]); }));
  for (const x of ergebnis) if (x.status === 'rejected') ok(false, String(x.reason.stack).slice(0, 900));
});
