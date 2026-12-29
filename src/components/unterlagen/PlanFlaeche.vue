<script setup>
// Schaltplan groß neben der Anleitung, an der Stelle des Tischs in der Simulation
import { computed, inject, ref } from 'vue';
import SchaltplanMuster from './SchaltplanMuster.vue';

const { versuch, U, zeigtPlan, zeigePlan, titelVon } = inject('unterlagen');
const nummer = ref(0);
const aufgabe = computed(() => U.aufbauten[nummer.value].aufgabe);
</script>

<template>
  <section class="planflaeche" aria-label="Schaltplan">
    <div v-if="U.aufbauten.length > 1" class="schwebt umschalter" role="group" aria-label="Schaltung">
      <button v-for="(a, i) in U.aufbauten" :id="'schaltung-' + a.aufgabe" :key="a.aufgabe" type="button" :aria-pressed="nummer === i" @click="nummer = i">{{ titelVon(a.aufgabe) }}</button>
    </div>
    <SchaltplanMuster v-if="zeigtPlan(aufgabe)" :key="aufgabe" :aufgabe="aufgabe" />
    <div v-else class="verborgen">
      <p>{{ versuch.art === 'baukasten' ? 'Plant den Aufbau zuerst selbst und zeichnet ihn auf.' : 'Plant die Schaltung zuerst selbst und zeichnet sie auf.' }}</p>
      <button :id="'plan-' + aufgabe" type="button" @click="zeigePlan(aufgabe)">{{ versuch.art === 'baukasten' ? 'Hilfe: Zeichnung und Schritte zeigen' : 'Hilfe: Schaltplan und Schritte zeigen' }}</button>
    </div>
  </section>
</template>
