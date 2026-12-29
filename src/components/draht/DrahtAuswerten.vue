<script setup>
// Simulation: zwei Aufgaben nacheinander. Echter Versuch: beides untereinander (alles).
import { computed, inject } from 'vue';
import Meldung from '../Meldung.vue';
import PunkteSetzen from '../kennlinie/PunkteSetzen.vue';
import RechnenAufgabe from '../kennlinie/RechnenAufgabe.vue';
import WiderstandsTabelle from './WiderstandsTabelle.vue';

const L = inject('labor');
const zeichnen = computed(() => L.gerechnet() && L.zeichnetGerade());
const rechnen = computed(() => !!L.imProtokoll || !zeichnen.value);
</script>

<template>
  <Meldung v-if="L.rechnungen().length < 2" art="fehler" text="Dir fehlen noch Messwerte. Geh zurück zu „Messen“." />
  <RechnenAufgabe v-else-if="rechnen" />
  <button v-if="L.imProtokoll && L.rechnungen().length" id="pruefeR" type="button" class="nichtdrucken" @click="L.pruefeRechnungen()">Rechnung prüfen</button>
  <WiderstandsTabelle v-if="L.gerechnet()" />
  <PunkteSetzen v-if="zeichnen" />
</template>
