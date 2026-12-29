<script setup>
// Bauschritte einer Schaltung. Der Schaltplan steht am Bildschirm daneben (PlanFlaeche.vue) und nur im Druck hier.
import { inject } from 'vue';
import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { messartZu } from '../../lib/messarten.js';
import { istMessung } from '../../versuche.js';
import SchaltplanMuster from './SchaltplanMuster.vue';

const props = defineProps({ aufbau: { type: Object, required: true } });
const { versuch, U, t, zeigtPlan, titelVon } = inject('unterlagen');
const { aufgabe } = props.aufbau;
const auftrag = props.aufbau.auftrag || (istMessung(versuch)
  ? messartZu(versuch.id).TEXTE.echt.auftrag
  : TEXTE.aufgabe[aufgabe][1]);
</script>

<template>
  <section class="schaltung">
    <h3>Aufbau{{ U.aufbauten.length > 1 ? `: ${titelVon(aufgabe)}` : '' }}</h3>
    <p>{{ t(auftrag) }}</p>
    <template v-if="zeigtPlan(aufgabe)">
      <div class="muster nurdruck"><SchaltplanMuster :aufgabe="aufgabe" /></div>
      <ol><li v-for="paar in aufbau.schritte" :key="paar[0]">{{ t(paar) }}</li></ol>
    </template>
    <p v-else>{{ aufbau.auftrag ? 'Plant den Aufbau selbst und zeichnet ihn auf. Lasst ihn von eurer Lehrkraft prüfen, bevor ihr anfangt.' : 'Plant die Schaltung selbst und zeichnet sie auf. Lasst sie vor dem Einschalten von eurer Lehrkraft prüfen.' }}</p>
  </section>
</template>
