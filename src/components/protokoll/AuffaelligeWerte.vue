<script setup>
// Hinweis auf Messwerte, die nicht zu den übrigen passen
import { inject } from 'vue';
import Meldung from '../Meldung.vue';

const L = inject('labor');
const { t } = L;
</script>

<template>
  <Meldung
    v-if="L.auffaellig().length" id="auffaellig" art="tipp"
    :text="`${t(['Passt nicht zu euren übrigen Werten', 'Schaut hier noch einmal'])}: ${L.auffaelligBei()}. ${t(['Messt dort noch einmal und löscht den alten Wert nur, wenn ihr euch verlesen habt. Bleibt es dabei, erwähnt es in eurem Ergebnis.', 'Messt dort noch einmal. Verlesen? Dann löscht den alten Wert. Ist es wieder so? Dann lasst ihn stehen. Schreibt es in euer Ergebnis.'])}`"
  />
</template>
