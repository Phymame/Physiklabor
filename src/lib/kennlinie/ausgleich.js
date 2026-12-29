// Ausgleichslinien durch die Messwerte. Ergebnis: Funktion I(U) in mA oder null
const summe = (liste, f) => liste.reduce((s, x) => s + f(x), 0);

// Gerade durch den Ursprung für den Widerstand
export function ausgleichsgerade(werte) {
  const steigung = summe(werte, w => w.U * w.I) / summe(werte, w => w.U ** 2);
  return U => steigung * U;
}

// Potenzfunktion I = k · U^n für die Glühlampe (Gerade durch die logarithmierten Werte)
export function ausgleichskurve(werte) {
  const punkte = werte.filter(w => w.U > 0.5 && w.I > 0).map(w => [Math.log(w.U), Math.log(w.I)]);
  if (punkte.length < 2) return null;
  const mx = summe(punkte, p => p[0]) / punkte.length;
  const my = summe(punkte, p => p[1]) / punkte.length;
  const n = summe(punkte, ([x, y]) => (x - mx) * (y - my)) / summe(punkte, ([x]) => (x - mx) ** 2);
  const k = Math.exp(my - n * mx);
  return U => k * U ** n;
}
