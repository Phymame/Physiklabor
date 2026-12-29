<script setup>
import { inject, onUnmounted } from 'vue';

defineProps({
  titel: { type: String, required: true },
  digital: { type: Boolean, default: false },
  glossarOffen: { type: Boolean, default: false },
});
defineEmits(['glossar']);

const L = inject('labor');
const sprachausgabe = window.speechSynthesis;

// Liest vor, was im aktuellen Schritt zu sehen ist: Überschrift, Aufgabe, Fragen und Rückmeldungen
function vorlesen() {
  if (sprachausgabe.speaking) return sprachausgabe.cancel();
  const teile = document.querySelectorAll('#panel h2, #panel h2 + p, #panel legend, #panel .meldung');
  const ansage = new SpeechSynthesisUtterance([...teile].map(e => e.textContent.trim()).join('. '));
  ansage.lang = 'de-DE';
  ansage.rate = 0.9;
  sprachausgabe.speak(ansage);
}
onUnmounted(() => sprachausgabe?.cancel());
</script>

<template>
  <header>
    <div class="kopf">
      <a id="zumMenue" class="zurueck" href="#start">Alle Versuche</a>
      <h1 tabindex="-1">{{ titel }}</h1>
      <p id="frage">{{ L.t(L.frage) }}</p>
      <div class="optionen">
        <label for="niveau">Niveau
          <select id="niveau" :value="L.S.niveau" @change="L.setzeNiveau(+$event.target.value)">
            <option value="1">Kreis – geführt</option>
            <option value="2">Dreieck – teilweise geführt</option>
            <option value="3">Quadrat – offen</option>
          </select>
        </label>
        <label class="schalter"><input id="einfach" v-model="L.S.einfach" type="checkbox">Einfache Sprache</label>
        <label v-if="digital" class="schalter">
          <input id="digital" type="checkbox" :checked="L.S.digital" @change="L.setzeDigital($event.target.checked)">Digitalanzeige
        </label>
        <button v-if="sprachausgabe" id="vorlesen" type="button" @click="vorlesen">Vorlesen</button>
        <button id="glossarKnopf" type="button" :aria-expanded="glossarOffen" aria-controls="glossar" @click="$emit('glossar')">Wörter</button>
      </div>
    </div>
  </header>
</template>
