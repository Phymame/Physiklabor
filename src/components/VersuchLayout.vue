<script setup>
import { computed, nextTick, onMounted, onUnmounted, provide, ref } from 'vue';
import VersuchKopf from './VersuchKopf.vue';
import SchritteNav from './SchritteNav.vue';
import Glossar from './Glossar.vue';
import TischAnsicht from './TischAnsicht.vue';
import StromkreisPanel from './stromkreis/StromkreisPanel.vue';
import KennliniePanel from './kennlinie/KennliniePanel.vue';
import { useStromkreis } from '../composables/useStromkreis.js';
import { useKennlinie } from '../composables/useKennlinie.js';

const props = defineProps({
  versuch: { type: Object, required: true },
  stand: { type: [Object, null], default: null },
});

const controller = new AbortController();
const L = props.versuch.id === 'kennlinie'
  ? useKennlinie({ versuch: props.versuch.id, stand: props.stand, signal: controller.signal })
  : useStromkreis({ versuch: props.versuch.id === 'schalter' ? 'schalter' : 'stromkreis', stand: props.stand, signal: controller.signal });

provide('labor', L);
const glossarOffen = ref(false);
const tisch = ref(null);
const klass = computed(() => L.istDiagramm?.() ? 'breit' : '');

onMounted(async () => {
  await nextTick();
  L.start(tisch.value?.c3d);
});

onUnmounted(() => {
  controller.abort();
  window.speechSynthesis?.cancel();
});
</script>

<template>
  <VersuchKopf :titel="L.V?.titel || 'U-I-Kennlinie'" :digital="props.versuch.id === 'kennlinie'" :glossar-offen="glossarOffen" @glossar="glossarOffen = !glossarOffen" />
  <SchritteNav />
  <main :class="klass" :data-schritt="L.S.schritt">
    <TischAnsicht ref="tisch" :diagramm="L.istDiagramm?.()" />
    <section id="panel" aria-live="polite">
      <StromkreisPanel v-if="props.versuch.id !== 'kennlinie'" />
      <KennliniePanel v-else />
    </section>
  </main>
  <Glossar :eintraege="L.glossar" :offen="glossarOffen" />
</template>
