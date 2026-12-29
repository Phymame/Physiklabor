import { ref, watch } from 'vue';

// Das Niveau gilt für die ganze Sitzung, also für alle Versuche, bis der Tab geschlossen wird.
const SPEICHERPLATZ = 'physiklabor-niveau';
const gueltig = wert => ([1, 2, 3].includes(+wert) ? +wert : null);
function gemerkt() {
  try { return gueltig(sessionStorage.getItem(SPEICHERPLATZ)); } catch { return null; }
}

export const niveau = ref(gemerkt()); // null: noch nicht gewählt, dann fragt NiveauDialog.vue

export function waehleNiveau(wert) {
  if (!gueltig(wert)) return;
  niveau.value = gueltig(wert);
  try { sessionStorage.setItem(SPEICHERPLATZ, niveau.value); } catch { /* privater Modus: gilt bis zum Neuladen */ }
}

/** Hält den Stand S eines Versuchs auf dem Niveau der Sitzung. setze: (niveau) => ändert das Niveau in S */
export function folgeNiveau(S, setze) {
  watch(niveau, n => { if (n && n !== S.niveau) setze(n); }, { immediate: true });
  // Am Zahnrad geändert oder mit einer Datei geladen: gilt ab jetzt für die ganze Sitzung.
  watch(() => S.niveau, waehleNiveau);
}
