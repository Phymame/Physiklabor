// Unterlagen für den echten Versuch im Klassenraum. Texte für Gruppen als Paar: [Standard, einfache Sprache].
// Kennwerte der Geräte sind Vorschläge und müssen zu den Geräten der Schule passen.

// ---------- Material ----------
// anzahl: je Gruppe, bei klasse: true einmal für alle; ab: erst ab diesem Niveau
const kabel = anzahl => ({ id: 'kabel', name: 'Kabel', anzahl });
const BATTERIE = { id: 'batterie', name: 'Flachbatterie 4,5 V', anzahl: 1 };
const lampe = (anzahl = 1) => ({ id: 'lampe', name: anzahl > 1 ? 'gleiche Lampen mit Fassung' : 'Lampe mit Fassung', anzahl, hinweis: 'passend zur Batterie' });
const NETZ = [
  { id: 'netz', name: 'regelbares Netzgerät', anzahl: 1, hinweis: 'Gleichspannung (DC), 0 bis 12 V' },
  { id: 'volt', name: 'Multimeter als Voltmeter', anzahl: 1, hinweis: 'Gleichspannung (DC), Messbereich 20 V' },
  { id: 'ampere', name: 'Multimeter als Amperemeter', anzahl: 1, hinweis: 'Gleichstrom (DC), Messbereich 200 mA' },
];

// ---------- Sicherheit ----------
const LEHRKRAFT = ['Schließt die Batterie erst an, wenn eure Lehrkraft den Aufbau gesehen hat.', 'Eure Lehrkraft schaut zuerst. Dann schließt ihr die Batterie an.'];
const SICHER_BATTERIE = [
  ['Experimentiert nur mit der Batterie, nie an der Steckdose. 230 V sind lebensgefährlich.', 'Nehmt nur die Batterie. Nie die Steckdose! Das ist lebensgefährlich.'],
  LEHRKRAFT,
  ['Verbindet Plus und Minus nie direkt mit einem Kabel. Bei einem Kurzschluss werden Kabel und Batterie heiß.', 'Verbindet Plus und Minus nie direkt. Das wird heiß.'],
  ['Trennt zum Umstecken zuerst ein Kabel von der Batterie. Wird etwas warm: sofort trennen und Bescheid sagen.', 'Vor dem Umstecken: ein Kabel von der Batterie abmachen. Wird etwas warm? Abmachen und Bescheid sagen.'],
];
const SICHER_NETZ = [
  ['Schaltet das Netzgerät erst ein, wenn eure Lehrkraft den Aufbau geprüft hat.', 'Eure Lehrkraft prüft zuerst. Dann schaltet ihr das Netzgerät ein.'],
  ['Dreht den Regler vor dem Einschalten auf 0. Stellt höchstens die Spannung ein, die eure Lehrkraft nennt.', 'Regler zuerst auf 0. Nicht höher drehen, als eure Lehrkraft sagt.'],
  ['Schaltet das Netzgerät vor jedem Umstecken aus.', 'Vor dem Umstecken: Netzgerät aus.'],
  ['Schaltet das Amperemeter immer in Reihe. Parallel zum Bauteil oder direkt am Netzgerät verursacht es einen Kurzschluss.', 'Das Amperemeter kommt in den Kreis. Nie direkt an Plus und Minus.'],
];

// ---------- Hilfe bei Fehlern: [Beobachtung, was zu prüfen ist] ----------
const LAMPE_AUS = [['Die Lampe bleibt aus.', 'Die Lampe bleibt aus.'], ['Ist die Lampe fest eingedreht? Sitzen alle Kabel? Verfolgt den Weg mit dem Finger von Plus nach Minus.', 'Ist die Lampe fest? Sind alle Kabel fest? Zeigt den Weg mit dem Finger: von Plus bis Minus.']];
const LAMPE_KAPUTT = [['Der Weg ist geschlossen, trotzdem leuchtet nichts.', 'Alles ist verbunden. Die Lampe ist trotzdem aus.'], ['Tauscht nacheinander Lampe, Kabel und Batterie aus. So findet ihr das defekte Teil.', 'Tauscht ein Teil nach dem anderen: Lampe, Kabel, Batterie.']];
const LAMPE_IMMER = [['Die Lampe leuchtet, egal wie die Schalter stehen.', 'Die Lampe ist immer an.'], ['Ein Weg führt am Schalter vorbei. Verfolgt jedes Kabel einzeln.', 'Der Strom geht am Schalter vorbei. Prüft jedes Kabel.']];
const FEHLER_MESSEN = [
  [['Beide Messgeräte zeigen 0.', 'Beide Geräte zeigen 0.'], ['Ist das Netzgerät eingeschaltet und aufgedreht? Ist der Stromkreis geschlossen?', 'Ist das Netzgerät an? Ist der Kreis zu?']],
  [['Die Spannung wird angezeigt, die Stromstärke ist 0.', 'Volt ist da, Ampere ist 0.'], ['Liegt das Amperemeter im Stromkreis und ist die richtige Buchse gesteckt? Sonst kann seine Sicherung defekt sein: Bescheid sagen.', 'Ist das Amperemeter im Kreis? Ist die Buchse richtig? Sonst: Bescheid sagen.']],
  [['Die Anzeige ist negativ oder der Zeiger schlägt nach links aus.', 'Vor der Zahl steht ein Minus. Oder der Zeiger geht nach links.'], ['Vertauscht am Messgerät die beiden Kabel. Vorher das Netzgerät ausschalten.', 'Netzgerät aus. Dann die 2 Kabel am Messgerät tauschen.']],
  [['Die Anzeige zeigt „1“ oder „OL“.', 'Das Gerät zeigt „1“ oder „OL“.'], ['Der Messbereich ist zu klein. Wählt den nächstgrößeren.', 'Der Messbereich ist zu klein. Wählt einen größeren.']],
];

