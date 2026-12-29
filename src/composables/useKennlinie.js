import { reactive, watch } from 'vue';
import { esc, neuerCode, NIVEAU, speichereHtml, liesHtmlStand, ersetze } from '../lib/datei.js';

export function useKennlinie({ versuch, stand, signal }) {
const P = window.Physik, X = window.TEXTE;
const NAMEN = ['Vermuten', 'Aufbauen', 'Messen', 'Auswerten', 'Deuten', 'Nachweis'];
const BT = { R: 'Widerstand', L: 'Glühlampe' }, FARBE = { R: '#1746d1', L: '#c01530' };
const BUCHSE = { 'netz+': 'Netzgerät (+)', 'netz-': 'Netzgerät (–)', 'ampere+': 'Amperemeter (+)', 'ampere-': 'Amperemeter (–)', 'volt+': 'Voltmeter (+)', 'volt-': 'Voltmeter (–)', halter1: 'Bauteil links', halter2: 'Bauteil rechts', schalter1: 'Schalter 1', schalter2: 'Schalter 2', zusatz1: 'Zusatzwiderstand 1', zusatz2: 'Zusatzwiderstand 2' };
const MUSTER = [['netz+', 'ampere+'], ['ampere-', 'halter1'], ['halter2', 'netz-'], ['volt+', 'halter1'], ['volt-', 'halter2']];
const SPEICHER = 'physiklabor-kennlinie-1';
const GRUND = ['netz', 'ampere', 'volt', 'halter'];
const FEHLERKURZ = { fehlt_netz: 'Netzgerät fehlte', fehlt_halter: 'Bauteil fehlte', fehlt_ampere: 'Amperemeter fehlte', fehlt_volt: 'Voltmeter fehlte', kurzschluss: 'Kurzschluss', ampere_parallel: 'Amperemeter parallel', offen: 'Stromkreis offen', volt_reihe: 'Voltmeter in Reihe', ampere_ohne: 'Amperemeter ohne Strom', ampere_falsch: 'Amperemeter an falscher Stelle', volt_ohne: 'Voltmeter nicht angeschlossen', volt_falsch: 'Voltmeter an falscher Stelle', ampere_pol: 'Amperemeter verpolt', volt_pol: 'Voltmeter verpolt' };

const neu = (n = 1, code = neuerCode()) => ({
  code, niveau: n, einfach: false, digital: false, digitalGenutzt: false, schritt: 1, vermutung: {}, warum: '',
  teile: n < 3 ? [...GRUND] : ['netz'], kabel: [], prueffling: 'R', regler: 0, schalterZu: true,
  aufbau: { versuche: 0, ok: false, fehler: [] }, hilfen: {}, werte: { R: [], L: [] }, ablesefehler: 0,
  achsen: { x: '', y: '', versuche: 0 }, punkte: { R: 0, L: 0 }, punktfehler: 0,
  rechnung: {}, deuten: {}, text: '', kuerzel: '',
});
function lies(d) {
  if (!d || typeof d !== 'object' || typeof d.code !== 'string' || !d.werte || !d.aufbau) return null;
  const z = (v, a, b, sonst = a) => Number.isFinite(+v) && v !== null ? Math.max(a, Math.min(b, +v)) : sonst, g = v => Math.round(z(v, 0, 9999));
  const s = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', aus = (v, l) => l.includes(v) ? v : '', liste = v => Array.isArray(v) ? v.slice(0, 200) : [];
  const n = neu(Math.round(z(d.niveau, 1, 3)), s(d.code, 8).toUpperCase() || neuerCode());
  for (const k of ['einfach', 'digital', 'digitalGenutzt']) n[k] = d[k] === true;
  n.digitalGenutzt = n.digitalGenutzt || n.digital;
  n.schritt = Math.round(z(d.schritt, 1, 6)); n.regler = Math.round(z(d.regler, 0, 100)); n.schalterZu = d.schalterZu !== false; n.prueffling = d.prueffling === 'L' ? 'L' : 'R';
  n.warum = s(d.warum, 5000); n.text = s(d.text, 9000); n.kuerzel = s(d.kuerzel, 20); n.ablesefehler = g(d.ablesefehler); n.punktfehler = g(d.punktfehler);
  n.teile = Object.keys(P.TEILE).filter(k => liste(d.teile).includes(k));
  const da = n.teile.flatMap(k => P.TEILE[k].buchsen);
  n.kabel = liste(d.kabel).filter(k => Array.isArray(k) && k.length === 2 && k[0] !== k[1] && k.every(b => da.includes(b)));
  n.aufbau = { versuche: g(d.aufbau.versuche), ok: d.aufbau.ok === true, fehler: liste(d.aufbau.fehler).filter(f => Object.hasOwn(FEHLERKURZ, f)) };
  for (const k of [2, 3, 4]) n.hilfen[k] = Math.round(z(d.hilfen?.[k], 0, X.hilfen[k].length));
  for (const p of ['R', 'L']) {
    n.vermutung[p] = aus(d.vermutung?.[p], Object.keys(X.vermutung));
    n.werte[p] = liste(d.werte[p]).filter(w => w && Number.isFinite(w.U) && Number.isFinite(w.I)).map(w => ({ U: w.U, I: w.I, ok: w.ok === true }));
    n.punkte[p] = g(d.punkte?.[p]);
  }
  n.achsen = { x: aus(d.achsen?.x, ['U', 'I', 'R', 't']), y: aus(d.achsen?.y, ['U', 'I', 'R', 't']), versuche: g(d.achsen?.versuche) };
  n.rechnung.versuche = g(d.rechnung?.versuche);
  for (const k of ['R', 'Lk', 'Lg']) if (d.rechnung?.[k]) n.rechnung[k] = { text: s(d.rechnung[k].text, 20), geprueft: d.rechnung[k].geprueft === true };
  for (const q of X.deuten) n.deuten[q.id] = aus(d.deuten?.[q.id], q.a.map(a => a[0]));
  n.deuten.versuche = g(d.deuten?.versuche); n.deuten.geprueft = d.deuten?.geprueft === true;
  return n;
}

let startS = neu();
try { startS = lies(JSON.parse(localStorage.getItem(SPEICHER))) || startS; } catch {}
if (stand) startS = lies(stand) || startS;
const S = reactive(startS);
const ui = reactive({ wahl: null, meldung: {}, ansicht: '3d', loeschfrage: false, szene: null, cursor: { U: 6, I: 60 }, foto: '', geladen: '', statusExtra: '' });
let downloads = null;
const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch {} };
watch(S, sichern, { deep: true });
const t = a => a[S.einfach ? 1 : 0];
const sage = (k, art, text) => { ui.meldung = { [k]: [art, text] }; };

