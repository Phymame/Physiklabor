import { reactive, watch } from 'vue';
import { esc, neuerCode, NIVEAU, speichereHtml, liesHtmlStand, ersetze } from '../lib/datei.js';

export function useStromkreis({ versuch, stand, signal }) {
const C = window.Stromkreis, X = window.TEXTE7;
const V = X.versuche[versuch], NAMEN = V.schritte.map(s => s.name), LETZTER = NAMEN.length;
const BUCHSE = { 'bat+': 'Batterie (+)', 'bat-': 'Batterie (–)', s1a: 'Schalter 1 links', s1b: 'Schalter 1 rechts', s2a: 'Schalter 2 links', s2b: 'Schalter 2 rechts', l1a: 'Lampe 1 links', l1b: 'Lampe 1 rechts', l2a: 'Lampe 2 links', l2b: 'Lampe 2 rechts', pa: 'Probenhalter links', pb: 'Probenhalter rechts', w1m: 'Wechselschalter 1 einzelne Buchse', w1a: 'Wechselschalter 1 Weg A', w1b: 'Wechselschalter 1 Weg B', w2m: 'Wechselschalter 2 einzelne Buchse', w2a: 'Wechselschalter 2 Weg A', w2b: 'Wechselschalter 2 Weg B' };
const ALLE = V.aufgaben, SPEICHER = `physiklabor-${versuch}-1`, STELLUNG = [[0, 0], [1, 0], [0, 1], [1, 1]], TABELLEN = ['und', 'oder', 'wechsel'];
const IDS = V.schritte.map(s => s.id), GRUPPEN = { sicher: ['sicher'], kreis: ['zeichen'], leiter: ['leiter'], lampen: ['lampen'], deuten: ['deuten'], wechsel: ['wechsel'], alltag: ['alltag'] }, MEINE = IDS.flatMap(i => GRUPPEN[i] || []);
const aufgabenIn = n => V.schritte[n - 1].a;
const WEG = Object.fromEntries(ALLE.map(a => [a, C.anordnung(a)]));
const KABELFARBEN = () => window.KABELFARBEN;

const neu = (niveau = 1, code = neuerCode()) => ({
  versuch, code, niveau, einfach: false, schritt: 1, aktiv: 'einfach', text: '', kuerzel: '',
  bau: Object.fromEntries(ALLE.map(a => [a, { kabel: [], ok: false, versuche: 0, fehler: [], hilfen: 0 }])),
  stoffe: {}, stoffFehler: 0, antwort: {}, gruppe: {}, tab: Object.fromEntries(TABELLEN.map(k => [k, ['', '', '', '']])), tabGeprueft: {},
});
function antworten(q) { return q.a === 'zeichen' ? Object.entries(X.zeichen) : q.a; }
function lies(d) {
  if (!d || typeof d !== 'object' || d.versuch !== versuch || typeof d.code !== 'string') return null;
  const g = v => Number.isFinite(+v) ? Math.max(0, Math.min(9999, Math.round(+v))) : 0, zw = (v, a, b) => Math.max(a, Math.min(b, g(v)));
  const s = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', aus = (v, l) => l.includes(v) ? v : '', liste = v => Array.isArray(v) ? v.slice(0, 200) : [];
  const n = neu(zw(d.niveau, 1, 3), s(d.code, 8).toUpperCase() || neuerCode());
  n.einfach = d.einfach === true; n.schritt = zw(d.schritt, 1, LETZTER); n.text = s(d.text, 9000); n.kuerzel = s(d.kuerzel, 20); n.stoffFehler = g(d.stoffFehler);
  n.aktiv = aus(d.aktiv, aufgabenIn(n.schritt)) || aufgabenIn(n.schritt)[0];
  for (const a of ALLE) {
    const b = d.bau?.[a] || {}, da = C.AUFGABEN[a].teile.flatMap(t => C.TEILE[t].buchsen);
    n.bau[a] = { kabel: liste(b.kabel).filter(k => Array.isArray(k) && k.length === 2 && k[0] !== k[1] && k.every(x => da.includes(x))), ok: false, versuche: g(b.versuche), fehler: liste(b.fehler).filter(f => Object.hasOwn(X.fehlerkurz, f)), hilfen: zw(b.hilfen, 0, 3) };
    n.bau[a].ok = b.ok === true && C.pruefe(a, n.bau[a].kabel).ok;
  }
  for (const k in C.STOFFE) if (d.stoffe?.[k]) n.stoffe[k] = { v: aus(d.stoffe[k].v, C.STOFFE[k].kiste ? Object.keys(C.INHALT) : ['ja', 'nein']), offen: d.stoffe[k].offen === true, b: aus(d.stoffe[k].b, ['ja', 'nein']), getestet: d.stoffe[k].getestet === true };
  for (const g2 of MEINE) {
    n.gruppe[g2] = { geprueft: d.gruppe?.[g2]?.geprueft === true, versuche: g(d.gruppe?.[g2]?.versuche) };
    for (const q of X.fragen[g2]) n.antwort[q.id] = aus(d.antwort?.[q.id], antworten(q).map(a => a[0]));
  }
  for (const k of TABELLEN) { n.tab[k] = [0, 1, 2, 3].map(i => aus(d.tab?.[k]?.[i], ['an', 'aus'])); n.tabGeprueft[k] = { geprueft: d.tabGeprueft?.[k]?.geprueft === true, versuche: g(d.tabGeprueft?.[k]?.versuche) }; }
  return n;
}

let startS = neu();
try { startS = lies(JSON.parse(localStorage.getItem(SPEICHER))) || startS; } catch {}
if (stand) startS = lies(stand) || startS;
const S = reactive(startS);
const ui = reactive({ wahl: null, meldung: {}, ansicht: '3d', loeschfrage: false, szene: null, stoff: null, schalter: {}, entfernt: {}, tisch: null, geladen: '' });
let downloads = null;
const sichern = () => { try { localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch {} };
watch(S, sichern, { deep: true });
const t = a => a[S.einfach ? 1 : 0];
const B = () => S.bau[S.aktiv], teile = a => C.AUFGABEN[a].teile;
const zustand = () => ({ teile: teile(S.aktiv), kabel: B().kabel, schalter: ui.schalter, entfernt: ui.entfernt, stoff: ui.stoff, code: S.code });
const key = () => IDS[S.schritt - 1], steckbar = () => !!V.schritte[S.schritt - 1].bau;

const ST = 'fill="none" stroke="#141a2e" stroke-width="3"', tx = (x, y, s, g = 16, an = 'middle') => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="${g}" fill="#141a2e">${s}</text>`;
function symbol(typ, name, p, z = {}) {
  const [[x0, y0], [x1, y1]] = p, h = y0 === y1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const leitung = d => h ? `<path d="M${x0} ${y0}H${mx - d}M${mx + d} ${y0}H${x1}" ${ST}/>` : `<path d="M${x0} ${y0}V${my - d}M${x0} ${my + d}V${y1}" ${ST}/>`;
  const text = name ? h ? tx(mx, y0 - 27, name) : tx(x0 + 24, my + 5, name, 15, 'start') : '';
  if (typ === 'batterie') return leitung(6) + `<path d="M${mx - 6} ${y0 - 20}v40" ${ST}/><path d="M${mx + 6} ${y0 - 10}v20" fill="none" stroke="#141a2e" stroke-width="7"/>` + tx(mx - 24, y0 - 8, '+', 20) + tx(mx + 24, y0 - 8, '–', 20) + (name ? tx(mx, y0 - 30, name) : '');
  if (typ === 'lampe') return leitung(19) + `<circle cx="${h ? mx : x0}" cy="${my}" r="19" fill="${z.hell > 0.05 ? `rgba(255,196,0,${0.25 + 0.75 * z.hell})` : '#fff'}" stroke="#141a2e" stroke-width="3"/>` + (z.raus ? tx(mx, my + 5, 'raus', 13) : `<path d="M${mx - 13} ${my - 13}l26 26m0-26l-26 26" ${ST}/>`) + text;
  if (typ === 'schalter') return leitung(24) + (h ? `<path d="M${mx + 24} ${y0}L${z.zu ? `${mx - 24} ${y0}` : `${mx - 20} ${y0 - 20}`}" ${ST}/>` : `<path d="M${x0} ${my + 24}L${z.zu ? `${x0} ${my - 24}` : `${x0 - 20} ${my - 20}`}" ${ST}/>`) + (name ? tx(x0 + 14, my + 5, name.replace('Schalter ', 'S'), 16, 'start') : '');
  if (typ === 'probe') return leitung(26) + `<rect x="${x0 - 15}" y="${my - 26}" width="30" height="52" fill="none" stroke="#141a2e" stroke-width="2.5" stroke-dasharray="5 4"/>` + text.replace(name, 'Probe');
  const [bx, by] = p[2];
  return `<path d="M${x0} ${y0}v30M${x1} ${y1}v-28M${bx} ${by}v-28M${x0} ${y0 + 30}L${z.zu ? bx : x1} ${y1 - 28}" ${ST}/>` + tx(x1 - 4, y1 - 12, 'A', 14, 'end') + tx(bx + 4, by - 12, 'B', 14, 'start');
}
const wegspeicher = {};
function wege(a, kabel) {
  const k = JSON.stringify(kabel); wegspeicher[a] ||= {};
  return wegspeicher[a][k] ||= WEG[a].wege2d(teile(a), kabel).map(w => 'M' + w.map(p => p.join(' ')).join('L'));
}
function plan(a, kabel, bedienbar, e) {
  const p = C.AUFGABEN[a].p, da = teile(a), farben = KABELFARBEN() || [];
  return `<svg viewBox="0 0 620 420" role="${bedienbar ? 'group' : 'img'}" aria-label="Schaltplan ${X.aufgabe[a][0]}" font-family="Atkinson Hyperlegible,Verdana,sans-serif">`
    + wege(a, kabel).map((d, i) => `<path d="${d}" fill="none" stroke="${bedienbar ? farben[i % 6] : '#141a2e'}" stroke-width="${bedienbar ? 5 : 3}" stroke-linejoin="round"/>`).join('')
    + da.map(n => symbol(C.ORT[n].typ, C.TEILE[n].name, C.TEILE[n].buchsen.map(b => p[b]), bedienbar ? { hell: e.hell[n], zu: ui.schalter[n], raus: ui.entfernt[n] } : {})).join('')
    + da.flatMap(n => C.TEILE[n].buchsen).map(id => {
      const [x, y] = p[id], n = kabel.filter(w => w.includes(id)).length;
      if (!bedienbar) return n > 1 ? `<circle cx="${x}" cy="${y}" r="5" fill="#141a2e"/>` : '';
      return `<g role="button" tabindex="0" data-buchse="${id}" id="p-${id}" aria-pressed="${ui.wahl === id}" aria-label="Buchse ${BUCHSE[id]}, ${n} Kabel"><circle class="hof" cx="${x}" cy="${y}" r="20" fill="${ui.wahl === id ? '#ffc400' : 'transparent'}"/><circle cx="${x}" cy="${y}" r="9" fill="${n ? '#141a2e' : '#fff'}" stroke="#141a2e" stroke-width="3"/></g>`;
    }).join('') + '</svg>';
}

const richtig = g => !!S.gruppe[g]?.geprueft && X.fragen[g].every(q => S.antwort[q.id] === q.r);
const stoffliste = () => Object.keys(C.STOFFE).filter(k => C.STOFFE[k].ab <= S.niveau);
const beobachtet = k => !!S.stoffe[k]?.b && (S.stoffe[k].b === 'ja') === C.leitet(k, S.code);
const tippPasst = k => !!S.stoffe[k]?.v && (C.INHALT[S.stoffe[k].v] !== null) === C.leitet(k, S.code);
const stoffOk = k => beobachtet(k) && (!C.STOFFE[k].kiste || S.stoffe[k].offen);
const sollTab = k => C.tabelle(k, { teile: teile(k), kabel: S.bau[k].kabel, entfernt: {}, code: S.code }).map(x => x.an ? 'an' : 'aus');
const tabOk = k => !!S.tabGeprueft[k]?.geprueft && S.bau[k].ok && S.tab[k].join() === sollTab(k).join();
const fertig = {
  sicher: () => richtig('sicher'), kreis: () => richtig('zeichen') && S.bau.einfach.ok, leiter: () => S.bau.probe.ok && stoffliste().every(stoffOk) && richtig('leiter'),
  lampen: () => S.bau.reihe.ok && S.bau.parallel.ok && richtig('lampen'), deuten: () => richtig('deuten') && S.text.trim().length > 15,
  wdh: () => S.bau.einfach.ok, und: () => S.bau.und.ok && tabOk('und'), oder: () => S.bau.oder.ok && tabOk('oder'), wechsel: () => S.bau.wechsel.ok && tabOk('wechsel') && richtig('wechsel'),
  alltag: () => richtig('alltag') && S.text.trim().length > 15, nachweis: () => false,
};

const sage = (k, art, text) => { ui.meldung = { [k]: [art, text] }; };
const mitVorlage = () => S.niveau === 1 || S.niveau === 2 && !TABELLEN.includes(S.aktiv);
const ZEICHENBILD = () => ({ batterie: symbol('batterie', '', [[10, 32], [110, 32]]), lampe: symbol('lampe', '', [[10, 32], [110, 32]]), schalter: symbol('schalter', '', [[10, 32], [110, 32]]) });
const lampenbild = (h, text = '', raus = false) => `<figure class="lampenbild"><svg viewBox="0 0 120 64" role="img" aria-label="Lampe ${raus ? 'herausgedreht' : h > 0.05 ? 'leuchtet' : 'leuchtet nicht'}">${symbol('lampe', '', [[10, 32], [110, 32]], { hell: h, raus })}</svg>${text ? `<figcaption>${text}</figcaption>` : ''}</figure>`;
const STOFFBILD = {
  kupfer: '<path d="M4 30h24c0-26 12-26 12 0s-8 14-6 0 14-26 16 0-8 14-6 0 14-26 16 0-8 14-6 0 14-26 16 0h26" stroke="#c8682e" stroke-width="5"/>',
  eisen: '<path d="M10 16v28" stroke="#6d757e" stroke-width="7"/><path d="M12 24h78l24 6-24 6H12z" fill="#9aa2ab" stroke="#6d757e" stroke-width="2"/>',
  alu: '<path d="M8 14l18-4 20 5 22-6 20 6 24-4-3 18 4 18-22 3-20-4-24 5-18-5-20 3 3-17z" fill="#dfe5ec" stroke="#8b95a1" stroke-width="2"/><path d="M26 10l8 20-10 16M46 15l-12 15 14 19M68 9l-6 22 10 14M88 15l-26 16 28 17M108 29H90" stroke="#a9b2bd" stroke-width="2"/>',
  holz: '<rect x="8" y="20" width="98" height="20" rx="3" fill="#c08a4e" stroke="#7d5229" stroke-width="2"/><path d="M14 26c30-5 50 6 86 0M14 34c26 4 56-5 86 0" stroke="#8a5a2b" stroke-width="2"/><ellipse cx="107" cy="30" rx="5" ry="10" fill="#e0b67c" stroke="#7d5229" stroke-width="2"/>',
  kunststoff: '<rect x="4" y="16" width="112" height="28" rx="2" fill="#ffd84d" stroke="#141a2e" stroke-width="2"/><path d="M12 16v14M22 16v8M32 16v8M42 16v14M52 16v8M62 16v8M72 16v14M82 16v8M92 16v8M102 16v14" stroke="#141a2e" stroke-width="2"/>',
  glas: '<rect x="6" y="20" width="108" height="20" rx="4" fill="#c9ecf6" stroke="#5fb5cf" stroke-width="3"/><path d="M14 26h86" stroke="#fff" stroke-width="4"/>',
  graphit: '<path d="M32 18h56v24H32z" fill="#f2b705" stroke="#141a2e" stroke-width="2"/><path d="M32 18L14 27v6l18 9zM88 18l18 9v6l-18 9z" fill="#e0b67c" stroke="#141a2e" stroke-width="2"/><path d="M2 30h12M106 30h12" stroke="#2e3136" stroke-width="6"/>',
};
const DINGBILD = {
  schluessel: '<circle cx="44" cy="16" r="8" stroke="#b58a22" stroke-width="5"/><path d="M52 16h28v7m-9-7v6" stroke="#b58a22" stroke-width="5"/>', muenze: '<circle cx="60" cy="16" r="13" fill="#d9b04a" stroke="#8a6a1c" stroke-width="2"/><circle cx="60" cy="16" r="8" fill="#c9ced6" stroke="#8a6a1c" stroke-width="1"/>',
  radiergummi: '<path d="M40 8h22v16H40z" fill="#e2566a" stroke="none"/><path d="M62 8h18v16H62z" fill="#3f6fd1" stroke="none"/>', korken: '<path d="M44 6h32l-3 20H47z" fill="#c79a68" stroke="#8a6238" stroke-width="2"/><path d="M52 12h3m8 4h3m-12 5h3" stroke="#8a6238" stroke-width="2"/>',
};
function stoffbild(k) {
  return `<svg class="stoffbild" viewBox="0 0 120 60" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${C.STOFFE[k].kiste
    ? `<path d="M2 42h26M92 42h26" stroke="#8b95a1" stroke-width="6"/>${S.stoffe[k]?.offen ? DINGBILD[C.inhalt(k, S.code)] : '<path d="M24 20h72" stroke="#8a6238" stroke-width="7"/>'}<rect x="28" y="28" width="64" height="28" fill="#b98b57" stroke="#6e4c25" stroke-width="2"/>${S.stoffe[k]?.offen ? '' : tx(60, 50, k.slice(-1) + '?', 22)}` : STOFFBILD[k]}</svg>`;
}

const bauinfo = a => { const b = S.bau[a], f = [...new Set(b.fehler)]; return `${X.aufgabe[a][0]} ${b.ok ? 'gelöst' : 'offen'} (${b.versuche} Mal geprüft, ${b.hilfen} Hilfen${f.length ? ', unterwegs: ' + f.map(k => X.fehlerkurz[k]).join(', ') : ''})`; };
const fz = g => `Fragen ${S.gruppe[g]?.versuche || 0} Mal geprüft`;
const tabinfo = k => `Tabelle ${S.tabGeprueft[k]?.versuche || 0} Mal geprüft`;
const INFO = {
  sicher: () => fz('sicher'), kreis: () => `${bauinfo('einfach')}; Schaltzeichen ${S.gruppe.zeichen?.versuche || 0} Mal geprüft`,
  leiter: () => `${bauinfo('probe')}; ${stoffliste().filter(stoffOk).length} von ${stoffliste().length} Proben richtig untersucht, falsche Beobachtungen: ${S.stoffFehler}; ${fz('leiter')}`,
  lampen: () => `${bauinfo('reihe')}; ${bauinfo('parallel')}; ${fz('lampen')}`, deuten: () => fz('deuten'), wdh: () => bauinfo('einfach'),
  und: () => `${bauinfo('und')}; ${tabinfo('und')}`, oder: () => `${bauinfo('oder')}; ${tabinfo('oder')}`, wechsel: () => `${bauinfo('wechsel')}; ${tabinfo('wechsel')}; ${fz('wechsel')}`, alltag: () => fz('alltag'),
};
const wort = (id, ok) => ok ? 'Erfüllt' : id === 'wechsel' && S.niveau < 3 ? 'Zusatz' : 'Offen';
const okay = id => id === 'deuten' || id === 'alltag' ? richtig(id) : fertig[id]();
const pruefliste = () => V.schritte.filter(s => s.id !== 'nachweis').map(s => [s.name, okay(s.id), INFO[s.id](), wort(s.id, okay(s.id))]);
const jaNein = (w, ja, nein) => ({ ja, nein })[w] || '–';
function nachweis() {
  return `<h3>${V.titel} – <span id="nk">${esc(S.kuerzel) || 'ohne Kürzel'}</span></h3><p>${V.mitCode ? `Startcode ${esc(S.code)}, ` : ''}Niveau ${NIVEAU[S.niveau]}, ${new Date().toLocaleDateString('de-DE')}</p>
<ul class="krit">${pruefliste().map(([n, ok, d, w]) => `<li class="${ok ? 'ja' : 'nein'}"><b>${w}</b> ${n}: ${d}</li>`).join('')}</ul>
<h3>Gebaute Schaltungen</h3><div class="paar">${ALLE.filter(a => S.bau[a].kabel.length).map(a => `<div><p><b>${X.aufgabe[a][0]}</b>${S.bau[a].ok ? '' : ' (nicht gelöst)'}</p>${plan(a, S.bau[a].kabel, false)}</div>`).join('') || '<p>Keine</p>'}</div>
${IDS.includes('leiter') ? `<h3>Leiter und Isolatoren</h3><table><thead><tr><th>Probe</th><th>Vermutung</th><th>Lampe</th><th>Beobachtung</th></tr></thead><tbody>${stoffliste().map(k => { const s = S.stoffe[k] || {}, ki = C.STOFFE[k].kiste; return `<tr><td>${X.stoffe[k]}${ki && s.offen ? ` (${X.inhalt[C.inhalt(k, S.code)]})` : ''}</td><td>${ki ? X.inhalt[s.v] || '–' : jaNein(s.v, 'leitet', 'leitet nicht')}</td><td>${jaNein(s.b, 'leuchtet', 'aus')}</td><td>${s.b ? beobachtet(k) ? 'passt' : 'falsch' : '–'}</td></tr>`; }).join('')}</tbody></table>` : ''}
<div class="paar">${ALLE.filter(k => TABELLEN.includes(k) && S.tab[k].some(Boolean)).map(k => `<table><thead><tr><th>${X.aufgabe[k][0]}: S1</th><th>S2</th><th>Lampe</th></tr></thead><tbody>${STELLUNG.map((p, i) => `<tr>${p.map(v => `<td>${k === 'wechsel' ? 'AB'[v] : v ? 'zu' : 'offen'}</td>`).join('')}<td>${S.tab[k][i] || '–'}</td></tr>`).join('')}</tbody></table>`).join('')}</div>
<h3>Antworten</h3>${MEINE.filter(g => g !== 'sicher' && g !== 'zeichen').flatMap(g => X.fragen[g]).map(q => `<p>${q.f[0]} <b>${antworten(q).find(a => a[0] === S.antwort[q.id])?.[1][0] || '–'}</b>${S.antwort[q.id] && S.antwort[q.id] !== q.r ? ' (falsch)' : ''}</p>`).join('')}
<h3>Eigener Text (von der Lehrkraft zu lesen)</h3><p class="text">${esc(S.text) || '–'}</p>`;
}
const alsText = () => [`${V.titel}, ${S.kuerzel || 'ohne Kürzel'}${V.mitCode ? ', Startcode ' + S.code : ''}, Niveau ${NIVEAU[S.niveau]}`, ...pruefliste().map(([n, , d, w]) => `${w} – ${n}: ${d}`), 'Eigener Text: ' + (S.text || '–')].join('\n');

function loeseAnsicht() {
  const z = zustand(), e = C.loese(z);
  ui.szene?.zeige(z, { ...e, stoff: ui.stoff, vorrat: stoffliste(), offen: Object.fromEntries(stoffliste().map(k => [k, S.stoffe[k]?.offen])), inhalt: { kisteA: C.inhalt('kisteA', S.code), kisteB: C.inhalt('kisteB', S.code) } }, ui.wahl);
  return e;
}
function planHtml() {
  const e = C.loese(zustand());
  return plan(S.aktiv, zustand().kabel, true, e);
}
function statusText() {
  const e = C.loese(zustand());
  if (ui.meldung.stoff) return ui.meldung.stoff[1];
  if (ui.geladen) return ui.geladen;
  return e.kurz ? 'Kurzschluss! Kabel und Batterie werden heiß. Entferne ein Kabel.' : ui.wahl ? `${BUCHSE[ui.wahl]} gewählt. Tippe auf die zweite Buchse.` : !steckbar() ? 'In diesem Schritt werden keine Kabel gesteckt.' : !ui.szene ? '3D ist auf diesem Gerät nicht verfügbar. Nutze den Schaltplan.' : ui.ansicht === '3d' && key() === 'leiter' ? 'Ziehen dreht den Tisch. Tippe auf Buchsen oder auf die Proben rechts.' : ui.ansicht === '3d' ? 'Ziehen dreht den Tisch. Tippen wählt eine Buchse.' : 'Wähle zwei Buchsen, um sie zu verbinden.';
}
function kasten() {
  if (!steckbar()) return [];
  const k = [];
  for (const n of teile(S.aktiv)) {
    if (n.startsWith('schalter')) k.push({ id: 'k-' + n, pressed: !!ui.schalter[n], label: `${C.TEILE[n].name}: ${ui.schalter[n] ? 'zu' : 'offen'}`, run: () => { ui.schalter[n] = !ui.schalter[n]; } });
    if (n.startsWith('wechsel')) k.push({ id: 'k-' + n, pressed: undefined, label: `${C.TEILE[n].name}: Weg ${ui.schalter[n] ? 'B' : 'A'}`, run: () => { ui.schalter[n] = !ui.schalter[n]; } });
    if (n.startsWith('lampe') && key() === 'lampen') k.push({ id: 'k-' + n, pressed: !!ui.entfernt[n], label: `${C.TEILE[n].name} ${ui.entfernt[n] ? 'hineindrehen' : 'herausdrehen'}`, run: () => { ui.entfernt[n] = !ui.entfernt[n]; } });
  }
  if (key() === 'leiter' && ui.stoff) {
    if (ui.szene && ui.ansicht === '3d') k.push({ id: 'nah', label: 'Probe aus der Nähe', run: () => ui.szene.blick('probe') });
    k.push({ id: 'raus', label: `${X.stoffe[ui.stoff]} herausnehmen`, run: () => { ui.stoff = null; } });
  }
  if (B().kabel.length) k.push({ id: 'zurueck', label: 'Letztes Kabel entfernen', run: () => { B().kabel.pop(); geaendert(); } });
  return k;
}

function geaendert() { B().ok = false; ui.meldung = {}; ui.wahl = null; }
function leereUiWahl() {
  ui.schalter = {}; ui.entfernt = {}; ui.stoff = null; ui.wahl = null; ui.meldung = {};
}
function waehleAufgabe(a) { S.aktiv = a; leereUiWahl(); }

function buchse(id) {
  if (signal.aborted) return;
  ui.geladen = '';
  if (id.startsWith('stoff:')) { if (key() === 'leiter') einlegen(id.slice(6)); return; }
  if (!steckbar()) return;
  if (!ui.wahl) ui.wahl = id; else if (ui.wahl === id) ui.wahl = null;
  else { if (!B().kabel.some(k => k.includes(id) && k.includes(ui.wahl))) B().kabel.push([ui.wahl, id]); ui.wahl = null; geaendert(); }
}

function einlegen(w) {
  if (!S.bau.probe.ok) return sage('stoff', 'fehler', t(X.meldung.erstbauen));
  if (!C.STOFFE[w].kiste && !S.stoffe[w]?.v) return sage('stoff', 'fehler', t(X.meldung.erstvermuten));
  ui.stoff = w; S.stoffe[w] = { ...S.stoffe[w], getestet: true }; ui.meldung = {};
}

async function speichern() {
  try {
    await speichereHtml({ title: `Versuchsnachweis ${esc(S.kuerzel || S.code)}`, filename: `${versuch}-${(S.kuerzel || S.code).replace(/[^\wäöüÄÖÜß-]+/g, '_')}.html`, inner: nachweis(), daten: S, downloads });
    sage('nachweis', 'gut', t(X.meldung.gespeichert));
  } catch { sage('nachweis', 'fehler', 'Speichern hat hier nicht geklappt. Im Schritt „Nachweis“ kannst du alles als Text kopieren.'); }
}
async function laden(datei) {
  if (!datei) return;
  const d = await liesHtmlStand(datei, lies);
  if (!d) sage('laden', 'fehler', t(X.meldung.ladefehler));
  else { ersetze(S, d); const a = S.aktiv; waehleAufgabe(a); ui.geladen = t(X.meldung.geladen); }
}

function setSchritt(w) { S.schritt = +w; waehleAufgabe(aufgabenIn(S.schritt)[0]); ui.geladen = ''; }
function weiter() { setSchritt(Math.min(LETZTER, S.schritt + 1)); scrollTo({ top: 0 }); }
function hilfe() { B().hilfen = Math.min(mitVorlage() ? 2 : 3, B().hilfen + 1); }
function pruefe() { const r = C.pruefe(S.aktiv, B().kabel); B().versuche++; B().ok = r.ok; if (!r.ok) B().fehler.push(r.fehler); sage('bau', r.ok ? 'gut' : 'fehler', t(X.pruefung[r.ok ? 'ok' : r.fehler])); }
function pruefeFragen(g) { S.gruppe[g] = { geprueft: true, versuche: (S.gruppe[g]?.versuche || 0) + 1 }; }
function pruefeTab() {
  const k = S.aktiv; if (!B().ok) return sage('tab', 'fehler', t(X.meldung.tabelleErst));
  S.tabGeprueft[k] = { geprueft: true, versuche: (S.tabGeprueft[k]?.versuche || 0) + 1 }; sage('tab', tabOk(k) ? 'gut' : 'fehler', t(X.meldung[tabOk(k) ? 'tabelleOk' : 'tabelleNein']));
}
function setAntwort(id, value) {
  S.antwort[id] = value;
  const g = MEINE.find(g => X.fragen[g].some(q => q.id === id));
  if (S.gruppe[g]) S.gruppe[g].geprueft = false;
}
function setStoffV(k, value) { S.stoffe[k] = { ...S.stoffe[k], v: value }; }
function setStoffB(k, value) {
  S.stoffe[k].b = value;
  if (value && !beobachtet(k)) S.stoffFehler++;
  if (C.STOFFE[k].kiste) S.stoffe[k].v = '';
}
function setTab(i, value) { S.tab[S.aktiv][i] = value; if (S.tabGeprueft[S.aktiv]) S.tabGeprueft[S.aktiv].geprueft = false; ui.meldung = {}; }
function satz(w) { S.text += (S.text && !/\s$/.test(S.text) ? '\n' : '') + V.offen[1][1][w]; }
function neufrage() { ui.loeschfrage = true; }
function neunein() { ui.loeschfrage = false; }
function neuja() { ersetze(S, { ...neu(S.niveau), einfach: S.einfach }); ui.loeschfrage = false; waehleAufgabe('einfach'); ui.tisch = 'probe'; }
function kopieren() {
  navigator.clipboard.writeText(alsText()).then(() => sage('nachweis', 'gut', 'Kopiert.'), () => sage('nachweis', 'fehler', 'Kopieren wurde blockiert. Markiere den Text von Hand.'));
}
function setCode(value) { S.code = value.trim().toUpperCase() || S.code; }
function setNiveau(n) { S.niveau = n; }
function setDigital() {}

function vergleichHtml() {
  const e = C.loese(zustand()).hell, allein = C.loese({ teile: teile('einfach'), kabel: C.AUFGABEN.einfach.muster, schalter: { schalter1: true }, code: '' }).hell.lampe1;
  return `<h3>Helligkeit vergleichen</h3><div class="vergleich">${lampenbild(allein, 'Zum Vergleich: eine Lampe allein')}${['lampe1', 'lampe2'].map((n, i) => lampenbild(e[n] || 0, `${X.aufgabe[S.aktiv][0]}: Lampe ${i + 1}`, !!ui.entfernt[n])).join('')}</div>`;
}

const WORTBILD = {
  kreis: '<rect x="16" y="12" width="68" height="36"/><circle cx="50" cy="48" r="8" fill="#ffc400"/>', leiter: '<path d="M4 30h92" stroke="#c06a35" stroke-width="10"/><path d="M30 12h36m-9-7 9 7-9 7"/>', isolator: '<path d="M4 30h92" stroke="#35a07a" stroke-width="10"/><path d="M42 5l16 14m0-14L42 19" stroke="#c01530"/>',
  reihe: '<path d="M2 30h16M38 30h24M82 30h16"/><circle cx="28" cy="30" r="10"/><circle cx="72" cy="30" r="10"/>', parallel: '<path d="M2 30h16M82 30h16M18 14v32M82 14v32M18 14h22M60 14h22M18 46h22M60 46h22"/><circle cx="50" cy="14" r="10"/><circle cx="50" cy="46" r="10"/>',
  knoten: '<path d="M6 30h40M46 30l34-20M46 30l34 20"/><circle cx="46" cy="30" r="6" fill="#141a2e"/>', kurz: '<path d="M20 50V20h60v30" stroke="#c01530" stroke-width="5"/>' + tx(20, 14, '+', 18) + tx(80, 14, '–', 18),
};
const glossar = X.glossar.map(([w, s, b]) => ({ wort: w, extra: '', satz: s, bild: WORTBILD[b] }));

function vorlesen() {
  const u = new SpeechSynthesisUtterance([V.titel, TITEL[key()], t(X.schritt[key()])].join('. '));
  u.lang = 'de-DE'; u.rate = 0.9; speechSynthesis.speak(u);
}

watch(() => S.aktiv, (a, prev) => {
  if (ui.tisch !== a) {
    if (ui.tisch === 'probe' || a === 'probe') ui.szene?.blick('schraeg');
    ui.tisch = a;
  }
});

watch([() => S.aktiv, () => B().kabel, () => ({ ...ui.schalter }), () => ({ ...ui.entfernt }), () => ui.stoff, () => ui.wahl, () => S.code], () => {
  if (!signal.aborted) loeseAnsicht();
}, { deep: true });

function start(canvas) {
  ui.szene = window.baueSzene(canvas, { teile: C.TEILE, weg: { ORT: C.ORT, wege3d: WEG.einfach.wege3d }, beiBuchse: buchse, stoffe: IDS.includes('leiter') ? Object.keys(C.STOFFE) : [], stoffnamen: X.stoffe });
  window.labor = { get S() { return S; }, get szene() { return ui.szene; }, get hell() { return C.loese(zustand()).hell; } };
  loeseAnsicht();
  document.fonts?.ready.then(() => { if (!signal.aborted) loeseAnsicht(); });
  window.claude?.use?.('downloads').then(d => { downloads = d; }, () => {});
}
signal.addEventListener('abort', () => { window.speechSynthesis?.cancel(); ui.szene?.beende(); });

const TITEL = { sicher: 'Sicher experimentieren', kreis: 'Der einfache Stromkreis', leiter: 'Leiter und Isolatoren', lampen: 'Zwei Lampen', deuten: 'Was steckt dahinter?', wdh: 'Zum Aufwärmen', und: 'Beide müssen zu sein', oder: 'Einer genügt', wechsel: 'Licht im Treppenhaus', alltag: 'Schaltungen im Alltag', nachweis: 'Dein Versuchsnachweis' };

return {
  S, ui, t, V, X, C, NIVEAU, BUCHSE, STELLUNG, TABELLEN, schrittNamen: NAMEN,
  key, steckbar, fertig: k => fertig[k](), schrittFertig: n => fertig[IDS[n - 1]](),
  frageText: () => t(V.frage),
  ohneTisch: () => key() === 'nachweis',
  istDiagramm: () => false,
  planHtml, statusText, kasten, buchse, start,
  setSchritt, weiter, setNiveau, setDigital, vorlesen,
  fragenDer: g => X.fragen[g], antworten, zeichenbild: b => ZEICHENBILD()[b],
  setAntwort, pruefeFragen, pruefe, hilfe, pruefeTab,
  mitVorlage, plan, stoffliste, beobachtet, tippPasst, stoffbild, lampenbild,
  vergleichHtml, stoffOk, C,
  setStoffV, setStoffB, setTab, einlegen, oeffnen: w => { S.stoffe[w].offen = true; ui.stoff = w; },
  kabelweg: i => { B().kabel.splice(+i, 1); geaendert(); },
  waehleAufgabe, satz, neufrage, neunein, neuja, speichern, kopieren, laden, setCode,
  offen: () => V.offen[S.niveau],
  nachweisHtml: nachweis, glossar, B,
  loese: () => C.loese(zustand()),
  aufgabenIn: () => aufgabenIn(S.schritt),
  titel: () => TITEL[key()],
  schritttext: () => t(X.schritt[key()]),
  pause: () => fertig[key()]() ? t(X.meldung.pause) : '',
  leitet: (k) => C.leitet(k, S.code),
  inhalt: (k) => C.inhalt(k, S.code),
};
}