const ORDNUNG = 'Vorab einen Aufbau mit den eigenen Geräten testen, dabei Lampen und Batterien prüfen.';
const schalterzeilen = (a, b) => [[a, a], [b, a], [a, b], [b, b]].map(z => [...z, '']);
const AN_AUS = ['Lampe an oder aus?', 'Lampe an oder aus?'];

// ---------- Versuche ----------
// aufbau.aufgabe: Schaltung aus src/core/stromkreis-physik.js, bei den Messversuchen 'R', 'L' oder 'D'
// blatt: Tabellen auf dem Arbeitsblatt. Leere Zellen werden zu Feldern zum Ausfüllen.
export const UNTERLAGEN = {
  einfach: {
    material: [BATTERIE, { id: 'schalter', name: 'Schalter', anzahl: 1 }, lampe(), kabel(3)],
    sicherheit: SICHER_BATTERIE,
    aufbauten: [{ aufgabe: 'einfach', schritte: [
      ['Legt Batterie, Schalter und Lampe wie im Schaltplan hin. Der Schalter ist offen.', 'Legt die Teile hin wie im Plan. Der Schalter ist offen.'],
      ['Verbindet den Schalter mit der Lampe.', 'Ein Kabel: vom Schalter zur Lampe.'],
      ['Verbindet die Lampe mit dem Minuspol der Batterie.', 'Ein Kabel: von der Lampe zu Minus.'],
      ['Lasst den Aufbau ansehen. Verbindet dann den Pluspol mit dem Schalter.', 'Zeigt den Aufbau eurer Lehrkraft. Dann ein Kabel: von Plus zum Schalter.'],
    ] }],
    durchfuehrung: [
      ['Schließt und öffnet den Schalter mehrmals und beobachtet die Lampe.', 'Schalter zu, Schalter auf. Schaut auf die Lampe.'],
      ['Unterbrecht den Stromkreis an einer anderen Stelle. Was passiert?', 'Macht ein anderes Kabel ab. Was passiert?'],
    ],
    fehler: [LAMPE_AUS, LAMPE_KAPUTT, LAMPE_IMMER],
    blatt: { zeichnen: ['Zeichne den Schaltplan', 'Zeichne den Schaltplan'], tabellen: [{ kopf: [['Schalter', 'Schalter'], AN_AUS], zeilen: [['offen', ''], ['geschlossen', ''], ['geschlossen, ein Kabel ab', '']] }] },
    lehrkraft: {
      vorbereitung: [ORDNUNG],
      erwartung: ['Die Lampe leuchtet nur bei geschlossenem Schalter und lückenlosem Weg.', 'Die Stelle der Unterbrechung spielt keine Rolle.'],
      typisch: ['Beide Kabel sitzen am selben Anschluss der Fassung.', 'Vorstellung „Die Lampe verbraucht Strom“: Die Stromstärke ist vor und hinter der Lampe gleich.'],
    },
  },
  leiter: {
    material: [
      BATTERIE, lampe(), kabel(3),
      { id: 'halter', name: 'Probenhalter', anzahl: 1, hinweis: 'oder zwei Krokodilklemmen' },
      { id: 'kupfer', name: 'Kupferdraht ohne Isolierung', anzahl: 1 }, { id: 'eisen', name: 'Eisennagel', anzahl: 1 }, { id: 'alu', name: 'Streifen Alufolie', anzahl: 1 },
      { id: 'holz', name: 'Holzstab', anzahl: 1 }, { id: 'kunststoff', name: 'Kunststofflineal', anzahl: 1 },
      { id: 'glas', name: 'Glasstab', anzahl: 1, ab: 2 }, { id: 'graphit', name: 'Bleistift, an beiden Enden angespitzt', anzahl: 1, ab: 2 },
      { id: 'kisten', name: 'verschlossene Kisten A und B', anzahl: 2, hinweis: 'mit zwei Kontakten außen' },
    ],
    sicherheit: [...SICHER_BATTERIE,
      { ab: 2, text: ['Fasst den Glasstab vorsichtig an. Zerbricht er, sammelt ihr die Scherben nicht selbst auf.', 'Vorsicht mit dem Glasstab. Scherben nicht anfassen!'] }],
    aufbauten: [{ aufgabe: 'probe', schritte: [
      ['Legt Batterie, Probenhalter und Lampe wie im Schaltplan hin. Der Probenhalter ist leer.', 'Legt die Teile hin wie im Plan. Der Probenhalter ist leer.'],
      ['Verbindet den Probenhalter mit der Lampe.', 'Ein Kabel: vom Probenhalter zur Lampe.'],
      ['Verbindet die Lampe mit dem Minuspol der Batterie.', 'Ein Kabel: von der Lampe zu Minus.'],
      ['Lasst den Aufbau ansehen. Verbindet dann den Pluspol mit dem Probenhalter.', 'Zeigt den Aufbau eurer Lehrkraft. Dann ein Kabel: von Plus zum Probenhalter.'],
    ] }],
    durchfuehrung: [
      ['Testet zuerst den Kupferdraht. Leuchtet die Lampe, funktioniert euer Aufbau.', 'Testet zuerst den Kupferdraht. Die Lampe muss leuchten.'],
      ['Vermutet bei jedem Gegenstand, ob er leitet. Klemmt ihn dann ein und beobachtet die Lampe.', 'Was glaubt ihr: Leitet er? Klemmt ihn ein. Schaut auf die Lampe.'],
      ['Testet beide Kisten. Schließt auf den Inhalt und öffnet sie erst danach.', 'Testet die Kisten. Was kann drin sein? Öffnet sie erst danach.'],
    ],
    fehler: [LAMPE_AUS, LAMPE_KAPUTT,
      [['Ein Metall scheint nicht zu leiten.', 'Metall leitet nicht?'], ['Der Kontakt ist schlecht oder das Metall ist lackiert oder rostig. Klemmt es an einer blanken Stelle ein.', 'Klemmt das Metall an einer sauberen Stelle ein.']]],
    blatt: { tabellen: [
      { kopf: [['Gegenstand', 'Gegenstand'], ['Vermutung: leitet?', 'Leitet er? Was glaubst du?'], AN_AUS], zeilen: [['Kupferdraht', '', ''], ['Eisennagel', '', ''], ['Alufolie', '', ''], ['Holzstab', '', ''], ['Kunststofflineal', '', ''], { ab: 2, zeile: ['Glasstab', '', ''] }, { ab: 2, zeile: ['Bleistiftmine', '', ''] }] },
      { kopf: [['Kiste', 'Kiste'], AN_AUS, ['Was könnte es sein?', 'Was kann es sein?'], ['Inhalt nach dem Öffnen', 'Das war drin']], zeilen: [['A', '', '', ''], ['B', '', '', '']] },
    ] },
    lehrkraft: {
      vorbereitung: [ORDNUNG, 'Kisten füllen: in eine einen Leiter (zum Beispiel Schlüssel, Münze), in die andere einen Isolator (zum Beispiel Radiergummi, Korken). Der Inhalt muss beide Kontakte berühren.'],
      erwartung: ['Kupfer, Eisen und Aluminium leiten, Holz, Kunststoff und Glas nicht.', 'Bei der Bleistiftmine leuchtet die Lampe je nach Mine schwächer oder gar nicht sichtbar. Vorher testen.'],
      typisch: ['„Die Lampe ist aus, also fließt gar kein Strom“: Der Test zeigt nur, ob ein Stoff gut leitet.'],
    },
  },
  lampen: {
    material: [BATTERIE, lampe(2), kabel(4), { id: 'vergleich', name: 'Vergleichslampe: Batterie, Lampe mit Fassung, 2 Kabel', anzahl: 1, klasse: true, hinweis: 'gut sichtbar aufstellen' }],
    sicherheit: [...SICHER_BATTERIE, ['Lampen werden beim Leuchten heiß. Trennt vor dem Herausdrehen die Batterie und lasst die Lampe abkühlen.', 'Lampen werden heiß. Erst die Batterie abmachen und warten. Dann herausdrehen.']],
    aufbauten: [
      { aufgabe: 'reihe', schritte: [
        ['Verbindet Lampe 1 mit Lampe 2.', 'Ein Kabel: von Lampe 1 zu Lampe 2.'],
        ['Verbindet Lampe 2 mit dem Minuspol der Batterie.', 'Ein Kabel: von Lampe 2 zu Minus.'],
        ['Lasst den Aufbau ansehen. Verbindet dann den Pluspol mit Lampe 1.', 'Zeigt den Aufbau eurer Lehrkraft. Dann ein Kabel: von Plus zu Lampe 1.'],
      ] },
      { aufgabe: 'parallel', schritte: [
        ['Trennt die Batterie und baut die Reihenschaltung ab.', 'Batterie abmachen. Alles auseinanderbauen.'],
        ['Verbindet die beiden linken Anschlüsse der Lampen miteinander und ebenso die beiden rechten.', 'Ein Kabel: linke Seite von Lampe 1 zu linker Seite von Lampe 2. Ein Kabel: rechte Seite zu rechter Seite.'],
        ['Verbindet die rechte Seite von Lampe 1 mit dem Minuspol.', 'Ein Kabel: rechte Seite von Lampe 1 zu Minus.'],
        ['Lasst den Aufbau ansehen. Verbindet dann den Pluspol mit der linken Seite von Lampe 1.', 'Zeigt den Aufbau eurer Lehrkraft. Dann ein Kabel: von Plus zur linken Seite von Lampe 1.'],
      ] },
    ],
    durchfuehrung: [
      ['Vergleicht bei beiden Schaltungen die Helligkeit mit der Vergleichslampe.', 'Wie hell sind die Lampen? Vergleicht mit der Lampe vorne.'],
      ['Trennt die Batterie, dreht eine Lampe heraus und schließt die Batterie wieder an. Was macht die andere?', 'Batterie abmachen. Eine Lampe herausdrehen. Batterie wieder dran. Was macht die andere Lampe?'],
    ],
    fehler: [LAMPE_AUS, LAMPE_KAPUTT,
      [['Eine Lampe leuchtet heller als die andere.', 'Eine Lampe ist heller.'], ['Vergleicht die Angaben auf den Sockeln. Tauscht die Lampen: Wandert der Unterschied mit, liegt es an der Lampe.', 'Steht auf beiden Lampen das Gleiche? Tauscht die Lampen und vergleicht.']]],
    blatt: { tabellen: [{ kopf: [['Schaltung', 'Schaltung'], ['Helligkeit im Vergleich zur einzelnen Lampe', 'Wie hell? Heller, gleich oder dunkler?'], ['Eine Lampe fehlt: Was macht die andere?', 'Eine Lampe ist raus. Was macht die andere?']], zeilen: [['Reihe', '', ''], ['Parallel', '', '']] }] },
    lehrkraft: {
      vorbereitung: [ORDNUNG, 'Nur Lampen mit gleicher Aufschrift in eine Gruppe geben.', 'Vergleichslampe aufbauen: eine Lampe allein an einer eigenen, gleich frischen Batterie.'],
      erwartung: ['Reihe: beide Lampen deutlich dunkler, ohne die eine geht auch die andere aus.', 'Parallel: beide fast so hell wie die einzelne Lampe, die andere leuchtet weiter.'],
      typisch: ['Bei schwachen Batterien werden auch parallele Lampen merklich dunkler.', 'Gleiche Lampen können trotzdem etwas verschieden hell sein.'],
    },
  },
  undoder: {
    material: [BATTERIE, { id: 'schalter', name: 'Schalter', anzahl: 2 }, lampe(), kabel(5)],
    sicherheit: SICHER_BATTERIE,
    aufbauten: [
      { aufgabe: 'und', schritte: [
        ['Öffnet beide Schalter. Verbindet Schalter 1 mit der Lampe.', 'Beide Schalter offen. Ein Kabel: von Schalter 1 zur Lampe.'],
        ['Verbindet die Lampe mit Schalter 2 und Schalter 2 mit dem Minuspol.', 'Ein Kabel: von der Lampe zu Schalter 2. Ein Kabel: von Schalter 2 zu Minus.'],
        ['Lasst den Aufbau ansehen. Verbindet dann den Pluspol mit Schalter 1.', 'Zeigt den Aufbau eurer Lehrkraft. Dann ein Kabel: von Plus zu Schalter 1.'],
      ] },
      { aufgabe: 'oder', schritte: [
        ['Trennt die Batterie, baut die UND-Schaltung ab und öffnet beide Schalter.', 'Batterie abmachen. Alles auseinanderbauen. Beide Schalter offen.'],
        ['Verbindet beide Schalter oben miteinander und unten miteinander.', 'Ein Kabel: oben von Schalter 1 zu Schalter 2. Ein Kabel: unten von Schalter 1 zu Schalter 2.'],
        ['Verbindet Schalter 2 unten mit der Lampe und die Lampe mit dem Minuspol.', 'Ein Kabel: von Schalter 2 unten zur Lampe. Ein Kabel: von der Lampe zu Minus.'],
        ['Lasst den Aufbau ansehen. Verbindet dann den Pluspol mit Schalter 2 oben.', 'Zeigt den Aufbau eurer Lehrkraft. Dann ein Kabel: von Plus zu Schalter 2 oben.'],
      ] },
    ],
    durchfuehrung: [['Testet bei beiden Schaltungen alle vier Schalterstellungen und tragt ein, ob die Lampe leuchtet.', 'Testet alle 4 Stellungen. Schreibt auf: Lampe an oder aus?']],
    fehler: [LAMPE_AUS, LAMPE_KAPUTT, LAMPE_IMMER],
    blatt: { tabellen: ['UND-Schaltung', 'ODER-Schaltung'].map(titel => ({ titel, kopf: [['Schalter 1', 'Schalter 1'], ['Schalter 2', 'Schalter 2'], AN_AUS], zeilen: schalterzeilen('offen', 'zu') })) },
    lehrkraft: {
      vorbereitung: [ORDNUNG, 'Schalter mit 1 und 2 beschriften.'],
      erwartung: ['UND: Die Lampe leuchtet nur, wenn beide Schalter geschlossen sind.', 'ODER: Die Lampe bleibt nur aus, wenn beide Schalter offen sind.'],
      typisch: ['Beim ODER liegt ein Schalter parallel zur Lampe oder zur Batterie. Das ist ein Kurzschluss, daher vor dem Anschließen ansehen.'],
    },
  },
  wechselschaltung: {
    material: [BATTERIE, { id: 'wechsel', name: 'Wechselschalter', anzahl: 2, hinweis: 'drei Anschlüsse, einfache Schalter genügen nicht' }, lampe(), kabel(5)],
    sicherheit: SICHER_BATTERIE,
    aufbauten: [{ aufgabe: 'wechsel', schritte: [
      ['Sucht an jedem Wechselschalter den gemeinsamen Anschluss. Er gehört zu beiden Wegen.', 'Jeder Schalter hat 3 Anschlüsse. Sucht den einzelnen Anschluss.'],
      ['Verbindet die Wege A miteinander und die Wege B miteinander.', 'Ein Kabel: von A zu A. Ein Kabel: von B zu B.'],
      ['Verbindet den gemeinsamen Anschluss von Schalter 2 mit der Lampe und die Lampe mit dem Minuspol.', 'Ein Kabel: vom einzelnen Anschluss an Schalter 2 zur Lampe. Ein Kabel: von der Lampe zu Minus.'],
      ['Lasst den Aufbau ansehen. Verbindet dann den Pluspol mit dem gemeinsamen Anschluss von Schalter 1.', 'Zeigt den Aufbau eurer Lehrkraft. Dann ein Kabel: von Plus zum einzelnen Anschluss an Schalter 1.'],
    ] }],
    durchfuehrung: [
      ['Testet alle vier Stellungen und tragt ein, ob die Lampe leuchtet.', 'Testet alle 4 Stellungen. Schreibt auf: Lampe an oder aus?'],
      ['Prüft: Ändert jeder Schalter in jeder Stellung den Zustand der Lampe?', 'Prüft: Macht jeder Schalter das Licht immer an oder aus?'],
    ],
    fehler: [LAMPE_AUS, LAMPE_KAPUTT,
      [['Ein Schalter wirkt nur manchmal.', 'Ein Schalter geht nur manchmal.'], ['Der gemeinsame Anschluss ist mit einem der Wege vertauscht. Prüft beide Schalter.', 'Der einzelne Anschluss ist falsch. Prüft beide Schalter.']]],
    blatt: { tabellen: [{ kopf: [['Schalter 1', 'Schalter 1'], ['Schalter 2', 'Schalter 2'], AN_AUS], zeilen: schalterzeilen('Weg A', 'Weg B') }] },
    lehrkraft: {
      vorbereitung: [ORDNUNG, 'Gemeinsamen Anschluss der Wechselschalter prüfen und die Wege mit A und B beschriften.'],
      erwartung: ['Wie im Plan verbunden leuchtet die Lampe, wenn beide Schalter auf demselben Weg stehen.', 'Sind A und B über Kreuz verbunden, leuchtet sie bei verschiedenen Wegen. Auch das ist eine richtige Wechselschaltung.'],
      typisch: ['Der gemeinsame Anschluss wird mit Weg A oder B verwechselt.'],
    },
  },
};

