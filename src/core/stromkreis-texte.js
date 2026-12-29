// Texte und Ablauf der Stromkreis-Versuche (Klasse 7). [Standard, einfache Sprache]
window.TEXTE7 = {
  // Ein Versuch = eine Frage, passend für eine Einzelstunde.
  // schritte: id (Text unten), art (Komponente, siehe src/components/stromkreis/index.js), a: Aufgabe am Tisch, f: Fragengruppe
  versuche: {
    einfach: {
      titel: 'Einfacher Stromkreis', woerter: ['kreis', 'kurz'],
      frage: ['Wie muss ein Stromkreis gebaut sein, damit die Lampe leuchtet?', 'Wann leuchtet die Lampe?'],
      schritte: [
        { id: 'sicher', art: 'sicher', name: 'Sicherheit', titel: 'Sicher experimentieren', a: 'einfach', f: 'sicher' },
        { id: 'kreis', art: 'bau', name: 'Stromkreis', titel: 'Baue den Stromkreis', a: 'einfach', f: 'zeichen' },
        { id: 'energie', art: 'text', name: 'Deuten', titel: 'Was fließt im Stromkreis?', a: 'einfach', f: 'energie' },
        { id: 'nachweis', art: 'nachweis', name: 'Nachweis', titel: 'Dein Versuchsnachweis', a: 'einfach' }],
      offen: {
        1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Die Lampe leuchtet nur, wenn …', 'Bei einem Kurzschluss …', 'Die Batterie liefert …']],
        2: [['Erkläre, warum die Lampe bei offenem Schalter nicht leuchtet und warum ein Kurzschluss gefährlich ist.', 'Warum ist die Lampe aus, wenn der Schalter offen ist? Warum ist ein Kurzschluss gefährlich?'], []],
        3: [['Vergleiche den Stromkreis mit einem Wasserkreislauf. Was entspricht der Batterie, dem Schalter und der Lampe? Wo hat das Modell Grenzen?', 'Vergleiche mit Wasser in Rohren im Kreis. Was ist die Batterie? Was ist der Schalter? Was ist die Lampe? Was passt nicht?'], []],
      },
    },
    leiter: {
      titel: 'Leiter und Isolatoren', mitCode: true, woerter: ['kreis', 'leiter', 'isolator'],
      frage: ['Welche Stoffe leiten den elektrischen Strom?', 'Welche Stoffe leiten Strom?'],
      schritte: [
        { id: 'pruefkreis', art: 'bau', name: 'Aufbauen', titel: 'Baue den Teststromkreis', a: 'probe' },
        { id: 'stoffe', art: 'stoffe', name: 'Testen', titel: 'Teste die Gegenstände', a: 'probe' },
        { id: 'kisten', art: 'kisten', name: 'Kisten', titel: 'Was steckt in den Kisten?', a: 'probe' },
        { id: 'leiter', art: 'text', name: 'Deuten', titel: 'Leiter oder Isolator?', a: 'probe', f: 'leiter' },
        { id: 'nachweis', art: 'nachweis', name: 'Nachweis', titel: 'Dein Versuchsnachweis', a: 'probe' }],
      offen: {
        1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Leiter sind zum Beispiel …', 'Isolatoren sind zum Beispiel …', 'Überrascht hat mich …']],
        2: [['Fasse dein Ergebnis zusammen und nenne je zwei Beispiele, wo Leiter und Isolatoren im Alltag gebraucht werden.', 'Was leitet? Was leitet nicht? Schreibe je zwei Beispiele aus dem Alltag auf.'], []],
        3: [['Mit diesem Test kannst du nur sagen, ob ein Stoff gut leitet. Erkläre, warum eine dunkle Lampe nicht beweist, dass gar kein Strom fließt.', 'Die Lampe bleibt dunkel. Fließt dann sicher gar kein Strom? Erkläre deine Meinung.'], []],
      },
    },
    lampen: {
      titel: 'Reihen- und Parallelschaltung', woerter: ['kreis', 'reihe', 'parallel', 'knoten'],
      frage: ['Was ändert sich, wenn zwei Lampen in Reihe oder parallel geschaltet sind?', 'Zwei Lampen: hintereinander oder nebeneinander. Was ist anders?'],
      schritte: [
        { id: 'reihe', art: 'bau', name: 'Reihe', titel: 'Zwei Lampen in Reihe', a: 'reihe', f: 'reihe' },
        { id: 'parallel', art: 'bau', name: 'Parallel', titel: 'Zwei Lampen parallel', a: 'parallel', f: 'parallel' },
        { id: 'knoten', art: 'text', name: 'Deuten', titel: 'Wie verteilt sich der Strom?', a: 'parallel', f: 'knoten' },
        { id: 'nachweis', art: 'nachweis', name: 'Nachweis', titel: 'Dein Versuchsnachweis', a: 'parallel' }],
      offen: {
        1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['In der Reihenschaltung …', 'In der Parallelschaltung …', 'Zu Hause sind die Lampen …']],
        2: [['Vergleiche Reihen- und Parallelschaltung. Nenne für jede ein Beispiel aus dem Alltag.', 'Was ist bei Reihe und Parallel anders? Schreibe zu beiden ein Beispiel auf.'], []],
        3: [['Erkläre mit einem Modell (zum Beispiel Wasserkreislauf), warum die Lampen in Reihe dunkler leuchten. Wo hat das Modell Grenzen?', 'Warum sind die Lampen in Reihe dunkler? Erkläre es mit Wasser in Rohren. Was passt bei diesem Vergleich nicht?'], []],
      },
    },
    undoder: {
      titel: 'UND- und ODER-Schaltung', woerter: ['kreis', 'reihe', 'parallel'],
      frage: ['Wie müssen zwei Schalter verbunden sein, damit eine Maschine sicher ist oder eine Klingel an zwei Türen funktioniert?', 'Du hast zwei Schalter und eine Lampe. Wie musst du sie verbinden?'],
      schritte: [
        { id: 'und', art: 'bau', name: 'UND', titel: 'Beide müssen zu sein', a: 'und' },
        { id: 'oder', art: 'bau', name: 'ODER', titel: 'Einer genügt', a: 'oder' },
        { id: 'alltag', art: 'text', name: 'Alltag', titel: 'Schaltungen im Alltag', a: 'oder', f: 'alltag' },
        { id: 'nachweis', art: 'nachweis', name: 'Nachweis', titel: 'Dein Versuchsnachweis', a: 'oder' }],
      offen: {
        1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Bei der UND-Schaltung leuchtet die Lampe nur, wenn …', 'Bei der ODER-Schaltung leuchtet die Lampe, wenn …', 'Ein Beispiel aus dem Alltag ist …']],
        2: [['Finde für UND und ODER je ein eigenes Beispiel und begründe, warum die Schaltung passt.', 'Finde ein eigenes Beispiel für UND und eins für ODER. Warum passt es?'], []],
        3: [['Eine Alarmanlage soll auslösen, wenn sie eingeschaltet ist und dann die Tür oder das Fenster geöffnet wird. Beschreibe eine passende Schaltung und begründe sie.', 'Eine Alarmanlage ist an. Dann geht die Tür oder das Fenster auf. Jetzt soll es Alarm geben. Wie baust du das? Warum?'], []],
      },
    },
    wechselschaltung: {
      titel: 'Wechselschaltung', woerter: ['kreis', 'reihe', 'parallel'],
      frage: ['Wie lässt sich ein Licht im Treppenhaus von oben und von unten schalten?', 'Eine Lampe, zwei Schalter: unten und oben. Wie geht das?'],
      schritte: [
        { id: 'wechsel', art: 'bau', name: 'Aufbauen', titel: 'Licht im Treppenhaus', a: 'wechsel' },
        { id: 'erklaeren', art: 'text', name: 'Erklären', titel: 'Warum braucht man Wechselschalter?', a: 'wechsel', f: 'wechsel' },
        { id: 'nachweis', art: 'nachweis', name: 'Nachweis', titel: 'Dein Versuchsnachweis', a: 'wechsel' }],
      offen: {
        1: [['Schreibe auf, was du herausgefunden hast. Nutze die Satzanfänge.', 'Was hast du gelernt? Tippe auf einen Satzanfang und schreibe weiter.'], ['Die Lampe leuchtet, wenn beide Schalter …', 'Ein Wechselschalter hat …', 'Man braucht diese Schaltung zum Beispiel …']],
        2: [['Beschreibe den Weg des Stroms: einmal bei leuchtender und einmal bei dunkler Lampe.', 'Lampe an: Welchen Weg nimmt der Strom? Lampe aus: Wo ist die Lücke?'], []],
        3: [['Im Treppenhaus soll es im ersten Stock einen dritten Schalter geben. Überlege, was dieser Schalter mit den beiden Leitungen A und B machen müsste.', 'Es soll noch ein dritter Schalter dazukommen. Er sitzt zwischen den beiden anderen. Was muss er mit den Wegen A und B machen?'], []],
      },
    },
  },
  schritt: {
    sicher: ['Bevor du experimentierst, klären wir die Sicherheit. Entscheide bei jeder Aussage.', 'Zuerst: die Sicherheit. Was ist richtig? Was ist falsch?'],
    kreis: ['Baue einen Stromkreis, in dem du die Lampe mit dem Schalter ein- und ausschalten kannst.', 'Baue den Stromkreis. Der Schalter soll die Lampe an und aus machen.'],
    energie: ['Unterscheide, was im Stromkreis im Kreis fließt und was an die Lampe abgegeben wird.', 'Was fließt im Kreis? Was bekommt die Lampe? Wähle die richtigen Antworten.'],
    pruefkreis: ['Verbinde Batterie, Probenhalter und Lampe zu einem Stromkreis. Solche Tests macht man nur mit einer Batterie, nie an der Steckdose.', 'Baue den Stromkreis mit dem Probenhalter. Wichtig: Teste nur mit der Batterie. Nie an der Steckdose!'],
    stoffe: ['Vermute bei jedem Gegenstand, ob er leitet. Lege ihn dann ein und beobachte die Lampe.', 'Was glaubst du: Leitet der Gegenstand? Lege ihn ein. Schau auf die Lampe.'],
      kisten: ['In jeder Kiste ist ein Gegenstand, der die beiden Kontakte außen verbindet. Du kannst ihn nicht sehen. Teste die Kiste, schließe aus der Beobachtung auf den Inhalt und öffne sie dann.', 'In der Kiste ist ein Gegenstand. Du siehst ihn nicht. Teste die Kiste mit der Lampe. Was kann drin sein? Öffne sie danach.'],
    leiter: ['Fasse deine Beobachtungen zusammen.', 'Was hast du herausgefunden? Wähle die richtigen Antworten.'],
    reihe: ['Baue die Schaltung mit zwei gleichen Lampen. Vergleiche die Helligkeit und drehe eine Lampe heraus.', 'Baue die Schaltung mit zwei Lampen. Wie hell sind sie? Drehe eine Lampe heraus. Was passiert?'],
    parallel: ['Baue jetzt die zweite Schaltung mit denselben Lampen. Vergleiche wieder die Helligkeit und drehe eine Lampe heraus.', 'Baue die zweite Schaltung. Wie hell sind die Lampen jetzt? Drehe eine Lampe heraus. Was passiert?'],
    knoten: ['Erkläre deine Beobachtungen und übertrage sie auf den Alltag.', 'Was hast du herausgefunden? Wähle die richtigen Antworten.'],
    und: ['Baue die Schaltung, teste alle vier Schalterstellungen und fülle die Tabelle aus.', 'Baue die Schaltung. Teste alle 4 Stellungen. Fülle die Tabelle aus.'],
    oder: ['Baue die Schaltung, teste alle vier Schalterstellungen und fülle die Tabelle aus.', 'Baue die Schaltung. Teste alle 4 Stellungen. Fülle die Tabelle aus.'],
    alltag: ['Übertrage deine Ergebnisse auf Situationen aus dem Alltag.', 'Welche Schaltung passt im Alltag?'],
    wechsel: ['Ein Wechselschalter verbindet immer einen von zwei Wegen, A oder B. Baue die Schaltung, teste alle vier Stellungen und fülle die Tabelle aus.', 'Der Wechselschalter hat zwei Wege: A und B. Einer ist immer verbunden. Baue die Schaltung. Teste alle 4 Stellungen. Fülle die Tabelle aus.'],
    erklaeren: ['Erkläre, was Wechselschalter besser können als einfache Schalter.', 'Was kann der Wechselschalter? Wähle die richtige Antwort.'],
    nachweis: ['Das ist die Zusammenfassung deines Versuchs. Kontrolliere sie, speichere sie als PDF in deiner digitalen Mappe und schicke sie an deine Lehrkraft.', 'Hier siehst du alles, was du gemacht hast. Speichere es als PDF. Lege das PDF in deine digitale Mappe. Schicke es an deine Lehrkraft.'],
  },
  // Überschrift und Text, wenn nach dem Bauen eine Tabelle oder eine Fragengruppe folgt
  abschnitt: {
    tabelle: ['Fülle die Tabelle aus', ['Stelle die Schalter wie in jeder Zeile und beobachte die Lampe.', 'Stelle die Schalter ein. Schau auf die Lampe. Ist sie an oder aus?']],
    zeichen: ['Ordne die Schaltzeichen zu', ['Welches Zeichen gehört zu welchem Teil?', 'Welches Zeichen gehört zu welchem Teil?']],
    reihe: ['Was beobachtest du?', ['Vergleiche die Helligkeit und drehe unter dem Tisch eine Lampe heraus.', 'Wie hell sind die Lampen? Drehe eine Lampe heraus. Der Knopf ist unter dem Tisch.']],
    parallel: ['Was beobachtest du?', ['Vergleiche die Helligkeit und drehe unter dem Tisch eine Lampe heraus.', 'Wie hell sind die Lampen? Drehe eine Lampe heraus. Der Knopf ist unter dem Tisch.']],
  },
  aufgabe: {
    einfach: ['Einfacher Stromkreis', ['Schalter geschlossen: Lampe an. Schalter offen: Lampe aus.', 'Schalter zu: Lampe an. Schalter auf: Lampe aus.']],
    probe: ['Teststromkreis', ['Die Lampe soll nur leuchten, wenn der Stoff im Probenhalter leitet.', 'Der Strom muss durch den Probenhalter fließen.']],
    reihe: ['Reihenschaltung', ['Der Strom fließt nacheinander durch beide Lampen. Es gibt nur einen Weg.', 'Die Lampen sind hintereinander. Es gibt nur einen Weg.']],
    parallel: ['Parallelschaltung', ['Jede Lampe hat einen eigenen Weg zur Batterie.', 'Jede Lampe hat einen eigenen Weg.']],
    und: ['UND-Schaltung', ['Brotschneidemaschine: Sie läuft nur, wenn beide Schalter gleichzeitig geschlossen sind. So bleiben beide Hände sicher.', 'Brotschneidemaschine: Du musst beide Schalter drücken. Nur dann geht sie an.']],
    oder: ['ODER-Schaltung', ['Klingel mit zwei Tastern: Es genügt, wenn einer von beiden geschlossen ist.', 'Klingel an zwei Türen: Ein Schalter reicht.']],
    wechsel: ['Wechselschaltung', ['Treppenhaus: Mit jedem der beiden Schalter lässt sich das Licht immer ein- und ausschalten.', 'Treppenhaus: Unten ein Schalter, oben ein Schalter. Beide können das Licht an und aus machen.']],
  },
  hilfen: {
    einfach: [['Der Strom braucht einen geschlossenen Weg vom Pluspol zum Minuspol.', 'Der Strom muss im Kreis fließen: von Plus bis Minus.'], ['Du brauchst drei Kabel: Batterie zum Schalter, Schalter zur Lampe, Lampe zur Batterie.', 'Nimm 3 Kabel: Batterie – Schalter – Lampe – Batterie.']],
    probe: [['Der Probenhalter unterbricht den Stromkreis wie ein offener Schalter. Erst eine leitende Probe schließt ihn.', 'Der Probenhalter ist wie ein Schalter. Er gehört in den Kreis.'], ['Du brauchst drei Kabel. Der Strom soll durch die Probe und dann durch die Lampe.', 'Nimm 3 Kabel: Batterie – Probenhalter – Lampe – Batterie.']],
    reihe: [['Verfolge den Weg mit dem Finger: erst Lampe 1, dann Lampe 2, dann zurück.', 'Zeige den Weg mit dem Finger: Lampe 1, dann Lampe 2.'], ['Du brauchst genau drei Kabel. Eines verbindet die beiden Lampen.', 'Nimm 3 Kabel. Ein Kabel geht von Lampe zu Lampe.']],
    parallel: [['Jede Lampe soll auch allein funktionieren, wenn die andere fehlt.', 'Jede Lampe muss auch alleine leuchten.'], ['Baue erst einen Stromkreis mit Lampe 1. Verbinde dann beide Seiten von Lampe 2 mit den beiden Seiten von Lampe 1.', 'Baue zuerst Lampe 1 fertig. Dann 2 Kabel von Lampe 1 zu Lampe 2.']],
    und: [['Beide Schalter müssen den Strom unterbrechen können. Es darf nur einen Weg geben.', 'Es gibt nur einen Weg. Beide Schalter liegen auf diesem Weg.'], ['Schalte die beiden Schalter in Reihe.', 'Baue die Schalter hintereinander.']],
    oder: [['Es muss zwei Wege zur Lampe geben, einen für jeden Schalter.', 'Es gibt zwei Wege. Auf jedem Weg ist ein Schalter.'], ['Schalte die beiden Schalter parallel.', 'Baue die Schalter nebeneinander.']],
    wechsel: [['Ein Wechselschalter hat drei Anschlüsse. Er verbindet die einzelne Buchse mal mit der einen, mal mit der anderen Seite.', 'Der Schalter hat 3 Buchsen. Er wechselt zwischen zwei Wegen.'], ['Verbinde die beiden Schalter mit zwei Kabeln. Die einzelnen Buchsen gehen zur Batterie und zur Lampe.', 'Nimm 2 Kabel zwischen den Schaltern. Die einzelnen Buchsen gehen zur Batterie und zur Lampe.']],
    plan: ['Baue nach dem gezeigten Schaltplan.', 'Schau auf den Schaltplan. Baue ihn nach.'],
  },
  pruefung: {
    ok: ['Die Schaltung funktioniert wie verlangt.', 'Super, richtig gebaut!'],
    kurz: ['Kurzschluss: Der Strom kommt ohne Lampe von Plus zu Minus. Kabel und Batterie würden heiß. Finde diesen Weg und entferne das Kabel.', 'Achtung, Kurzschluss! Der Strom geht an der Lampe vorbei. Das wird heiß. Entferne das falsche Kabel.'],
    offen: ['Die Lampe bleibt immer aus. Der Stromkreis hat noch eine Lücke. Verfolge den Weg vom Pluspol zum Minuspol.', 'Die Lampe bleibt aus. Es gibt eine Lücke. Suche sie. Beginne bei Plus.'],
    schalter_ohne: ['Die Lampe leuchtet auch bei offenem Schalter. Der Strom fließt nicht durch den Schalter.', 'Die Lampe ist immer an. Der Strom geht am Schalter vorbei.'],
    probe_ohne: ['Die Lampe leuchtet auch ohne leitende Probe. Der Strom geht am Probenhalter vorbei.', 'Die Lampe ist immer an. Der Strom geht am Probenhalter vorbei.'],
    nur_eine: ['Nur eine Lampe leuchtet. Prüfe, ob die andere richtig angeschlossen ist.', 'Nur eine Lampe ist an. Prüfe die Kabel der anderen Lampe.'],
    ist_parallel: ['Beide Lampen leuchten, aber jede hat ihren eigenen Weg. Das ist eine Parallelschaltung.', 'Das ist parallel. Du brauchst nur einen Weg durch beide Lampen.'],
    ist_reihe: ['Beide Lampen leuchten, aber es gibt nur einen Weg. Das ist eine Reihenschaltung.', 'Das ist in Reihe. Jede Lampe braucht einen eigenen Weg.'],
    immer: ['Die Lampe leuchtet immer, egal wie die Schalter stehen. Ein Weg führt an den Schaltern vorbei.', 'Die Lampe ist immer an. Der Strom geht an den Schaltern vorbei.'],
    ist_und: ['Hier müssen beide Schalter geschlossen sein. Verlangt ist, dass einer genügt.', 'Hier brauchst du beide Schalter. Es soll aber einer reichen.'],
    ist_oder: ['Hier genügt schon ein Schalter. Verlangt ist, dass beide geschlossen sein müssen.', 'Hier reicht ein Schalter. Es sollen aber beide nötig sein.'],
    nur_einer: ['Nur ein Schalter hat eine Wirkung. Baue den anderen richtig ein.', 'Ein Schalter macht nichts. Baue ihn richtig ein.'],
    wechsel_falsch: ['Noch schaltet nicht jeder Schalter in jeder Stellung um. Prüfe die beiden Kabel zwischen den Schaltern.', 'Es klappt noch nicht immer. Prüfe die 2 Kabel zwischen den Schaltern.'],
  },
  fehlerkurz: { kurz: 'Kurzschluss', offen: 'Stromkreis offen', schalter_ohne: 'Schalter umgangen', probe_ohne: 'Probenhalter umgangen', nur_eine: 'eine Lampe nicht angeschlossen', ist_parallel: 'parallel statt in Reihe', ist_reihe: 'in Reihe statt parallel', immer: 'Schalter umgangen', ist_und: 'UND statt ODER', ist_oder: 'ODER statt UND', nur_einer: 'ein Schalter ohne Wirkung', wechsel_falsch: 'Wechselschalter falsch verbunden' },
  stoffe: { kupfer: 'Kupferdraht', eisen: 'Eisennagel', alu: 'Alufolie', holz: 'Holzstab', kunststoff: 'Kunststofflineal', glas: 'Glasstab', graphit: 'Bleistiftmine', kisteA: 'Kiste A', kisteB: 'Kiste B' },
  stoffinfo: { kupfer: 'Metall', eisen: 'Metall', alu: 'Metall', holz: 'Holz', kunststoff: 'Kunststoff', glas: 'Glas', graphit: 'Graphit, an beiden Enden angespitzt' },
  inhalt: { schluessel: 'Schlüssel aus Metall', muenze: 'Münze aus Metall', radiergummi: 'Radiergummi', korken: 'Korken' },
  // f: Frage, a: [Schlüssel, Text], r: richtig, t: Tipp
  fragen: {
    sicher: [
      { id: 'g1', f: ['Mit der Steckdose darf ich experimentieren, wenn ich vorsichtig bin.', 'Ich darf Versuche mit der Steckdose machen.'], a: [['ja', ['Richtig', 'Richtig']], ['nein', ['Falsch', 'Falsch']]], r: 'nein', t: ['Aus der Steckdose kommen 230 V. Das ist lebensgefährlich, auch wenn man vorsichtig ist.', 'Die Steckdose hat 230 V. Das ist lebensgefährlich!'] },
      { id: 'g2', f: ['Versuche mit einer 4,5-V-Batterie sind bei richtigem Umgang ungefährlich.', 'Eine Batterie mit 4,5 V ist für Versuche gut.'], a: [['ja', ['Richtig', 'Richtig']], ['nein', ['Falsch', 'Falsch']]], r: 'ja', t: ['Kleine Batteriespannungen treiben keinen gefährlichen Strom durch den Körper.', '4,5 V ist eine kleine Spannung. Sie ist nicht gefährlich für dich.'] },
      { id: 'g3', f: ['Ein Kabel direkt von Plus nach Minus ist harmlos.', 'Ich darf Plus und Minus direkt mit einem Kabel verbinden.'], a: [['ja', ['Richtig', 'Richtig']], ['nein', ['Falsch', 'Falsch']]], r: 'nein', t: ['Das ist ein Kurzschluss. Es fließt sehr viel Strom, Kabel und Batterie werden heiß.', 'Das ist ein Kurzschluss. Kabel und Batterie werden heiß.'] },
    ],
    zeichen: [
      { id: 'z1', bild: 'batterie', f: ['Was bedeutet dieses Schaltzeichen?', 'Was ist das?'], a: 'zeichen', r: 'batterie', t: ['Der lange Strich ist der Pluspol, der kurze der Minuspol.', 'Langer Strich: Plus. Kurzer Strich: Minus.'] },
      { id: 'z2', bild: 'lampe', f: ['Was bedeutet dieses Schaltzeichen?', 'Was ist das?'], a: 'zeichen', r: 'lampe', t: ['Ein Kreis mit Kreuz: Dieses Teil leuchtet.', 'Dieses Teil leuchtet.'] },
      { id: 'z3', bild: 'schalter', f: ['Was bedeutet dieses Schaltzeichen?', 'Was ist das?'], a: 'zeichen', r: 'schalter', t: ['Hier kann der Weg unterbrochen und geschlossen werden.', 'Dieses Teil macht den Weg auf und zu.'] },
    ],
    energie: [
      { id: 'd1', f: ['Wo ist die Stromstärke in einem einfachen Stromkreis größer: vor oder hinter der Lampe?', 'Wo fließt mehr Strom: vor der Lampe oder hinter der Lampe?'], a: [['vor', ['Vor der Lampe, denn sie verbraucht Strom', 'Vor der Lampe']], ['gleich', ['Überall gleich', 'Überall gleich']], ['hinter', ['Hinter der Lampe', 'Hinter der Lampe']]], r: 'gleich', t: ['Denk an Wasser in einem geschlossenen Rohr: Verschwindet unterwegs etwas davon?', 'Denke an Wasser in einem Rohr im Kreis. Geht Wasser verloren?'] },
      { id: 'd2', f: ['Was wird von der Batterie zur Lampe transportiert und dort umgewandelt?', 'Was gibt die Batterie an die Lampe ab?'], a: [['ladung', ['Ladung: Sie wird in der Lampe verbraucht', 'Ladung. Die Lampe verbraucht sie.']], ['energie', ['Energie: Die Lampe wandelt sie in Licht und Wärme um', 'Energie. Die Lampe macht daraus Licht und Wärme.']]], r: 'energie', t: ['Die Ladung fließt im Kreis und kommt zurück. Was wird abgegeben?', 'Die Ladung fließt im Kreis. Sie kommt zurück. Was bleibt bei der Lampe?'] },
    ],
    leiter: [
      { id: 'l1', f: ['Welche deiner getesteten Stoffe leiten den Strom?', 'Welche Stoffe leiten?'], a: [['alle', ['Alle festen Stoffe', 'Alle festen Stoffe']], ['metall', ['Die Metalle (und Graphit)', 'Metalle (und Graphit)']], ['glatt', ['Alle glatten Stoffe', 'Alle glatten Stoffe']]], r: 'metall', t: ['Schau in deine Tabelle: Was haben Kupfer, Eisen und Aluminium gemeinsam?', 'Schau in deine Tabelle. Was sind Kupfer, Eisen und Alu?'] },
      { id: 'l2', f: ['Warum ist ein Kabel außen aus Kunststoff?', 'Warum ist um ein Kabel Kunststoff?'], a: [['schoen', ['Damit es schöner aussieht', 'Es sieht schöner aus.']], ['iso', ['Kunststoff ist ein Isolator und schützt vor Berührung und Kurzschluss', 'Kunststoff leitet nicht. Er schützt uns.']], ['mehr', ['Damit mehr Strom fließt', 'Es fließt mehr Strom.']]], r: 'iso', t: ['Was hat die Lampe beim Kunststofflineal gemacht?', 'War die Lampe beim Kunststoff an oder aus?'] },
    ],
    reihe: [
      { id: 'p1', f: ['Reihenschaltung: Beide Lampen sind eingedreht. Wie hell leuchtet jede der beiden Lampen im Vergleich zu einer Lampe, die allein an derselben Batterie hängt?', 'Reihenschaltung mit 2 Lampen: Vergleiche mit der Lampe, die allein an der Batterie ist. Wie hell ist jede Lampe?'], a: [['dunkler', ['Jede leuchtet deutlich dunkler als die einzelne Lampe', 'Jede ist viel dunkler.']], ['gleich', ['Jede leuchtet fast so hell wie die einzelne Lampe', 'Jede ist fast gleich hell.']], ['heller', ['Jede leuchtet heller als die einzelne Lampe', 'Jede ist heller.']]], r: 'dunkler', t: ['Drehe beide Lampen hinein und vergleiche die drei Lampenbilder.', 'Beide Lampen müssen drin sein. Vergleiche die 3 Lampenbilder.'] },
      { id: 'p2', f: ['Du drehst in der Reihenschaltung eine Lampe heraus. Was macht die andere?', 'In Reihe: Eine Lampe ist raus. Was macht die andere?'], a: [['aus', ['Sie geht aus', 'Sie geht aus.']], ['an', ['Sie leuchtet weiter', 'Sie bleibt an.']]], r: 'aus', t: ['Probiere es mit „Lampe herausdrehen“ aus.', 'Drehe eine Lampe heraus. Schau hin.'] },
    ],
    parallel: [
      { id: 'p1b', f: ['Parallelschaltung: Beide Lampen sind eingedreht. Wie hell leuchtet jetzt jede der beiden Lampen im Vergleich zu der einzelnen Lampe?', 'Parallelschaltung mit 2 Lampen: Vergleiche wieder mit der Lampe allein. Wie hell ist jede Lampe?'], a: [['dunkler', ['Jede leuchtet deutlich dunkler als die einzelne Lampe', 'Jede ist viel dunkler.']], ['gleich', ['Jede leuchtet fast so hell wie die einzelne Lampe', 'Jede ist fast gleich hell.']], ['heller', ['Jede leuchtet heller als die einzelne Lampe', 'Jede ist heller.']]], r: 'gleich', t: ['Drehe beide Lampen hinein und vergleiche die drei Lampenbilder.', 'Beide Lampen müssen drin sein. Vergleiche die 3 Lampenbilder.'] },
      { id: 'p3', f: ['Du drehst in der Parallelschaltung eine Lampe heraus. Was macht die andere?', 'Parallel: Eine Lampe ist raus. Was macht die andere?'], a: [['aus', ['Sie geht aus', 'Sie geht aus.']], ['an', ['Sie leuchtet weiter', 'Sie bleibt an.']]], r: 'an', t: ['Probiere es mit „Lampe herausdrehen“ aus.', 'Drehe eine Lampe heraus. Schau hin.'] },
    ],
    knoten: [
      { id: 'd3', f: ['In der Parallelschaltung verzweigt sich der Stromweg an einem Knoten. Was gilt dort?', 'Parallel: Der Weg teilt sich. Was macht der Strom?'], a: [['doppelt', ['Der Strom wird verdoppelt', 'Er wird doppelt so groß.']], ['teilt', ['Der Strom teilt sich auf. Zusammen ergeben die Teile wieder den ganzen Strom', 'Er teilt sich auf. Zusammen ist es wieder der ganze Strom.']], ['einer', ['Der Strom nimmt nur einen Weg', 'Er nimmt nur einen Weg.']]], r: 'teilt', t: ['Denk an einen Fluss, der sich um eine Insel teilt und danach wieder zusammenfließt.', 'Denke an einen Fluss mit einer Insel. Das Wasser teilt sich. Danach fließt es wieder zusammen.'] },
      { id: 'p4', f: ['Wie sind die Lampen und Geräte in deiner Wohnung geschaltet?', 'Wie sind die Lampen zu Hause geschaltet?'], a: [['reihe', ['In Reihe', 'In Reihe']], ['parallel', ['Parallel', 'Parallel']]], r: 'parallel', t: ['Geht zu Hause der Fernseher aus, wenn du eine Lampe ausschaltest?', 'Du machst eine Lampe aus. Geht dann auch der Fernseher aus?'] },
    ],
    alltag: [
      { id: 'c1', f: ['Welche Schaltung passt zu: „Das Auto-Innenlicht geht an, wenn die linke oder die rechte Tür offen ist“?', 'Im Auto: Eine Tür geht auf, das Licht geht an. Welche Schaltung ist das?'], a: [['und', ['UND-Schaltung', 'UND']], ['oder', ['ODER-Schaltung', 'ODER']]], r: 'oder', t: ['Reicht eine offene Tür oder müssen beide offen sein?', 'Reicht eine Tür? Oder braucht man beide?'] },
      { id: 'c2', f: ['Welche Schaltung passt zu: „Die Presse arbeitet nur, wenn beide Hände einen Knopf drücken“?', 'Eine Maschine geht nur an, wenn du zwei Knöpfe drückst. Welche Schaltung ist das?'], a: [['und', ['UND-Schaltung', 'UND']], ['oder', ['ODER-Schaltung', 'ODER']]], r: 'und', t: ['Genügt ein Knopf oder braucht man beide?', 'Reicht ein Knopf? Oder braucht man beide?'] },
    ],
    wechsel: [
      { id: 'w1', f: ['Warum genügen im Treppenhaus nicht zwei einfache Schalter in Reihe?', 'Treppenhaus: Warum gehen zwei normale Schalter in Reihe nicht?'], a: [['dunkel', ['Die Lampe wäre zu dunkel', 'Die Lampe ist zu dunkel.']], ['sperre', ['Ist einer offen, kann der andere das Licht nicht mehr einschalten', 'Ist ein Schalter offen, geht das Licht mit dem anderen nicht an.']], ['kurz', ['Es gäbe einen Kurzschluss', 'Es gibt einen Kurzschluss.']]], r: 'sperre', t: ['Denk an die UND-Schaltung: Was passiert dort, wenn unten jemand ausgeschaltet hat und du oben stehst?', 'Denke an UND. Unten ist der Schalter offen. Du stehst oben. Geht das Licht an?'] },
    ],
  },
  zeichen: { batterie: ['Batterie', 'Batterie'], lampe: ['Lampe', 'Lampe'], schalter: ['Schalter', 'Schalter'] },
  meldung: {
    richtig: ['Richtig.', 'Richtig!'], waehle: ['Wähle eine Antwort.', 'Wähle eine Antwort.'],
    erstbauen: ['Baue zuerst im Schritt „Aufbauen“ den Teststromkreis und tippe dort auf „Schaltung prüfen“.', 'Gehe zuerst zu „Aufbauen“. Baue den Stromkreis. Tippe auf „Schaltung prüfen“.'],
    erstvermuten: ['Vermute zuerst unten, ob dieser Gegenstand leitet. Dann kannst du ihn einlegen.', 'Was glaubst du: Leitet er? Wähle unten eine Antwort. Dann kannst du ihn einlegen.'],
    passt: ['Das passt zu deiner Beobachtung.', 'Das passt.'], passtNicht: ['Das passt nicht zu deiner Beobachtung. Leitet dieser Gegenstand?', 'Das passt nicht. Leitet dieser Gegenstand?'],
    nochmal: ['Lege den Stoff noch einmal ein und schau genau auf die Lampe.', 'Lege den Stoff noch einmal ein. Schau auf die Lampe.'],
    tabelleOk: ['Die Tabelle stimmt.', 'Richtig!'], tabelleNein: ['Mindestens eine Zeile stimmt nicht. Stelle die Schalter genau so ein und schau auf die Lampe.', 'Eine Zeile ist falsch. Teste die Schalter noch einmal.'],
    tabelleErst: ['Prüfe zuerst die Schaltung.', 'Tippe zuerst auf „Schaltung prüfen“.'],
    gespeichert: ['Die Datei wurde zum Speichern übergeben. Du kannst sie öffnen, drucken oder später in den Einstellungen wieder laden.', 'Die Datei ist fertig. Du kannst sie später beim Zahnrad wieder laden.'],
    geladen: ['Dein Stand ist geladen.', 'Dein Stand ist wieder da.'], ladefehler: ['Diese Datei ist kein Stand aus diesem Versuch.', 'Das ist die falsche Datei.'],
  },
  glossar: [
    ['der Stromkreis', 'Geschlossener Weg von Plus nach Minus. Nur dann fließt Strom.', 'kreis'], ['der Leiter', 'Stoff, durch den Strom fließen kann, zum Beispiel Kupfer.', 'leiter'], ['der Isolator', 'Stoff, der den Strom nicht durchlässt, zum Beispiel Kunststoff.', 'isolator'],
    ['die Reihenschaltung', 'Teile hintereinander. Es gibt nur einen Weg.', 'reihe'], ['die Parallelschaltung', 'Teile nebeneinander. Es gibt mehrere Wege.', 'parallel'], ['der Knoten', 'Stelle, an der sich der Weg teilt oder wieder zusammenkommt.', 'knoten'], ['der Kurzschluss', 'Weg von Plus nach Minus ohne Lampe. Es fließt zu viel Strom, alles wird heiß.', 'kurz'],
  ],
};
