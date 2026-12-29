<script setup>
// Ende jedes Schritts. Im ersten Schritt kann man auch einen Stand laden oder neu beginnen.
import { inject } from 'vue';
import SchrittFuss from '../SchrittFuss.vue';
import SpeicherStand from '../SpeicherStand.vue';

const L = inject('labor');
</script>

<template>
  <SchrittFuss />
  <SpeicherStand
    v-if="L.S.schritt === 1" :mit-code="L.V.mitCode" :code-fest="Object.keys(L.S.stoffe).length > 0"
    :hinweis="L.V.mitCode ? 'Der Startcode bestimmt, was in den Kisten steckt.' : ''"
  />
</template>
