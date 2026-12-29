<script setup>
import { computed, inject } from 'vue';
import Lampenbild from './Lampenbild.vue';

const props = defineProps({ stoff: { type: String, required: true } });
const L = inject('labor');
const probe = computed(() => L.S.stoffe[props.stoff] || {});
</script>

<template>
  <Lampenbild v-if="L.tisch.stoff === stoff" :hell="L.ergebnis.value.hell.lampe1" />
  <label :for="'b-' + stoff">Beobachtung: Die Lampe …
    <select :id="'b-' + stoff" :value="probe.b || ''" :disabled="!probe.getestet || probe.offen" @change="L.beobachte(stoff, $event.target.value)">
      <option value="">Bitte wählen</option>
      <option value="ja">leuchtet</option>
      <option value="nein">bleibt aus</option>
    </select>
  </label>
</template>
