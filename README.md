# Physiklabor

Virtuelle Physikversuche für die Gemeinschaftsschule. Web-App ohne Accounts, ohne Server und ohne fremde Dienste. Zum Starten den Ordner auf einen Webserver legen, `index.html` öffnen.

| Klasse | Versuch | Direkter Link | Dateien |
|---|---|---|---|
| 7 | Einfacher Stromkreis | `index.html#einfach` | `stromkreis*.js` |
| 7 | Leiter und Isolatoren | `index.html#leiter` | `stromkreis*.js` |
| 7 | Reihen- und Parallelschaltung | `index.html#lampen` | `stromkreis*.js` |
| 7 | UND- und ODER-Schaltung | `index.html#undoder` | `stromkreis*.js` |
| 7 | Wechselschaltung (Zusatz) | `index.html#wechselschaltung` | `stromkreis*.js` |
| 9 | Kennlinie eines Widerstands | `index.html#kennlinie-widerstand` | `kennlinie*.js`, `physik.js` |
| 9 | Kennlinie einer Glühlampe | `index.html#kennlinie-lampe` | `kennlinie*.js`, `physik.js` |

Maßstab für neue Versuche: eine Forscherfrage, ein Aufbau, eine Messreihe oder Beobachtung, ein kurzer Nachweis. Ziel ist eine Einzelstunde.

- `menue.js`: Startmenü nach Klassenstufen, Seitengerüst, Wechsel zwischen den Versuchen. Neue Versuche kommen dort in die Liste `VERSUCHE`.
- `…-physik.js` / `physik.js`: Berechnung und Prüfregeln, `…-texte.js`: Texte, übrige: Ablauf
- `szene.js`: 3D-Tisch mit Gerätetypen als Baukasten
- `kabelweg.js`: Kabelwege um die Geräte herum, für 3D und Schaltplan
- `style.css`, `lib/`: Gestaltung, three.js r128 (MIT), Schrift Atkinson Hyperlegible

Alle Texte liegen als Paar vor: Standardsprache und einfache Sprache.

## Tests

`node --test test/*.test.js` prüft Physik, Prüfregeln und Kabelwege. `node test/menue.js`, `node test/ablauf.js R` und `L`, `node test/niveaus.js R` und `L` und `node test/stromkreis-ablauf.js` spielen die Versuche im Browser durch (brauchen Playwright).
