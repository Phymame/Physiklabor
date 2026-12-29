<script setup>
// Leeres Arbeitsblatt zum Ausdrucken
import { computed, inject } from 'vue';
import { zeilenFuer } from '../../lib/unterlagen/material.js';
import LeeresDiagramm from './LeeresDiagramm.vue';

const { versuch, V, U, S, t } = inject('unterlagen');
const { blatt } = U;
const auftrag = computed(() => V.offen[S.niveau][0]);
const satzanfaenge = computed(() => V.offen[S.niveau][1]);
</script>

<template>
  <h2>{{ versuch.titel }}</h2>
  <p class="kopfzeile"><span>Name:</span><span>Gruppe:</span><span>Datum:</span></p>
  <p><b>Forscherfrage:</b> {{ t(V.frage) }}</p>

  <h3>Meine Vermutung</h3>
  <div class="linien"><i v-for="n in 2" :key="n"></i></div>

  <template v-if="blatt.zeichnen">
    <h3>{{ t(blatt.zeichnen) }}</h3>
    <div class="zeichenfeld"></div>
  </template>

  <template v-if="blatt.messwerte">
    <h3>Messwerte</h3>
    <p class="kopfzeile"><span>{{ blatt.bauteil }}:</span><span>Höchstspannung:</span></p>
    <table class="ausfuellen messwerte">
      <tbody>
        <tr v-for="kopf in blatt.zeilen" :key="kopf"><th scope="row">{{ kopf }}</th><td v-for="n in blatt.messwerte" :key="n"></td></tr>
      </tbody>
    </table>
  </template>

  <p v-if="blatt.rechnung">{{ t(blatt.rechnung) }}</p>

  <template v-if="blatt.diagramm">
    <h3>Diagramm</h3>
    <LeeresDiagramm />
  </template>

  <h3 v-if="!blatt.messwerte">Beobachtungen</h3>
  <template v-for="(tabelle, i) in blatt.tabellen" :key="i">
    <table class="ausfuellen">
      <caption v-if="tabelle.titel">{{ tabelle.titel }}</caption>
      <thead><tr><th v-for="k in tabelle.kopf" :key="k[0]">{{ t(k) }}</th></tr></thead>
      <tbody><tr v-for="(zeile, z) in zeilenFuer(tabelle, S.niveau)" :key="z"><td v-for="(zelle, s) in zeile" :key="s">{{ zelle }}</td></tr></tbody>
    </table>
  </template>

  <h3>Mein Ergebnis</h3>
  <template v-if="satzanfaenge.length">
    <p>{{ t(['Schreibe auf, was du herausgefunden hast. Setze die Satzanfänge fort.', 'Was hast du gelernt? Schreibe die Sätze weiter.']) }}</p>
    <template v-for="satz in satzanfaenge" :key="satz"><p>{{ satz }}</p><div class="linien"><i v-for="n in 2" :key="n"></i></div></template>
  </template>
  <template v-else><p>{{ t(auftrag) }}</p><div class="linien"><i v-for="n in 7" :key="n"></i></div></template>
</template>
