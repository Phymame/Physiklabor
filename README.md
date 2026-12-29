# Physiklabor

Virtuelle Physikversuche für die Gemeinschaftsschule als Web-App mit Vue 3 und Vite. Die App läuft vollständig im Browser, ohne Accounts und ohne fremde Dienste.

```bash
npm install
npm run dev      # zum Entwickeln
npm run build    # fertige App im Ordner dist/, gehört auf einen Webserver
```

| Klasse | Versuch | Adresse |
|---|---|---|
| 7 | Einfacher Stromkreis | `#einfach` |
| 7 | Leiter und Isolatoren | `#leiter` |
| 7 | Reihen- und Parallelschaltung | `#lampen` |
| 7 | UND- und ODER-Schaltung | `#undoder` |
| 7 | Wechselschaltung (Zusatz) | `#wechselschaltung` |
| 9 | Kennlinie eines Widerstands | `#kennlinie-widerstand` |
| 9 | Kennlinie einer Glühlampe | `#kennlinie-lampe` |

Maßstab für neue Versuche: eine Forscherfrage, ein Aufbau, eine Messreihe oder Beobachtung, ein kurzer Nachweis. Ziel ist eine Einzelstunde.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/versuche.js` | Liste aller Versuche für das Menü |
| `src/core/` | Berechnung, Prüfregeln, Texte, Kabelwege und 3D-Tisch, ohne Vue |
| `src/composables/` | Ablauf: `useVersuchsstand` (gemeinsam: sichern, speichern, laden), `useStromkreis`, `useKennlinie` |
| `src/lib/` | Hilfen ohne Oberfläche, je Versuchsart: `stand` (leerer und geladener Stand), `pruefstand` (was ist erledigt?), `konstanten`, `bilder` |
| `src/components/` | Gemeinsame Bausteine, dazu `menue/`, `stromkreis/` und `kennlinie/` |
| `public/lib/` | three.js r128 (MIT) und Schrift Atkinson Hyperlegible |
| `test/` | Logik- und Browsertests |

Jede Versuchsart hat in `src/components/<art>/index.js` ein Verzeichnis ihrer Bausteine: Ablauf, Schaltplan und eine Komponente je Schritt. Alle Komponenten eines Versuchs bekommen Stand und Aktionen mit `inject('labor')`.

- Weiterer Stromkreis-Versuch: Schritte und Texte in `src/core/stromkreis-texte.js` ergänzen, Versuch in `src/versuche.js` eintragen.
- Neue Versuchsart: eigenen Ordner mit `index.js` anlegen und in `VersuchLayout.vue` eintragen.

Alle Texte liegen als Paar vor: Standardsprache und einfache Sprache.

## Tests

`npm test` prüft Physik, Prüfregeln und Kabelwege. `npm run test:e2e` baut die App und spielt alle Versuche im Browser durch (braucht Playwright, einmalig `npx playwright install chromium`). Einzelne Läufe: siehe Kopfzeile der Dateien in `test/`.
