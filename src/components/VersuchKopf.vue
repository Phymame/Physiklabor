<script setup>
import { inject, onMounted, ref } from 'vue';
const props = defineProps({
  titel: { type: String, required: true },
  digital: { type: Boolean, default: false },
  glossarOffen: { type: Boolean, default: false },
});
const emit = defineEmits(['glossar']);
const L = inject('labor');
const kannVorlesen = ref(true);

onMounted(() => { if (!window.speechSynthesis) kannVorlesen.value = false; });

function vorlesen() {
  if (speechSynthesis.speaking) return speechSynthesis.cancel();
  L.vorlesen();
}
</script>

<template>
  <header>
    <div class="kopf">
      <a class="zurueck" id="zumMenue" href="#start">Alle Versuche</a>
      <h1 tabindex="-1">{{ titel }}</h1>
      <p id="frage">{{ L.frageText() }}</p>
      <div class="optionen">
        <label for="niveau">Niveau
          <select id="niveau" :value="L.S.niveau" @change="L.setNiveau(+$event.target.value)">
            <option value="1">Kreis – geführt</option>
            <option value="2">Dreieck – teilweise geführt</option>
            <option value="3">Quadrat – offen</option>
          </select>
        </label>
        <label class="schalter"><input type="checkbox" id="einfach" :checked="L.S.einfach" @change="L.S.einfach = $event.target.checked">Einfache Sprache</label>
        <label v-if="digital" class="schalter"><input type="checkbox" id="digital" :checked="L.S.digital" @change="L.setDigital($event.target.checked)">Digitalanzeige</label>
        <button v-show="kannVorlesen" id="vorlesen" type="button" @click="vorlesen">Vorlesen</button>
        <button id="glossarKnopf" type="button" :aria-expanded="glossarOffen ? 'true' : 'false'" aria-controls="glossar" @click="emit('glossar')">Wörter</button>
      </div>
    </div>
  </header>
</template>
