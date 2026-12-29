<script setup>
import { inject, nextTick, watch } from 'vue';
const L = inject('labor');

watch(() => L.S.schritt, async () => {
  await nextTick();
  const leiste = document.getElementById('schritte');
  const ak = document.getElementById('s' + L.S.schritt)?.parentElement;
  if (leiste && ak) leiste.scrollLeft = ak.offsetLeft - leiste.offsetLeft - (leiste.clientWidth - ak.offsetWidth) / 2;
}, { immediate: true });
</script>

<template>
  <nav aria-label="Versuchsschritte">
    <ol id="schritte">
      <li v-for="(n, i) in L.schrittNamen" :key="i">
        <button type="button" :id="'s' + (i + 1)" :aria-current="L.S.schritt === i + 1 ? 'step' : undefined" @click="L.setSchritt(i + 1)">{{ n }}{{ L.schrittFertig(i + 1) ? ' ✓' : '' }}</button>
      </li>
    </ol>
  </nav>
</template>
