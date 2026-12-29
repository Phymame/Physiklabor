# Physiklabor

# Physiklabor

Virtuelle Physikversuche für die Gemeinschaftsschule als Vue 3/Vite-Web-App. Die App läuft vollständig im Browser, ohne Accounts oder fremde Dienste.

```bash
npm install
npm run dev
npm run build
```

| Klasse | Versuch | Adresse |
|---|---|---|
| 7 | Stromkreise: Leiter und Isolatoren, Reihe, Parallel | `#stromkreis` |
| 7 | Zwei Schalter: UND, ODER, Wechselschaltung | `#schalter` |
| 9 | U-I-Kennlinie | `#kennlinie` |

| Ordner | Inhalt |
|---|---|
| `src/core/` | Versuchslogik, Berechnungen, Texte, Kabelwege und 3D-Szene |
| `src/assets/` | Styles und lokale Schriftdateien |
| `public/lib/` | three.js r128 (MIT) und Atkinson Hyperlegible |
| `test/` | Physik-, Kabelweg- und Browsertests |

Neue Versuche werden in `src/versuche.js` in der Liste `VERSUCHE` eingetragen.

## Tests

`npm test` prüft Physik, Prüfregeln und Kabelwege. `npm run test:e2e` sowie die weiteren Node-Skripte in `test/` spielen die Versuche im Browser durch und benötigen Playwright.
