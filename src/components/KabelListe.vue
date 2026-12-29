<script setup>
import { KABELFARBEN } from '../core/index.js';

defineProps({
  kabel: { type: Array, required: true },
  namen: { type: Object, required: true }, // Buchse: Name
});
defineEmits(['entferne']);
</script>

<template>
  <ul v-if="kabel.length" class="kabel">
    <li v-for="([von, nach], i) in kabel" :key="i">
      <i :style="{ background: KABELFARBEN[i % KABELFARBEN.length] }"></i>
      <span>{{ namen[von] }} mit {{ namen[nach] }}</span>
      <button :id="'kw' + i" type="button" :aria-label="`Kabel ${namen[von]} mit ${namen[nach]} entfernen`" @click="$emit('entferne', i)">Entfernen</button>
    </li>
  </ul>
  <p v-else>Noch kein Kabel gesteckt. Tippe auf zwei Buchsen.</p>
</template>
