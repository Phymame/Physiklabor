'use strict';
// Startet den Versuch im Gerüst aus menue.js. signal beendet ihn: danach reagiert nichts mehr.
(window.STARTER ||= {}).kennlinie = ({ versuch, signal, stand }) => {
const horche = (typ, f) => document.addEventListener(typ, f, { signal });
const P = window.Physik, X = window.TEXTE, $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const de = (z, n = 1) => z.toFixed(n).replace('.', ','), zahl = s => parseFloat(String(s).trim().replace(',', '.'));
const V = X.versuche[versuch], T = V.teil, DEUTEN = V.deuten.map(id => X.deuten.find(q => q.id === id));
const NAMEN = ['Vermuten', 'Aufbauen', 'Messen', 'Auswerten', 'Deuten', 'Nachweis'];
const NIVEAU = { 1: 'Kreis (geführt)', 2: 'Dreieck (teilweise geführt)', 3: 'Quadrat (offen)' };
const BT = { R: 'Widerstand', L: 'Glühlampe' }, FARBE = { R: '#1746d1', L: '#c01530' };
const BUCHSE = { 'netz+': 'Netzgerät (+)', 'netz-': 'Netzgerät (–)', 'ampere+': 'Amperemeter (+)', 'ampere-': 'Amperemeter (–)', 'volt+': 'Voltmeter (+)', 'volt-': 'Voltmeter (–)', halter1: 'Bauteil links', halter2: 'Bauteil rechts', schalter1: 'Schalter 1', schalter2: 'Schalter 2', zusatz1: 'Zusatzwiderstand 1', zusatz2: 'Zusatzwiderstand 2' };
const MUSTER = [['netz+', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
const SPEICHER = `physiklabor-${versuch}-1`;
const GRUND = ['netz', 'ampere', 'volt', 'halter'];

const neuerCode = () => Array.from({ length: 4 }, () => 'ABCDEFGHKLMNPRSTUVWXYZ23456789'[Math.floor(Math.random() * 30)]).join('');
const neu = (n = 1, code = neuerCode()) => ({
  versuch, code, niveau: n, einfach: false, digital: false, digitalGenutzt: false, schritt: 1, vermutung: {}, warum: '',
  teile: n < 3 ? [...GRUND] : ['netz'], kabel: [], prueffling: T, regler: 0, schalterZu: true,
  aufbau: { versuche: 0, ok: false, fehler: [] }, hilfen: {}, werte: { [T]: [] }, ablesefehler: 0,
  achsen: { x: '', y: '', versuche: 0 }, punkte: { [T]: 0 }, punktfehler: 0,
  rechnung: {}, deuten: {}, text: '', kuerzel: '',
});
const FEHLERKURZ = { fehlt_netz: 'Netzgerät fehlte', fehlt_halter: 'Bauteil fehlte', fehlt_ampere: 'Amperemeter fehlte', fehlt_volt: 'Voltmeter fehlte', kurzschluss: 'Kurzschluss', ampere_parallel: 'Amperemeter parallel', offen: 'Stromkreis offen', volt_reihe: 'Voltmeter in Reihe', ampere_ohne: 'Amperemeter ohne Strom', ampere_falsch: 'Amperemeter an falscher Stelle', volt_ohne: 'Voltmeter nicht angeschlossen', volt_falsch: 'Voltmeter an falscher Stelle', ampere_pol: 'Amperemeter verpolt', volt_pol: 'Voltmeter verpolt' };
// Gespeicherte oder geladene Stände können verändert sein: nur bekannte Felder in erwarteter Form übernehmen.
function lies(d) {
  if (!d || typeof d !== 'object' || d.versuch !== versuch || typeof d.code !== 'string' || !d.werte || !d.aufbau) return null;
  const z = (v, a, b, sonst = a) => Number.isFinite(+v) && v !== null ? Math.max(a, Math.min(b, +v)) : sonst, g = v => Math.round(z(v, 0, 9999));
  const s = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', aus = (v, l) => l.includes(v) ? v : '', liste = v => Array.isArray(v) ? v.slice(0, 200) : [];
  const n = neu(Math.round(z(d.niveau, 1, 3)), s(d.code, 8).toUpperCase() || neuerCode());
  for (const k of ['einfach', 'digital', 'digitalGenutzt']) n[k] = d[k] === true;
  n.digitalGenutzt = n.digitalGenutzt || n.digital;
  n.schritt = Math.round(z(d.schritt, 1, 6)); n.regler = Math.round(z(d.regler, 0, 100)); n.schalterZu = d.schalterZu !== false;
  n.warum = s(d.warum, 5000); n.text = s(d.text, 9000); n.kuerzel = s(d.kuerzel, 20); n.ablesefehler = g(d.ablesefehler); n.punktfehler = g(d.punktfehler);
  n.teile = Object.keys(P.TEILE).filter(k => liste(d.teile).includes(k));
  const da = n.teile.flatMap(k => P.TEILE[k].buchsen);
  n.kabel = liste(d.kabel).filter(k => Array.isArray(k) && k.length === 2 && k[0] !== k[1] && k.every(b => da.includes(b)));
  n.aufbau = { versuche: g(d.aufbau.versuche), ok: d.aufbau.ok === true, fehler: liste(d.aufbau.fehler).filter(f => Object.hasOwn(FEHLERKURZ, f)) };
  for (const k of [2, 3, 4]) n.hilfen[k] = Math.round(z(d.hilfen?.[k], 0, X.hilfen[k].length));
  for (const p of [T]) {
    n.vermutung[p] = aus(d.vermutung?.[p], Object.keys(X.vermutung));
    n.werte[p] = liste(d.werte[p]).filter(w => w && Number.isFinite(w.U) && Number.isFinite(w.I)).map(w => ({ U: w.U, I: w.I, ok: w.ok === true }));
    n.punkte[p] = g(d.punkte?.[p]);
  }
  n.achsen = { x: aus(d.achsen?.x, ['U', 'I', 'R', 't']), y: aus(d.achsen?.y, ['U', 'I', 'R', 't']), versuche: g(d.achsen?.versuche) };
  n.rechnung.versuche = g(d.rechnung?.versuche);
  for (const k of ['k', 'g']) if (d.rechnung?.[k]) n.rechnung[k] = { text: s(d.rechnung[k].text, 20), geprueft: d.rechnung[k].geprueft === true };
  for (const q of DEUTEN) n.deuten[q.id] = aus(d.deuten?.[q.id], q.a.map(a => a[0]));
  n.deuten.versuche = g(d.deuten?.versuche); n.deuten.geprueft = d.deuten?.geprueft === true;
  return n;
}
let S = neu();
try { const d = JSON.parse(localStorage.getItem(SPEICHER)); S = lies(d) || S; } catch {}
let wahl = null, meldung = {}, ansicht = '3d', cursor = { U: 6, I: 60 }, loeschfrage = false, szene = null, downloads = null;
const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch {} };
const t = a => a[S.einfach ? 1 : 0];

// ---------- Schaltplan ----------
const WEG = window.Kabelweg.kennlinie(P.TEILE), P2 = WEG.P2, wegspeicher = {};
function wege(z) { // nur neu rechnen, wenn sich Geräte oder Kabel ändern
  const k = JSON.stringify([z.teile, z.kabel]), art = z === S ? 'eigen' : 'vorlage';
  if (wegspeicher[art]?.k !== k) wegspeicher[art] = { k, w: WEG.wege2d(z.teile, z.kabel).map(w => 'M' + w.map(p => p.join(' ')).join('L')) };
  return wegspeicher[art].w;
}
function plan(z, bedienbar) {
  const st = 'fill="none" stroke="#141a2e" stroke-width="3"', tx = (x, y, s, g = 17, an = 'middle') => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="${g}" fill="#141a2e">${s}</text>`;
  const sym = {
    netz: `<path d="M250 60h32M318 60h32" ${st}/><circle cx="287" cy="60" r="6" ${st}/><circle cx="313" cy="60" r="6" ${st}/>${tx(300, 34, 'Netzgerät')}${tx(268, 50, '+', 20)}${tx(334, 50, '–', 20)}`,
    ampere: `<path d="M90 135v25M90 210v25" ${st}/><circle cx="90" cy="185" r="25" ${st}/>${tx(90, 194, 'A', 26)}${tx(70, 140, '+', 20)}${tx(70, 240, '–', 20)}`,
    volt: `<path d="M230 380h45M325 380h45" ${st}/><circle cx="300" cy="380" r="25" ${st}/>${tx(300, 389, 'V', 26)}${tx(246, 372, '+', 20)}${tx(354, 372, '–', 20)}`,
    halter: z.prueffling === 'R' ? `<path d="M230 295h35M335 295h35" ${st}/><rect x="265" y="282" width="70" height="26" ${st}/>${tx(300, 272, 'Widerstand')}` : `<path d="M230 295h48M322 295h48M284 279l32 32M316 279l-32 32" ${st}/><circle cx="300" cy="295" r="22" ${st}/>${tx(300, 266, 'Glühlampe')}`,
    schalter: `<path d="M520 135v25M520 210v25M520 210L${z.schalterZu ? '520 160' : '547 166'}" ${st}/>${tx(535, 192, 'Schalter', 16, 'start')}`,
    zusatz: `<path d="M240 175h28M332 175h28" ${st}/><rect x="268" y="163" width="64" height="24" ${st}/>${tx(300, 154, 'Zusatzwiderstand')}`,
  };
  const da = z.teile.filter(k => sym[k]), nk = z.kabel;
  return `<svg viewBox="0 0 620 420" role="${bedienbar ? 'group' : 'img'}" aria-label="Schaltplan" font-family="Atkinson Hyperlegible,Verdana,sans-serif">`
    + wege(z).map((d, i) => `<path d="${d}" fill="none" stroke="${bedienbar ? KABELFARBEN[i % 6] : '#141a2e'}" stroke-width="${bedienbar ? 5 : 3}" stroke-linejoin="round"/>`).join('')
    + da.map(k => sym[k]).join('')
    + da.flatMap(k => P.TEILE[k].buchsen).map(id => {
      const [x, y] = P2[id], n = nk.filter(w => w.includes(id)).length;
      if (!bedienbar) return n > 1 ? `<circle cx="${x}" cy="${y}" r="5" fill="#141a2e"/>` : '';
      return `<g role="button" tabindex="0" data-buchse="${id}" id="p-${id}" aria-pressed="${wahl === id}" aria-label="Buchse ${BUCHSE[id]}, ${n} Kabel"><circle class="hof" cx="${x}" cy="${y}" r="20" fill="${wahl === id ? '#ffc400' : 'transparent'}"/><circle cx="${x}" cy="${y}" r="9" fill="${n ? '#141a2e' : '#fff'}" stroke="#141a2e" stroke-width="3"/></g>`;
    }).join('') + '</svg>';
}

// ---------- Messgeräte ----------
function skala(max, wert, einheit, name) {
  const w = v => Math.PI * (1.17 + 0.66 * v / max), cx = 120, cy = 142, r = 104;
  const p = (a, l) => [cx + l * Math.cos(a), cy + l * Math.sin(a)].map(v => v.toFixed(1)).join(' ');
  let s = '';
  for (let i = 0; i <= 30; i++) { const a = w(max * i / 30), g = i % 10 === 0, h = i % 2 === 0; s += `<path d="M${p(a, r)}L${p(a, r - (g ? 16 : h ? 11 : 7))}" stroke="#111" stroke-width="${g ? 2.6 : 1.4}"/>`; if (g) { const [x, y] = p(a, r + 11).split(' '); s += `<text x="${x}" y="${+y + 4}" text-anchor="middle" font-size="14" font-weight="700" fill="#111">${max * i / 30}</text>`; } }
  const a = w(Math.max(-0.05 * max, Math.min(1.04 * max, wert)));
  return `<svg viewBox="0 0 240 168" role="img" aria-label="${name}${S.digital ? ': ' + de(wert, max === 15 ? 1 : 0) + ' ' + einheit : ', Zeigeranzeige. Für eine Zahl die Digitalanzeige einschalten.'}" font-family="Atkinson Hyperlegible,Verdana,sans-serif">${s}<path d="M${cx} ${cy}L${p(a, r - 3)}" stroke="#d7263d" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="6" fill="#111"/>`
    + (S.digital ? `<rect x="70" y="86" width="100" height="32" rx="5" fill="#141a2e"/><text x="120" y="109" text-anchor="middle" font-size="21" font-weight="700" fill="#fff">${de(wert, max === 15 ? 1 : 0)} ${einheit}</text>` : `<text x="120" y="112" text-anchor="middle" font-size="22" font-weight="700" fill="#111">${einheit}</text>`)
    + `<text x="120" y="163" text-anchor="middle" font-size="14" fill="#111">${name}</text></svg>`;
}

// ---------- Auswertung ----------
const gute = p => S.werte[p].filter(w => w.ok).sort((a, b) => a.U - b.U);
const punkteSoll = p => S.niveau === 3 ? gute(p).length : Math.min(3, gute(p).length);
const achsenOk = () => S.achsen.x === 'U' && S.achsen.y === 'I';
const gezeichnet = p => gute(p).length > 0 && S.punkte[p] >= punkteSoll(p);
const dran = () => achsenOk() ? [T].find(p => gute(p).length && !gezeichnet(p)) : null;
function aufgaben() {
  const g = gute(T).filter(w => w.U >= (T === 'R' ? 3 : 1)); // darunter fallen Ablesefehler beim Widerstand zu stark ins Gewicht
  return g.length > 1 ? [['k', 'Bei kleiner Spannung', g[0]], ['g', 'Bei großer Spannung', g[g.length - 1]]] : [];
}
const rStatus = ([id, , w]) => S.rechnung[id]?.text ? P.pruefeR(zahl(S.rechnung[id].text), w.U, w.I) : 'leer';
const fertig = {
  1: () => !!S.vermutung[T],
  2: () => S.aufbau.ok,
  3: () => P.pruefeReihe(S.werte[T]).ok,
  4: () => gezeichnet(T) && aufgaben().length === 2 && aufgaben().every(a => S.rechnung[a[0]]?.geprueft && rStatus(a) === 'ok'),
  5: () => DEUTEN.every(q => S.deuten[q.id] === q.r && S.deuten.geprueft) && S.text.trim().length > 15,
  6: () => false,
};
const D = { x: U => 62 + U * 37, y: I => 380 - I * 2.3 };
function diagramm(statisch) {
  const f = 'font-family="Atkinson Hyperlegible,Verdana,sans-serif"', lab = { U: 'U in V', I: 'I in mA', R: 'R in Ω', t: 't in s' };
  let s = '';
  for (let u = 0; u <= 13; u++) s += `<path d="M${D.x(u)} 380V35" stroke="${u % 2 ? '#e8ebf3' : '#c3cadd'}"/>` + (u % 2 ? '' : `<text x="${D.x(u)}" y="400" text-anchor="middle" font-size="15" fill="#141a2e">${u}</text>`);
  for (let i = 0; i <= 150; i += 10) s += `<path d="M62 ${D.y(i)}H543" stroke="${i % 20 ? '#e8ebf3' : '#c3cadd'}"/>` + (i % 20 ? '' : `<text x="54" y="${D.y(i) + 5}" text-anchor="end" font-size="15" fill="#141a2e">${i}</text>`);
  s += `<path d="M62 25V380H555" fill="none" stroke="#141a2e" stroke-width="3"/><text x="553" y="424" text-anchor="end" font-size="17" font-weight="700" fill="#141a2e">${lab[S.achsen.x] || 'Achse wählen'}</text><text x="62" y="17" font-size="17" font-weight="700" fill="#141a2e" text-anchor="middle">${lab[S.achsen.y] || '?'}</text>`;
  if (achsenOk()) for (const p of [T]) {
    const g = gute(p), alle = gezeichnet(p), z = alle ? g : g.slice(0, S.punkte[p]);
    if (alle && g.length > 1 && g[g.length - 1].U > 0.5) {
      let d;
      if (p === 'R') { const m = g.reduce((a, w) => a + w.U * w.I, 0) / g.reduce((a, w) => a + w.U * w.U, 0); d = `M${D.x(0)} ${D.y(0)}L${D.x(12.8)} ${D.y(12.8 * m)}`; }
      else { const h = g.filter(w => w.U > 0.5 && w.I > 0); let n = 0, k = 0;
        const lx = h.map(w => Math.log(w.U)), ly = h.map(w => Math.log(w.I)), mx = lx.reduce((a, b) => a + b, 0) / h.length, my = ly.reduce((a, b) => a + b, 0) / h.length;
        n = lx.reduce((a, x, i) => a + (x - mx) * (ly[i] - my), 0) / lx.reduce((a, x) => a + (x - mx) ** 2, 0); k = Math.exp(my - n * mx);
        d = h.length > 1 ? 'M' + Array.from({ length: 60 }, (_, i) => { const u = 12.8 * (i / 59) ** 2; return `${D.x(u).toFixed(1)} ${D.y(k * u ** n).toFixed(1)}`; }).join('L') : ''; }
      s += `<path d="${d}" fill="none" stroke="${FARBE[p]}" stroke-width="2.5"/>`;
      const e = g[Math.floor(g.length / 2)], L = p === 'L';
      s += `<text x="${D.x(e.U) + (L ? -12 : 14)}" y="${D.y(e.I) + (L ? -14 : 24)}" text-anchor="${L ? 'end' : 'start'}" font-size="16" font-weight="700" fill="${FARBE[p]}">${BT[p]}</text>`;
    }
    s += z.map(w => p === 'R' ? `<path d="M${D.x(w.U) - 6} ${D.y(w.I) - 6}l12 12m0-12l-12 12" stroke="${FARBE.R}" stroke-width="3"/>` : `<circle cx="${D.x(w.U)}" cy="${D.y(w.I)}" r="6" fill="#fff" stroke="${FARBE.L}" stroke-width="3"/>`).join('');
  }
  if (achsenOk() && T === 'L' && gezeichnet(T)) { // zum Vergleich: der Widerstand mit demselben Startcode
    const G = 1000 / P.bauteile(S.code).R;
    s += `<path d="M${D.x(0)} ${D.y(0)}L${D.x(12.8)} ${D.y(12.8 * G)}" stroke="${FARBE.R}" stroke-width="2.5" stroke-dasharray="9 6"/><text x="${D.x(4.2)}" y="${D.y(4.2 * G) + 30}" font-size="16" font-weight="700" fill="${FARBE.R}">Widerstand zum Vergleich</text>`;
  }
  const an = !statisch && S.schritt === 4 && dran();
  if (an) s += `<path d="M${D.x(cursor.U)} 380V${D.y(cursor.I)}H62" fill="none" stroke="#141a2e" stroke-dasharray="4 4"/><circle cx="${D.x(cursor.U)}" cy="${D.y(cursor.I)}" r="8" fill="none" stroke="#141a2e" stroke-width="2"/>`;
  return `<svg viewBox="0 0 570 432" ${an ? 'id="gitter" tabindex="0" role="application" aria-label="Diagramm. Mit den Pfeiltasten bewegen, mit Enter den Punkt setzen."' : 'role="img" aria-label="U-I-Diagramm"'} ${f}>${s}</svg>`;
}

// ---------- Bereiche rechts ----------
const m = k => meldung[k] ? `<div class="meldung ${meldung[k][0]}" role="alert">${esc(meldung[k][1])}</div>` : '';
const krit = l => `<ul class="krit">${l.map(([ok, s]) => `<li class="${ok ? 'ja' : 'nein'}"><b>${ok ? 'Erfüllt' : 'Offen'}</b> ${s}</li>`).join('')}</ul>`;
function hilfe(nr) {
  const l = X.hilfen[nr], n = S.hilfen[nr] || 0;
  return l.slice(0, n).map((h, i) => `<div class="meldung">Hilfe ${i + 1}: ${t(h)}</div>`).join('') + (n < l.length ? `<button type="button" data-a="hilfe" data-w="${nr}" id="hilfe">Hilfe ${n + 1} von ${l.length} zeigen</button>` : '');
}
const weiter = `<div class="knoepfe"><button type="button" class="haupt" data-a="weiter" id="weiter">Weiter</button></div>`;
const zwischen = () => `<div class="knoepfe"><button type="button" data-a="speichern" id="speichern">Zwischenstand speichern</button></div>${m('nachweis')}`;
const radio = (name, w, text, an) => `<label class="wahl"><input type="radio" name="${name}" id="${name}-${w}" value="${w}" ${an ? 'checked' : ''}>${text}</label>`;
const sicher = () => loeschfrage ? `<div class="meldung fehler">Alle Eingaben werden gelöscht. Hast du gespeichert? <div class="knoepfe"><button type="button" data-a="neuja" id="neuja">Alles löschen</button><button type="button" data-a="neunein" id="neunein">Behalten</button></div></div>` : '';
const BEREICH = {
  1: () => `<h2>Was vermutest du?</h2><p>${t(X.s1)}</p>`
    + [T].map(p => `<fieldset><legend>${BT[p]}: Die Spannung wird größer. Was passiert?</legend>${Object.entries(X.vermutung).map(([w, s]) => radio('v' + p, w, t(s), S.vermutung[p] === w)).join('')}</fieldset>`).join('')
    + `<label for="warum">${S.niveau === 1 ? 'Begründung (freiwillig). Satzanfang: „Ich vermute das, weil …“' : 'Begründe deine Vermutung'}</label><textarea id="warum">${esc(S.warum)}</textarea>`
    + `<h3>Startcode</h3><p>Jeder Code hat eigene Bauteilwerte. Mit demselben Code bekommt man dieselben Werte.${T === 'L' ? ' ' + t(X.codetipp) : ''}</p><div class="zeile"><label for="code">Code<input type="text" id="code" maxlength="8" autocomplete="off" value="${esc(S.code)}" ${S.werte[T].length ? 'disabled' : ''}></label>`
    + `<button type="button" data-a="neufrage" id="neufrage">Versuch neu beginnen</button></div>`
    + `<label for="laden">Gespeicherten Stand laden</label><input type="file" id="laden" accept=".html,text/html">${m('laden')}`
    + sicher() + weiter,
  2: () => `<h2>Baue die Schaltung auf</h2><p>${t(X.s2)}</p>`
    + (S.niveau === 1 || (S.hilfen[2] || 0) >= 3 || S.niveau === 2 ? `<h3>Schaltplan als Vorlage</h3><div class="muster">${plan({ teile: GRUND, kabel: MUSTER, prueffling: S.prueffling, schalterZu: true }, false)}</div>` : `<p>Plane selbst eine Schaltung, mit der du Spannung und Stromstärke am Bauteil gleichzeitig misst. Hole die Geräte unter dem Tisch.</p>`)
    + `<h3>Deine Kabel (${S.kabel.length})</h3>` + (S.kabel.length ? `<ul class="kabel">${S.kabel.map(([a, b], i) => `<li><i style="background:${KABELFARBEN[i % 6]}"></i><span>${BUCHSE[a]} mit ${BUCHSE[b]}</span><button type="button" data-a="kabelweg" data-w="${i}" id="kw${i}" aria-label="Kabel ${BUCHSE[a]} mit ${BUCHSE[b]} entfernen">Entfernen</button></li>`).join('')}</ul>` : '<p>Noch kein Kabel gesteckt.</p>')
    + m('aufbau') + `<div class="knoepfe"><button type="button" class="haupt" data-a="pruefeAufbau" id="pruefeAufbau">Aufbau prüfen</button></div>` + hilfe(2) + (S.aufbau.ok ? weiter : ''),
  3: () => {
    const p = S.prueffling, r = P.pruefeReihe(S.werte[p]);
    const ziel = S.niveau === 1 && [0, 2, 4, 6, 8, 10, 12].find(u => !S.werte[p].some(w => w.ok && Math.abs(w.U - u) <= 0.7));
    return `<h2>Miss die Kennlinie</h2><p>${t(X.s3)}</p><label for="regler" style="display:block;margin-top:12px">Drehregler am Netzgerät</label><div class="regler"><button type="button" data-a="stufe" data-w="-1" id="rm" aria-label="Spannung etwas kleiner">−</button><input type="range" id="regler" min="0" max="100" value="${S.regler}"><button type="button" data-a="stufe" data-w="1" id="rp" aria-label="Spannung etwas größer">+</button></div>`
      + `<div class="skalen" id="skalen"></div>` + (typeof ziel === 'number' ? `<p><b>Nächster Wert: ungefähr ${ziel} V</b></p>` : '')
      + `<div class="zeile"><label for="eU">U in V<input type="text" inputmode="decimal" id="eU" autocomplete="off"></label><label for="eI">I in mA<input type="text" inputmode="decimal" id="eI" autocomplete="off"></label><button type="button" class="haupt" data-a="eintragen" id="eintragen">Eintragen</button></div>` + m('messen')
      + `<h3>Messreihe ${BT[p]}</h3>` + (S.werte[p].length ? `<table><thead><tr><th>U in V</th><th>I in mA</th><th>Ablesung</th><th><span class="weg">Löschen</span></th></tr></thead><tbody>${S.werte[p].map((w, i) => `<tr><td>${de(w.U)}</td><td>${de(w.I, w.I % 1 ? 1 : 0)}</td><td>${w.ok ? 'passt' : 'prüfen'}</td><td><button type="button" data-a="wertweg" data-w="${i}" id="ww${i}" aria-label="Messwert ${de(w.U)} Volt löschen">×</button></td></tr>`).join('')}</tbody></table>` : '')
      + (S.niveau === 3 && !S.werte[p].length ? `<p>Plane deine Messreihe selbst: Wie viele Werte brauchst du und wo?</p>` : `<p>${t(X.ziel[3])}</p>`)
      + krit([[r.genug, `6 verschiedene Werte (${r.anzahl})`], [r.unten, 'Wert bis 2,5 V'], [r.oben, 'Wert ab 10 V'], [r.luecken, 'Keine Lücke über 3 V']]) + hilfe(3) + (fertig[3]() ? `<div class="meldung gut" style="margin-top:14px">${t(X.meldung.pause)}</div>` : '') + weiter + zwischen();
  },
  4: () => {
    const d = dran(), nw = d && gute(d)[S.punkte[d]], sel = (id, w) => `<select id="${id}">${[['', 'Bitte wählen'], ['U', 'Spannung U in V'], ['I', 'Stromstärke I in mA'], ['R', 'Widerstand R in Ω'], ['t', 'Zeit t in s']].map(([v, s]) => `<option value="${v}" ${v === w ? 'selected' : ''}>${s}</option>`).join('')}</select>`;
    return `<h2>Zeichne und rechne</h2><p>${t(X.s4)}</p>` + (!gute(T).length ? `<div class="meldung fehler">Dir fehlen noch Messwerte. Geh zurück zu „Messen“.</div>` : '')
      + `<h3>Achsen</h3><div class="zeile"><label for="ax">Nach rechts ${sel('ax', S.achsen.x)}</label><label for="ay">Nach oben ${sel('ay', S.achsen.y)}</label></div>` + m('achsen')
      + (achsenOk() ? `<h3>Punkte setzen</h3>` + (d ? `<p>Tippe im Diagramm auf die richtige Stelle, ${BT[d]}, Punkt ${S.punkte[d] + 1} von ${punkteSoll(d)}:</p><p><b>U = ${de(nw.U)} V, I = ${de(nw.I, nw.I % 1 ? 1 : 0)} mA</b></p>` : gute(T).length ? `<p>Deine Punkte sind richtig gesetzt.${S.niveau < 3 ? ' Die übrigen Werte hat die App ergänzt.' : ''}</p>` : '') + m('punkt') : '')
      + (gezeichnet(T) ? `<h3>Widerstand berechnen</h3>` + (S.niveau === 1 ? '<p>R = U : I, mit I in Ampere</p>' : S.niveau === 2 ? '<p>R = U : I</p>' : '')
        + aufgaben().map(([id, n, w]) => `<label for="r-${id}">${n}: ${S.niveau === 1 ? `R = ${de(w.U)} V : ${de(w.I / 1000, 4)} A` : `U = ${de(w.U)} V, I = ${de(w.I, w.I % 1 ? 1 : 0)} mA`}</label><div class="zeile"><label for="r-${id}"><input type="text" inputmode="decimal" id="r-${id}" autocomplete="off" aria-label="${n}: R in Ohm" value="${esc(S.rechnung[id]?.text)}"></label><span>Ω</span></div>${m('r' + id)}`).join('')
        + `<button type="button" class="haupt" data-a="pruefeR" id="pruefeR">Rechnung prüfen</button> ` : '') + hilfe(4) + weiter + zwischen();
  },
  5: () => `<h2>Was bedeutet das Ergebnis?</h2><p>${t(X.s5)}</p>` + (S.vermutung[T] ? `<p class="meldung">Deine Vermutung: ${t(X.vermutung[S.vermutung[T]])}.</p>` : '')
    + DEUTEN.map(q => `<fieldset><legend>${t(q.f)}</legend>${q.a.map(([w, s]) => radio(q.id, w, t(s), S.deuten[q.id] === w)).join('')}${m(q.id)}</fieldset>`).join('')
    + `<button type="button" class="haupt" data-a="pruefeDeuten" id="pruefeDeuten">Antworten prüfen</button><h3>Dein Ergebnis in eigenen Worten</h3><label for="text">${t(V.offen[S.niveau][0])}</label>`
    + (V.offen[S.niveau][1].length ? `<div class="knoepfe">${V.offen[S.niveau][1].map((s, i) => `<button type="button" data-a="satz" data-w="${i}" id="satz${i}">${s}</button>`).join('')}</div>` : '')
    + `<textarea id="text">${esc(S.text)}</textarea><p>Diesen Text prüft nicht die App, sondern deine Lehrkraft.</p>` + weiter + zwischen(),
  6: () => `<h2>Dein Versuchsnachweis</h2><p>${t(X.s6)}</p><div class="zeile"><label for="kuerzel">Dein Kürzel (kein voller Name nötig)<input type="text" id="kuerzel" maxlength="20" autocomplete="off" value="${esc(S.kuerzel)}"></label><button type="button" class="haupt" data-a="speichern" id="speichern">Nachweis speichern</button><button type="button" data-a="kopieren" id="kopieren">Als Text kopieren</button><button type="button" data-a="neufrage" id="neufrage">Für die Nächsten leeren</button></div>${sicher()}${m('nachweis')}<div class="nachweis" id="nachweis">${nachweis()}</div>`,
};

let foto = '';
function pruefliste() {
  const r = P.pruefeReihe(S.werte[T]), z = h => S.hilfen[h] || 0;
  const fe = [...new Set(S.aufbau.fehler)];
  return [
    ['Vermuten', fertig[1](), 'Vermutung aufgestellt'],
    ['Aufbauen', S.aufbau.ok, `${S.aufbau.versuche} Mal geprüft, ${z(2)} Hilfen${fe.length ? ', Fehler unterwegs: ' + fe.map(k => FEHLERKURZ[k]).join(', ') : ''}`],
    ['Messen', r.ok, `${r.anzahl} verschiedene Werte, ${S.ablesefehler} falsche Ablesungen, ${z(3)} Hilfen${S.digitalGenutzt ? ', Digitalanzeige genutzt' : ''}`],
    ['Auswerten', fertig[4](), `Punkte daneben gesetzt: ${S.punktfehler}, Rechnung geprüft: ${S.rechnung.versuche || 0} Mal, ${z(4)} Hilfen`],
    ['Deuten', DEUTEN.every(q => S.deuten[q.id] === q.r) && !!S.deuten.geprueft, `Auswahlfragen geprüft: ${S.deuten.versuche || 0} Mal`],
  ];
}
const tabelle = p => `<table><thead><tr><th>${BT[p]}: U in V</th><th>I in mA</th><th>Ablesung</th></tr></thead><tbody>${S.werte[p].map(w => `<tr><td>${de(w.U)}</td><td>${de(w.I, w.I % 1 ? 1 : 0)}</td><td>${w.ok ? 'passt' : 'falsch'}</td></tr>`).join('')}</tbody></table>`;
const nachweis = () => `<h3>${V.titel} – <span id="nk">${esc(S.kuerzel) || 'ohne Kürzel'}</span></h3><p>Startcode ${esc(S.code)}, Niveau ${NIVEAU[S.niveau]}, ${new Date().toLocaleDateString('de-DE')}</p>
<ul class="krit">${pruefliste().map(([n, ok, d]) => `<li class="${ok ? 'ja' : 'nein'}"><b>${ok ? 'Erfüllt' : 'Offen'}</b> ${n}: ${d}</li>`).join('')}</ul>
<div class="paar"><div><h3>Aufbau</h3>${foto ? `<img src="${foto}" alt="Bild des Aufbaus">` : ''}${plan(S, false)}</div><div><h3>Diagramm</h3>${diagramm(true)}</div></div>
${tabelle(T)}
<h3>Berechnete Widerstände</h3>${aufgaben().map(a => `<p>${a[1]} (${de(a[2].U)} V, ${de(a[2].I, 0)} mA): ${esc(S.rechnung[a[0]]?.text) || '–'} Ω, ${rStatus(a) === 'ok' ? 'passt zu den Messwerten' : 'offen oder falsch'}</p>`).join('')}
<h3>Vermutung</h3><p>${X.vermutung[S.vermutung[T]]?.[0] || '–'}</p><p class="text">${esc(S.warum)}</p>
<h3>Deutung</h3>${DEUTEN.map(q => `<p>${q.f[0]} <b>${q.a.find(a => a[0] === S.deuten[q.id])?.[1][0] || '–'}</b></p>`).join('')}
<h3>Eigener Text (von der Lehrkraft zu lesen)</h3><p class="text">${esc(S.text) || '–'}</p>`;
const alsText = () => [`${V.titel}, ${S.kuerzel || 'ohne Kürzel'}, Startcode ${S.code}, Niveau ${NIVEAU[S.niveau]}`, ...pruefliste().map(([n, ok, d]) => `${ok ? 'Erfüllt' : 'Offen'} – ${n}: ${d}`), ...[T].map(p => `${BT[p]}: ` + S.werte[p].map(w => `${de(w.U)} V / ${de(w.I, 0)} mA${w.ok ? '' : ' (falsch abgelesen)'}`).join('; ')), ...aufgaben().map(a => `${a[1]}: ${S.rechnung[a[0]]?.text || '–'} Ohm`), 'Eigener Text: ' + (S.text || '–')].join('\n');

// ---------- Darstellen ----------
function zeigeGeraete() {
  if (signal.aborted) return;
  const a = P.anzeige(S);
  szene?.zeige(S, a, wahl);
  if (!szene || ansicht === '2d') $('plan').innerHTML = plan(S, true);
  if ($('skalen')) $('skalen').innerHTML = skala(15, a.U, 'V', 'Voltmeter') + skala(150, a.I, 'mA', 'Amperemeter');
  $('status').textContent = a.sicherung ? 'Die Sicherung hat ausgelöst: Kurzschluss! Prüfe deine Kabel.' : wahl ? `${BUCHSE[wahl]} gewählt. Tippe auf die zweite Buchse.` : !szene ? '3D ist auf diesem Gerät nicht verfügbar. Nutze den Schaltplan.' : ansicht === '3d' ? 'Ziehen dreht den Tisch. Tippen wählt eine Buchse.' : 'Wähle zwei Buchsen, um sie zu verbinden.';
}
function zeige() {
  if (signal.aborted) return;
  const fokus = document.activeElement?.id, eU = $('eU')?.value, eI = $('eI')?.value;
  $('frage').textContent = t(V.frage); $('niveau').value = S.niveau; $('einfach').checked = S.einfach; $('digital').checked = S.digital;
  $('schritte').innerHTML = NAMEN.map((n, i) => `<li><button type="button" data-a="schritt" data-w="${i + 1}" id="s${i + 1}" ${S.schritt === i + 1 ? 'aria-current="step"' : ''}>${n}${fertig[i + 1]() ? ' ✓' : ''}</button></li>`).join('');
  const leiste = $('schritte'), aktiv = $('s' + S.schritt).parentElement;
  leiste.scrollLeft = aktiv.offsetLeft - leiste.offsetLeft - (leiste.clientWidth - aktiv.offsetWidth) / 2;
  const dia = S.schritt === 4 || S.schritt === 5;
  $('bild').hidden = S.schritt === 6; $('main').className = S.schritt === 6 ? 'breit' : '';
  $('tisch').hidden = dia; $('diagramm').hidden = !dia;
  if (dia) $('diagramm').innerHTML = diagramm();
  $('c3d').hidden = $('blick').hidden = ansicht === '2d' || !szene; $('plan').hidden = ansicht === '3d' && !!szene;
  $('ansicht3d').disabled = !szene; $('ansicht3d').setAttribute('aria-pressed', ansicht === '3d' && !!szene); $('ansicht2d').setAttribute('aria-pressed', ansicht === '2d' || !szene);
  $('kasten').innerHTML = S.schritt === 2 || S.schritt === 3 ? Object.keys(P.TEILE).map(k => `<button type="button" data-a="teil" data-w="${k}" id="t-${k}" aria-pressed="${S.teile.includes(k)}">${P.TEILE[k].name}</button>`).join('') + (S.teile.includes('schalter') ? `<button type="button" data-a="schalten" id="schalten">Schalter ${S.schalterZu ? 'öffnen' : 'schließen'}</button>` : '') : '';
  $('main').dataset.schritt = S.schritt;
  $('panel').innerHTML = BEREICH[S.schritt]();
  if ($('eU') && eU !== undefined) { $('eU').value = eU; $('eI').value = eI; }
  zeigeGeraete(); sichern();
  if (fokus && document.activeElement?.id !== fokus) $(fokus)?.focus({ preventScroll: true });
}
const sage = (k, art, text) => { meldung = { [k]: [art, text] }; };

function buchse(id) {
  if (S.schritt !== 2 && S.schritt !== 3) { $('status').textContent = 'Kabel steckst du im Schritt „Aufbauen“.'; return; }
  if (!wahl) wahl = id;
  else if (wahl === id) wahl = null;
  else {
    const i = S.kabel.findIndex(k => k.includes(id) && k.includes(wahl));
    if (i < 0) S.kabel.push([wahl, id]);
    wahl = null; geaendert();
  }
  zeige();
}
function geaendert() { if (S.schritt === 2) { S.aufbau.ok = false; meldung = {}; } }
function setzePunkt(U, I) {
  const d = dran(); if (!d) return;
  const w = gute(d)[S.punkte[d]], du = Math.abs(U - w.U) <= 0.45, di = Math.abs(I - w.I) <= 6;
  if (du && di) { S.punkte[d]++; sage('punkt', 'gut', t(X.meldung.punktOk)); }
  else { S.punktfehler++; sage('punkt', 'fehler', t(X.meldung[du ? 'punktU' : di ? 'punktI' : 'punktNein'])); }
  zeige();
}
async function speichern() {
  const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].map(r => r.cssText).filter(r => !r.startsWith('@font-face')); } catch { return []; } }).join('\n');
  const html = `<!DOCTYPE html><html lang="de" data-theme="light"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Versuchsnachweis ${esc(S.kuerzel || S.code)}</title><style>${css}</style><body style="padding:16px"><div class="nachweis">${nachweis()}</div><script type="application/json" id="daten">${JSON.stringify(S).replace(/</g, '\\u003c')}<\/script></body></html>`;
  const name = `${versuch}-${(S.kuerzel || S.code).replace(/[^\wäöüÄÖÜß-]+/g, '_')}.html`, blob = new Blob([html], { type: 'text/html' });
  try {
    if (downloads) await downloads.save({ filename: name, data: blob });
    else if (window.claude?.use) throw 0;
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    sage('nachweis', 'gut', t(X.meldung.gespeichert));
  } catch { sage('nachweis', 'fehler', 'Speichern hat hier nicht geklappt. Im Schritt „Nachweis“ kannst du alles als Text kopieren.'); }
  zeige();
}
const TAT = {
  schritt(w) { const n = +w; if (n === 6 && szene) foto = szene.bild(); S.schritt = n; meldung = {}; wahl = null; },
  weiter() { TAT.schritt(Math.min(6, S.schritt + 1)); scrollTo({ top: 0 }); },
  hilfe(w) { S.hilfen[w] = (S.hilfen[w] || 0) + 1; },
  teil(w) {
    if (S.teile.includes(w)) { S.teile = S.teile.filter(x => x !== w); S.kabel = S.kabel.filter(k => !k.some(b => P.TEILE[w].buchsen.includes(b))); } else S.teile.push(w);
    wahl = null; geaendert();
  },
  schalten() { S.schalterZu = !S.schalterZu; },
  kabelweg(w) { S.kabel.splice(+w, 1); geaendert(); },
  pruefeAufbau() {
    const r = P.pruefeAufbau(S); S.aufbau.versuche++; S.aufbau.ok = r.ok; if (!r.ok) S.aufbau.fehler.push(r.fehler);
    sage('aufbau', r.ok ? 'gut' : 'fehler', t(X.aufbau[r.ok ? 'ok' : r.fehler]));
  },
  stufe(w) { S.regler = Math.max(0, Math.min(100, S.regler + +w)); },
  eintragen() {
    const w = { U: zahl($('eU').value), I: zahl($('eI').value) }, a = P.pruefeAufbau(S);
    if (!isFinite(w.U) || !isFinite(w.I)) return sage('messen', 'fehler', t(X.meldung.zahl));
    if (!a.ok) return sage('messen', 'fehler', t(X.meldung.aufbauFalsch) + ' ' + t(X.aufbau[a.fehler]));
    S.aufbau.ok = true;
    const r = P.richtigAbgelesen(w, P.anzeige(S)); w.ok = r.U && r.I;
    S.werte[S.prueffling].push(w); S.punkte[S.prueffling] = 0;
    if (!w.ok) { S.ablesefehler++; sage('messen', 'fehler', t(X.meldung[!r.U && !r.I ? 'beide' : !r.U ? 'nurU' : 'nurI'])); }
    else sage('messen', 'gut', t(X.meldung.eingetragen));
    $('eU').value = $('eI').value = '';
  },
  wertweg(w) { S.werte[S.prueffling].splice(+w, 1); S.punkte[S.prueffling] = 0; meldung = {}; },
  pruefeR() {
    S.rechnung.versuche = (S.rechnung.versuche || 0) + 1; meldung = {};
    const s = k => k === 'ok' ? ['gut', t(X.meldung.rechnungOk)] : ['fehler', t(X.meldung[k])];
    for (const a of aufgaben()) { S.rechnung[a[0]] = { text: '', ...S.rechnung[a[0]], geprueft: true }; meldung['r' + a[0]] = s(rStatus(a)); }
  },
  pruefeDeuten() {
    S.deuten.versuche = (S.deuten.versuche || 0) + 1; S.deuten.geprueft = true; meldung = {};
    for (const q of DEUTEN) meldung[q.id] = S.deuten[q.id] === q.r ? ['gut', t(X.meldung.richtig)] : ['fehler', t(q.t)];
  },
  satz(w) { S.text += (S.text && !/\s$/.test(S.text) ? '\n' : '') + V.offen[1][1][w]; zeige(); const f = $('text'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); sichern(); return false; },
  neufrage() { loeschfrage = true; }, neunein() { loeschfrage = false; },
  neuja() { S = { ...neu(S.niveau), einfach: S.einfach }; loeschfrage = false; meldung = {}; foto = ''; },
  speichern() { speichern(); return false; },
  kopieren() { navigator.clipboard.writeText(alsText()).then(() => sage('nachweis', 'gut', 'Kopiert.'), () => sage('nachweis', 'fehler', 'Kopieren wurde blockiert. Markiere den Text von Hand.')).then(zeige); return false; },
};
horche('click', e => {
  const b = e.target.closest('[data-a]'); if (b) { if (TAT[b.dataset.a](b.dataset.w) !== false) zeige(); return; }
  const s = e.target.closest('[data-buchse]'); if (s) return buchse(s.dataset.buchse);
  const g = e.target.closest('#gitter');
  if (g) { const r = g.getBoundingClientRect(), f = 570 / r.width; cursor = { U: Math.max(0, Math.min(13, ((e.clientX - r.left) * f - 62) / 37)), I: Math.max(0, Math.min(150, (380 - (e.clientY - r.top) * f) / 2.3)) }; setzePunkt(cursor.U, cursor.I); }
});
horche('keydown', e => {
  const b = e.target.dataset?.buchse;
  if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); buchse(b); }
  if (e.target.id === 'gitter') {
    const p = { ArrowRight: [0.25, 0], ArrowLeft: [-0.25, 0], ArrowUp: [0, 2], ArrowDown: [0, -2] }[e.key];
    if (p) { e.preventDefault(); cursor = { U: Math.max(0, Math.min(13, cursor.U + p[0])), I: Math.max(0, Math.min(150, cursor.I + p[1])) }; $('diagramm').innerHTML = diagramm(); $('gitter').focus(); }
    if (e.key === 'Enter') setzePunkt(cursor.U, cursor.I);
  }
  if (e.key === 'Enter' && (e.target.id === 'eU' || e.target.id === 'eI')) { TAT.eintragen(); zeige(); $('eU').focus(); }
});
horche('input', e => {
  const { id, value } = e.target;
  if (id === 'regler') { S.regler = +value; zeigeGeraete(); } else if (id === 'warum' || id === 'text') S[id] = value;
  else if (id === 'kuerzel') { S.kuerzel = value; $('nk').textContent = value || 'ohne Kürzel'; }
  else if (id === 'code') { S.code = value.trim().toUpperCase() || S.code; }
  else if (id?.startsWith('r-')) S.rechnung[id.slice(2)] = { text: value, geprueft: false };
  else return;
  sichern();
});
async function ladeStand(datei) {
  let d = null;
  try { if (datei.size < 5e6) d = lies(JSON.parse(new DOMParser().parseFromString(await datei.text(), 'text/html').getElementById('daten').textContent)); } catch {}
  if (!d) sage('laden', 'fehler', t(X.meldung.ladefehler));
  else { S = d; foto = ''; wahl = null; if (S.schritt === 6) S.schritt = 5; meldung = {}; }
  zeige();
  if (d && !signal.aborted) $('status').textContent = t(X.meldung.geladen);
}
horche('change', e => {
  const { id, name, value, checked } = e.target;
  if (id === 'laden') { if (e.target.files[0]) ladeStand(e.target.files[0]); return; }
  if (id === 'niveau') { S.niveau = +value; if (S.niveau < 3) S.teile = [...new Set([...S.teile, ...GRUND])]; else if (!S.kabel.length && !S.werte[T].length) S.teile = ['netz']; }
  else if (id === 'einfach' || id === 'digital') { S[id] = checked; if (id === 'digital' && checked) S.digitalGenutzt = true; }
  else if (name === 'v' + T) S.vermutung[T] = value;
  else if (/^q\d$/.test(name)) { S.deuten[name] = value; S.deuten.geprueft = false; delete meldung[name]; }
  else if (id === 'ax' || id === 'ay') {
    S.achsen[id[1]] = value;
    if (S.achsen.x && S.achsen.y) { S.achsen.versuche++; achsenOk() ? sage('achsen', 'gut', t(X.meldung.achsenOk)) : sage('achsen', 'fehler', t(X.meldung.achsenNein)); }
  } else return;
  zeige();
});
const buchstabe = (x, y, s) => `<circle cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" fill="#141a2e" stroke="none">${s}</text>`;
const WORTBILD = {
  volt: `<path d="M4 30h32M64 30h32"/>${buchstabe(50, 30, 'V')}<path d="M36 30h0M64 30h0"/>`, ampere: `<path d="M4 30h32M64 30h32"/>${buchstabe(50, 30, 'A')}`,
  rwert: '<path d="M4 30h22M74 30h22"/><rect x="26" y="20" width="48" height="20"/>',
  kennlinie: '<path d="M14 6v44h78"/><path d="M14 50C22 26 50 18 88 12" stroke="#c01530"/>',
  reihe: '<path d="M2 30h12M44 30h12M86 30h12"/><rect x="14" y="22" width="30" height="16"/><rect x="56" y="22" width="30" height="16"/>',
  parallel: '<path d="M2 30h16M82 30h16M18 14v32M82 14v32M18 14h16M66 14h16M18 46h16M66 46h16"/><rect x="34" y="7" width="32" height="14"/><rect x="34" y="39" width="32" height="14"/>',
  prop: '<path d="M14 6v44h78"/><path d="M14 50L88 10" stroke="#1746d1"/>',
};
$('ansicht3d').onclick = () => { ansicht = '3d'; zeige(); }; $('ansicht2d').onclick = () => { ansicht = '2d'; zeige(); };
for (const [id, b] of [['bSchraeg', 'schraeg'], ['bOben', 'oben'], ['bVorn', 'vorn']]) $(id).onclick = () => szene.blick(b);
$('bPlus').onclick = () => szene.zoom(0.85); $('bMinus').onclick = () => szene.zoom(1.18);
$('glossar').innerHTML = X.glossar.map(([w, e, s, b]) => `<div class="wort"><svg viewBox="0 0 100 60" aria-hidden="true" fill="none" stroke="#141a2e" stroke-width="3">${WORTBILD[b] || ''}</svg><p><b>${w}</b>${e ? ` (${e})` : ''}<br>${s}</p></div>`).join('');
$('glossarKnopf').onclick = () => { const g = $('glossar'); g.hidden = !g.hidden; $('glossarKnopf').setAttribute('aria-expanded', !g.hidden); };
if (!window.speechSynthesis) $('vorlesen').hidden = true;
$('vorlesen').onclick = () => {
  if (speechSynthesis.speaking) return speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance([$('panel').querySelector('h2').textContent, t(X['s' + S.schritt]), ...[...$('panel').querySelectorAll('.meldung,legend')].map(e => e.textContent)].join('. '));
  u.lang = 'de-DE'; u.rate = 0.9; speechSynthesis.speak(u);
};
szene = window.baueSzene($('c3d'), { teile: P.TEILE, weg: WEG, beiBuchse: buchse });
window.labor = { get S() { return S; }, get szene() { return szene; } }; // für Tests
const start = d => { S = lies(d) || S; zeige(); if (S.schritt === 6 && szene) { foto = szene.bild(); zeige(); } };
start(stand);
document.fonts?.ready.then(zeigeGeraete);
window.claude?.use?.('downloads').then(d => { downloads = d; }, () => {});
signal.addEventListener('abort', () => { window.speechSynthesis?.cancel(); szene?.beende(); });
return { get S() { return S; } };
};
