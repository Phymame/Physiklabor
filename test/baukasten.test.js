// Prüft die Beschreibungen aller Versuche aus dem Baukasten, ohne Browser. Nur einen: BAUKASTEN=schattengroesse node --test test/baukasten.test.js
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const ordner = path.join(__dirname, '../src/baukasten'), holen = datei => import(pathToFileURL(path.join(ordner, datei)));
const ids = fs.readdirSync(path.join(ordner, 'versuche')).filter(id => !process.env.BAUKASTEN || process.env.BAUKASTEN.split(',').includes(id));
const paar = (p, wo) => { assert.ok(Array.isArray(p) && p.length === 2 && p.every(t => typeof t === 'string' && t.trim()), `${wo}: Textpaar [Standard, einfach] fehlt: ${JSON.stringify(p)}`); assert.ok(!/undefined|NaN|\bnull\b/.test(p.join()), `${wo}: ${p}`); };
const eindeutig = (liste, wo) => assert.strictEqual(new Set(liste).size, liste.length, `${wo}: doppelte Kennung in ${liste}`);
const endlich = (r, wo) => { for (const [k, w] of Object.entries(r)) if (typeof w === 'number') assert.ok(Number.isFinite(w), `${wo}: ${k} = ${w}`); };

test('Nummern und Kennungen sind eindeutig', async () => {
  const koepfe = await Promise.all(ids.map(async id => (await holen(`versuche/${id}/kopf.js`)).default));
  eindeutig(koepfe.map(k => k.nr), 'nr');
});
for (const id of ids) test(`Baukasten: ${id}`, async () => {
  const { zufallAus, erlaubt } = await holen('rechnen.js'), { startwerte, schritteVon, standFuer, echtStandFuer, echtVon } = await holen('stand.js'), { richtigePlaetze, falschePlaetze, ergaenzt } = await holen('pruefstand.js');
  const kopf = (await holen(`versuche/${id}/kopf.js`)).default, def = (await holen(`versuche/${id}/index.js`)).default;
  assert.strictEqual(kopf.id, id); assert.match(id, /^[a-z0-9-]+$/); assert.ok([7, 8, 9, 10].includes(kopf.klasse) && kopf.thema && kopf.bild && kopf.text.length < 90, 'kopf.js unvollständig');
  assert.strictEqual(kopf.titel, def.titel, 'Titel in kopf.js und index.js'); assert.strictEqual(kopf.schritte, schritteVon(def).length, 'kopf.schritte');
  // Texte
  paar(def.frage, 'frage'); paar(def.vermutung.frage, 'vermutung'); assert.ok(def.vermutung.antworten.length >= 2); def.vermutung.antworten.forEach(a => paar(a[1], 'vermutung'));
  for (const g of [...def.aufbau.plaetze, ...def.aufbau.teile, ...(def.regler || [])]) paar(g.name, `name von ${g.id}`);
  eindeutig(def.aufbau.plaetze.map(p => p.id), 'plaetze'); eindeutig(def.aufbau.teile.map(p => p.id), 'teile'); eindeutig((def.regler || []).map(p => p.id), 'regler');
  assert.ok(def.deuten.length >= 2 && def.deuten.length <= 3, 'zwei bis drei Fragen zum Deuten');
  for (const f of def.deuten) { paar(f.f, f.id); paar(f.t, f.id + ' Tipp'); f.a.forEach(a => paar(a[1], f.id)); assert.ok(f.a.some(([w]) => w === f.r), f.id + ': r fehlt in a'); eindeutig(f.a.map(a => a[0]), f.id); }
  for (const n of [1, 2, 3]) { paar(def.offen[n][0], 'offen'); assert.ok(Array.isArray(def.offen[n][1])); } assert.ok(def.offen[1][1].length >= 2, 'Satzanfänge für Niveau 1');
  for (const art of Object.keys(def.hilfen)) { assert.ok(schritteVon(def).some(s => s.art === art), 'hilfen: ' + art); def.hilfen[art].forEach(h => paar(h, 'hilfen')); } assert.ok(def.hilfen.aufbauen?.length, 'Hilfe zum Aufbauen');
  assert.ok(def.glossar.length >= 2); def.glossar.forEach(([w, s, b]) => { assert.ok(w && b); paar(s, 'glossar ' + w); }); for (const m of ['weg', 'echt', 'merke']) paar(def.mappe[m], 'mappe.' + m);
  const u = def.unterlagen, l = u.lehrkraft; assert.ok(u.material.length && l.vorbereitung.length && l.erwartung.length && l.typisch.length, 'unterlagen'); u.material.forEach(m => assert.ok(m.id && m.name && m.anzahl >= 1, 'material')); eindeutig(u.material.map(m => m.id), 'material');
  u.sicherheit.forEach(s => paar(s.text || s, 'sicherheit')); assert.ok(u.sicherheit.length, 'sicherheit'); u.durchfuehrung.forEach(s => paar(s, 'durchfuehrung')); u.fehler.forEach(([a, b]) => { paar(a, 'fehler'); paar(b, 'fehler'); }); u.aufbauten.forEach(a => { paar(a.auftrag, 'auftrag'); a.schritte.forEach(s => paar(s, 'aufbau')); });
  // Aufbau
  for (const p of def.aufbau.plaetze) for (const t of [def.aufbau.loesung[p.id]].flat()) assert.ok(def.aufbau.teile.some(x => x.id === t && (x.ab || 1) === 1), `loesung ${p.id}: ${t}`);
  const plaetze = richtigePlaetze(def); assert.deepStrictEqual(falschePlaetze(def, plaetze), []); eindeutig(Object.values(plaetze), 'loesung');
  // Physik mit vielen Startcodes und Einstellungen
  assert.ok(!!def.messen !== !!def.beobachten, 'entweder messen oder beobachten');
  const regler = def.regler || [], start = startwerte(def); for (const r of regler) if (r.wahl) assert.ok(r.wahl.some(([w]) => w === r.start), r.id + ': start'); else assert.ok(r.min <= r.start && r.start <= r.max && r.schritt > 0 && Math.abs((r.start - r.min) / r.schritt % 1) < 1e-6 || Math.abs((r.start - r.min) / r.schritt % 1) > 1 - 1e-6, r.id + ': start liegt nicht auf einer Stufe');
  const werteVon = r => (r.wahl ? r.wahl.map(([w]) => w) : [r.min, r.max, r.start]);
  let einstellungen = [start]; for (const r of regler) einstellungen = einstellungen.flatMap(e => werteVon(r).map(w => ({ ...e, [r.id]: w }))).slice(0, 400);
  const zustand = (e, p, zeit, extra) => ({ e, p, zeit, plaetze, aufgebaut: true, fertig: !def.lauf || zeit >= def.lauf.ende(e, p), niveau: 1, r: def.rechne(e, p, zeit), ...extra });
  for (const code of ['A', 'BUCHE', 'X7K2', 'EICHE1', 'Z9', 'Q4Q4']) {
    const p = def.parameter(zufallAus(code)); assert.deepStrictEqual(p, def.parameter(zufallAus(code)), 'gleicher Code, gleiche Werte'); endlich(p, 'parameter');
    for (const e of einstellungen) {
      const ende = def.lauf ? def.lauf.ende(e, p) : 0; assert.ok(Number.isFinite(ende) && ende >= 0 && (!def.lauf || ende > 0), 'lauf.ende');
      for (const zeit of [0, ende / 3, ende]) {
        const z = zustand(e, p, zeit), wo = `${code} ${JSON.stringify(e)} t=${zeit}`; endlich(z.r, wo); assert.ok(!/undefined|NaN|Infinity/.test(def.plan(z)), 'plan: ' + wo); if (def.status) paar(def.status(z), 'status ' + wo);
        for (const a of (def.messen || def.beobachten).anzeigen?.(z) || []) { paar(a.name, 'anzeige'); assert.ok(a.art === 'bild' ? !/undefined|NaN/.test(a.svg) : Number.isFinite(a.wert), 'anzeige ' + wo); if (['lineal', 'thermometer', 'zeiger'].includes(a.art) && !def.messen?.messbar?.(z)) assert.ok(a.wert <= a.max * 1.0001 && a.wert >= (a.min || 0) - 1e-6, `Anzeige ${a.name[0]} am Anschlag: ${a.wert} bei ${wo}`); }
      }
    }
    if (def.messen) {
      const { groessen, x, probe } = def.messen; paar(groessen.find(g => g.id === x).name, 'x'); groessen.forEach(g => { paar(g.name, g.id); assert.ok(g.kopf, g.id); assert.ok(['regler', 'ablesen', 'rechnen', 'zeit'].includes(g.aus), g.id + '.aus'); if (g.aus === 'ablesen') assert.ok(g.toleranz, g.id + '.toleranz'); if (g.aus === 'regler') assert.ok(regler.some(r => r.id === g.id), g.id + ' ist kein Regler'); });
      assert.ok(Array.isArray(probe) && probe.length >= Math.max(...(typeof def.messen.mindest === 'object' ? Object.values(def.messen.mindest) : [def.messen.mindest])), 'messen.probe: Einstellungen für den Test'); const teile = echtVon(def);
      const werte = probe.map(({ zeit, ...q }) => { const e = { ...start, ...q }, z = zustand(e, p, zeit ?? (def.lauf ? def.lauf.ende(e, p) : 0)); for (const [k, w] of Object.entries(q)) { const r = regler.find(y => y.id === k); assert.ok(r, 'probe: ' + k); if (!r.wahl) assert.ok(w >= r.min && w <= r.max, 'probe außerhalb: ' + k); } const nicht = def.messen.messbar?.(z); assert.ok(!nicht, 'probe nicht messbar: ' + JSON.stringify(q)); return ergaenzt(groessen, Object.fromEntries(groessen.filter(g => g.aus !== 'rechnen').map(g => [g.id, g.aus === 'regler' ? e[g.id] : g.aus === 'zeit' ? z.zeit : +(g.wert ? g.wert(z.r, z) : z.r[g.id]).toFixed(g.stellen ?? 1)]))); });
      if (typeof werte[0][x] === 'number') werte.sort((a, b) => a[x] - b[x]); for (const [ok, t] of def.messen.ziele?.(werte) || []) { paar(t, 'ziele'); assert.ok(ok, 'probe erfüllt das Ziel nicht: ' + t[0]); }
      const d = def.auswerten?.diagramm; if (d) for (const [a, k] of [['rechts', d.x], ['oben', d.y]]) { const achse = typeof d[a] === 'function' ? d[a](werte) : d[a]; assert.ok(achse.ende > 0 && achse.schritt > 0 && achse.ende / achse.schritt <= 24, 'Achse ' + a); for (const w of werte) assert.ok(w[k] >= 0 && w[k] <= achse.ende * 1.0001, `${k} = ${w[k]} passt nicht auf die Achse bis ${achse.ende}`); }
      for (const [rechnungen, wer] of [[def.auswerten?.rechnungen, 'auswerten'], [teile.auswerten?.rechnungen, 'echt']]) if (rechnungen) pruefeRechnungen(rechnungen(werte), wer);
    } else {
      const { faelle, felder, soll } = def.beobachten; eindeutig(faelle.map(f => f.id), 'faelle'); felder.forEach(f => { paar(f.name, f.id); f.wahl.forEach(w => paar(w[1], f.id)); });
      for (const f of faelle) { paar(f.name, f.id); for (const [k, w] of Object.entries(f.einstellung)) { const r = regler.find(y => y.id === k); assert.ok(r && (r.wahl ? r.wahl.some(([v]) => v === w) : w >= r.min && w <= r.max), `${f.id}: ${k} = ${w} lässt sich nicht einstellen`); assert.ok((r.ab || 1) <= (f.ab || 1) || w === r.start, `${f.id}: ${k} ist auf dem Niveau nicht einstellbar`); } const e = { ...start, ...f.einstellung }, z = zustand(e, p, def.lauf ? def.lauf.ende(e, p) : 0, { fall: f }), s = soll(z.r, z); for (const q of felder) assert.ok(q.wahl.some(([w]) => w === s[q.id]), `${f.id}.${q.id}: soll ${s[q.id]}`); }
      if (def.auswerten?.rechnungen) pruefeRechnungen(def.auswerten.rechnungen([]), 'auswerten');
    }
  }
  function pruefeRechnungen(liste, wer) { assert.ok(liste.length, wer + ': keine Rechnung'); eindeutig(liste.map(r => r.id), wer); for (const r of liste) { assert.match(r.id, /^[a-z0-9]{1,12}$/i); paar(r.name, r.id); assert.ok(Number.isFinite(r.wert) && r.einheit !== undefined, r.id); for (const a of Array.isArray(r.ansatz) ? [r.ansatz] : Object.values(r.ansatz || {})) paar(a, r.id + ' Ansatz'); const tol = erlaubt(r.toleranz ?? { rel: 0.03 }, r.wert); for (const [w, t] of r.fallen || []) { paar(t, r.id + ' Falle'); if (Math.abs(w - r.wert) <= tol) assert.ok(false, `${r.id}: Falle ${w} liegt in der Toleranz von ${r.wert}`); } } }
  // Unfertige Aufbauten zeichnen, Stände laden
  const p = def.parameter(zufallAus('A')); for (const t of ['', ...def.aufbau.teile.map(q => q.id)]) for (const o of def.aufbau.plaetze) assert.ok(!/undefined|NaN/.test(def.plan({ e: start, p, r: null, zeit: 0, fertig: !def.lauf, aufgebaut: false, niveau: 3, plaetze: { ...Object.fromEntries(def.aufbau.plaetze.map(q => [q.id, ''])), [o.id]: t } })), `plan mit ${t} auf ${o.id}`);
  if (def.echt?.plan) assert.ok(!/undefined|NaN/.test(def.echt.plan()), 'echt.plan');
  const s = standFuer(id, def), neu = s.neu(2, 'ABCD'); assert.deepStrictEqual(s.lies(JSON.parse(JSON.stringify(neu))).e, neu.e); assert.strictEqual(s.lies({ versuch: 'x' }), null); s.lies({ versuch: id, code: 'A', werte: [null, 3, { a: '<b>' }], e: { a: 'x' }, beob: 5, rechnung: 7, plaetze: [] });
  const er = echtStandFuer(id, def, { niveau: 1, einfach: false }); assert.ok(er.lies(JSON.parse(JSON.stringify(er.neu()))));
});
