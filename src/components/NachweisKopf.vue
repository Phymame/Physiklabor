<script setup>
// Kopf und Prüfliste, in jedem Versuchsnachweis gleich
import { NIVEAU, heute } from '../lib/anzeige.js';

defineProps({
  titel: { type: String, required: true },
  stand: { type: Object, required: true },
  mitCode: { type: Boolean, default: false },
  pruefliste: { type: Array, required: true }, // { name, ok, info }
});
</script>

<template>
  <h3>{{ titel }} – {{ stand.kuerzel || 'ohne Kürzel' }}</h3>
  <p>{{ mitCode ? `Startcode ${stand.code}, ` : '' }}Niveau {{ NIVEAU[stand.niveau] }}, {{ heute() }}</p>
  <ul class="krit">
    <li v-for="{ name, ok, info } in pruefliste" :key="name" :class="ok ? 'ja' : 'nein'"><b>{{ ok ? 'Erfüllt' : 'Offen' }}</b> {{ name }}: {{ info }}</li>
  </ul>
</template>
