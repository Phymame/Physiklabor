<script setup>
// Karte, die auf dem Tisch liegt: Einstellungen oder Wörter. Die Aufgabe daneben bleibt lesbar.
import { inject, nextTick, ref, watch } from 'vue';
import Einstellungen from './Einstellungen.vue';
import Icon from './Icon.vue';
import Woerter from './Woerter.vue';

defineProps({ digital: { type: Boolean, default: false } });
const L = inject('labor');
const titel = ref(null);
const KNOPF = { einstellungen: 'einstellungen', woerter: 'glossarKnopf' };

watch(() => L.ui.karte, async offen => {
  await nextTick();
  if (offen) titel.value?.focus({ preventScroll: true });
});
function schliesse() {
  const knopf = KNOPF[L.ui.karte];
  L.ui.karte = '';
  document.getElementById(knopf)?.focus();
}
</script>

<template>
  <section v-if="L.ui.karte" id="karte" class="karte-tisch" aria-labelledby="kartentitel" @keydown.esc="schliesse">
    <header>
      <h2 id="kartentitel" ref="titel" tabindex="-1">{{ L.ui.karte === 'woerter' ? 'Wörter' : 'Einstellungen' }}</h2>
      <button id="karteZu" type="button" class="icon" aria-label="Schließen" title="Schließen" @click="schliesse"><Icon name="schliessen" /></button>
    </header>
    <Woerter v-if="L.ui.karte === 'woerter'" :eintraege="L.glossar" />
    <Einstellungen v-else :digital="digital" />
  </section>
</template>
