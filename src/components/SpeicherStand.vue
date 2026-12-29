<script setup>
import { inject } from 'vue';
import Loeschfrage from './Loeschfrage.vue';
import Rueckmeldung from './Rueckmeldung.vue';

defineProps({
  titel: { type: String, default: 'Speicherstand' },
  hinweis: { type: String, default: '' },
  mitCode: { type: Boolean, default: false },
  codeFest: { type: Boolean, default: false }, // es gibt schon Ergebnisse zu diesem Code
});
const L = inject('labor');

function setzeCode(feld) {
  L.S.code = feld.value.trim().toUpperCase() || L.S.code;
  feld.value = L.S.code;
}
</script>

<template>
  <h3>{{ titel }}</h3>
  <p v-if="hinweis">{{ hinweis }}</p>
  <div class="zeile">
    <label v-if="mitCode" for="code">Code
      <input id="code" type="text" maxlength="8" autocomplete="off" :value="L.S.code" :disabled="codeFest" @change="setzeCode($event.target)">
    </label>
    <button id="neufrage" type="button" @click="L.ui.loeschfrage = true">Versuch neu beginnen</button>
  </div>
  <label for="laden">Gespeicherten Stand laden</label>
  <input id="laden" type="file" accept=".html,text/html" @change="L.laden($event.target.files[0])">
  <Rueckmeldung zu="laden" />
  <Loeschfrage />
</template>
