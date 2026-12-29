# Baukasten: ein neuer Versuch als Ordner

Jeder Versuch aus dem Baukasten ist ein Ordner `src/baukasten/versuche/<id>/` mit zwei Dateien. Menü, Schritte, Prüfung, Speichern, PDF-Nachweis, echter Versuch, Arbeitsblatt und Druck entstehen daraus von selbst.

- `kopf.js`: Eintrag im Menü (`id, nr, klasse, thema, titel, text, bild, schritte`). `text` unter 90 Zeichen. `bild`: SVG-Pfade für die Fläche 320 × 130 (Umriss kommt von selbst: `stroke #1e2229`, `fill none`). `schritte`: 6 mit `auswerten`, sonst 5.
- `index.js`: die Beschreibung des Versuchs.

Vorbilder: `gleichfoermig` (Messreihe mit Ablauf, Diagramm, Rechnung), `schattengroesse` (Messreihe mit Schieber und Ziehen in 3D), `kernschatten` (Beobachten in Fällen).

## Grundsätze

- Eine Forscherfrage, ein Aufbau, eine Messreihe oder Beobachtung, eine Einzelstunde.
- Jeder Text ist ein Paar `[Standard, einfache Sprache]`. Einfache Sprache: kurze Hauptsätze, häufige Wörter, keine Nebensätze mit „dass“ oder „sodass“, kein Konjunktiv, Fachwörter ins `glossar`. Beide Fassungen sagen dasselbe. Schülerinnen und Schüler werden mit „du“ angesprochen, im echten Versuch mit „ihr“. Durchgehend deutsch, Dezimalkomma, Einheiten mit Leerzeichen, „–“ nur für Werte, keine Gedankenstriche im Satz.
- Fragen sind eindeutig: genau eine Antwort ist richtig, falsche Antworten sind typische Fehlvorstellungen. Der Tipp `t` verrät die Lösung nicht.
- Die Forscherfrage und die Hilfen verraten das Ergebnis nicht. Auch `status` und Anzeigen nennen es nicht: Die App zeigt nur, was man wirklich sehen oder ablesen kann.
- 3D-Modelle sehen aus wie die echten Dinge, nicht wie Quader. Kabel laufen außen um Geräte herum und enden an Buchsen, nichts durchdringt sich, nichts schwebt. Alles Wichtige ist im Startblick ganz zu sehen (Fläche etwa 520 × 440 und auf dem Handy 390 × 300) und verdeckt sich nicht. Die Bewegung passt zur Rechnung.
- Rechenmodelle sind physikalisch richtig, Vereinfachungen stehen als Kommentar am Anfang der Datei und bei `lehrkraft.vorbereitung` oder `erwartung`.
- Sicherheit ist ein Entwurf für die Lehrkraft: konkrete Hinweise zu Strom, Hitze, Glas, Licht, Sturz. Netzspannung, Hochspannung und radioaktive Stoffe nie als Schülerversuch: `echt.vorfuehrung`.

## Beschreibung in index.js

`export default { … }` mit:

- `titel` (gleich wie in kopf.js), `frage: [,]`
- `vermutung: { frage: [,], antworten: [[key, [,]], …] }`
- `aufbau: { plaetze: [{ id, name: [,] }], teile: [{ id, name: [,], ab? }], loesung: { platz: teil | [teile] }, fehler?: plaetze => [,] | null }`. Zwei bis vier Plätze. `teile` steht nicht in der Reihenfolge der Plätze. `ab: 2` oder `3`: Ablenker, die erst ab diesem Niveau auftauchen.
- `regler: [{ id, name, einheit, min, max, schritt, start, ab?, laufend? } | { id, name, wahl: [[wert, [,]]], start, ab? }]`. `start` liegt auf einer Stufe und ist nicht schon die Lösung. `laufend: true`: Das Verstellen setzt den Ablauf nicht zurück.
- `parameter(zufall) → p`: Werte, die vom Startcode abhängen, mit `zufall(min, max, schritt)`.
- `rechne(e, p, zeit) → r`: die Physik. `e`: Reglerwerte.
- `lauf?: { ende(e, p) in Sekunden, tempo, knopf: [,], jederzeit }`: Versuche mit Zeitablauf. `tempo`: Sekunden im Versuch je echter Sekunde, der Ablauf soll 2 bis 12 echte Sekunden dauern. `jederzeit: true`: Man darf auch während des Ablaufs messen, sonst erst am Ende.
- Entweder `messen` oder `beobachten`:
  - `messen: { x, groessen, mindest, spanne?, gleich?, gleichText?, vorschlag?, ziele?, messbar?, anzeigen?, probe }`
    - `groessen: [{ id, name: [,], kopf: 'U in V', stellen, aus, toleranz, wert?, berechne?, grenzen? }]`. `aus`: `regler` (id gleich Regler-id), `ablesen` (Kind tippt ein; Sollwert `r[id]` oder `wert(r, z)`), `zeit`, `rechnen` (`berechne(w)`). `toleranz`: Zahl oder `{ abs, rel }`, passend zur Ablesegenauigkeit. `grenzen: [von, bis]` gelten beim echten Versuch.
    - `x`: die Größe, nach der verschiedene Werte gezählt werden. `mindest`: Zahl oder `{ 1: 4, 2: 5, 3: 6 }`. `spanne: [klein, groß]`. `gleich: [regler]`: muss in der Messreihe gleich bleiben (fairer Vergleich). `vorschlag: [Werte von x]` für Niveau 1. `ziele(werte) → [[erfüllt, [,]]]`. `messbar(z) → [,]`, falls gerade nicht gemessen werden kann (Zeiger am Anschlag), sonst nichts.
    - `probe: [{ regler: wert, … , zeit? }]`: mindestens so viele Einstellungen wie Niveau 3 verlangt. Damit spielt der Test den Versuch durch. Nur Regler, die auf jedem Niveau da sind.
  - `beobachten: { faelle: [{ id, name: [,], einstellung: { regler: wert }, ab? }], felder: [{ id, name: [,], wahl: [[wert, [,]]] }], soll(r, z) → { feld: wert }, sollEcht?(fall) → { feld: wert }, anzeigen? }`. `sollEcht` nur für Felder, die auch mit echten Geräten sicher so ausfallen.
  - `anzeigen(z) → [{ art, name: [,], … }]`: vergrößerte Anzeige neben der Aufgabe. `digital`/`uhr` (`wert, stellen, einheit`), `zeiger` (`wert, max, einheit`; 30 Teilstriche), `thermometer`/`lineal` (`wert, min, max, strich, zahl, einheit`), `bild` (`svg, flaeche: '0 0 600 160'`).
