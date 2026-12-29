<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import { klasseZu, versuchZu } from './versuche.js';
import StartMenue from './components/menue/StartMenue.vue';
import VersuchLayout from './components/VersuchLayout.vue';

const app = document.getElementById('app');
const seite = ref(null); // Kennung des Versuchs, 'klasse-7' oder 'start'
const stand = ref(null);
const versuch = computed(() => versuchZu(seite.value));
const ausAdresse = () => location.hash.slice(1);

async function zeigeSeite(id, neuerStand = null) {
  const vorher = seite.value;
  const v = versuchZu(id);
  const neu = v?.id || klasseZu(id)?.id || 'start';
  if (vorher === neu) return;
  stand.value = neuerStand;
  seite.value = neu;
  app.dataset.seite = neu;
  document.title = v ? `${v.titel} – Physiklabor` : klasseZu(neu) ? `Klasse ${klasseZu(neu).klasse} – Physiklabor` : 'Physiklabor';
  if (!vorher) return;
  await nextTick();
  scrollTo(0, 0);
  const ziel = document.getElementById(`v-${vorher}`) || app.querySelector('h1');
  ziel?.focus({ preventScroll: !!v });
}
const beiAdresse = () => zeigeSeite(ausAdresse());

function start(daten) {
  zeigeSeite(ausAdresse() || daten?.seite, daten?.stand);
  addEventListener('hashchange', beiAdresse);
}

onMounted(() => {
  // Läuft die App als Artefakt, bleibt der Stand bei einer Aktualisierung der Seite erhalten.
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => (versuch.value ? { seite: seite.value, stand: JSON.parse(JSON.stringify(window.labor.S)) } : {}));
  if (hot?.ready) hot.ready(start);
  else start(hot?.data);
});
onUnmounted(() => removeEventListener('hashchange', beiAdresse));
</script>

<template>
  <VersuchLayout v-if="versuch" :key="versuch.id" :versuch="versuch" :stand="stand" />
  <StartMenue v-else-if="seite" :auswahl="klasseZu(seite)" />
</template>
