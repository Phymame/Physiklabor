<script setup>
// Zettel für den Sammeldruck: Freigabe des Aufbaus und Fragen zum Ankreuzen
import { inject } from 'vue';
import { definitionZu } from '../register.js';

const { versuch, t } = inject('unterlagen');
const def = definitionZu(versuch.id);
</script>

<template>
  <h2>{{ versuch.titel }}{{ versuch.titel.endsWith('?') ? '' : ':' }} Protokoll</h2>
  <p class="kopfzeile"><span>Name:</span><span>Gruppe:</span><span>Datum:</span></p>
  <section class="sicherheit"><h3>Bevor ihr anfangt</h3><ul class="ankreuzen"><li><i></i>{{ t(['Wir haben die Sicherheitshinweise gelesen.', 'Wir kennen die Regeln zur Sicherheit.']) }}</li><li><i></i>{{ t(['Unsere Lehrkraft hat den Aufbau gesehen.', 'Unsere Lehrkraft war da und hat geschaut.']) }}</li></ul></section>
  <section><h3>{{ t(['Deuten', 'Was bedeutet das?']) }}</h3><div v-for="f in def.deuten" :key="f.id" class="papierfrage"><p><b>{{ t(f.f) }}</b></p><ul class="ankreuzen"><li v-for="[w, text] in f.a" :key="w"><i></i>{{ t(text) }}</li></ul></div></section>
</template>
