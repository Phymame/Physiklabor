<script setup>
import { inject, nextTick, ref, watch } from 'vue';

const L = inject('labor');
const leiste = ref(null);

// Auf schmalen Geräten den aktuellen Schritt in die Mitte rücken
watch(() => L.S.schritt, async () => {
  await nextTick();
  const nav = leiste.value;
  const aktiv = nav?.querySelector('[aria-current]')?.parentElement;
  if (aktiv) nav.scrollLeft = aktiv.offsetLeft - nav.offsetLeft - (nav.clientWidth - aktiv.offsetWidth) / 2;
}, { immediate: true });
</script>

<template>
  <nav aria-label="Versuchsschritte">
    <ol id="schritte" ref="leiste">
      <li v-for="(name, i) in L.schrittNamen" :key="i">
        <button :id="'s' + (i + 1)" type="button" :aria-current="L.S.schritt === i + 1 ? 'step' : undefined" @click="L.geheZu(i + 1)">
          {{ name }}{{ L.schrittFertig(i + 1) ? ' ✓' : '' }}
        </button>
      </li>
    </ol>
  </nav>
</template>
