<script setup>
// Bauschritte einer Schaltung. Der Schaltplan steht am Bildschirm daneben (PlanFlaeche.vue) und nur im Druck hier.
import { inject } from 'vue';
import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import SchaltplanMuster from './SchaltplanMuster.vue';

const props = defineProps({ aufbau: { type: Object, required: true } });
const { versuch, U, t, zeigtPlan, titelVon } = inject('unterlagen');
const { aufgabe } = props.aufbau;
const auftrag = versuch.art === 'kennlinie'
  ? ['Baut eine Schaltung, mit der ihr Spannung und Stromstärke am Bauteil gleichzeitig messt.', 'Baut den Stromkreis. Messt am Bauteil Volt und Ampere.']
  : TEXTE.aufgabe[aufgabe][1];
</script>

<template>
  <section class="schaltung">
    <h3>Aufbau{{ U.aufbauten.length > 1 ? `: ${titelVon(aufgabe)}` : '' }}</h3>
    <p>{{ t(auftrag) }}</p>
    <template v-if="zeigtPlan(aufgabe)">
      <div class="muster nurdruck"><SchaltplanMuster :aufgabe="aufgabe" /></div>
      <ol><li v-for="paar in aufbau.schritte" :key="paar[0]">{{ t(paar) }}</li></ol>
    </template>
    <p v-else>Plant die Schaltung selbst und zeichnet sie auf. Lasst sie vor dem Einschalten von eurer Lehrkraft prüfen.</p>
  </section>
</template>
