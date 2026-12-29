<script setup>
import { inject, onUnmounted, ref, watch } from 'vue';
import Icon from './Icon.vue';

const L = inject('labor');
const sprachausgabe = window.speechSynthesis;
const liest = ref(false);

function still() {
  sprachausgabe?.cancel();
  liest.value = false;
}
// Liest vor, was gerade zu sehen ist: Überschrift, Aufgabe, Fragen und Rückmeldungen
function vorlesen() {
  if (liest.value) return still();
  still();
  const teile = document.querySelectorAll('#panel h2, #panel .auftrag, #panel legend, #panel .meldung');
  const ansage = new SpeechSynthesisUtterance([...teile].map(e => e.textContent.trim()).join('. '));
  ansage.lang = 'de-DE';
  ansage.rate = 0.9;
  ansage.onend = ansage.onerror = () => { liest.value = false; };
  liest.value = true;
  sprachausgabe.speak(ansage);
}
watch(() => L.schrittKopf().titel, still);
onUnmounted(still);
</script>

<template>
  <p v-if="L.abschnittText.value" class="abschnitt">{{ L.abschnittText.value }}</p>
  <div class="aufgabenkopf">
    <h2 tabindex="-1">{{ L.schrittKopf().titel }}</h2>
    <button v-if="sprachausgabe" id="vorlesen" type="button" class="icon" aria-label="Vorlesen" title="Vorlesen" :aria-pressed="liest" @click="vorlesen"><Icon name="ton" /></button>
    <button
      id="glossarKnopf" type="button" class="icon" aria-label="Wörter erklären" title="Wörter erklären"
      :aria-expanded="L.ui.karte === 'woerter'" @click="L.schalteKarte('woerter')"
    ><Icon name="buch" /></button>
  </div>
  <p v-if="L.S.schritt === 1 && !L.ui.abschnitt" class="auftrag"><b>Forscherfrage:</b> {{ L.t(L.frage) }}</p>
  <p class="auftrag">{{ L.t(L.schrittKopf().text) }}</p>
</template>
