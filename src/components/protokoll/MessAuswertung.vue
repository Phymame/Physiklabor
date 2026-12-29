<script setup>
// Diagramm zeichnen und Widerstand berechnen, im Protokoll und auf dem Arbeitsblatt
import { inject } from 'vue';
import DrahtAuswerten from '../draht/DrahtAuswerten.vue';
import DrahtDiagramm from '../draht/DrahtDiagramm.vue';
import AuswertenSchritt from '../kennlinie/AuswertenSchritt.vue';
import KennlinienDiagramm from '../kennlinie/KennlinienDiagramm.vue';

const L = inject('labor');
const mitDraht = L.teil === 'D';
const Diagramm = mitDraht ? DrahtDiagramm : KennlinienDiagramm;
const Aufgaben = mitDraht ? DrahtAuswerten : AuswertenSchritt;
</script>

<template>
  <section id="auswerten">
    <h3>Diagramm</h3>
    <p v-if="L.guteWerte().length < 2" class="nichtdrucken">{{ L.t(L.TEXTE.echt.nochNichts) }}</p>
    <template v-else>
      <Diagramm />
      <div class="nichtdrucken teilschritte"><Aufgaben /></div>
    </template>
    <button v-if="!mitDraht && L.gezeichnet() && L.rechnungen().length" id="pruefeR" type="button" class="nichtdrucken" @click="L.pruefeRechnungen()">Rechnung prüfen</button>
  </section>
</template>
