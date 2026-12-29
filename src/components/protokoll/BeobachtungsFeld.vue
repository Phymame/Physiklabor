<script setup>
import { computed, inject } from 'vue';

const props = defineProps({
  tabelle: { type: String, required: true },
  zeile: { type: String, required: true },
  feld: { type: Object, required: true },
  beschriftung: { type: String, default: undefined }, // nur in Tabellen, sonst gibt es ein label
});
const L = inject('labor');
const wert = computed({
  get: () => L.S.beob[props.tabelle][props.zeile][props.feld.id],
  set: neu => L.trageEin(props.tabelle, props.zeile, props.feld.id, neu),
});
const id = `b-${props.tabelle}-${props.zeile}-${props.feld.id}`;
</script>

<template>
  <input v-if="feld.frei" :id="id" v-model="wert" type="text" maxlength="80" autocomplete="off" :aria-label="beschriftung">
  <select v-else :id="id" v-model="wert" :aria-label="beschriftung">
    <option value="">?</option>
    <option v-for="(text, w) in feld.wahl" :key="w" :value="w">{{ L.t(text) }}</option>
  </select>
</template>
