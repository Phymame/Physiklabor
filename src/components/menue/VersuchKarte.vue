<script setup>
// Karte eines Versuchs. Gestartet wird nur über die beiden Knöpfe, jeder führt in seinen Modus.
import { schrittzahl } from '../../versuche.js';
import Icon from '../Icon.vue';

defineProps({
  versuch: { type: Object, required: true },
  schritt: { type: Number, default: 0 },
});
</script>

<template>
  <li class="karte">
    <svg viewBox="0 0 320 130" aria-hidden="true" fill="none" stroke="#1e2229" stroke-width="4" v-html="versuch.bild"></svg>
    <strong>{{ versuch.titel }}</strong>
    <span>{{ versuch.text }}</span>
    <em v-if="schritt"><progress :value="schritt" :max="schrittzahl(versuch)" aria-hidden="true"></progress>Simulation: Schritt {{ schritt }} von {{ schrittzahl(versuch) }}</em>
    <div class="starten">
      <a :id="'v-' + versuch.id" :href="'#' + versuch.id" :aria-label="'Simulation: ' + versuch.titel"><Icon name="blick" :groesse="18" />Simulation</a>
      <a :id="`v-${versuch.id}-real`" :href="`#${versuch.id}/real`" :aria-label="'Echter Versuch: ' + versuch.titel"><Icon name="aufbau" :groesse="18" />Echter Versuch</a>
    </div>
  </li>
</template>
