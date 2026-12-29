<script setup>
// Niveau wählen, gleich in Simulation und echtem Versuch
defineProps({ niveau: { type: Number, required: true } });
defineEmits(['waehle']);
const NIVEAUS = [
  { wert: 1, name: 'Kreis', info: 'geführt', form: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z' },
  { wert: 2, name: 'Dreieck', info: 'teilweise geführt', form: 'M12 3l10 18H2z' },
  { wert: 3, name: 'Quadrat', info: 'offen', form: 'M4 4h16v16H4z' },
];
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
