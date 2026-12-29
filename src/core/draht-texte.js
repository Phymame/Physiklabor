// Texte zum Drahtversuch. [Standard, einfache Sprache]. Was hier fehlt, gilt wie bei den Kennlinien (kennlinie-texte.js).
(() => {
const K = window.TEXTE;
window.TEXTE_DRAHT = {
  ...K,
  versuche: {
    drahtlaenge: {
      teil: 'D', titel: 'Widerstand und Drahtlänge', deuten: ['d1', 'd2', 'd3'],
      frage: ['Wie hängt der Widerstand eines Drahtes von seiner Länge ab?', 'Der Draht wird länger. Was macht sein Widerstand?'],
      offen: {
        1: [['Vergleiche mit deiner Vermutung. Nutze die Satzanfänge.', 'War deine Vermutung richtig? Tippe auf einen Satzanfang und schreibe weiter.'], ['Je länger der Draht, desto …', 'Ein doppelt so langer Draht hat …', 'Meine Vermutung war …, weil …']],
        2: [['Beschreibe den Zusammenhang zwischen Länge und Widerstand mit zwei deiner Messwerte. Vergleiche mit deiner Vermutung.', 'Wie gehören Länge und Widerstand zusammen? Nimm zwei Werte von dir als Beispiel. War deine Vermutung richtig?'], []],
        3: [['Sage mit deinem Diagramm voraus, wie groß der Widerstand bei 150 cm wäre. Erkläre, warum du nur die Länge verändert hast, und beurteile, wie genau deine Messung war.', 'Wie groß ist R bei 150 cm? Nutze deine Linie. Schreibe auch: Warum hast du nur die Länge geändert? Wie genau hast du gemessen?'], []],
      },
    },
  },
  // Echter Versuch
  echt: {
    messen: ['Klemmt die Länge ab, lest beide Messgeräte gleichzeitig ab und tragt alle drei Werte sofort ein. Verändert nur die Länge, nicht die Spannung.', 'Länge einstellen. Beide Geräte ablesen. Alle 3 Zahlen gleich hier eintragen. Die Spannung bleibt gleich.'],
    nochNichts: ['Hier rechnet und zeichnet ihr, sobald ihr gemessen habt.', 'Zuerst messen. Dann rechnet und zeichnet ihr hier.'],
    aufschrift: ['Material und Dicke des Drahtes', 'Welches Metall? Wie dick ist der Draht?'],
    achsen: ['Beschrifte die Achsen: Länge ℓ nach rechts, Widerstand R nach oben. Wähle die Einteilung passend zu deinen Werten.', 'Länge ℓ nach rechts. Widerstand R nach oben. Schreibe die Zahlen an die Achsen.'],
    auftrag: ['Baut eine Schaltung, mit der ihr Spannung und Stromstärke am Draht gleichzeitig messt. Die Länge des Drahtes muss sich verändern lassen.', 'Baut den Stromkreis. Messt am Draht Volt und Ampere. Ihr müsst die Länge ändern können.'],
  },
  vermutungsfrage: ['Der Draht wird länger. Was passiert mit seinem Widerstand?', 'Der Draht wird länger. Was macht der Widerstand?'],
  s2: ['Verkabele die Schaltung. Tippe zuerst auf eine Buchse und dann auf eine zweite. Der Messdraht ist auf dem Brett schon gespannt.', 'Baue den Stromkreis. Tippe auf eine Buchse. Tippe dann auf eine andere Buchse. So entsteht ein Kabel.'],
  s3: ['Stelle mit dem Schieber verschiedene Längen ein. Der Strom fließt nur durch den roten Teil des Drahtes. Lies beide Messgeräte ab und trage die Werte ein.', 'Verschiebe den Schieber. Der Strom fließt nur durch den roten Teil vom Draht. Lies die zwei Messgeräte ab. Schreibe die Zahlen auf.'],
  s4: ['Berechne den Widerstand für einen kurzen und einen langen Draht. Die übrigen Werte rechnet die App.', 'Rechne den Widerstand aus: einmal für den kurzen und einmal für den langen Draht. Den Rest rechnet die App.'],
  s4zeichnen: ['Zeichne, wie der Widerstand von der Länge abhängt.', 'Zeichne deine Werte in das Diagramm.'],
  s5: ['Deute dein Diagramm und vergleiche es mit deiner Vermutung.', 'Was zeigt dein Diagramm? War deine Vermutung richtig?'],
  ziel: {
    3: ['Miss mindestens 5 verschiedene Längen, die kürzeste höchstens 30 cm, die längste mindestens 90 cm. Lass die Spannung dabei gleich.', 'Miss 5 Längen oder mehr. Beginne bei 20 cm. Gehe bis 100 cm. Ändere nur die Länge.'],
  },
  fest: ['Das Netzgerät steht fest auf etwa 1,5 V. So veränderst du nur die Länge.', 'Die Spannung bleibt gleich: etwa 1,5 V. Du änderst nur die Länge.'],
  hilfen: {
    2: [
      ['Der Strom braucht einen geschlossenen Weg: vom Pluspol des Netzgeräts durch den Messdraht und zurück zum Minuspol.', 'Der Strom muss im Kreis fließen. Er startet bei Plus. Er geht durch den Draht. Er kommt bei Minus an.'],
      ['Das Amperemeter misst den Strom, der hindurchfließt: Es gehört in Reihe. Das Voltmeter vergleicht zwei Stellen: Es gehört parallel zum Messdraht.', 'Der Strom muss durch das Amperemeter fließen. Das Voltmeter kommt mit zwei eigenen Kabeln an die zwei Seiten vom Draht.'],
      K.hilfen[2][2],
    ],
    3: [
      ['Ein kleiner Strich bedeutet beim Voltmeter 0,1 V und beim Amperemeter 5 mA. Zwischen zwei Strichen darfst du schätzen.', 'Kleiner Strich beim Voltmeter: 0,1 V. Kleiner Strich beim Amperemeter: 5 mA.'],
      ['Miss bei 20, 40, 60, 80 und 100 cm. Verstelle dabei nicht die Spannung.', 'Miss bei 20, 40, 60, 80 und 100 cm. Lass die Spannung gleich.'],
      K.hilfen[3][2],
    ],
    4: [
      ['Es gilt R = U : I. Rechne die Stromstärke zuerst in Ampere um: 100 mA = 0,1 A.', 'Rechne: Volt geteilt durch Ampere. Achtung: 100 mA sind 0,1 A.'],
      ['Die Größe, die du verändert hast, kommt nach rechts. Die Größe, die davon abhängt, kommt nach oben.', 'Länge: nach rechts. Widerstand: nach oben.'],
    ],
  },
  vermutung: {
    prop: ['Doppelte Länge, doppelter Widerstand', 'Doppelt so lang, doppelt so viel Widerstand'],
    langsam: ['Der Widerstand steigt, aber immer langsamer', 'Der Widerstand wird größer, aber immer langsamer'],
    gleich: ['Der Widerstand bleibt gleich', 'Der Widerstand bleibt gleich'],
    kleiner: ['Der Widerstand wird kleiner', 'Der Widerstand wird kleiner'],
  },
  deuten: [
    { id: 'd1', f: ['Wie liegen deine Punkte im Diagramm?', 'Wie liegen deine Punkte?'],
      a: [['waag', ['Auf einer waagerechten Linie', 'Alle gleich hoch.']], ['kurve', ['Auf einer Kurve, die immer flacher wird', 'Gebogen. Es wird flacher.']], ['gerade', ['Ungefähr auf einer Geraden durch den Ursprung', 'Fast gerade. Die Linie beginnt bei 0.']]], r: 'gerade',
      t: ['Lege in Gedanken ein Lineal vom Ursprung durch deine Punkte. Kleine Abweichungen kommen vom Ablesen.', 'Halte ein Lineal an die Punkte. Fange bei 0 an. Passt es ungefähr?'] },
    { id: 'd2', f: ['Du nimmst vom gleichen Draht ein dreimal so langes Stück. Wie groß ist sein Widerstand?', 'Der Draht ist jetzt 3 Mal so lang. Wie groß ist der Widerstand?'],
      a: [['drittel', ['Ein Drittel so groß', 'Viel kleiner: nur ein Drittel.']], ['gleich', ['Genauso groß', 'Gleich groß.']], ['drei', ['Dreimal so groß', '3 Mal so groß.']]], r: 'drei',
      t: ['Vergleiche in deiner Tabelle den Widerstand bei einer kurzen und bei einer dreimal so langen Strecke, zum Beispiel bei 20 cm und 60 cm.', 'Schau in deine Tabelle. Vergleiche R bei 20 cm und bei 60 cm.'] },
    { id: 'd3', f: ['Warum ist das so? Denke an die Elektronen im Draht.', 'Warum ist das so? Denke an die Elektronen im Draht.'],
      a: [['stoss', ['Auf dem längeren Weg stoßen die Elektronen öfter mit den Teilchen des Metalls zusammen', 'Der Weg ist länger. Die Elektronen stoßen öfter an die Metall-Teilchen.']], ['weg', ['Im langen Draht wird mehr Strom verbraucht', 'Der lange Draht verbraucht mehr Strom.']], ['duenn', ['Ein langer Draht ist dünner', 'Ein langer Draht ist dünner.']]], r: 'stoss',
      t: ['Der Strom ist am Anfang und am Ende des Drahtes gleich groß, und der Draht ist überall gleich dick. Was ändert sich für die Elektronen, wenn der Weg länger wird?', 'Strom wird nicht verbraucht. Der Draht ist überall gleich dick. Was ist anders, wenn der Weg länger ist?'] },
  ],
  meldung: {
    ...K.meldung,
    punktU: ['Die Länge stimmt. Prüfe die Höhe: Wie groß ist der Widerstand?', 'Rechts und links stimmt. Prüfe oben und unten.'],
    punktI: ['Der Widerstand stimmt. Geh weiter nach rechts oder links zur richtigen Länge.', 'Die Höhe stimmt. Prüfe rechts und links.'],
    punktNein: ['Noch nicht. Geh zuerst nach rechts bis zur Länge, dann nach oben bis zum Widerstand.', 'Noch nicht. Gehe zuerst nach rechts. Gehe dann nach oben.'],
    achsenNein: ['Damit siehst du nicht, wie der Widerstand von der Länge abhängt. Welche Größe hast du verändert, welche hast du dazu berechnet?', 'Noch nicht richtig. Was hast du mit dem Schieber geändert? Das kommt nach rechts.'],
    anschlag: ['Der Zeiger steht am Anschlag, die Stromstärke ist zu groß für den Messbereich. Stelle eine kleinere Spannung ein.', 'Der Zeiger ist ganz rechts. Das ist zu viel Strom. Drehe die Spannung kleiner.'],
    keinStrom: ['Es fließt kein messbarer Strom. Ist der Schalter geschlossen und die Spannung aufgedreht?', 'Es fließt kein Strom. Ist der Schalter zu? Ist die Spannung an?'],
    unfair: ['Eingetragen. Achtung: Die Spannung ist anders als bei deinen anderen Werten. Verändere nur die Länge, sonst ist der Vergleich nicht fair. Lösche den Wert, der nicht passt.', 'Gespeichert. Aber: Die Spannung ist anders als vorher. Ändere nur die Länge! Lösche den Wert, der nicht passt.'],
  },
  glossar: [
    ['der Messdraht', '', 'Ein dünner Draht aus Konstantan. Das ist ein Metall, dessen Widerstand beim Erwärmen fast gleich bleibt.', 'draht'],
    ['der Schieber', '', 'Er berührt den Draht. So bestimmst du, wie lang das Stück ist, durch das der Strom fließt.', 'schieber'],
    ...K.glossar.filter(([wort]) => wort !== 'die Kennlinie'),
  ],
};
})();
