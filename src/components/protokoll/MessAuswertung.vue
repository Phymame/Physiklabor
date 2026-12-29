<script setup>
// Diagramm zeichnen und Widerstand berechnen, im Protokoll und auf dem Arbeitsblatt
import { inject } from 'vue';
import AuswertenSchritt from '../kennlinie/AuswertenSchritt.vue';
import KennlinienDiagramm from '../kennlinie/KennlinienDiagramm.vue';

const L = inject('labor');
</script>

<template>
  <section id="auswerten">
    <h3>Diagramm</h3>
    <p v-if="L.guteWerte().length < 2" class="nichtdrucken">{{ L.t(['Hier zeichnet ihr eure Kennlinie, sobald ihr gemessen habt.', 'Zuerst messen. Dann zeichnet ihr hier.']) }}</p>
    <template v-else>
      <KennlinienDiagramm />
      <div class="nichtdrucken teilschritte"><AuswertenSchritt /></div>
    </template>
    <button v-if="L.gezeichnet() && L.rechnungen().length" id="pruefeR" type="button" class="nichtdrucken" @click="L.pruefeRechnungen()">Rechnung prüfen</button>
  </section>
</template>
