<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { versuchZu } from './versuche.js';
import StartMenue from './components/StartMenue.vue';
import VersuchLayout from './components/VersuchLayout.vue';

const app = document.getElementById('app');
const seite = ref(null);
const stand = ref(undefined);
const vorher = ref(null);
let hashHandler = null;

function ausAdresse() {
  return location.hash.slice(1);
}

function zeigeSeite(id, neuStand) {
  const v = versuchZu(id);
  const neu = v?.id || 'start';
  const erster = !app.dataset.seite;
  if (app.dataset.seite === neu) return;
  vorher.value = seite.value;
  seite.value = neu;
  stand.value = neuStand;
  app.dataset.seite = neu;
  document.title = v ? `${v.titel} – Physiklabor` : 'Physiklabor';
  if (erster) return;
  scrollTo(0, 0);
  nextTick(() => {
    (document.getElementById('v-' + vorher.value) || app.querySelector('h1'))?.focus({ preventScroll: !!v });
  });
}

onMounted(() => {
  const start = d => {
    zeigeSeite(ausAdresse() || d?.seite, d?.stand);
    hashHandler = () => zeigeSeite(ausAdresse());
    addEventListener('hashchange', hashHandler);
  };
  window.claude?.hot?.snapshot?.(() => ({ seite: seite.value === 'start' ? undefined : seite.value, stand: window.labor?.S }));
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
});

onUnmounted(() => {
  if (hashHandler) removeEventListener('hashchange', hashHandler);
  window.speechSynthesis?.cancel();
});

const versuch = () => versuchZu(seite.value);

watch(seite, () => { window.speechSynthesis?.cancel(); });
</script>

<template>
  <StartMenue v-if="seite === 'start'" />
  <VersuchLayout v-else-if="versuch()" :key="versuch().id" :versuch="versuch()" :stand="stand" />
</template>
