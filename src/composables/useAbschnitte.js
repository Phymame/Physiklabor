import { computed } from 'vue';

/**
 * Der eine Hauptknopf eines Schritts. Ein Schritt hat einen oder mehrere Abschnitte, gezeigt wird immer nur einer.
 *
 * abschnitte  Ref auf eine Liste von { art, pruefung? }, pruefung: { id, text, fertig, tun }
 * weiter      geht zum nächsten Schritt
 */
export function useAbschnitte({ ui, abschnitte, weiter }) {
  // Ist ein früherer Abschnitt wieder offen (zum Beispiel ein Kabel entfernt), geht es dort weiter.
  const nummer = computed(() => {
    const offen = abschnitte.value.findIndex(({ pruefung }) => pruefung && !pruefung.fertig);
    return Math.min(ui.abschnitt, offen < 0 ? abschnitte.value.length - 1 : offen);
  });
  const abschnitt = computed(() => abschnitte.value[nummer.value]);

  function naechsterAbschnitt() {
    ui.abschnitt = nummer.value + 1;
    ui.meldung = {};
  }
  const hauptknopf = computed(() => {
    const { art, pruefung } = abschnitt.value;
    if (art === 'nachweis') return null;
    if (pruefung && !pruefung.fertig) return pruefung;
    if (nummer.value < abschnitte.value.length - 1) return { id: 'naechster', text: 'Weiter', tun: naechsterAbschnitt };
    return { id: 'weiter', text: 'Weiter', tun: weiter };
  });
  const abschnittText = computed(() => (abschnitte.value.length > 1 ? `Aufgabe ${nummer.value + 1} von ${abschnitte.value.length}` : ''));

  return { abschnitt, abschnittText, hauptknopf };
}