- `auswerten?: { diagramm?, rechnungen? }`
  - `diagramm: { x, y, rechts, oben, linie }`: Achsen `{ ende, schritt }` oder `werte => achse(groesster, titel)`. `linie`: `ursprung`, `gerade`, `kurve`, `keine` oder `werte => (x => y)`. Keine negativen Werte.
  - `rechnungen(werte) → [{ id, name: [,], ansatz, einheit, wert, toleranz, fallen: [[falscher Wert, [,]]], ab? }]`: ein bis drei Aufgaben, nur aus den Messwerten. `ansatz`: Paar oder `{ 1: [,], 2: [,], 3: [,] }`, auf Niveau 1 am meisten Hilfe. `fallen`: typische Rechenfehler, die nicht in der Toleranz des richtigen Werts liegen dürfen (sonst weglassen).
- `deuten: [{ id, f: [,], a: [[wert, [,]]], r, t: [,] }]`: zwei bis drei Fragen. Die richtige Antwort steht nicht immer an derselben Stelle.
- `offen: { 1: [[,], [Satzanfänge]], 2: [[,], []], 3: [[,], []] }`
- `hilfen: { aufbauen: [[,]], messen | beobachten: [[,]], auswerten: [[,]] }`, vom kleinen Hinweis zum großen.
- `glossar: [[wort, [,], svg für 100 × 60]]`: zwei bis vier Wörter.
- `auftrag?: { messen | beobachten | zeichnen | rechnen | …: [,] }`: eigener Arbeitsauftrag statt des allgemeinen Satzes, zum Beispiel welche Größe im Diagramm wohin gehört.
- `status?(z) → [,]`: kurzer Hinweis in der Ansicht. `gefahr?(z) → [,]` oder nichts: Warnung.
- `mappe: { weg: [,], echt: [,], merke: [,] }`: Durchführung (Ich / Wir) und Merksatz für das PDF.
- `kamera?: { schraeg, oben, vorn: [Drehung, Neigung, Abstand], ziel: [x, y, z] }`
- `szene(k) → z => …`: 3D. `k` ist der Werkzeugkasten aus `buehne.js`: `teil(id)`, `platz(id, ort, { dreh, marke })`, `box, kugel, zylinder, ring, kabel, strahl, pfeil, tafel, schild, messgeraet, lineal, lampe, ziehbar, tisch, dunkel, mat, gruppe, T` (three.js). Modelle der Teile werden um den Ursprung gebaut, `k.teil(id)` steht dann an dem Platz, an dem das Teil steckt, auch wenn es dort falsch ist. Die zurückgegebene Funktion passt alles an den Zustand an. **Dort keine neuen Objekte erzeugen**, nur vorhandene verschieben oder zeigen.
- `plan(z) → SVG-Text` (`z.skizze`: Zeichnung im echten Versuch): 2D-Zeichnung 600 × 380 mit den Helfern aus `zeichnen.js`, genauso vollständig wie 3D (Alternative ohne 3D und für Papier). Leere Plätze als gestrichelter Kreis. Schrift mindestens 15.
- `echt?: { messen, beobachten, auswerten, vorfuehrung: [,], rechenauftrag: [,], plan() → SVG-Text }`: Was im echten Versuch anders ist als in der Simulation. Ohne Angabe gilt dasselbe. `messen: { gleich: [], mindest, groessen }` (nur Größen, die auch die Simulation hat). `plan`: eigene Zeichnung, wenn der echte Aufbau anders aussieht. `rechenauftrag`: Rechnung auf dem Papierblatt.
- `unterlagen: { material: [{ id, name, anzahl, hinweis?, klasse?: true }], sicherheit: [[,]], aufbauten: [{ titel?, auftrag: [,], schritte: [[,]] }], durchfuehrung: [[,]], fehler: [[[,], [,]]], lehrkraft: { vorbereitung: [], erwartung: [], typisch: [], tabelle?: { kopf: [], zeilen: [[]] } } }`. Üblicherweise ein Aufbau.

`z = { e, p, r, zeit, fertig, plaetze, aufgebaut, niveau }`. `r` ist `null`, bis der Aufbau stimmt.

## Prüfen

```bash
BAUKASTEN=meine-id node --test test/baukasten.test.js
```

```bash
node test/baukasten.js meine-id ordner-fuer-bilder
```

Der zweite Test spielt den Versuch auf allen drei Niveaus, auf dem Handy, in einfacher Sprache und als echten Versuch durch und macht Bilder. Die Bilder anschließend ansehen: Der Test merkt nicht, ob ein Modell schön oder richtig aussieht.
