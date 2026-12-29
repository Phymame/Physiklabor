<script setup>
// Ein leerer Zettel des Sammeldrucks. Er hat sein eigenes Niveau, Einträge der Gruppe kommen nicht vor.
import { inject, provide } from 'vue';
import { NIVEAUS } from '../../lib/niveaus.js';
import EchtBlatt from '../../baukasten/komponenten/EchtBlatt.vue';
import EchtFragen from '../../baukasten/komponenten/EchtFragen.vue';
import AufbauTeil from './AufbauTeil.vue';
import BlattLeer from './BlattLeer.vue';
import BlattProtokoll from './BlattProtokoll.vue';
import LehrkraftTeil from './LehrkraftTeil.vue';

const props = defineProps({
  art: { type: String, required: true },
  niveau: { type: Number, required: true },
  einfach: { type: Boolean, required: true },
});
const { niveau, einfach, art } = props;
const aussen = inject('unterlagen');
const baukasten = aussen.versuch.art === 'baukasten';
const KOMPONENTE = { aufbau: AufbauTeil, blatt: baukasten ? EchtBlatt : BlattLeer, protokoll: baukasten ? EchtFragen : BlattProtokoll, lehrkraft: LehrkraftTeil };
const S = { niveau, einfach };
const zeichen = NIVEAUS.find(n => n.wert === niveau);
provide('unterlagen', { ...aussen, S, t: paar => paar[einfach ? 1 : 0], zeigtPlan: aufgabe => !aussen.selbstPlanen(aufgabe, niveau), imStapel: true });
provide('labor', { S, ui: {}, buchse() {} }); // für die Schaltpläne
</script>

<template>
  <article class="blatt zettel" :data-art="art" :data-niveau="niveau">
    <p v-if="art !== 'lehrkraft'" class="zettelniveau"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path :d="zeichen.form" /></svg>{{ zeichen.name }}</p>
    <component :is="KOMPONENTE[art]" />
  </article>
</template>