const WEG = window.Kabelweg.kennlinie(P.TEILE), P2 = WEG.P2, wegspeicher = {};
function wege(z) {
  const k = JSON.stringify([z.teile, z.kabel]), art = z === S ? 'eigen' : 'vorlage';
  if (wegspeicher[art]?.k !== k) wegspeicher[art] = { k, w: WEG.wege2d(z.teile, z.kabel).map(w => 'M' + w.map(p => p.join(' ')).join('L')) };
  return wegspeicher[art].w;
}
function plan(z, bedienbar) {
  const st = 'fill="none" stroke="#141a2e" stroke-width="3"', tx = (x, y, s, g = 17, an = 'middle') => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="${g}" fill="#141a2e">${s}</text>`;
  const farben = window.KABELFARBEN || [];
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
    + wege(z).map((d, i) => `<path d="${d}" fill="none" stroke="${bedienbar ? farben[i % 6] : '#141a2e'}" stroke-width="${bedienbar ? 5 : 3}" stroke-linejoin="round"/>`).join('')
    + da.map(k => sym[k]).join('')
    + da.flatMap(k => P.TEILE[k].buchsen).map(id => {
      const [x, y] = P2[id], n = nk.filter(w => w.includes(id)).length;
      if (!bedienbar) return n > 1 ? `<circle cx="${x}" cy="${y}" r="5" fill="#141a2e"/>` : '';
      return `<g role="button" tabindex="0" data-buchse="${id}" id="p-${id}" aria-pressed="${ui.wahl === id}" aria-label="Buchse ${BUCHSE[id]}, ${n} Kabel"><circle class="hof" cx="${x}" cy="${y}" r="20" fill="${ui.wahl === id ? '#ffc400' : 'transparent'}"/><circle cx="${x}" cy="${y}" r="9" fill="${n ? '#141a2e' : '#fff'}" stroke="#141a2e" stroke-width="3"/></g>`;
    }).join('') + '</svg>';
}

function skala(max, wert, einheit, name) {
  const de = (z, n = 1) => z.toFixed(n).replace('.', ',');
  const w = v => Math.PI * (1.17 + 0.66 * v / max), cx = 120, cy = 142, r = 104;
  const p = (a, l) => [cx + l * Math.cos(a), cy + l * Math.sin(a)].map(v => v.toFixed(1)).join(' ');
  let s = '';
  for (let i = 0; i <= 30; i++) { const a = w(max * i / 30), g = i % 10 === 0, h = i % 2 === 0; s += `<path d="M${p(a, r)}L${p(a, r - (g ? 16 : h ? 11 : 7))}" stroke="#111" stroke-width="${g ? 2.6 : 1.4}"/>`; if (g) { const [x, y] = p(a, r + 11).split(' '); s += `<text x="${x}" y="${+y + 4}" text-anchor="middle" font-size="14" font-weight="700" fill="#111">${max * i / 30}</text>`; } }
  const a = w(Math.max(-0.05 * max, Math.min(1.04 * max, wert)));
  return `<svg viewBox="0 0 240 168" role="img" aria-label="${name}${S.digital ? ': ' + de(wert, max === 15 ? 1 : 0) + ' ' + einheit : ', Zeigeranzeige. Für eine Zahl die Digitalanzeige einschalten.'}" font-family="Atkinson Hyperlegible,Verdana,sans-serif">${s}<path d="M${cx} ${cy}L${p(a, r - 3)}" stroke="#d7263d" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="6" fill="#111"/>`
    + (S.digital ? `<rect x="70" y="86" width="100" height="32" rx="5" fill="#141a2e"/><text x="120" y="109" text-anchor="middle" font-size="21" font-weight="700" fill="#fff">${de(wert, max === 15 ? 1 : 0)} ${einheit}</text>` : `<text x="120" y="112" text-anchor="middle" font-size="22" font-weight="700" fill="#111">${einheit}</text>`)
    + `<text x="120" y="163" text-anchor="middle" font-size="14" fill="#111">${name}</text></svg>`;
}

const de = (z, n = 1) => z.toFixed(n).replace('.', ','), zahl = s => parseFloat(String(s).trim().replace(',', '.'));
const gute = p => S.werte[p].filter(w => w.ok).sort((a, b) => a.U - b.U);
const punkteSoll = p => S.niveau === 3 ? gute(p).length : Math.min(3, gute(p).length);
const achsenOk = () => S.achsen.x === 'U' && S.achsen.y === 'I';
const gezeichnet = p => gute(p).length > 0 && S.punkte[p] >= punkteSoll(p);
const dran = () => achsenOk() ? ['R', 'L'].find(p => gute(p).length && !gezeichnet(p)) : null;
function aufgaben() {
  const r = gute('R').filter(w => w.U >= 3), l = gute('L').filter(w => w.U >= 1);
  const a = [];
  if (r.length) a.push(['R', 'Widerstand', r[r.length - 1]]);
  if (l.length > 1) a.push(['Lk', 'Glühlampe bei kleiner Spannung', l[0]], ['Lg', 'Glühlampe bei großer Spannung', l[l.length - 1]]);
  return a;
}
const rStatus = ([id, , w]) => S.rechnung[id]?.text ? P.pruefeR(zahl(S.rechnung[id].text), w.U, w.I) : 'leer';
const fertig = {
  1: () => !!(S.vermutung.R && S.vermutung.L),
  2: () => S.aufbau.ok,
  3: () => P.pruefeReihe(S.werte.R).ok && P.pruefeReihe(S.werte.L).ok,
  4: () => gezeichnet('R') && gezeichnet('L') && aufgaben().length === 3 && aufgaben().every(a => S.rechnung[a[0]]?.geprueft && rStatus(a) === 'ok'),
  5: () => X.deuten.every(q => S.deuten[q.id] === q.r && S.deuten.geprueft) && S.text.trim().length > 15,
  6: () => false,
};
const D = { x: U => 62 + U * 37, y: I => 380 - I * 2.3 };
function diagramm(statisch) {
  const f = 'font-family="Atkinson Hyperlegible,Verdana,sans-serif"', lab = { U: 'U in V', I: 'I in mA', R: 'R in Ω', t: 't in s' };
  let s = '';
  for (let u = 0; u <= 13; u++) s += `<path d="M${D.x(u)} 380V35" stroke="${u % 2 ? '#e8ebf3' : '#c3cadd'}"/>` + (u % 2 ? '' : `<text x="${D.x(u)}" y="400" text-anchor="middle" font-size="15" fill="#141a2e">${u}</text>`);
  for (let i = 0; i <= 150; i += 10) s += `<path d="M62 ${D.y(i)}H543" stroke="${i % 20 ? '#e8ebf3' : '#c3cadd'}"/>` + (i % 20 ? '' : `<text x="54" y="${D.y(i) + 5}" text-anchor="end" font-size="15" fill="#141a2e">${i}</text>`);
  s += `<path d="M62 25V380H555" fill="none" stroke="#141a2e" stroke-width="3"/><text x="553" y="424" text-anchor="end" font-size="17" font-weight="700" fill="#141a2e">${lab[S.achsen.x] || 'Achse wählen'}</text><text x="62" y="17" font-size="17" font-weight="700" fill="#141a2e" text-anchor="middle">${lab[S.achsen.y] || '?'}</text>`;
  if (achsenOk()) for (const p of ['R', 'L']) {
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
  const an = !statisch && S.schritt === 4 && dran();
  if (an) s += `<path d="M${D.x(ui.cursor.U)} 380V${D.y(ui.cursor.I)}H62" fill="none" stroke="#141a2e" stroke-dasharray="4 4"/><circle cx="${D.x(ui.cursor.U)}" cy="${D.y(ui.cursor.I)}" r="8" fill="none" stroke="#141a2e" stroke-width="2"/>`;
  return `<svg viewBox="0 0 570 432" ${an ? 'id="gitter" tabindex="0" role="application" aria-label="Diagramm. Mit den Pfeiltasten bewegen, mit Enter den Punkt setzen."' : 'role="img" aria-label="U-I-Diagramm"'} ${f}>${s}</svg>`;
}

function pruefliste() {
  const r = P.pruefeReihe(S.werte.R), l = P.pruefeReihe(S.werte.L), z = h => S.hilfen[h] || 0;
  const fe = [...new Set(S.aufbau.fehler)];
  return [
    ['Vermuten', fertig[1](), 'Vermutung für beide Bauteile'],
    ['Aufbauen', S.aufbau.ok, `${S.aufbau.versuche} Mal geprüft, ${z(2)} Hilfen${fe.length ? ', Fehler unterwegs: ' + fe.map(k => FEHLERKURZ[k]).join(', ') : ''}`],
    ['Messen', r.ok && l.ok, `${r.anzahl} Werte Widerstand, ${l.anzahl} Werte Glühlampe, ${S.ablesefehler} falsche Ablesungen, ${z(3)} Hilfen${S.digitalGenutzt ? ', Digitalanzeige genutzt' : ''}`],
    ['Auswerten', fertig[4](), `Punkte daneben gesetzt: ${S.punktfehler}, Rechnung geprüft: ${S.rechnung.versuche || 0} Mal, ${z(4)} Hilfen`],
    ['Deuten', X.deuten.every(q => S.deuten[q.id] === q.r) && !!S.deuten.geprueft, `Auswahlfragen geprüft: ${S.deuten.versuche || 0} Mal`],
  ];
}
const tabelle = p => `<table><thead><tr><th>${BT[p]}: U in V</th><th>I in mA</th><th>Ablesung</th></tr></thead><tbody>${S.werte[p].map(w => `<tr><td>${de(w.U)}</td><td>${de(w.I, w.I % 1 ? 1 : 0)}</td><td>${w.ok ? 'passt' : 'falsch'}</td></tr>`).join('')}</tbody></table>`;
function nachweis() {
  return `<h3>U-I-Kennlinie – <span id="nk">${esc(S.kuerzel) || 'ohne Kürzel'}</span></h3><p>Startcode ${esc(S.code)}, Niveau ${NIVEAU[S.niveau]}, ${new Date().toLocaleDateString('de-DE')}</p>
<ul class="krit">${pruefliste().map(([n, ok, d]) => `<li class="${ok ? 'ja' : 'nein'}"><b>${ok ? 'Erfüllt' : 'Offen'}</b> ${n}: ${d}</li>`).join('')}</ul>
<div class="paar"><div><h3>Aufbau</h3>${ui.foto ? `<img src="${ui.foto}" alt="Bild des Aufbaus">` : ''}${plan(S, false)}</div><div><h3>Diagramm</h3>${diagramm(true)}</div></div>
<div class="paar">${tabelle('R')}${tabelle('L')}</div>
<h3>Berechnete Widerstände</h3>${aufgaben().map(a => `<p>${a[1]} (${de(a[2].U)} V, ${de(a[2].I, 0)} mA): ${esc(S.rechnung[a[0]]?.text) || '–'} Ω, ${rStatus(a) === 'ok' ? 'passt zu den Messwerten' : 'offen oder falsch'}</p>`).join('')}
<h3>Vermutung</h3><p>Widerstand: ${X.vermutung[S.vermutung.R]?.[0] || '–'}. Glühlampe: ${X.vermutung[S.vermutung.L]?.[0] || '–'}.</p><p class="text">${esc(S.warum)}</p>
<h3>Deutung</h3>${X.deuten.map(q => `<p>${q.f[0]} <b>${q.a.find(a => a[0] === S.deuten[q.id])?.[1][0] || '–'}</b></p>`).join('')}
<h3>Eigener Text (von der Lehrkraft zu lesen)</h3><p class="text">${esc(S.text) || '–'}</p>`;
}
const alsText = () => [`U-I-Kennlinie, ${S.kuerzel || 'ohne Kürzel'}, Startcode ${S.code}, Niveau ${NIVEAU[S.niveau]}`, ...pruefliste().map(([n, ok, d]) => `${ok ? 'Erfüllt' : 'Offen'} – ${n}: ${d}`), ...['R', 'L'].map(p => `${BT[p]}: ` + S.werte[p].map(w => `${de(w.U)} V / ${de(w.I, 0)} mA${w.ok ? '' : ' (falsch abgelesen)'}`).join('; ')), ...aufgaben().map(a => `${a[1]}: ${S.rechnung[a[0]]?.text || '–'} Ohm`), 'Eigener Text: ' + (S.text || '–')].join('\n');

function anzeige() { return P.anzeige(S); }
function zeigeGeraete() {
  if (signal.aborted) return;
  const a = anzeige();
  ui.szene?.zeige(S, a, ui.wahl);
}
function planHtml() { return plan(S, true); }
function skalenHtml() {
  const a = anzeige();
  return skala(15, a.U, 'V', 'Voltmeter') + skala(150, a.I, 'mA', 'Amperemeter');
}
function statusText() {
  const a = anzeige();
  if (ui.statusExtra) return ui.statusExtra;
  if (ui.geladen) return ui.geladen;
  return a.sicherung ? 'Die Sicherung hat ausgelöst: Kurzschluss! Prüfe deine Kabel.' : ui.wahl ? `${BUCHSE[ui.wahl]} gewählt. Tippe auf die zweite Buchse.` : !ui.szene ? '3D ist auf diesem Gerät nicht verfügbar. Nutze den Schaltplan.' : ui.ansicht === '3d' ? 'Ziehen dreht den Tisch. Tippen wählt eine Buchse.' : 'Wähle zwei Buchsen, um sie zu verbinden.';
}
function kasten() {
  if (S.schritt !== 2 && S.schritt !== 3) return [];
  const k = Object.keys(P.TEILE).map(id => ({ id: 't-' + id, pressed: S.teile.includes(id), label: P.TEILE[id].name, run: () => teil(id) }));
  if (S.teile.includes('schalter')) k.push({ id: 'schalten', label: `Schalter ${S.schalterZu ? 'öffnen' : 'schließen'}`, run: () => { S.schalterZu = !S.schalterZu; } });
  return k;
}
function geaendert() { if (S.schritt === 2) { S.aufbau.ok = false; ui.meldung = {}; } }
function teil(w) {
  if (S.teile.includes(w)) { S.teile = S.teile.filter(x => x !== w); S.kabel = S.kabel.filter(k => !k.some(b => P.TEILE[w].buchsen.includes(b))); } else S.teile.push(w);
  ui.wahl = null; geaendert();
}
function buchse(id) {
  if (signal.aborted) return;
  ui.geladen = '';
  if (S.schritt !== 2 && S.schritt !== 3) { ui.statusExtra = 'Kabel steckst du im Schritt „Aufbauen“.'; return; }
  ui.statusExtra = '';
  if (!ui.wahl) ui.wahl = id;
  else if (ui.wahl === id) ui.wahl = null;
  else {
    const i = S.kabel.findIndex(k => k.includes(id) && k.includes(ui.wahl));
    if (i < 0) S.kabel.push([ui.wahl, id]);
    ui.wahl = null; geaendert();
  }
}
function setzePunkt(U, I) {
  const d = dran(); if (!d) return;
  const w = gute(d)[S.punkte[d]], du = Math.abs(U - w.U) <= 0.45, di = Math.abs(I - w.I) <= 6;
  if (du && di) { S.punkte[d]++; sage('punkt', 'gut', t(X.meldung.punktOk)); }
  else { S.punktfehler++; sage('punkt', 'fehler', t(X.meldung[du ? 'punktU' : di ? 'punktI' : 'punktNein'])); }
}
function diagrammKlick(e) {
  const g = e.target.closest('#gitter');
  if (!g) return;
  const r = g.getBoundingClientRect(), f = 570 / r.width;
  ui.cursor = { U: Math.max(0, Math.min(13, ((e.clientX - r.left) * f - 62) / 37)), I: Math.max(0, Math.min(150, (380 - (e.clientY - r.top) * f) / 2.3)) };
  setzePunkt(ui.cursor.U, ui.cursor.I);
}
function diagrammTaste(e) {
  if (e.target.id !== 'gitter') return;
  const p = { ArrowRight: [0.25, 0], ArrowLeft: [-0.25, 0], ArrowUp: [0, 2], ArrowDown: [0, -2] }[e.key];
  if (p) { e.preventDefault(); ui.cursor = { U: Math.max(0, Math.min(13, ui.cursor.U + p[0])), I: Math.max(0, Math.min(150, ui.cursor.I + p[1])) }; }
  if (e.key === 'Enter') setzePunkt(ui.cursor.U, ui.cursor.I);
}

function setSchritt(w) {
  const n = +w; if (n === 6 && ui.szene) ui.foto = ui.szene.bild();
  S.schritt = n; ui.meldung = {}; ui.wahl = null; ui.statusExtra = ''; ui.geladen = '';
}
function weiter() { setSchritt(Math.min(6, S.schritt + 1)); scrollTo({ top: 0 }); }
function hilfe(w) { S.hilfen[w] = (S.hilfen[w] || 0) + 1; }
function pruefeAufbau() {
  const r = P.pruefeAufbau(S); S.aufbau.versuche++; S.aufbau.ok = r.ok; if (!r.ok) S.aufbau.fehler.push(r.fehler);
  sage('aufbau', r.ok ? 'gut' : 'fehler', t(X.aufbau[r.ok ? 'ok' : r.fehler]));
}
function bauteil(w) { S.prueffling = w; ui.meldung = {}; }
function stufe(w) { S.regler = Math.max(0, Math.min(100, S.regler + +w)); }
function eintragen(eU, eI) {
  const w = { U: zahl(eU), I: zahl(eI) }, a = P.pruefeAufbau(S);
  if (!isFinite(w.U) || !isFinite(w.I)) { sage('messen', 'fehler', t(X.meldung.zahl)); return false; }
  if (!a.ok) { sage('messen', 'fehler', t(X.meldung.aufbauFalsch) + ' ' + t(X.aufbau[a.fehler])); return false; }
  S.aufbau.ok = true;
  const r = P.richtigAbgelesen(w, P.anzeige(S)); w.ok = r.U && r.I;
  S.werte[S.prueffling].push(w); S.punkte[S.prueffling] = 0;
  if (!w.ok) { S.ablesefehler++; sage('messen', 'fehler', t(X.meldung[!r.U && !r.I ? 'beide' : !r.U ? 'nurU' : 'nurI'])); }
  else sage('messen', 'gut', t(X.meldung.eingetragen));
  return true;
}
function wertweg(i) { S.werte[S.prueffling].splice(+i, 1); S.punkte[S.prueffling] = 0; ui.meldung = {}; }
function pruefeR() {
  S.rechnung.versuche = (S.rechnung.versuche || 0) + 1; ui.meldung = {};
  const s = k => k === 'ok' ? ['gut', t(X.meldung.rechnungOk)] : ['fehler', t(X.meldung[k])];
  for (const a of aufgaben()) { S.rechnung[a[0]] = { text: '', ...S.rechnung[a[0]], geprueft: true }; ui.meldung['r' + a[0]] = s(rStatus(a)); }
}
function pruefeDeuten() {
  S.deuten.versuche = (S.deuten.versuche || 0) + 1; S.deuten.geprueft = true; ui.meldung = {};
  for (const q of X.deuten) ui.meldung[q.id] = S.deuten[q.id] === q.r ? ['gut', t(X.meldung.richtig)] : ['fehler', t(q.t)];
}
function satz(w) { S.text += (S.text && !/\s$/.test(S.text) ? '\n' : '') + X.offen[1][1][w]; }
function neufrage() { ui.loeschfrage = true; }
function neunein() { ui.loeschfrage = false; }
function neuja() { ersetze(S, { ...neu(S.niveau), einfach: S.einfach }); ui.loeschfrage = false; ui.meldung = {}; ui.foto = ''; }
async function speichern() {
  try {
    await speichereHtml({ title: `Versuchsnachweis ${esc(S.kuerzel || S.code)}`, filename: `kennlinie-${(S.kuerzel || S.code).replace(/[^\wäöüÄÖÜß-]+/g, '_')}.html`, inner: nachweis(), daten: S, downloads });
    sage('nachweis', 'gut', t(X.meldung.gespeichert));
  } catch { sage('nachweis', 'fehler', 'Speichern hat hier nicht geklappt. Im Schritt „Nachweis“ kannst du alles als Text kopieren.'); }
}
function kopieren() {
  navigator.clipboard.writeText(alsText()).then(() => sage('nachweis', 'gut', 'Kopiert.'), () => sage('nachweis', 'fehler', 'Kopieren wurde blockiert. Markiere den Text von Hand.'));
}
async function laden(datei) {
  if (!datei) return;
  const d = await liesHtmlStand(datei, lies);
  if (!d) sage('laden', 'fehler', t(X.meldung.ladefehler));
  else { ersetze(S, d); ui.foto = ''; ui.wahl = null; if (S.schritt === 6) S.schritt = 5; ui.meldung = {}; ui.geladen = t(X.meldung.geladen); }
}
function setNiveau(n) {
  S.niveau = n;
  if (S.niveau < 3) S.teile = [...new Set([...S.teile, ...GRUND])];
  else if (!S.kabel.length && !S.werte.R.length) S.teile = ['netz'];
}
function setDigital(checked) { S.digital = checked; if (checked) S.digitalGenutzt = true; }
function setCode(value) { S.code = value.trim().toUpperCase() || S.code; }
function setAchse(id, value) {
  S.achsen[id] = value;
  if (S.achsen.x && S.achsen.y) { S.achsen.versuche++; achsenOk() ? sage('achsen', 'gut', t(X.meldung.achsenOk)) : sage('achsen', 'fehler', t(X.meldung.achsenNein)); }
}
function setDeuten(name, value) { S.deuten[name] = value; S.deuten.geprueft = false; const m = { ...ui.meldung }; delete m[name]; ui.meldung = m; }
function setRechnung(id, text) { S.rechnung[id] = { text, geprueft: false }; }

watch(() => [S.teile, S.kabel, S.regler, S.schalterZu, S.prueffling, S.digital, ui.wahl, ui.ansicht], zeigeGeraete, { deep: true });

const buchstabe = (x, y, s) => `<circle cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" fill="#141a2e" stroke="none">${s}</text>`;
const WORTBILD = {
  volt: `<path d="M4 30h32M64 30h32"/>${buchstabe(50, 30, 'V')}<path d="M36 30h0M64 30h0"/>`, ampere: `<path d="M4 30h32M64 30h32"/>${buchstabe(50, 30, 'A')}`,
  rwert: '<path d="M4 30h22M74 30h22"/><rect x="26" y="20" width="48" height="20"/>',
  kennlinie: '<path d="M14 6v44h78"/><path d="M14 50C22 26 50 18 88 12" stroke="#c01530"/>',
  reihe: '<path d="M2 30h12M44 30h12M86 30h12"/><rect x="14" y="22" width="30" height="16"/><rect x="56" y="22" width="30" height="16"/>',
  parallel: '<path d="M2 30h16M82 30h16M18 14v32M82 14v32M18 14h16M66 14h16M18 46h16M66 46h16"/><rect x="34" y="7" width="32" height="14"/><rect x="34" y="39" width="32" height="14"/>',
  prop: '<path d="M14 6v44h78"/><path d="M14 50L88 10" stroke="#1746d1"/>',
};
const glossar = X.glossar.map(([w, e, s, b]) => ({ wort: w, extra: e, satz: s, bild: WORTBILD[b] || '' }));

function vorlesen() {
  const u = new SpeechSynthesisUtterance(['U-I-Kennlinie', t(X['s' + S.schritt])].join('. '));
  u.lang = 'de-DE'; u.rate = 0.9; speechSynthesis.speak(u);
}

function start(canvas) {
  ui.szene = window.baueSzene(canvas, { teile: P.TEILE, weg: WEG, beiBuchse: buchse });
  window.labor = { get S() { return S; }, get szene() { return ui.szene; } };
  if (S.schritt === 6 && ui.szene) ui.foto = ui.szene.bild();
  zeigeGeraete();
  document.fonts?.ready.then(() => { if (!signal.aborted) zeigeGeraete(); });
  window.claude?.use?.('downloads').then(d => { downloads = d; }, () => {});
}
signal.addEventListener('abort', () => { window.speechSynthesis?.cancel(); ui.szene?.beende(); });

return {
  S, ui, t, X, P, NIVEAU, BUCHSE, BT, GRUND, MUSTER, schrittNamen: NAMEN,
  key: () => String(S.schritt),
  frageText: () => t(X.frage),
  ohneTisch: () => S.schritt === 6,
  istDiagramm: () => S.schritt === 4 || S.schritt === 5,
  schrittFertig: n => fertig[n](),
  fertig: n => fertig[n](),
  planHtml, plan, statusText, kasten, buchse, start, skalenHtml, anzeige,
  diagrammHtml: () => diagramm(),
  diagrammKlick, diagrammTaste,
  setSchritt, weiter, setNiveau, setDigital, vorlesen, setCode,
  satz, neufrage, neunein, neuja, speichern, kopieren, laden,
  offen: () => X.offen[S.niveau],
  nachweisHtml: nachweis, glossar,
  hilfe, pruefeAufbau, bauteil, stufe, eintragen, wertweg, pruefeR, pruefeDeuten,
  kabelweg: i => { S.kabel.splice(+i, 1); geaendert(); },
  gute, punkteSoll, achsenOk, gezeichnet, dran, aufgaben, rStatus, de,
  setAchse, setDeuten, setRechnung,
  vorlage: () => S.niveau === 1 || (S.hilfen[2] || 0) >= 3 || S.niveau === 2,
  reihe: p => P.pruefeReihe(S.werte[p]),
  messenZiel: () => {
    const p = S.prueffling;
    return S.niveau === 1 && [0, 2, 4, 6, 8, 10, 12].find(u => !S.werte[p].some(w => w.ok && Math.abs(w.U - u) <= 0.7));
  },
};
}
