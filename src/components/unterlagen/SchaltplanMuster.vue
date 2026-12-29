<script setup>
// Fertiger Schaltplan einer Schaltung, nur zum Ansehen
import { inject } from 'vue';
import { Stromkreis } from '../../core/index.js';
import { GRUNDTEILE, MUSTERKABEL } from '../../lib/kennlinie/konstanten.js';
import Messplan from '../kennlinie/Messplan.vue';
import Stromkreisplan from '../stromkreis/Stromkreisplan.vue';

defineProps({ aufgabe: { type: String, required: true } });
const messen = inject('unterlagen').versuch.art === 'kennlinie';
</script>

<template>
  <Messplan v-if="messen" :teile="GRUNDTEILE" :kabel="MUSTERKABEL" :bauteil="aufgabe" />
  <Stromkreisplan v-else :aufgabe="aufgabe" :kabel="Stromkreis.AUFGABEN[aufgabe].muster" />
</template>
