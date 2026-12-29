import { shallowReactive } from 'vue';

/**
 * Merkt sich, was am Tisch zuletzt getan wurde. Jeder Eintrag nimmt nur zurück, was seine Aktion geändert hat.
 * Geprüftes und Eingetragenes in der Aufgabe bleibt stehen.
 */
export function useVerlauf() {
  const eintraege = shallowReactive([]);
  return {
    // reihe: gleiche Kennung direkt hintereinander zählt als eine Aktion, zum Beispiel beim Ziehen am Regler
    merke(was, zurueck, reihe) {
      if (reihe && eintraege.at(-1)?.reihe === reihe) return;
      eintraege.push({ was, zurueck, reihe });
    },
    letzte: () => eintraege.at(-1),
    nimmZurueck: () => eintraege.pop().zurueck(),
    vergiss: () => { eintraege.length = 0; },
  };
}
