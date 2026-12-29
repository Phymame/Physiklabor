<script setup>
// Bekannter Gegenstand: vermuten, einlegen, beobachten
import { computed, inject } from 'vue';
import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import Meldung from '../Meldung.vue';
import Beobachtung from './Beobachtung.vue';
import ProbenKopf from './ProbenKopf.vue';

const props = defineProps({ stoff: { type: String, required: true } });
const L = inject('labor');
const probe = computed(() => L.S.stoffe[props.stoff] || {});
const richtig = computed(() => L.beobachtet(props.stoff));
const ergebnis = computed(() => {
  if (!richtig.value) return L.t(TEXTE.meldung.nochmal);
  const { v, b } = probe.value;
  return `${b === 'ja' ? 'Leiter' : 'Isolator'}. ${v === b ? 'Richtig vermutet!' : 'Anders als vermutet.'}`;
});
</script>

<template>
  <div class="stoff" :class="{ aktiv: L.tisch.stoff === stoff }">
    <ProbenKopf :stoff="stoff" />
    <label :for="'v-' + stoff">Vermutung: Der Stoff …
      <select :id="'v-' + stoff" :value="probe.v || ''" :disabled="probe.getestet" @change="L.vermute(stoff, $event.target.value)">
        <option value="">Bitte wählen</option>
        <option value="ja">leitet</option>
        <option value="nein">leitet nicht</option>
      </select>
    </label>
    <button :id="'e-' + stoff" type="button" :disabled="!probe.v" @click="L.legeEin(stoff)">{{ probe.v ? 'Einlegen' : 'Erst vermuten, dann einlegen' }}</button>
    <Beobachtung :stoff="stoff" />
    <Meldung v-if="probe.b" :art="richtig ? 'gut' : 'fehler'" :text="ergebnis" />
  </div>
</template>
