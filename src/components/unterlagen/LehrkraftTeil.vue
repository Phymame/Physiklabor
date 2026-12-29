<script setup>
// Vorbereitung, Material für die ganze Klasse, erwartete Ergebnisse
import { computed, inject } from 'vue';
import { materialFuer } from '../../lib/unterlagen/material.js';
import Meldung from '../Meldung.vue';
import SammelDruck from './SammelDruck.vue';

const { versuch, U, S, klasse, imStapel } = inject('unterlagen');
const { lehrkraft } = U;
const material = computed(() => materialFuer(versuch.id, S.niveau, klasse.gruppen));
function setzeGruppen(feld) {
  klasse.gruppen = Math.max(1, Math.min(40, Math.round(+feld.value) || klasse.gruppen));
  feld.value = klasse.gruppen;
}
</script>

<template>
  <h2>{{ versuch.titel }}{{ versuch.titel.endsWith('?') ? '' : ':' }} Vorbereitung</h2>
  <Meldung art="tipp" text="Die Angaben sind Vorschläge und müssen zu euren Geräten passen. Die Gefährdungsbeurteilung und die Freigabe jedes Aufbaus bleiben Aufgabe der Lehrkraft." />

  <section class="blattkarte">
    <h3>Material für die Klasse</h3>
    <p class="nurdruck">Mengen für {{ klasse.gruppen }} {{ klasse.gruppen === 1 ? 'Gruppe' : 'Gruppen' }}</p>
    <label for="gruppen" class="gruppenzahl">Anzahl Gruppen
      <input id="gruppen" type="number" min="1" max="40" inputmode="numeric" :value="klasse.gruppen" @change="setzeGruppen($event.target)">
    </label>
    <ul class="material">
      <li v-for="m in material" :key="m.id">
        <label><input type="checkbox"><span>{{ m.anzahl }} × {{ m.name }}<small v-if="m.hinweis || m.klasse">{{ [m.klasse && 'einmal für alle', m.hinweis].filter(Boolean).join(', ') }}</small></span></label>
      </li>
    </ul>
    <p v-if="versuch.art !== 'baukasten'" class="klein">Dazu Ersatz für Lampen, Batterien oder Sicherungen einplanen.</p>
  </section>

  <div class="blattkarte">
    <section>
      <h3>Vor der Stunde</h3>
      <ul><li v-for="text in lehrkraft.vorbereitung" :key="text">{{ text }}</li></ul>
      <table v-if="lehrkraft.tabelle">
        <thead><tr><th v-for="k in lehrkraft.tabelle.kopf" :key="k">{{ k }}</th></tr></thead>
        <tbody><tr v-for="zeile in lehrkraft.tabelle.zeilen" :key="zeile[0]"><td v-for="zelle in zeile" :key="zelle">{{ zelle }}</td></tr></tbody>
      </table>
    </section>
    <section>
      <h3>Erwartetes Ergebnis</h3>
      <ul><li v-for="text in lehrkraft.erwartung" :key="text">{{ text }}</li></ul>
    </section>
    <section>
      <h3>Typische Schwierigkeiten</h3>
      <ul><li v-for="text in lehrkraft.typisch" :key="text">{{ text }}</li></ul>
    </section>
  </div>

  <SammelDruck v-if="!imStapel" class="blattkarte" />

  <p class="klein nichtdrucken">Die Adresse dieser Seite führt direkt zum echten Versuch. Du kannst sie an deine Klasse weitergeben.</p>
</template>
