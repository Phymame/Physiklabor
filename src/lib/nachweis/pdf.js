// Macht aus der Zusammenfassung (MappenBlatt.vue) ein PDF im Format A4. Alles läuft im Browser, nichts wird verschickt.
// Gelesen werden die Bausteine der Seite: h3, h4, p, b, ul.krit, table, svg, img, div.paar (nebeneinander), div.merke (Kasten), div.zusammen (ohne Seitenwechsel).
import { jsPDF } from 'jspdf';
import normal from '../../assets/pdf/atkinson-normal.ttf?inline';
import fett from '../../assets/pdf/atkinson-fett.ttf?inline';
import zusatz from '../../assets/pdf/noto-zusatz.ttf?inline';

const SEITE = { b: 210, h: 297, rand: 18, unten: 20 }; // mm
const BREITE = SEITE.b - 2 * SEITE.rand;
const ENDE = SEITE.h - SEITE.unten;
const PT = 0.3528; // mm je Punkt
const SCHARF = 2.5; // Bildpunkte je Einheit einer Zeichnung
const TINTE = [20, 26, 46], GRUEN = [11, 110, 79], GRAU = [90, 98, 112];

const schriften = [normal, fett, zusatz].map(adresse => adresse.slice(adresse.indexOf(',') + 1)); // base64, im Paket enthalten

/** Zum Beispiel Physik_Widerstand-und-Drahtlaenge_AB.pdf */
export function dateiname(titel, kuerzel) {
  const UMLAUT = { ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue', ß: 'ss' };
  const sauber = text => text.replace(/[äöüÄÖÜß]/g, u => UMLAUT[u]).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${['Physik', sauber(titel), sauber(kuerzel || '')].filter(Boolean).join('_')}.pdf`;
}

async function alsBild(quelle) {
  const bild = new Image();
  bild.src = quelle;
  await bild.decode();
  return bild;
}

// Zeichnung als Bild. Die Schriften kommen mit in die Zeichnung, sonst nähme der Browser eine andere.
async function rastere(svg) {
  const [n, f, z] = schriften;
  const [, , b, h] = svg.getAttribute('viewBox').split(' ').map(Number);
  const kopie = svg.cloneNode(true);
  kopie.setAttribute('width', b);
  kopie.setAttribute('height', h);
  const stil = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  const face = (daten, gewicht, bereich = '') => `@font-face{font-family:"Atkinson Hyperlegible Next";font-weight:${gewicht};src:url(data:font/ttf;base64,${daten})${bereich}}`;
  stil.textContent = face(n, 400) + face(f, 700) + face(z, '400 700', ';unicode-range:U+370-52F,U+2100-22FF');
  kopie.prepend(stil);
  const bild = await alsBild(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(kopie))}`);
  const flaeche = document.createElement('canvas');
  Object.assign(flaeche, { width: b * SCHARF, height: h * SCHARF });
  const k = flaeche.getContext('2d');
  k.fillStyle = '#fff';
  k.fillRect(0, 0, flaeche.width, flaeche.height);
  k.drawImage(bild, 0, 0, flaeche.width, flaeche.height);
  return { ...beschneide(flaeche, k), art: 'PNG' };
}

// Schneidet den leeren Rand einer Zeichnung ab
function beschneide(flaeche, k) {
  const { width: b, height: h } = flaeche, { data } = k.getImageData(0, 0, b, h);
  let links = b, rechts = 0, oben = h, unten = 0;
  for (let i = 0; i < b * h; i++) {
    if (data[4 * i] > 245 && data[4 * i + 1] > 245 && data[4 * i + 2] > 245) continue;
    const x = i % b, y = Math.floor(i / b);
    links = Math.min(links, x); rechts = Math.max(rechts, x); oben = Math.min(oben, y); unten = Math.max(unten, y);
  }
  if (rechts <= links) return { daten: flaeche, b: b / SCHARF, h: h / SCHARF };
  const teil = document.createElement('canvas'), breit = rechts - links + 5, hoch = unten - oben + 5;
  Object.assign(teil, { width: breit, height: hoch });
  const t = teil.getContext('2d');
  t.fillStyle = '#fff';
  t.fillRect(0, 0, breit, hoch);
  t.drawImage(flaeche, 2 - links, 2 - oben);
  return { daten: teil, b: breit / SCHARF, h: hoch / SCHARF };
}

