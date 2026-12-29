<script setup>
import { ZEICHENFLAECHE as F } from '../../lib/protokoll/zeichnung.js';

defineProps({ striche: { type: Array, required: true } });
</script>

<template>
  <svg :viewBox="`0 0 ${F.breite} ${F.hoehe}`" role="img" aria-label="Gezeichneter Schaltplan" fill="none" stroke="#141a2e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <polyline v-for="(s, i) in striche" :key="i" :points="s.join(' ')" />
  </svg>
</template>
