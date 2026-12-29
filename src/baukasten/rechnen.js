// Gemeinsame Rechenhilfen für Versuche aus dem Baukasten. Ohne Vue und ohne Browser, läuft auch in den Node-Tests.

/** Zufall aus dem Startcode: derselbe Code liefert immer dieselben Zahlen. zufall(min, max, schritt) */
export function zufallAus(code) {
  let h = 2166136261;
  for (const z of String(code)) h = Math.imul(h ^ z.charCodeAt(0), 16777619);
  return (min = 0, max = 1, schritt = 0) => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9 | 0;
    let t = Math.imul(h ^ (h >>> 13), 3266489909);
    t = (t ^ (t >>> 16)) >>> 0;
    const wert = min + (max - min) * t / 4294967296;
    return schritt ? +(min + Math.round((wert - min) / schritt) * schritt).toFixed(6) : wert;
  };
}

/** Achse mit glatten Zahlen, die groesster noch zeigt */
export function achse(groesster, titel) {
  const max = Math.max(1e-6, groesster) * 1.04;
  const zehner = 10 ** Math.floor(Math.log10(max));
  const [ende, schritt] = [[1, 0.1], [1.2, 0.1], [1.5, 0.125], [2, 0.1], [2.5, 0.25], [3, 0.25], [4, 0.25], [5, 0.5], [6, 0.5], [8, 0.5], [10, 1]].find(([e]) => e * zehner >= max * 0.99999);
  return { ende: +(ende * zehner).toFixed(8), schritt: +(schritt * zehner).toFixed(8), titel };
}

const summe = (liste, f) => liste.reduce((s, x) => s + f(x), 0);
/** Linien durch Punkte [[x, y], …], Ergebnis: Funktion y(x) */
export const LINIEN = {
  ursprung(p) {
    const steigung = summe(p, ([x, y]) => x * y) / (summe(p, ([x]) => x * x) || 1);
    return x => steigung * x;
  },
  gerade(p) {
    const mx = summe(p, q => q[0]) / p.length, my = summe(p, q => q[1]) / p.length;
    const steigung = summe(p, ([x, y]) => (x - mx) * (y - my)) / (summe(p, ([x]) => (x - mx) ** 2) || 1);
    return x => my + steigung * (x - mx);
  },
  // glatte Kurve durch alle Punkte ohne Überschwingen, nur zwischen dem ersten und letzten Punkt
  kurve(punkte) {
    const p = punkte.filter(([x], i) => !i || x > punkte[i - 1][0]);
    if (p.length < 2) return () => NaN;
    const d = p.slice(1).map(([x, y], i) => (y - p[i][1]) / (x - p[i][0]));
    const m = p.map((_, i) => (i === 0 ? d[0] : i === d.length ? d[i - 1] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
    return x => {
      if (x < p[0][0] || x > p.at(-1)[0]) return NaN;
      const i = Math.max(0, Math.min(p.length - 2, p.findIndex(q => q[0] >= x) - 1)), b = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / b;
      return (1 + 2 * t) * (1 - t) ** 2 * p[i][1] + t * (1 - t) ** 2 * b * m[i] + t * t * (3 - 2 * t) * p[i + 1][1] + t * t * (t - 1) * b * m[i + 1];
    };
  },
};

export const erlaubt = (toleranz, wert) => (typeof toleranz === 'number' ? toleranz : Math.max(toleranz.abs || 0, (toleranz.rel || 0) * Math.abs(wert))) + 1e-9;
