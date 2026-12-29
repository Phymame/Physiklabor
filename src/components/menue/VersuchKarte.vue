<script setup>
import { schrittzahl } from '../../versuche.js';

defineProps({
  versuch: { type: Object, required: true },
  schritt: { type: Number, default: 0 },
});
</script>

<template>
  <li>
    <a class="karte" :href="'#' + versuch.id" :id="'v-' + versuch.id">
      <svg viewBox="0 0 320 130" aria-hidden="true" fill="none" stroke="#1e2229" stroke-width="4" v-html="versuch.bild"></svg>
      <strong>{{ versuch.titel }}</strong>
      <span>{{ versuch.text }}</span>
      <em v-if="schritt"><progress :value="schritt" :max="schrittzahl(versuch)" aria-hidden="true"></progress>Schritt {{ schritt }} von {{ schrittzahl(versuch) }}</em>
    </a>
  </li>
</template>
