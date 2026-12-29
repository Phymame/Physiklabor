# Physiklabor

Virtuelle Physikversuche für die Gemeinschaftsschule als Web-App mit Vue 3 und Vite. Die App läuft vollständig im Browser, ohne Accounts und ohne fremde Dienste.

**Zur App: <https://phymame.github.io/Physiklabor/>**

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
| 7 | Schattengröße | `#schattengroesse` |
| 7 | Kern- und Halbschatten | `#kernschatten` |
| 7 | Lochkamera | `#lochkamera` |
| 7 | Reflexion am Spiegel | `#reflexion` |
| 7 | Mondphasen | `#mondphasen` |
| 7 | Sonnen- und Mondfinsternis | `#finsternisse` |
| 7 | Thermometer eichen | `#thermometer` |
| 7 | Eis erwärmen | `#eis-erwaermen` |
| 7 | Welcher Stoff leitet Wärme gut? | `#waermeleitung` |
| 7 | Was hält warm? | `#waermedaemmung` |
| 7 | Magnetfelder | `#magnetfelder` |
| 8 | Brechung | `#brechung` |
| 8 | Totalreflexion | `#totalreflexion` |
| 8 | Brennweite bestimmen | `#brennweite` |
| 8 | Bilder mit der Sammellinse | `#sammellinse` |
| 8 | Auge und Sehfehler | `#auge` |
| 8 | Magnetfeld eines Leiters | `#leiterfeld` |
| 8 | Wie wird ein Elektromagnet stärker? | `#elektromagnet` |
| 8 | Induktion | `#induktion` |
| 8 | Elektromotor | `#elektromotor` |
| 8 | Generator | `#generator` |
| 8 | Transformator | `#transformator` |
| 8 | Hochspannungsleitung | `#hochspannungsleitung` |
| 9 | Widerstand und Drahtlänge | `#drahtlaenge` |
| 9 | Kennlinie eines Widerstands | `#kennlinie-widerstand` |
| 9 | Kennlinie einer Glühlampe | `#kennlinie-lampe` |
| 9 | Einfluss von Dicke und Material | `#drahtdicke` |
| 9 | Reihenschaltung messen | `#reihenschaltung` |
| 9 | Parallelschaltung messen | `#parallelschaltung` |
| 9 | Leistung messen | `#leistung` |
| 9 | Stromkosten im Haushalt | `#stromkosten` |
| 9 | Solarzelle | `#solarzelle` |
| 9 | Windrad | `#windrad` |
| 10 | Strahlung und Abstand | `#strahlung-abstand` |
| 10 | Abschirmung | `#abschirmung` |
| 10 | Halbwertszeit | `#halbwertszeit` |
| 10 | Gleichförmige Bewegung | `#gleichfoermig` |
| 10 | Beschleunigte Bewegung | `#beschleunigung` |
| 10 | Reaktions-, Brems- und Anhalteweg | `#anhalteweg` |
| 10 | Hebel | `#hebel` |
| 10 | Flaschenzug | `#flaschenzug` |
| 10 | Schiefe Ebene | `#schiefe-ebene` |

Jeder Versuch hat zwei Modi: **Simulation** und **Echter Versuch**. Der echte Versuch zeigt Material, Sicherheit, Aufbau, Arbeitsblatt und eine Seite für die Lehrkraft, alles druckbar. Er hat eine eigene Adresse mit dem Zusatz `/real`, zum Beispiel `#einfach/real`. In Klasse 7 trägt die Gruppe ihre Beobachtungen im Protokoll ein und speichert einen Nachweis. In Klasse 9 trägt sie ihre Messwerte ein, berechnet den Widerstand, zeichnet das Diagramm und deutet das Ergebnis. Das Arbeitsblatt lässt sich in der App ausfüllen oder leer drucken und zeigt dieselben Einträge wie das Protokoll. Die Seite für die Lehrkraft druckt alle Zettel auf einmal, mit frei wählbarer Anzahl je Niveau. Simulation und echter Versuch haben getrennte Speicherstände und Dateien.

„Nachweis als PDF speichern“ macht aus der Simulation und aus dem echten Versuch eine Zusammenfassung für die digitale Mappe, die an die Lehrkraft weitergegeben werden kann. Das PDF entsteht im Browser (`src/lib/nachweis/pdf.js`) aus der Seite `src/components/MappenBlatt.vue`; die Merksätze stehen in `src/lib/nachweis/mappe.js`. „Stand speichern“ in den Einstellungen erzeugt eine HTML-Datei, die sich wieder laden lässt.

Maßstab für neue Versuche: eine Forscherfrage, ein Aufbau, eine Messreihe oder Beobachtung, ein kurzer Nachweis. Ziel ist eine Einzelstunde.

## Veröffentlichung

Jede Änderung an `main` wird automatisch getestet, gebaut und auf GitHub Pages veröffentlicht (`.github/workflows/pages.yml`).

