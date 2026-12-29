<script setup>
defineProps({
  versuch: { type: Object, required: true },
  schritt: { type: Number, default: 0 },
});
</script>

<template>
  <li>
    <a class="karte" :href="'#' + versuch.id" :id="'v-' + versuch.id">
      <svg viewBox="0 0 320 130" aria-hidden="true" fill="none" stroke="#141a2e" stroke-width="4" v-html="versuch.bild"></svg>
      <strong>{{ versuch.titel }}</strong>
      <span>{{ versuch.thema }}</span>
      <em v-if="schritt">Begonnen, weiter bei Schritt {{ schritt }}</em>
    </a>
  </li>
</template>
