<script setup>
import { computed, inject } from 'vue';
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { BUCHSEN, anordnungVon } from '../../lib/stromkreis/konstanten.js';
import Schaltplan from '../Schaltplan.vue';
import Schaltzeichen from './Schaltzeichen.vue';

const props = defineProps({
  aufgabe: { type: String, required: true },
  kabel: { type: Array, required: true },
  bedienbar: { type: Boolean, default: false }, // Plan des eigenen Aufbaus mit Buchsen, Schalterstellung und Helligkeit
});
const L = inject('labor');
const { TEILE, ORT, AUFGABEN } = Stromkreis;
const orte = computed(() => AUFGABEN[props.aufgabe].p);
const teile = computed(() => AUFGABEN[props.aufgabe].teile);
const wege = computed(() => anordnungVon(props.aufgabe).wege2d(teile.value, props.kabel));

const zeichen = computed(() => teile.value.map(teil => ({
  teil, typ: ORT[teil].typ, name: TEILE[teil].name, orte: TEILE[teil].buchsen.map(b => orte.value[b]),
  ...(props.bedienbar && { hell: L.ergebnis.value.hell[teil], zu: !!L.tisch.schalter[teil], raus: !!L.tisch.entfernt[teil] }),
})));
const buchsen = computed(() => teile.value.flatMap(teil => TEILE[teil].buchsen).map(id => ({
  id, name: BUCHSEN[id], ort: orte.value[id], kabel: props.kabel.filter(k => k.includes(id)).length,
})));
</script>

<template>
  <Schaltplan :titel="'Schaltplan ' + TEXTE.aufgabe[aufgabe][0]" :wege="wege" :buchsen="buchsen" :bedienbar="bedienbar" :gewaehlt="L.ui.wahl" @buchse="L.buchse">
    <Schaltzeichen v-for="{ teil, ...z } in zeichen" :key="teil" v-bind="z" />
  </Schaltplan>
</template>
