// Feste Texte für die Zusammenfassung in der Mappe, je Versuch als Paar [Standard, einfache Sprache].
// weg: So wurde in der Simulation experimentiert, echt: dasselbe mit echten Geräten, aus Sicht der Gruppe. merke: Ergebnis, erscheint erst, wenn der Versuch vollständig und richtig ist.
export const MAPPE = {
  einfach: {
    weg: ['Ich habe Batterie, Schalter und Lampe mit Kabeln zu einem Stromkreis verbunden. Dann habe ich den Schalter geöffnet und geschlossen und die Lampe beobachtet.', 'Ich habe Batterie, Schalter und Lampe mit Kabeln verbunden. Dann habe ich den Schalter auf und zu gemacht. Ich habe auf die Lampe geschaut.'],
    echt: ['Wir haben Batterie, Schalter und Lampe mit Kabeln zu einem Stromkreis verbunden. Dann haben wir den Schalter geöffnet und geschlossen, den Kreis an einer Stelle unterbrochen und die Lampe beobachtet.', 'Wir haben Batterie, Schalter und Lampe mit Kabeln verbunden. Dann haben wir den Schalter auf und zu gemacht. Wir haben auch ein Kabel abgemacht. Wir haben auf die Lampe geschaut.'],
    merke: ['Strom fließt nur im geschlossenen Stromkreis. Die Stromstärke ist vor und hinter der Lampe gleich. Die Batterie liefert Energie, die Lampe wandelt sie in Licht und Wärme um.', 'Strom fließt nur, wenn der Kreis geschlossen ist. Vor und hinter der Lampe fließt gleich viel Strom. Die Lampe macht aus Energie Licht und Wärme.'],
  },
  leiter: {
    weg: ['Ich habe einen Teststromkreis mit Batterie, Lampe und Probenhalter gebaut. Dann habe ich verschiedene Gegenstände und verschlossene Kisten eingesetzt und die Lampe beobachtet.', 'Ich habe einen Stromkreis mit einem Probenhalter gebaut. Dann habe ich Gegenstände und Kisten eingelegt. Ich habe auf die Lampe geschaut.'],
    echt: ['Wir haben einen Teststromkreis mit Batterie, Lampe und Probenhalter gebaut. Dann haben wir verschiedene Gegenstände und zwei verschlossene Kisten getestet und die Lampe beobachtet.', 'Wir haben einen Stromkreis mit einem Probenhalter gebaut. Dann haben wir Gegenstände und zwei Kisten getestet. Wir haben auf die Lampe geschaut.'],
    merke: ['Metalle und Graphit leiten den elektrischen Strom, sie sind Leiter. Stoffe wie Kunststoff, Holz und Glas leiten ihn praktisch nicht, sie sind Isolatoren.', 'Metalle und Graphit leiten Strom. Sie heißen Leiter. Kunststoff, Holz und Glas leiten nicht. Sie heißen Isolatoren.'],
  },
  lampen: {
    weg: ['Ich habe zwei gleiche Lampen zuerst in Reihe und dann parallel an die Batterie angeschlossen. Ich habe die Helligkeit verglichen und jeweils eine Lampe herausgedreht.', 'Ich habe zwei Lampen angeschlossen: zuerst in Reihe, dann parallel. Ich habe geschaut, wie hell sie sind. Dann habe ich eine Lampe herausgedreht.'],
    echt: ['Wir haben zwei gleiche Lampen zuerst in Reihe und dann parallel an die Batterie angeschlossen. Wir haben die Helligkeit mit einer einzelnen Lampe verglichen und jeweils eine Lampe herausgedreht.', 'Wir haben zwei Lampen angeschlossen: zuerst in Reihe, dann parallel. Wir haben geschaut, wie hell sie sind. Dann haben wir eine Lampe herausgedreht.'],
    merke: ['In der Reihenschaltung gibt es nur einen Weg: Die Lampen leuchten dunkler, und fehlt eine, gehen alle aus. In der Parallelschaltung hat jede Lampe einen eigenen Weg: Sie leuchten fast so hell wie eine einzelne, und die andere leuchtet weiter. Am Knoten teilt sich der Strom auf.', 'In Reihe: ein Weg. Die Lampen sind dunkler. Fehlt eine, gehen alle aus. Parallel: Jede Lampe hat einen eigenen Weg. Sie sind hell. Fehlt eine, bleibt die andere an. Der Strom teilt sich auf.'],
  },
  undoder: {
    weg: ['Ich habe zwei Schalter und eine Lampe zu einer UND-Schaltung und zu einer ODER-Schaltung verbunden. Für alle vier Schalterstellungen habe ich beobachtet, ob die Lampe leuchtet.', 'Ich habe zwei Schalter und eine Lampe verbunden: einmal als UND, einmal als ODER. Ich habe alle 4 Stellungen getestet.'],
    echt: ['Wir haben zwei Schalter und eine Lampe zu einer UND-Schaltung und zu einer ODER-Schaltung verbunden. Für alle vier Schalterstellungen haben wir beobachtet, ob die Lampe leuchtet.', 'Wir haben zwei Schalter und eine Lampe verbunden: einmal als UND, einmal als ODER. Wir haben alle 4 Stellungen getestet.'],
    merke: ['UND-Schaltung: Die Schalter liegen in Reihe, beide müssen geschlossen sein. ODER-Schaltung: Die Schalter liegen parallel, einer genügt.', 'UND: Die Schalter sind in Reihe. Beide müssen zu sein. ODER: Die Schalter sind parallel. Einer reicht.'],
  },
  wechselschaltung: {
    weg: ['Ich habe zwei Wechselschalter mit zwei Leitungen A und B verbunden und die Lampe angeschlossen. Für alle vier Stellungen habe ich beobachtet, ob die Lampe leuchtet.', 'Ich habe zwei Wechselschalter mit zwei Kabeln verbunden. Dann habe ich alle 4 Stellungen getestet.'],
    echt: ['Wir haben zwei Wechselschalter mit zwei Leitungen A und B verbunden und die Lampe angeschlossen. Für alle vier Stellungen haben wir beobachtet, ob die Lampe leuchtet.', 'Wir haben zwei Wechselschalter mit zwei Kabeln verbunden. Dann haben wir alle 4 Stellungen getestet.'],
    merke: ['Mit zwei Wechselschaltern lässt sich eine Lampe von zwei Stellen aus schalten. Jeder Schalter wechselt zwischen zwei Wegen und kann den Stromkreis in jeder Stellung schließen oder öffnen.', 'Mit zwei Wechselschaltern kannst du eine Lampe von zwei Stellen an und aus machen. Jeder Schalter wechselt zwischen zwei Wegen.'],
  },
  drahtlaenge: {
    weg: ['Ich habe einen Messdraht an ein Netzgerät angeschlossen und mit dem Schieber verschiedene Längen eingestellt. Zu jeder Länge habe ich Spannung und Stromstärke gemessen und daraus den Widerstand bestimmt. Die Spannung blieb dabei gleich.', 'Ich habe einen Draht angeschlossen. Mit dem Schieber habe ich die Länge geändert. Ich habe jedes Mal Spannung und Stromstärke gemessen. Daraus kommt der Widerstand.'],
    echt: ['Wir haben einen Messdraht am Meterstab befestigt und mit zwei Klemmen verschieden lange Stücke in den Stromkreis eingebaut. Zu jeder Länge haben wir Spannung und Stromstärke gemessen und daraus den Widerstand bestimmt.', 'Wir haben einen Draht am Meterstab festgemacht. Mit der Klemme haben wir die Länge geändert. Wir haben jedes Mal Spannung und Stromstärke gemessen. Daraus kommt der Widerstand.'],
    merke: ['Der Widerstand eines Drahtes ist proportional zu seiner Länge: Doppelte Länge bedeutet doppelten Widerstand. Das gilt, wenn Material und Dicke gleich bleiben.', 'Doppelt so langer Draht: doppelt so viel Widerstand. Das gilt für das gleiche Material und die gleiche Dicke.'],
  },
  'kennlinie-widerstand': {
    weg: ['Ich habe einen Widerstand an ein regelbares Netzgerät angeschlossen und die Spannung schrittweise erhöht. Zu jeder Spannung habe ich die Stromstärke gemessen und die Werte in ein Diagramm eingetragen.', 'Ich habe einen Widerstand angeschlossen. Ich habe die Spannung Schritt für Schritt größer gemacht. Ich habe jedes Mal die Stromstärke gemessen. Dann habe ich das Diagramm gezeichnet.'],
    echt: ['Wir haben einen Widerstand an ein regelbares Netzgerät angeschlossen und die Spannung schrittweise erhöht. Zu jeder Spannung haben wir die Stromstärke gemessen und die Werte in ein Diagramm eingetragen.', 'Wir haben einen Widerstand angeschlossen. Wir haben die Spannung Schritt für Schritt größer gemacht. Wir haben jedes Mal die Stromstärke gemessen. Dann haben wir das Diagramm gezeichnet.'],
    merke: ['Die Kennlinie des Widerstands ist eine Gerade durch den Ursprung: Spannung und Stromstärke sind proportional. Der Widerstand R = U : I bleibt gleich.', 'Die Linie ist gerade und beginnt bei 0. Doppelte Spannung heißt doppelter Strom. R = U : I bleibt gleich.'],
  },
  'kennlinie-lampe': {
    weg: ['Ich habe eine Glühlampe an ein regelbares Netzgerät angeschlossen und die Spannung schrittweise erhöht. Zu jeder Spannung habe ich die Stromstärke gemessen und die Kennlinie mit der eines Widerstands verglichen.', 'Ich habe eine Glühlampe angeschlossen. Ich habe die Spannung Schritt für Schritt größer gemacht. Ich habe jedes Mal die Stromstärke gemessen. Dann habe ich mit dem Widerstand verglichen.'],
    echt: ['Wir haben eine Glühlampe an ein regelbares Netzgerät angeschlossen und die Spannung schrittweise erhöht. Zu jeder Spannung haben wir die Stromstärke gemessen und die Werte in ein Diagramm eingetragen.', 'Wir haben eine Glühlampe angeschlossen. Wir haben die Spannung Schritt für Schritt größer gemacht. Wir haben jedes Mal die Stromstärke gemessen. Dann haben wir das Diagramm gezeichnet.'],
    merke: ['Die Kennlinie der Glühlampe ist gekrümmt und wird immer flacher. Der Glühdraht wird heiß, dadurch steigt sein Widerstand.', 'Die Linie der Lampe ist gebogen und wird flacher. Der Draht wird heiß. Dann ist sein Widerstand größer.'],
  },
};
