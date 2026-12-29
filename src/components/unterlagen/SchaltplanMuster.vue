<script setup>
// Fertiger Schaltplan einer Schaltung, nur zum Ansehen
import { inject } from 'vue';
import { Stromkreis } from '../../core/index.js';
import { GRUNDTEILE, MUSTERKABEL } from '../../lib/kennlinie/konstanten.js';
import { istMessung } from '../../versuche.js';
import Messplan from '../kennlinie/Messplan.vue';
import Stromkreisplan from '../stromkreis/Stromkreisplan.vue';

defineProps({ aufgabe: { type: String, required: true } });
const messen = istMessung(inject('unterlagen').versuch);
</script>

<template>
  <Messplan v-if="messen" :teile="GRUNDTEILE" :kabel="MUSTERKABEL" :bauteil="aufgabe" />
  <Stromkreisplan v-else :aufgabe="aufgabe" :kabel="Stromkreis.AUFGABEN[aufgabe].muster" />
</template>
