<script setup>
// Rahmen für alle Schaltpläne: Kabel, Buchsen und im Slot die Schaltzeichen.
import { KABELFARBEN } from '../core/index.js';
import { SCHRIFT, TINTE, alsPfad } from '../lib/anzeige.js';

defineProps({
  titel: { type: String, required: true },
  wege: { type: Array, required: true }, // je Kabel eine Liste von Punkten [x, y]
  buchsen: { type: Array, required: true }, // { id, name, ort: [x, y], kabel: Anzahl }
  bedienbar: { type: Boolean, default: false },
  gewaehlt: { type: String, default: null },
});
defineEmits(['buchse']);
</script>

<template>
  <svg viewBox="0 0 620 420" :role="bedienbar ? 'group' : 'img'" :aria-label="titel" :font-family="SCHRIFT">
    <path
      v-for="(weg, i) in wege" :key="i" :d="alsPfad(weg)" fill="none" stroke-linejoin="round"
      :stroke="bedienbar ? KABELFARBEN[i % KABELFARBEN.length] : TINTE" :stroke-width="bedienbar ? 5 : 3"
    />
    <slot />
    <template v-for="{ id, name, ort: [x, y], kabel } in buchsen" :key="id">
      <g
        v-if="bedienbar" :id="'p-' + id" role="button" tabindex="0" :data-buchse="id"
        :aria-pressed="gewaehlt === id" :aria-label="`Buchse ${name}, ${kabel} Kabel`"
        @click="$emit('buchse', id)" @keydown.enter.prevent="$emit('buchse', id)" @keydown.space.prevent="$emit('buchse', id)"
      >
        <circle class="hof" :cx="x" :cy="y" r="20" :fill="gewaehlt === id ? '#ffc400' : 'transparent'" />
        <circle :cx="x" :cy="y" r="9" :fill="kabel ? TINTE : '#fff'" :stroke="TINTE" stroke-width="3" />
      </g>
      <circle v-else-if="kabel > 1" :cx="x" :cy="y" r="5" :fill="TINTE" />
    </template>
  </svg>
</template>
