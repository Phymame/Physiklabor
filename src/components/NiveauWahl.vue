<script setup>
// Niveau wählen, gleich in Simulation und echtem Versuch
import { NIVEAUS } from '../lib/niveaus.js';

defineProps({ niveau: { type: Number, required: true } });
defineEmits(['waehle']);
</script>

<template>
  <fieldset id="niveau" class="gruppe">
    <legend>Niveau</legend>
    <label v-for="n in NIVEAUS" :key="n.wert" class="wahl niveau">
      <input :id="'niveau-' + n.wert" type="radio" name="niveau" :value="n.wert" :checked="niveau === n.wert" @change="$emit('waehle', n.wert)">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path :d="n.form" /></svg>
      <span>{{ n.name }}</span><small>{{ n.info }}</small>
    </label>
  </fieldset>
</template>
