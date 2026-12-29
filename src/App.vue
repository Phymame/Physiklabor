<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue';
import { ladeVersuch } from './baukasten/register.js';
import { klasseZu, versuchZu } from './versuche.js';
import { niveau, waehleNiveau } from './composables/useNiveau.js';
import Datenschutz from './components/Datenschutz.vue';
import NiveauDialog from './components/NiveauDialog.vue';
import StartMenue from './components/menue/StartMenue.vue';
import VersuchLayout from './components/VersuchLayout.vue';
import UnterlagenAnsicht from './components/unterlagen/UnterlagenAnsicht.vue';

const app = document.getElementById('app');
const seite = ref(null); // Kennung des Versuchs ('einfach', als echter Versuch 'einfach/real'), 'klasse-7', 'datenschutz' oder 'start'
const stand = ref(null);
const versuchAus = adresse => versuchZu(adresse?.split('/')[0]);
const versuch = computed(() => versuchAus(seite.value));
const echt = computed(() => !!versuch.value && seite.value.endsWith('/real'));
const ausAdresse = () => location.hash.slice(1);

async function zeigeSeite(id, neuerStand = null) {
  const vorher = seite.value;
  const v = versuchAus(id);
  const neu = (v && v.id + (id.endsWith('/real') ? '/real' : '')) || klasseZu(id)?.id || (id === 'datenschutz' ? id : 'start');
  if (vorher === neu) return;
  if (v) await ladeVersuch(v.id);
  if (vorher !== seite.value) return; // inzwischen woanders hingegangen
  stand.value = neuerStand;
  seite.value = neu;
  app.dataset.seite = neu;
  document.title = v ? `${v.titel} – Physiklabor` : klasseZu(neu) ? `Klasse ${klasseZu(neu).klasse} – Physiklabor` : neu === 'datenschutz' ? 'Datenschutz – Physiklabor' : 'Physiklabor';
  if (!vorher) return;
  await nextTick();
  scrollTo(0, 0);
  const ziel = document.getElementById(`v-${vorher.replace('/', '-')}`) || app.querySelector('h1');
  ziel?.focus({ preventScroll: !!v });
}

async function niveauFertig(wert) {
  waehleNiveau(wert);
  await nextTick();
  app.querySelector('h1')?.focus({ preventScroll: true });
}
const beiAdresse = () => zeigeSeite(ausAdresse());

function start(daten) {
  if (!niveau.value) waehleNiveau(daten?.niveau);
  zeigeSeite(ausAdresse() || daten?.seite, daten?.stand);
  addEventListener('hashchange', beiAdresse);
}

onMounted(() => {
  // Läuft die App als Artefakt, bleibt der Stand bei einer Aktualisierung der Seite erhalten.
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ niveau: niveau.value, ...(versuch.value && { seite: seite.value, stand: JSON.parse(JSON.stringify(window.labor.S)) }) }));
  if (hot?.ready) hot.ready(start);
  else start(hot?.data);
});
onUnmounted(() => removeEventListener('hashchange', beiAdresse));
</script>

<template>
  <UnterlagenAnsicht v-if="echt" :key="seite" :versuch="versuch" :stand="stand" />
  <VersuchLayout v-else-if="versuch" :key="versuch.id" :versuch="versuch" :stand="stand" />
  <Datenschutz v-else-if="seite === 'datenschutz'" />
  <StartMenue v-else-if="seite" :auswahl="klasseZu(seite)" />
  <NiveauDialog v-if="seite && seite !== 'datenschutz' && !niveau" @fertig="niveauFertig" />
</template>
