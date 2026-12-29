// Spielt Versuche aus dem Baukasten im Browser durch: Niveau 1 (Maus, 3D), 2 (Handy, einfache Sprache), 3 (Zeichnung) und als echten Versuch.
// Aufruf: node test/baukasten.js [id,id,… oder alle] [Ordner für Bilder]
const fs = require('fs'), path = require('path'), { ok, mitApp, mitEinstellungen, speicherePdf, bilderPdf } = require('./hilfe.js');
const [, , WAS = 'alle', bilder] = process.argv, alle = fs.readdirSync(path.join(__dirname, '../src/baukasten/versuche')), ids = WAS === 'alle' ? alle : WAS.split(',');
const TEXT = 'Das haben wir herausgefunden. <b>x</b>';
async function lauf(browser, adresse, id, niveau) {
  const N = `${id} ${niveau}: `, touch = niveau === 2, k = await browser.newContext({ viewport: touch ? { width: 390, height: 800 } : { width: 1200, height: 850 }, hasTouch: touch, isMobile: touch, acceptDownloads: true }), s = await k.newPage(), fehler = [];
  s.setDefaultTimeout(6000); s.on('pageerror', e => fehler.push(e.message)); s.on('console', m => m.type() === 'error' && !/favicon|WebGL|GL_/i.test(m.text() + m.location().url) && fehler.push(m.text()));
  const klick = async q => { if (touch && /#(weiter|naechster)$/.test(q)) await s.waitForTimeout(450); return touch ? s.tap(q) : s.click(q); }, L = f => s.evaluate(f), bild = async n => bilder && (await s.waitForTimeout(250), s.screenshot({ path: path.join(bilder, `${id}-${niveau}-${n}.png`), fullPage: touch }));
  const breit = async wo => { if (await L(() => document.documentElement.scrollWidth > innerWidth + 1)) ok(false, `${N}${wo} zu breit`); };
  const stelle = async e => { for (const [r, wert] of Object.entries(e)) { if (r === 'zeit' || !await L(`labor.regler().some(q=>q.id==='${r}')`)) continue; const zahl = await L(`labor.def.regler.find(r=>r.id==='${r}').wahl===undefined`); if (zahl) await s.fill('#g-' + r, String(wert)); else await klick(`#w-${r}-${wert}`); const ist = await L(`labor.S.e['${r}']`); if (ist !== wert) ok(false, `${N}Regler ${r} steht auf ${ist} statt ${wert}`); } };
  await s.goto(`${adresse}#${id}`); await s.waitForSelector('#schritte'); await mitEinstellungen(s, async () => { await s.check('#niveau-' + niveau); if (touch) await klick('#einfach'); });
  await s.waitForFunction(() => labor.szene !== undefined); ok(await L(() => !!labor.szene), N + '3D-Ansicht da'); if (niveau === 1) await bild('1leer');
  // Vermuten
  await klick(`#v-${await L(() => labor.def.vermutung.antworten[0][0])}`); await s.fill('#code', 'BUCHE'); await s.press('#code', 'Tab'); await klick('#weiter');
  // Aufbauen: erst falsch, dann richtig
  const loesung = await L(() => Object.fromEntries((belegt => labor.def.aufbau.plaetze.map(p => { const t = [labor.def.aufbau.loesung[p.id]].flat().find(x => !belegt.has(x)); belegt.add(t); return [p.id, t]; }))(new Set())));
  const plaetze = Object.keys(loesung); await klick('#pruefeAufbau'); ok(await s.locator('#panel .meldung.fehler').count() === 1, N + 'leerer Aufbau wird abgelehnt');
  if (niveau === 1) for (const p of plaetze) { await klick('#t-' + loesung[p]); const [x, y] = await L(`labor.szene.punkt('${p}')`); await s.mouse.click(x, y); if (await L(`labor.S.plaetze['${p}']`) !== loesung[p]) { console.log(`Hinweis ${N}Platz ${p} in 3D nicht getroffen (verdeckt oder zu nah)`); await s.selectOption('#platz-' + p, loesung[p]); } }
  else { if (niveau === 3) { await s.click('#ansicht2d'); } for (const p of plaetze) await s.selectOption('#platz-' + p, loesung[p]); }
  if (await L(() => !!labor.ui.teil)) await L(() => { labor.ui.teil = ''; });
  await bild('2aufbau'); await breit('Aufbau'); await klick('#pruefeAufbau'); ok(await L(() => labor.S.aufbau.ok), N + 'Aufbau richtig'); await klick('#weiter');
  const lauft = await L(() => !!labor.def.lauf), fertig = async zeit => { if (lauft) await L(`labor.springe(${zeit ?? ''})`); };
  if (lauft) { await klick('#start'); await s.waitForTimeout(350); ok(await L(() => labor.ui.zeit > 0), N + 'Ablauf startet'); await bild('3lauf'); }
  if (await L(() => !!labor.def.messen)) {
    const probe = await L(() => labor.def.messen.probe), soll = await L(() => typeof labor.def.messen.mindest === 'object' ? labor.def.messen.mindest[labor.S.niveau] : labor.def.messen.mindest); let erst = true;
    for (const e of probe) {
      await stelle(await L(`(e=>Object.fromEntries(Object.entries(e).filter(([k])=>k==='zeit'||labor.regler().some(r=>r.id===k))))(${JSON.stringify(e)})`)); await fertig(e.zeit); await s.waitForTimeout(20);
      const felder = await L(() => labor.def.messen.groessen.filter(g => g.aus === 'ablesen').map(g => [g.id, labor.messwertVon(g).toFixed(g.stellen ?? 1).replace('.', ',')]));
      if (erst) { erst = false; await bild('3messen'); await breit('Messen'); for (const [g] of felder) await s.fill('#e-' + g, '98765'); await s.click('#eintragen'); ok(await L(() => labor.S.werte.length) === 0, N + 'falsche Ablesung wird abgelehnt'); }
      for (const [g, w] of felder) await s.fill('#e-' + g, w); const n = await L(() => labor.S.werte.length); await s.click('#eintragen'); if (await L(() => labor.S.werte.length) !== n + 1) ok(false, N + `Messwert ${JSON.stringify(e)} ${JSON.stringify(felder)}: ${await s.textContent('#panel .meldung.fehler').catch(() => 'nicht angenommen')}`);
    }
    ok(await L(() => labor.fertig('messen')), `${N}Messreihe vollständig (${probe.length} Werte, Soll ${soll})`); await bild('3tabelle');
  } else {
    await breit('Beobachten'); const faelle = await L(() => labor.faelle().map(f => ({ id: f.id, e: { ...f.einstellung }, soll: { ...labor.soll(f) } }))); let i = 0;
    for (const f of faelle) { await stelle(f.e); await fertig(); await s.waitForFunction(x => labor.S.gesehen[x], f.id); await bild('3fall' + ++i); for (const [q, w] of Object.entries(f.soll)) await klick(`#${f.id}-${q}-${w}`); }
    await klick('#pruefeBeob'); ok(await L(() => labor.fertig('beobachten')), N + 'Beobachtungen richtig');
  }
  await klick('#weiter');
  if (await L(() => !!labor.def.auswerten)) {
    if (await L(() => !!labor.def.auswerten.diagramm)) {
      if (niveau === 3) { await s.selectOption('#achse-x', await L(() => labor.diagramm.x)); await s.selectOption('#achse-y', await L(() => labor.diagramm.y)); }
      for (let i = 0; i < 8 && await L(() => !!labor.naechsterPunkt()); i++) { await s.locator('#gitter').scrollIntoViewIfNeeded(); const [x, y] = await L(() => { const w = labor.naechsterPunkt(), a = labor.achsen(), d = labor.diagramm, r = document.querySelector('#gitter').getBoundingClientRect(), m = r.width / 570; return [r.left + (62 + w[d.x] * 481 / a.rechts.ende) * m, r.top + (380 - w[d.y] * 345 / a.oben.ende) * m]; }); touch ? await s.touchscreen.tap(x, y) : await s.mouse.click(x, y); }
      ok(await L(() => labor.gezeichnet() && labor.S.punktfehler === 0), N + 'Punkte gesetzt'); await bild('4diagramm'); await breit('Zeichnen'); if (await L(() => !!labor.def.auswerten.rechnungen)) await klick('#naechster');
    }
    if (await L(() => !!labor.def.auswerten.rechnungen)) {
      const r = await L(() => labor.rechnungen().map(q => [q.id, q.wert])); for (const [q, w] of r) await s.fill('#r-' + q, String(+w.toPrecision(5)).replace('.', ',')); await breit('Rechnen'); await klick('#pruefeR'); ok(await L(() => labor.gerechnet()), `${N}${r.length} Rechnungen`); await bild('4rechnung');
    }
    await klick('#weiter');
  }
  for (const [f, r] of await L(() => labor.def.deuten.map(q => [q.id, q.r]))) await klick(`#${f}-${r}`); await klick('#pruefeDeuten'); await s.fill('#text', TEXT); await breit('Deuten'); await bild('5deuten'); await klick('#weiter');
  const offen = await L(() => labor.pruefliste().filter(p => !p.ok).map(p => p.name)); ok(!offen.length, N + 'Nachweis vollständig ' + offen); ok(await s.locator('.nachweis .text b').count() === 0, N + 'Text bleibt Text'); await breit('Nachweis');
  await s.fill('#kuerzel', 'AB'); const pdf = await speicherePdf(s, klick, bilderPdf(`${id}-${niveau}`)); ok(pdf.echt && (!pdf.text || ['Forscherfrage', 'Merke:', '<b>x</b>'].every(w => pdf.text.includes(w))), N + pdf.name);
  const werte = await L(() => JSON.stringify([labor.S.werte, labor.S.beob])); await s.reload(); await s.waitForSelector('#nachweis'); ok(await L(() => JSON.stringify([labor.S.werte, labor.S.beob])) === werte, N + 'Stand nach dem Neuladen erhalten');
  if (niveau !== 2) for (let i = 1; i <= await L(() => labor.schrittNamen.length); i++) { await s.click('#s' + i); await s.waitForTimeout(30); }
  // Echter Versuch mit denselben Werten
  await s.goto(`${adresse}#${id}/real`); await s.waitForSelector('.blatt'); await breit('Unterlagen'); await bild('6aufbau'); await klick('#teil-lehrkraft'); await breit('Lehrkraft'); if (niveau === 1) await bild('6lehrkraft'); await klick('#teil-blatt'); await breit('Blatt'); if (niveau === 1) await bild('6blatt');
  await klick('#teil-protokoll'); await s.check('#gelesen'); await s.check('#gesehen'); await klick(`#v-${await L(() => labor.def.vermutung.antworten[0][0])}`);
  if (await L(() => !!labor.teile.messen)) {
    const alt = JSON.parse(werte)[0]; await s.evaluate(liste => { for (const w of liste) if (!labor.trageEin(Object.fromEntries(labor.eingaben.map(g => [g.id, typeof w[g.id] === 'number' ? String(w[g.id]).replace('.', ',') : w[g.id]])))) throw new Error('Messwert abgelehnt: ' + JSON.stringify(w) + JSON.stringify(labor.ui.meldung)); }, alt);
    const zusatz = await L(() => labor.eingaben.filter(g => !labor.def.messen.groessen.some(q => q.id === g.id)).map(g => g.id)); if (zusatz.length) ok(false, N + 'echt.messen.groessen braucht Größen, die auch die Simulation hat: ' + zusatz);
    for (let i = 0; i < 8; i++) await L(() => { const w = labor.naechsterPunkt(); if (w) labor.S.punkte++; });
  } else { for (const f of await L(() => labor.faelle().map(q => q.id))) for (const x of await L(() => labor.teile.beobachten.felder.map(q => q.id))) await klick(`#${f}-${x}-${await s.evaluate(([a, b]) => (labor.teile.beobachten.sollEcht?.(labor.faelle().find(q => q.id === a)) || {})[b] || labor.teile.beobachten.felder.find(q => q.id === b).wahl[0][0], [f, x])}`); await klick('#pruefeBeob'); }
  const r = await L(() => labor.rechnungen().map(q => [q.id, q.wert])); for (const [q, w] of r) await s.fill('#r-' + q, String(+w.toPrecision(5)).replace('.', ',')); if (r.length) await klick('#pruefeR');
  for (const [f, a] of await L(() => labor.def.deuten.map(q => [q.id, q.r]))) await klick(`#${f}-${a}`); await klick('#pruefeDeuten'); await s.fill('#text', TEXT); await breit('Protokoll'); await bild('7protokoll');
  await klick('#zumNachweis'); const offenEcht = await L(() => labor.pruefliste().filter(p => !p.ok || /[1-9]\d* auffällig/.test(p.info)).map(p => p.name + ' ' + p.info)); ok(!offenEcht.length, N + 'echter Versuch vollständig ' + offenEcht); if (niveau === 1) { const p2 = await speicherePdf(s, klick, bilderPdf(`${id}-echt`)); ok(p2.echt, N + p2.name); }
  ok(!fehler.length, N + 'keine Browserfehler ' + fehler.join(' | ').slice(0, 400)); await k.close();
}
mitApp(async ({ browser, adresse }) => {
  const aufgaben = ids.flatMap(id => [1, 2, 3].map(n => [id, n]));
  await Promise.all([0, 1, 2].map(async () => { for (let a; (a = aufgaben.shift());) try { await lauf(browser, adresse, ...a); } catch (e) { ok(false, `${a[0]} ${a[1]}: ${String(e.stack).slice(0, 600)}`); } }));
});
