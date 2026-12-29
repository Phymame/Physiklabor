<script setup>
// Alle Widerstände der Messreihe, sobald die Gruppe zwei davon selbst richtig berechnet hat
import { inject } from 'vue';
import { komma } from '../../lib/anzeige.js';

const L = inject('labor');
</script>

<template>
  <table id="widerstaende">
    <thead><tr><th>ℓ in cm</th><th>R in Ω</th></tr></thead>
    <tbody><tr v-for="(w, i) in L.guteWerte()" :key="i"><td>{{ w.l }}</td><td>{{ komma(w.R) }}</td></tr></tbody>
  </table>
</template>
