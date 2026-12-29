<script setup>
import { inject } from 'vue';
import Meldung from './Meldung.vue';
import Loeschfrage from './Loeschfrage.vue';

defineProps({
  mitCode: { type: Boolean, default: false },
  codeSperre: { type: Boolean, default: false },
  hinweis: { type: String, default: '' },
});
const L = inject('labor');
</script>

<template>
  <h3>Speicherstand</h3>
  <p v-if="hinweis">{{ hinweis }}</p>
  <div class="zeile">
    <label v-if="mitCode" for="code">Code<input type="text" id="code" maxlength="8" autocomplete="off" :value="L.S.code" :disabled="codeSperre" @input="L.setCode($event.target.value)"></label>
    <button type="button" id="neufrage" @click="L.neufrage()">Versuch neu beginnen</button>
  </div>
  <label for="laden">Gespeicherten Stand laden</label>
  <input type="file" id="laden" accept=".html,text/html" @change="L.laden($event.target.files[0])">
  <Meldung v-if="L.ui.meldung.laden" :art="L.ui.meldung.laden[0]" :text="L.ui.meldung.laden[1]" />
  <Loeschfrage />
</template>
