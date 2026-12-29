<script setup>
// Schon geöffnete Hilfen. Eine neue rückt ins Bild.
import { inject, nextTick, ref, watch } from 'vue';
import Meldung from './Meldung.vue';

const L = inject('labor');
const liste = ref(null);
watch(() => L.hilfen().offen.length, async (neu, alt) => {
  await nextTick();
  if (neu > alt) liste.value?.lastElementChild?.scrollIntoView({ block: 'nearest' });
});
</script>

<template>
  <div v-if="L.hilfen().offen.length" ref="liste" class="gruppe">
    <Meldung v-for="(text, i) in L.hilfen().offen" :key="i" art="tipp" :text="`Hilfe ${i + 1}: ${text}`" />
  </div>
</template>
