<script setup>
// Eingabefelder für einen Messwert. In der Simulation kommen eingestellte Größen vom Regler, im echten Versuch wird alles eingetippt.
import { computed, inject, nextTick, ref } from 'vue';
import Rueckmeldung from '../../components/Rueckmeldung.vue';

const L = inject('labor');
const { t } = L;
const eingabe = ref({});
const felder = computed(() => (L.echt ? L.eingaben : L.teile.messen.groessen.filter(g => g.aus === 'ablesen')));
function trageEin() {
  if (L.trageEin(eingabe.value)) eingabe.value = {};
}
async function mitEnter() {
  trageEin();
  await nextTick();
  document.getElementById(`e-${felder.value[0].id}`)?.focus();
}
</script>

<template>
  <div class="zeile">
    <label v-for="g in felder" :key="g.id" :for="'e-' + g.id">{{ g.kopf }}
      <select v-if="L.echt && L.wahlVon(g)" :id="'e-' + g.id" v-model="eingabe[g.id]"><option v-for="[wert, text] in L.wahlVon(g)" :key="wert" :value="wert">{{ t(text) }}</option></select>
      <input v-else :id="'e-' + g.id" v-model="eingabe[g.id]" type="text" inputmode="decimal" autocomplete="off" @keydown.enter="mitEnter">
    </label>
    <button id="eintragen" type="button" @click="trageEin">Eintragen</button>
  </div>
  <Rueckmeldung zu="messen" />
</template>
