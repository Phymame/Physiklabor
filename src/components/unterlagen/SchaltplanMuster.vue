<script setup>
import { inject } from 'vue';
// Fertiger Schaltplan einer Schaltung, nur zum Ansehen
import { Stromkreis } from '../../core/index.js';
import { GRUNDTEILE, MUSTERKABEL } from '../../lib/kennlinie/konstanten.js';
import Zeichnung from '../../baukasten/komponenten/Zeichnung.vue';
import { definitionZu } from '../../baukasten/register.js';
import Messplan from '../kennlinie/Messplan.vue';
import Stromkreisplan from '../stromkreis/Stromkreisplan.vue';

const props = defineProps({ aufgabe: { type: String, required: true } });
const { versuch } = inject('unterlagen', {});
const baukasten = !!versuch && !!definitionZu(versuch.id);
const messen = !Stromkreis.AUFGABEN[props.aufgabe]; // R, L, D: Messversuche
</script>

<template>
  <Zeichnung v-if="baukasten" :versuch="versuch.id" />
  <Messplan v-else-if="messen" :teile="GRUNDTEILE" :kabel="MUSTERKABEL" :bauteil="aufgabe" />
  <Stromkreisplan v-else :aufgabe="aufgabe" :kabel="Stromkreis.AUFGABEN[aufgabe].muster" />
</template>