const messaufbau = (teil, bauteil) => ({ aufgabe: teil, schritte: [
  ['Schaltet das Netzgerät aus und dreht den Regler auf 0.', 'Netzgerät aus. Regler auf 0.'],
  ['Baut zuerst den Stromkreis: Pluspol, Amperemeter, ' + bauteil + ', Minuspol.', 'Baut den Kreis mit 3 Kabeln: Plus, Amperemeter, ' + bauteil + ', Minus.'],
  ['Schließt das Voltmeter mit zwei Kabeln an beide Seiten des Bauteils an.', 'Dann das Voltmeter: 2 Kabel an die 2 Seiten vom Bauteil.'],
  ['Stellt das Voltmeter auf 20 V Gleichspannung und das Amperemeter auf 200 mA Gleichstrom. Beim Amperemeter steckt ihr die Kabel in COM und mA.', 'Voltmeter: 20 V. Amperemeter: 200 mA. Beim Amperemeter: Kabel in COM und mA.'],
  ['Lasst den Aufbau prüfen. Schaltet erst dann das Netzgerät ein.', 'Zeigt den Aufbau eurer Lehrkraft. Dann Netzgerät an.'],
] });
const MESSEN = [
  ['Beginnt bei 0 V und erhöht die Spannung in gleichen Schritten bis zur erlaubten Höchstspannung. Nehmt mindestens 7 Messwerte auf.', 'Beginnt bei 0 V. Dreht langsam höher. Messt 7 Mal oder öfter.'],
  ['Lest beide Messgeräte gleichzeitig ab und tragt U und I sofort im Protokoll oder auf dem Arbeitsblatt ein. Achtet auf die Einheit: mA oder A.', 'Lest beide Geräte ab. Schreibt die Zahlen sofort auf. Steht da mA oder A?'],
  ['Dreht am Ende auf 0 zurück und schaltet das Netzgerät aus.', 'Am Ende: Regler auf 0. Netzgerät aus.'],
];
const messblatt = { messwerte: 10, zeilen: ['U in V', 'I in mA'], bauteil: 'Bauteil und Aufschrift', diagramm: true, tabellen: [{ titel: 'Widerstand berechnen: R = U : I', kopf: [['Messwert', 'Messwert'], ['U in V', 'U in V'], ['I in A', 'I in A'], ['R in Ω', 'R in Ω']], zeilen: [['bei kleiner Spannung', '', '', ''], ['bei großer Spannung', '', '', '']] }] };

