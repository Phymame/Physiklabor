<script setup>
// Wörter als Karte auf dem Tisch. Die Aufgabe daneben bleibt lesbar.
import { computed, inject, nextTick, ref, watch } from 'vue';
import Icon from './Icon.vue';
import Woerter from './Woerter.vue';

const L = inject('labor');
const titel = ref(null);
const offen = computed(() => L.ui.karte === 'woerter');

watch(offen, async () => {
  await nextTick();
  titel.value?.focus({ preventScroll: true });
});
function schliesse() {
  L.ui.karte = '';
  document.getElementById('glossarKnopf')?.focus();
}
</script>

<template>
  <section v-if="offen" id="karte" class="klappkarte karte-tisch" aria-labelledby="kartentitel" @keydown.esc="schliesse">
    <header>
      <h2 id="kartentitel" ref="titel" tabindex="-1">Wörter</h2>
      <button id="karteZu" type="button" class="icon" aria-label="Schließen" title="Schließen" @click="schliesse"><Icon name="schliessen" /></button>
    </header>
    <Woerter :eintraege="L.glossar" />
  </section>
</template>