Die Datenschutzhinweise stehen unter `#datenschutz` (`src/components/Datenschutz.vue`), Name und Kontakt dafür in `src/betreiber.js`. Wer die App selbst veröffentlicht, passt beides an. Das gilt auch, wenn sich Hosting oder Speicherung ändern.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/versuche.js` | Liste aller Versuche für das Menü |
| `src/core/` | Berechnung, Prüfregeln, Texte, Kabelwege und 3D-Tisch, ohne Vue |
| `src/composables/` | Ablauf: `useVersuchsstand` (gemeinsam: sichern, speichern, laden), `useAbschnitte` (Aufgaben eines Schritts und der eine Hauptknopf), `useStromkreis`, `useKennlinie` (alle Messversuche), `useAuswertung` (zeichnen, rechnen, deuten, in beiden Modi), `useProtokoll` und `useMessprotokoll` (echter Versuch) |
| `src/baukasten/` | Baukasten: ein Versuch je Ordner in `versuche/`, siehe `docs/baukasten.md` |
| `src/lib/` | Hilfen ohne Oberfläche, je Versuchsart: `stand` (leerer und geladener Stand), `pruefstand` (was ist erledigt?), `konstanten`, `bilder` |
| `src/lib/messarten.js` | Was die Messversuche unterscheidet: Größen, Achsen, Messbereiche, Ziele der Messreihe, Grenzen für echte Geräte |
| `src/lib/unterlagen/` | Echter Versuch: Material, Sicherheit, Bauschritte und Hinweise für die Lehrkraft (`texte.js`), Mengen je Gruppe und Klasse (`material.js`) |
| `src/lib/protokoll/` | Echter Versuch: Felder und erwartete Werte (`aufgaben.js`), Stand, Prüfung auf Auffälligkeiten. Kennlinien: `messstand.js` (Grenzen und Annahmen zu den Geräten) und `messpruefstand.js` |
| `src/components/` | Gemeinsame Bausteine, dazu `menue/`, `stromkreis/`, `kennlinie/`, `draht/`, `unterlagen/` und `protokoll/` |
| `public/lib/` | three.js r128 (MIT) und Schrift Atkinson Hyperlegible Next (OFL) |
| `src/assets/` | `tokens.css` (Design System: Farben, Schrift, Maße) und `style.css` |
| `test/` | Logik- und Browsertests |

Jede Versuchsart hat in `src/components/<art>/index.js` ein Verzeichnis ihrer Bausteine: Ablauf, Schaltplan und eine Komponente je Schritt. Alle Komponenten eines Versuchs bekommen Stand und Aktionen mit `inject('labor')`.

- Angaben für einen neuen Versuch sammeln: [Checkliste für Lehrkräfte](docs/checkliste-neuer-versuch.md).
- **Neuer Versuch, der normale Weg:** Ordner im Baukasten anlegen, siehe [docs/baukasten.md](docs/baukasten.md). Die folgenden Wege gelten nur für die ersten acht Versuche.
- Weiterer Stromkreis-Versuch: Schritte und Texte in `src/core/stromkreis-texte.js` ergänzen, Versuch in `src/versuche.js` eintragen, Unterlagen in `src/lib/unterlagen/texte.js` anlegen.
- Weiterer Messversuch: Messart in `src/lib/messarten.js` beschreiben, Texte wie in `src/core/draht-texte.js` anlegen, eigene Bausteine wie in `src/components/draht/`.
- Neue Versuchsart: eigenen Ordner mit `index.js` anlegen und in `VersuchLayout.vue` eintragen.

Alle Texte liegen als Paar vor: Standardsprache und einfache Sprache.

## Design System

Farben, Schriftgrößen und Radien stehen als Variablen in `src/assets/tokens.css`, jeweils für hell und dunkel. Komponenten nutzen nur diese Namen.

- **Orange:** `--knopf` für den Hauptknopf (weiße Schrift), `--akzent` für Text und Linien, `--hell` für Ausgewähltes.
- **Schrift:** 400 für Text, 500 für Beschriftungen, 600 nur für Überschriften und den Hauptknopf. Links sind nicht unterstrichen.
- **Knöpfe:** `haupt` höchstens einmal je Ansicht, sonst Standard, `still` oder `icon` (immer mit `aria-label`). Icons stehen in `src/components/Icon.vue`.
- **Unter dem Tisch:** Material holen (gestrichelt mit Plus, auf dem Tisch mit Haken) und Geräte bedienen (Kippschalter mit Stellung als Text) sehen verschieden aus. Der Kippschalter hängt direkt an seinem Material (`GeraeteKnopf.vue`).
- **Rückmeldungen:** nie nur über Farbe, immer mit Icon und Text (`Meldung.vue`).
- **Übersicht:** erst die Klasse (`#start`), dann ihre Versuche (`#klasse-7`). Jede Karte startet mit zwei Knöpfen: Simulation (`#einfach`) oder echter Versuch (`#einfach/real`).
- **Versuchsseite:** App Bar mit Fortschritt, Tisch links, Aufgabe rechts. Das Niveau fragt ein Dialog beim Öffnen der App ab (`NiveauDialog.vue`), es gilt für die ganze Sitzung (`useNiveau.js`) und lässt sich am Zahnrad ändern. Einstellungen klappen unter dem Zahnrad auf (`ZahnradKarte.vue`), Wörter liegen als Karte auf dem Tisch (`TischKarte.vue`). „Rückgängig“ oben rechts auf dem Tisch nimmt die letzte Aktion im Schritt zurück (`useVerlauf.js`). Bis 860 px Breite steht alles untereinander.
- **Echter Versuch:** gleicher Aufbau. Tabs links (auf dem Handy unten), Schaltplan statt Tisch, Anleitung rechts, Einstellungen am Zahnrad, Drucken unten rechts.

## Tests

`npm test` prüft Physik, Prüfregeln, Kabelwege und Unterlagen. `npm run test:e2e` baut die App und spielt alle Versuche im Browser durch (braucht Playwright, einmalig `npx playwright install chromium`). Einzelne Läufe: siehe Kopfzeile der Dateien in `test/`.

## Lizenz

[MIT](LICENSE). Mitgeliefert werden three.js (MIT) und die Schrift Atkinson Hyperlegible Next (SIL Open Font License), Lizenztexte in `public/lib/`.
