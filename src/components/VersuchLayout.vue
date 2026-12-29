<script setup>
import { nextTick, onMounted, provide, ref, watch } from 'vue';
import HilfeListe from './HilfeListe.vue';
import SchrittFuss from './SchrittFuss.vue';
import SchrittKopf from './SchrittKopf.vue';
import TischAnsicht from './TischAnsicht.vue';
import TischKarte from './TischKarte.vue';
import VersuchKopf from './VersuchKopf.vue';
import baukasten from '../baukasten/index.js';
import draht from './draht/index.js';
import kennlinie from './kennlinie/index.js';
import stromkreis from './stromkreis/index.js';

const props = defineProps({
  versuch: { type: Object, required: true },
  stand: { type: Object, default: null },
});

const { useLabor, schritte, Tischplan, Diagramm, planname } = { baukasten, draht, kennlinie, stromkreis }[props.versuch.art];
const L = useLabor({ versuch: props.versuch.id, stand: props.stand });
provide('labor', L);

const tisch = ref(null);
const inhalt = ref(null);
onMounted(() => L.start(tisch.value.canvas));

// Neue Aufgabe: von oben lesen. Ist mit der alten auch der benutzte Knopf verschwunden, geht es bei der Überschrift weiter.
watch(() => [L.S.schritt, L.abschnitt.value.art], async () => {
  await nextTick();
  inhalt.value.scrollTop = 0;
  if (document.activeElement === document.body) document.querySelector('#panel h2')?.focus({ preventScroll: true });
});
</script>

<template>
  <div class="versuch">
    <VersuchKopf :versuch="versuch" />
    <main :class="{ breit: L.art() === 'nachweis', kompakt: L.art() === 'messen' }">
      <TischAnsicht v-show="L.art() !== 'nachweis'" ref="tisch" :diagramm="L.zeigtDiagramm()" :planname="planname">
        <template #plan><component :is="Tischplan" v-bind="L.tischplan()" bedienbar /></template>
        <template #diagramm><component :is="Diagramm" /></template>
      </TischAnsicht>
      <TischKarte />
      <section id="panel" aria-label="Aufgabe">
        <div ref="inhalt" class="inhalt">
          <SchrittKopf />
          <component :is="schritte[L.art()]" :key="L.S.schritt" />
          <HilfeListe />
        </div>
        <SchrittFuss />
      </section>
    </main>
  </div>
</template>
