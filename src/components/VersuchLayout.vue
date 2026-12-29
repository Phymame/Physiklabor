<script setup>
import { nextTick, onMounted, provide, ref, watch } from 'vue';
import VersuchKopf from './VersuchKopf.vue';
import SchritteNav from './SchritteNav.vue';
import SchrittKopf from './SchrittKopf.vue';
import Glossar from './Glossar.vue';
import TischAnsicht from './TischAnsicht.vue';
import kennlinie from './kennlinie/index.js';
import stromkreis from './stromkreis/index.js';

const props = defineProps({
  versuch: { type: Object, required: true },
  stand: { type: Object, default: null },
});

const { useLabor, schritte, Tischplan, Diagramm } = { kennlinie, stromkreis }[props.versuch.art];
const L = useLabor({ versuch: props.versuch.id, stand: props.stand });
provide('labor', L);

const glossarOffen = ref(false);
const tisch = ref(null);
onMounted(() => L.start(tisch.value.canvas));

// Verschwindet mit dem Schritt auch der Knopf, der ihn gewechselt hat, geht es bei der Überschrift weiter.
watch(() => L.S.schritt, async () => {
  await nextTick();
  if (document.activeElement === document.body) document.querySelector('#panel h2')?.focus({ preventScroll: true });
});
</script>

<template>
  <VersuchKopf :titel="versuch.titel" :digital="versuch.digital" :glossar-offen="glossarOffen" @glossar="glossarOffen = !glossarOffen" />
  <SchritteNav />
  <Glossar :eintraege="L.glossar" :offen="glossarOffen" />
  <main :class="{ breit: L.art() === 'nachweis', kompakt: L.art() === 'messen' }">
    <TischAnsicht v-show="L.art() !== 'nachweis'" ref="tisch" :diagramm="L.zeigtDiagramm()">
      <template #plan><component :is="Tischplan" v-bind="L.tischplan()" bedienbar /></template>
      <template #diagramm><component :is="Diagramm" /></template>
    </TischAnsicht>
    <section id="panel">
      <SchrittKopf />
      <component :is="schritte[L.art()]" :key="L.S.schritt" />
    </section>
  </main>
  <footer>
    <p>Prototyp. Alles bleibt in diesem Browser gespeichert. Es werden keine Daten an eine Schule oder Lehrkraft übertragen.</p>
  </footer>
</template>