UNTERLAGEN['kennlinie-widerstand'] = {
  material: [...NETZ, { id: 'widerstand', name: 'Widerstand 100 bis 220 Ω', anzahl: 1, hinweis: '2 W belastbar, sonst Höchstspannung senken' }, kabel(5)],
  sicherheit: [...SICHER_NETZ, ['Der Widerstand kann heiß werden. Fasst ihn während der Messung nicht an.', 'Der Widerstand kann heiß werden. Nicht anfassen!']],
  aufbauten: [messaufbau('R', 'Widerstand')], durchfuehrung: MESSEN, fehler: FEHLER_MESSEN, blatt: messblatt,
  lehrkraft: {
    vorbereitung: [ORDNUNG, 'Höchstspannung festlegen und an die Tafel schreiben. Sie folgt aus Belastbarkeit P und Widerstand R: U = √(P · R).', 'Das Protokoll in der App geht von 12 V und Widerständen mit 2 W aus. Bei 0,25 W muss die Gruppe die Höchstspannung dort nach der Tabelle senken.', 'Sicherungen der Amperemeter prüfen und Ersatz bereitlegen.'],
    tabelle: { kopf: ['Widerstand', 'höchstens bei 0,25 W', 'höchstens bei 2 W'], zeilen: [['100 Ω', '5,0 V', '14,1 V'], ['150 Ω', '6,1 V', '17,3 V'], ['220 Ω', '7,4 V', '20,9 V']] },
    erwartung: ['Die Punkte liegen auf einer Geraden durch den Ursprung. R ist an beiden Stellen fast gleich.', 'Bei 100 Ω und 6 V fließen etwa 60 mA, bei 220 Ω etwa 27 mA.'],
    typisch: ['mA nicht in A umgerechnet: R ist dann um den Faktor 1000 zu klein.', 'Amperemeter parallel geschaltet: Seine Sicherung löst aus.'],
  },
};
UNTERLAGEN['kennlinie-lampe'] = {
  material: [...NETZ, { id: 'lampe', name: 'Glühlampe mit Fassung', anzahl: 1, hinweis: 'zum Beispiel 12 V / 0,1 A, keine LED' }, kabel(5)],
  sicherheit: [...SICHER_NETZ, ['Die Lampe wird heiß. Fasst sie nicht an und schaut nicht aus der Nähe hinein.', 'Die Lampe wird heiß und hell. Nicht anfassen! Nicht direkt hineinschauen!']],
  aufbauten: [messaufbau('L', 'Glühlampe')],
  durchfuehrung: [...MESSEN.slice(0, 1), ['Messt unterhalb von 2 V in kleineren Schritten. Dort krümmt sich die Kennlinie am stärksten.', 'Bis 2 V: kleine Schritte.'], ...MESSEN.slice(1)],
  fehler: FEHLER_MESSEN, blatt: messblatt,
  lehrkraft: {
    vorbereitung: [ORDNUNG, 'Höchstspannung festlegen: höchstens die Nennspannung auf dem Lampensockel. An die Tafel schreiben.', 'Das Protokoll in der App geht von Lampen mit 12 V / 0,1 A aus. Bei anderer Nennspannung muss die Gruppe die Höchstspannung dort senken. Das Diagramm reicht bis 150 mA.', 'LED-Lampen aussortieren, sie zeigen eine andere Kennlinie.', 'Sicherungen der Amperemeter prüfen und Ersatz bereitlegen.', 'Zum Vergleich die Kennlinie des Widerstands bereithalten, am besten aus der Stunde davor.'],
    erwartung: ['Die Kennlinie steigt zuerst steil und wird dann flacher.', 'Der berechnete Widerstand ist bei großer Spannung deutlich größer, weil der Draht heiß wird.'],
    typisch: ['Zu schnell gemessen: Der Draht braucht nach jeder Änderung einen Moment, bis die Anzeige ruhig ist.', 'Zu wenige Werte bei kleiner Spannung: Die Krümmung ist dann kaum zu sehen.'],
  },
};

