<script setup>
import { KABELFARBEN } from '../core/index.js';
import Icon from './Icon.vue';

defineProps({
  kabel: { type: Array, required: true },
  namen: { type: Object, required: true }, // Buchse: Name
});
defineEmits(['entferne']);
</script>

<template>
  <div>
    <p class="beschriftung">Deine Kabel</p>
    <ul v-if="kabel.length" class="kabel">
      <li v-for="([von, nach], i) in kabel" :key="i">
        <i :style="{ background: KABELFARBEN[i % KABELFARBEN.length] }"></i>
        <span>{{ namen[von] }} mit {{ namen[nach] }}</span>
        <button :id="'kw' + i" type="button" class="icon" title="Kabel entfernen" :aria-label="`Kabel ${namen[von]} mit ${namen[nach]} entfernen`" @click="$emit('entferne', i)"><Icon name="schliessen" :groesse="18" /></button>
      </li>
    </ul>
    <p v-else>Noch kein Kabel gesteckt. Tippe auf zwei Buchsen.</p>
  </div>
</template>
