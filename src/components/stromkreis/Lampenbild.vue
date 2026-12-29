<script setup>
// Kleines Abbild einer Lampe, damit man sie auch auf dem Handy neben der Aufgabe sieht
import Schaltzeichen from './Schaltzeichen.vue';

defineProps({
  hell: { type: Number, default: 0 },
  raus: { type: Boolean, default: false },
  text: { type: String, default: '' },
});
</script>

<template>
  <figure class="lampenbild">
    <svg viewBox="0 0 120 64" role="img" :aria-label="'Lampe ' + (raus ? 'herausgedreht' : hell > 0.05 ? 'leuchtet' : 'leuchtet nicht')">
      <Schaltzeichen typ="lampe" :hell="hell" :raus="raus" />
    </svg>
    <figcaption v-if="text">{{ text }}</figcaption>
  </figure>
</template>