// ---------- Draht ----------
// Annahme: Konstantandraht 0,1 mm, 62 Ω je Meter. Bei 1,5 V bleibt die Stromstärke ab 15 cm unter 200 mA.
const VOLT_2 = { ...NETZ[1], hinweis: 'Gleichspannung (DC), Messbereich 2 V, sonst 20 V' };
UNTERLAGEN.drahtlaenge = {
  material: [
    { ...NETZ[0], hinweis: 'Gleichspannung (DC), etwa 1,5 V, oder eine Batterie mit 1,5 V' }, VOLT_2, NETZ[2],
    { id: 'draht', name: 'Konstantandraht, 0,1 mm dick, gut 1 m lang', anzahl: 1, hinweis: 'ohne Isolierung, gerade gespannt' },
    { id: 'meterstab', name: 'Meterstab', anzahl: 1, hinweis: 'aus Holz oder Kunststoff, nicht aus Metall' },
    { id: 'klemme', name: 'Krokodilklemmen', anzahl: 2 }, kabel(5),
  ],
  sicherheit: [
    ...SICHER_NETZ,
    ['Stellt höchstens 1,5 V ein und klemmt nie weniger als 20 cm Draht ein. Kurze Stücke lassen zu viel Strom durch und werden heiß.', 'Nur 1,5 V. Nie weniger als 20 cm Draht. Kurzer Draht wird heiß!'],
    ['Fasst den Draht nicht an, solange Strom fließt. Achtet auf die Enden: Der dünne Draht kann stechen.', 'Draht nicht anfassen, wenn Strom fließt. Die Enden können stechen.'],
  ],
  aufbauten: [{ aufgabe: 'D', schritte: [
    ['Spannt den Draht gerade am Meterstab entlang und klebt die Enden fest. Er darf sich nicht selbst berühren.', 'Draht gerade an den Meterstab kleben. Er darf keine Schleife haben.'],
    ['Schaltet das Netzgerät aus und dreht den Regler auf 0.', 'Netzgerät aus. Regler auf 0.'],
    ['Setzt eine Klemme fest bei 0 cm an, die andere bei 100 cm. Die zweite Klemme verschiebt ihr später.', 'Eine Klemme bei 0 cm. Die bleibt da. Die andere bei 100 cm. Die verschiebt ihr später.'],
    ['Baut den Stromkreis: Pluspol, Amperemeter, Klemme bei 0 cm, zweite Klemme, Minuspol.', 'Baut den Kreis mit 3 Kabeln: Plus, Amperemeter, Draht, Minus.'],
    ['Schließt das Voltmeter mit zwei Kabeln an die beiden Klemmen an.', 'Dann das Voltmeter: 2 Kabel an die 2 Klemmen.'],
    ['Stellt das Voltmeter auf 2 V (sonst 20 V) Gleichspannung und das Amperemeter auf 200 mA Gleichstrom. Beim Amperemeter steckt ihr die Kabel in COM und mA.', 'Voltmeter: 2 V oder 20 V. Amperemeter: 200 mA. Beim Amperemeter: Kabel in COM und mA.'],
    ['Lasst den Aufbau prüfen. Schaltet erst dann das Netzgerät ein und stellt etwa 1,5 V ein.', 'Zeigt den Aufbau eurer Lehrkraft. Dann Netzgerät an. Dreht auf etwa 1,5 V.'],
  ] }],
  durchfuehrung: [
    ['Beginnt mit 100 cm. Lest beide Messgeräte gleichzeitig ab und tragt ℓ, U und I sofort ein. Achtet auf die Einheit: mA oder A.', 'Beginnt mit 100 cm. Lest beide Geräte ab. Schreibt alle 3 Zahlen sofort auf. Steht da mA oder A?'],
    ['Schaltet das Netzgerät aus, setzt die zweite Klemme bei 80 cm an und messt wieder. Danach 60, 40 und 20 cm.', 'Netzgerät aus. Klemme auf 80 cm. Netzgerät an. Messen. Dann 60, 40 und 20 cm.'],
    ['Verändert nur die Länge. Die Spannung soll bei jeder Messung gleich sein, dreht sie wenn nötig nach.', 'Ändert nur die Länge. Die Spannung bleibt gleich. Ist sie anders? Dann dreht nach.'],
    ['Dreht am Ende auf 0 zurück und schaltet das Netzgerät aus.', 'Am Ende: Regler auf 0. Netzgerät aus.'],
  ],
  fehler: [...FEHLER_MESSEN,
    [['Die Werte schwanken stark.', 'Die Zahlen springen.'], ['Die Klemme hat keinen guten Kontakt. Setzt sie neu an und wischt den Draht dort ab.', 'Die Klemme sitzt schlecht. Macht sie neu fest.']],
  ],
  blatt: {
    ...messblatt, messwerte: 7, zeilen: ['ℓ in cm', 'U in V', 'I in mA', 'R in Ω'], bauteil: 'Material und Dicke des Drahtes',
    rechnung: ['Berechne für jede Länge den Widerstand: R = U : I. Rechne I vorher in Ampere um.', 'Rechne für jede Länge: R = U : I. Mache aus mA zuerst A.'],
    tabellen: [],
  },
  lehrkraft: {
    vorbereitung: [
      'Vorab einen Aufbau mit den eigenen Geräten testen und die Stromstärke bei 20 cm messen. Sie muss unter dem Messbereich und unter dem Wert bleiben, den Draht und Messgerät vertragen.',
      'Drahtstücke von etwa 110 cm zuschneiden, damit sich die Enden festkleben lassen.',
      'Konstantan verwenden: Sein Widerstand ändert sich beim Erwärmen kaum. Kupferdraht hat viel zu wenig Widerstand, das wäre fast ein Kurzschluss.',
      'Ist nur dickerer Draht da, zuerst mit der Tabelle prüfen. Das Protokoll nimmt Werte bis 3 V und 1000 mA an. Über 200 mA braucht das Amperemeter den Messbereich 10 A und ist dann ungenauer.',
      'Sicherungen der Amperemeter prüfen und Ersatz bereitlegen.',
    ],
    tabelle: { kopf: ['Konstantandraht', 'Widerstand je Meter', 'Strom bei 1,5 V und 20 cm'], zeilen: [['0,1 mm', '62 Ω', '120 mA'], ['0,2 mm', '16 Ω', '480 mA'], ['0,3 mm', '6,9 Ω', '1080 mA']] },
    erwartung: ['Die Punkte liegen auf einer Geraden durch den Ursprung: Doppelte Länge bedeutet doppelten Widerstand.', 'Bei Konstantan mit 0,1 mm Dicke sind es etwa 12 Ω bei 20 cm und 62 Ω bei 100 cm.'],
    typisch: ['Spannung und Länge gleichzeitig verändert: R stimmt trotzdem, aber der Vergleich der Stromstärken ist nicht fair.', 'mA nicht in A umgerechnet: R ist dann um den Faktor 1000 zu klein.', 'Die Länge wird vom Rand des Meterstabs statt von der ersten Klemme an gemessen.', 'Bei kurzen Stücken fällt der Übergangswiderstand der Klemmen stärker ins Gewicht.'],
  },
};
