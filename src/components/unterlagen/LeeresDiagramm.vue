<script setup>
import { inject } from 'vue';
import { messartZu } from '../../lib/messarten.js';

const { versuch, t } = inject('unterlagen');
const { achsen } = messartZu(versuch.id).TEXTE.echt;
const gitter = Array.from({ length: 27 }, (_, i) => i);
</script>

<template>
  <p>{{ t(achsen) }}</p>
  <svg class="gitter" viewBox="0 0 560 380" role="img" aria-label="Leeres Diagramm zum Zeichnen">
    <path v-for="i in gitter" :key="'x' + i" :d="`M${20 + i * 20} 20V360`" stroke="#b9c0cc" />
    <path v-for="i in gitter.slice(0, 18)" :key="'y' + i" :d="`M20 ${20 + i * 20}H540`" stroke="#b9c0cc" />
    <path d="M20 8V360H552M14 18L20 6l6 12M542 354l12 6-12 6" fill="none" stroke="#141a2e" stroke-width="2.5" />
  </svg>
</template>