export async function erstellePdf(wurzel, { titel, kuerzel }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  ['normal', 'fett', 'zusatz'].forEach((name, i) => {
    doc.addFileToVFS(`${name}.ttf`, schriften[i]);
    doc.addFont(`${name}.ttf`, name, 'normal');
  });
  doc.setLanguage('de-DE');
  doc.setProperties({ title: `${titel}${kuerzel ? ` – ${kuerzel}` : ''}`, subject: 'Versuchsnachweis Physik', creator: 'Physiklabor' });

  const vorrat = {};
  for (const name of ['normal', 'fett', 'zusatz']) vorrat[name] = doc.getFont(name, 'normal') && (doc.setFont(name, 'normal'), doc.getFont().metadata.cmap.unicode.codeMap);
  const kann = (name, zeichen) => !!vorrat[name][zeichen.codePointAt(0)];

  const bilder = new Map();
  for (const svg of wurzel.querySelectorAll('svg')) bilder.set(svg, await rastere(svg));
  for (const img of wurzel.querySelectorAll('img')) {
    const bild = await alsBild(img.src);
    bilder.set(img, { daten: img.src, art: 'JPEG', b: bild.naturalWidth, h: bild.naturalHeight });
  }

  // ---------- Schreibstelle ----------
  let y = SEITE.rand;
  let probe = 0; // größer 0: nur ausmessen, nicht zeichnen
  let fest = 0; // größer 0: gehört zusammen, kein Seitenwechsel
  function platz(hoehe) {
    if (probe || fest || y + hoehe <= ENDE || y <= SEITE.rand) return;
    doc.addPage();
    y = SEITE.rand;
  }
  function messe(tun) {
    const vorher = y;
    probe++;
    tun();
    probe--;
    const hoehe = y - vorher;
    y = vorher;
    return hoehe;
  }

  // ---------- Text ----------
  // Zerlegt in Stücke gleicher Schrift. Zeichen, die Atkinson nicht hat (Ω, ℓ, Kyrillisch), kommen aus der Zusatzschrift.
  const stuecke = (text, dick) => {
    const aus = [];
    for (const z of text) {
      const schrift = kann(dick ? 'fett' : 'normal', z) ? (dick ? 'fett' : 'normal') : 'zusatz';
      if (aus.at(-1)?.schrift === schrift) aus.at(-1).text += z;
      else aus.push({ schrift, text: z });
    }
    return aus;
  };
  const breite = teile => teile.reduce((summe, { schrift, text }) => { doc.setFont(schrift, 'normal'); return summe + doc.getTextWidth(text); }, 0);

  // Wörter eines Elements: { text, dick } oder 'umbruch'
  function woerter(element, behalteZeilen) {
    const aus = [];
    (function geh(knoten, dick) {
      if (knoten.nodeType === 3) {
        const zeilen = behalteZeilen ? knoten.data.split('\n') : [knoten.data];
        zeilen.forEach((zeile, i) => {
          if (i) aus.push('umbruch');
          for (const teil of zeile.split(/(\s+)/)) if (teil) aus.push(/^\s+$/.test(teil) ? ' ' : { text: teil, dick });
        });
      } else if (knoten.nodeType === 1) for (const kind of knoten.childNodes) geh(kind, dick || /^(B|TH|H3|H4)$/.test(knoten.tagName));
    })(element, false);
    return aus;
  }
  function zeilenAus(teile, max) {
    const zeilen = [[]];
    let x = 0, luecke = false;
    const leer = breite([{ schrift: 'normal', text: ' ' }]);
    for (const w of teile) {
      if (w === 'umbruch') { zeilen.push([]); x = 0; luecke = false; continue; }
      if (w === ' ') { luecke = x > 0; continue; }
      let rest = w.text;
      while (rest) {
        let teil = rest;

        // Ein Wort, das allein zu lang für die Zeile ist, wird geteilt.
        while ([...teil].length > 1 && breite(stuecke(teil, w.dick)) > max) teil = [...teil].slice(0, -1).join('');
        const s = stuecke(teil, w.dick), b = breite(s);
        if (x && x + (luecke ? leer : 0) + b > max) { zeilen.push([]); x = 0; luecke = false; }
        if (luecke) x += leer;
        zeilen.at(-1).push({ x, s });
        x += b;
        luecke = false;
        rest = rest.slice(teil.length);
      }
    }
    return zeilen;
  }
  // Schriften ohne passende Zeichen (zum Beispiel Arabisch, Emojis) zeichnet der Browser selbst als Bild.
  function alsZeichnung(text, x, max, groesse) {
    const f = 12, flaeche = document.createElement('canvas'), k = flaeche.getContext('2d'); // Bildpunkte je mm
    const schrift = `${groesse * PT * f}px "Atkinson Hyperlegible Next",sans-serif`, zeile = groesse * PT * 1.5;
    k.font = schrift;
    const zeilen = [];
    for (const absatz of text.split('\n')) {
      let bisher = '';
      for (const wort of absatz.split(/\s+/)) {
        if (bisher && k.measureText(`${bisher} ${wort}`).width > max * f) { zeilen.push(bisher); bisher = wort; } else bisher = bisher ? `${bisher} ${wort}` : wort;
      }
      zeilen.push(bisher);
    }
    for (const inhalt of zeilen) {
      platz(zeile);
      if (!probe && inhalt) {
        const nachLinks = /[\u0590-\u08ff]/.test(inhalt);
        Object.assign(flaeche, { width: Math.ceil(max * f), height: Math.ceil(zeile * f) });
        k.fillStyle = '#fff'; k.fillRect(0, 0, flaeche.width, flaeche.height);
        k.fillStyle = '#141a2e'; k.font = schrift; k.textBaseline = 'middle'; k.direction = nachLinks ? 'rtl' : 'ltr'; k.textAlign = 'start';
        k.fillText(inhalt, nachLinks ? flaeche.width : 0, flaeche.height / 2, flaeche.width);
        doc.addImage(flaeche, 'PNG', x, y, max, zeile, undefined, 'FAST');
      }
      y += zeile;
    }
  }
  function absatz(element, x, max, { groesse = 10.5, farbe = TINTE, nach = 1.8, zeilen: behalte = element.classList?.contains('text') } = {}) {
    const text = element.textContent;
    if ([...text].some(z => !/\s/.test(z) && !kann('normal', z) && !kann('zusatz', z))) {
      alsZeichnung(behalte ? text : text.replace(/\s+/g, ' ').trim(), x, max, groesse);
      y += nach;
      return;
    }
    doc.setFontSize(groesse);
    const hoehe = groesse * PT * 1.42;
    for (const zeile of zeilenAus(woerter(element, behalte), max)) {
      platz(hoehe);
      if (!probe) {
        doc.setFontSize(groesse);
        doc.setTextColor(...farbe);
        for (const { x: dx, s } of zeile) {
          let ort = x + dx;
          for (const { schrift, text: stueck } of s) { doc.setFont(schrift, 'normal'); doc.text(stueck, ort, y + groesse * PT * 1.02); ort += doc.getTextWidth(stueck); }
        }
      }
      y += hoehe;
    }
    y += nach;
  }

  // ---------- Bausteine ----------
  function bildblock(element, x, max) {
    const { daten: inhalt, art, b, h } = bilder.get(element);
    const groesste = art === 'JPEG' ? 76 : (element.closest('.paar') ? 0.16 : 0.2) * h; // mm je Einheit, damit die Schrift in allen Zeichnungen gleich groß ist
    const breit = Math.min(max, groesste * b / h), hoch = breit * h / b;
    platz(hoch);
    if (!probe) doc.addImage(inhalt, art, x, y, breit, hoch, undefined, 'FAST');
    y += hoch + 2;
  }
  function tabelle(element, x, max) {
    const reihen = [...element.rows].map(r => [...r.cells]), spalten = reihen[0].length, innen = 1.6;
    doc.setFontSize(10);
    const wunsch = Array.from({ length: spalten }, (_, i) => Math.max(...reihen.map(r => breite(stuecke(r[i].textContent.trim(), r[i].tagName === 'TH')))) + 2 * innen + 4);
    // Zu breit: Jede Spalte behält Platz für ihr längstes Wort, der Rest wird nach Bedarf verteilt.
    const wort = Array.from({ length: spalten }, (_, i) => Math.max(...reihen.flatMap(r => r[i].textContent.trim().split(/\s+/).map(w => breite(stuecke(w, r[i].tagName === 'TH'))))) + 2 * innen + 0.5);
    const summe = wunsch.reduce((a, b) => a + b, 0), mindest = wort.reduce((a, b) => a + b, 0);
    const anteil = mindest < max ? (max - mindest) / (summe - mindest) : 0;
    const weiten = summe <= max ? wunsch : wunsch.map((w, i) => (mindest < max ? wort[i] + (w - wort[i]) * anteil : w * max / summe));
    const gesamt = weiten.reduce((a, b) => a + b, 0);
    const reihe = zellen => {
      const oben = y, kopf = zellen[0].tagName === 'TH';
      const male = () => {
        let dx = x, unten = oben;
        zellen.forEach((zelle, i) => { y = oben + 1; absatz(zelle, dx + innen, weiten[i] - 2 * innen, { groesse: 10, nach: 0.6 }); unten = Math.max(unten, y); dx += weiten[i]; });
        y = unten;
      };
      const hoch = messe(male);
      if (!probe) {
        if (kopf) { doc.setFillColor(236, 240, 247); doc.rect(x, oben, gesamt, hoch, 'F'); }
        doc.setDrawColor(190, 197, 208); doc.setLineWidth(0.2); doc.line(x, oben + hoch, x + gesamt, oben + hoch);
      }
      male();
    };
    const mitKopf = element.tHead ? reihen[0] : null;
    for (const [i, zellen] of reihen.entries()) {
      const hoch = messe(() => reihe(zellen)), seite = doc.getNumberOfPages();
      platz(hoch);
      if (doc.getNumberOfPages() !== seite && mitKopf && i) { fest++; reihe(mitKopf); fest--; }
      fest++;
      reihe(zellen);
      fest--;
    }
    y += 3;
  }
  function paar(element, x, max) {
    const kinder = [...element.children], luecke = 8, b = (max - luecke) / 2;
    for (let i = 0; i < kinder.length; i += 2) {
      const male = () => {
        const oben = y;
        let unten = y;
        [kinder[i], kinder[i + 1]].forEach((kind, spalte) => { if (!kind) return; y = oben; baustein(kind, x + spalte * (b + luecke), b); unten = Math.max(unten, y); });
        y = unten;
      };
      platz(messe(male));
      fest++;
      male();
      fest--;
    }
  }
  function kasten(element, x, max) {
    const inhalt = () => { y += 3; for (const kind of element.children) absatz(kind, x + 4, max - 8, { groesse: 11, nach: 0 }); y += 3; };
    y += 1;
    const hoch = messe(inhalt);
    platz(hoch);
    if (!probe) { doc.setFillColor(232, 245, 239); doc.setDrawColor(...GRUEN); doc.setLineWidth(0.5); doc.roundedRect(x, y, max, hoch, 2, 2, 'FD'); }
    fest++;
    inhalt();
    fest--;
    y += 3;
  }
  function baustein(element, x, max) {
    const { tagName: art, classList } = element;
    if (bilder.has(element)) return bildblock(element, x, max);
    if (art === 'H3') return absatz(element, x, max, { groesse: 19, nach: 1 });
    if (art === 'H4') {
      const folgt = element.nextElementSibling, kurz = folgt && (folgt.tagName === 'TABLE' ? 24 : Math.min(messe(() => baustein(folgt, x, max)), 90));
      y += 2.5;
      platz(9 + (kurz || 0));
      return absatz(element, x, max, { groesse: 12.5, nach: 0.6 });
    }
    if (art === 'P') return absatz(element, x, max);
    if (art === 'TABLE') return tabelle(element, x, max);
    if (art === 'UL') {
      for (const li of element.children) absatz(li, x, max, { groesse: 9.5, farbe: li.classList.contains('ja') ? TINTE : GRAU, nach: 0.4 });
      return undefined;
    }
    if (classList.contains('paar')) return paar(element, x, max);
    if (classList.contains('zusammen')) { // nicht auf zwei Seiten verteilen
      const alle = () => { for (const kind of element.children) baustein(kind, x, max); };
      fest++;
      const hoch = messe(alle);
      fest--;
      platz(hoch);
      if (hoch > ENDE - SEITE.rand) return alle();
      fest++;
      alle();
      fest--;
      return undefined;
    }
    if (classList.contains('merke')) return kasten(element, x, max);
    for (const kind of element.children) baustein(kind, x, max);
    return undefined;
  }

  for (const kind of wurzel.children) baustein(kind, SEITE.rand, BREITE);

  const seiten = doc.getNumberOfPages();
  const zeile = document.createElement('p');
  for (let i = 1; i <= seiten; i++) {
    doc.setPage(i);
    y = SEITE.h - 13;
    fest = 1;
    zeile.textContent = [titel, kuerzel, `Seite ${i} von ${seiten}`].filter(Boolean).join(' · ');
    absatz(zeile, SEITE.rand, BREITE, { groesse: 8.5, farbe: GRAU });
  }
  return doc.output('blob');
}
