<script setup>
// Protokoll zum Ausdrucken und Ausfüllen
import { computed, inject } from 'vue';
import { zeilenFuer } from '../../lib/unterlagen/material.js';

const { versuch, V, U, wahl, t } = inject('unterlagen');
const { blatt } = U;
const auftrag = computed(() => V.offen[wahl.niveau][0]);
const satzanfaenge = computed(() => V.offen[wahl.niveau][1]);
const gitter = Array.from({ length: 27 }, (_, i) => i);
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
    <p class="kopfzeile"><span>Bauteil und Aufschrift:</span><span>Höchstspannung:</span></p>
    <table class="ausfuellen messwerte">
      <tbody>
        <tr v-for="kopf in ['U in V', 'I in mA']" :key="kopf"><th scope="row">{{ kopf }}</th><td v-for="n in blatt.messwerte" :key="n"></td></tr>
      </tbody>
    </table>
  </template>

  <template v-if="blatt.diagramm">
    <h3>Diagramm</h3>
    <p>Beschrifte die Achsen: Spannung U nach rechts, Stromstärke I nach oben. Wähle die Einteilung passend zu deinen Werten.</p>
    <svg class="gitter" viewBox="0 0 560 380" role="img" aria-label="Leeres Diagramm zum Zeichnen">
      <path v-for="i in gitter" :key="'x' + i" :d="`M${20 + i * 20} 20V360`" stroke="#b9c0cc" />
      <path v-for="i in gitter.slice(0, 18)" :key="'y' + i" :d="`M20 ${20 + i * 20}H540`" stroke="#b9c0cc" />
      <path d="M20 8V360H552M14 18L20 6l6 12M542 354l12 6-12 6" fill="none" stroke="#141a2e" stroke-width="2.5" />
    </svg>
  </template>

  <h3 v-if="!blatt.messwerte">Beobachtungen</h3>
  <template v-for="(tabelle, i) in blatt.tabellen" :key="i">
    <table class="ausfuellen">
      <caption v-if="tabelle.titel">{{ tabelle.titel }}</caption>
      <thead><tr><th v-for="k in tabelle.kopf" :key="k[0]">{{ t(k) }}</th></tr></thead>
      <tbody><tr v-for="(zeile, z) in zeilenFuer(tabelle, wahl.niveau)" :key="z"><td v-for="(zelle, s) in zeile" :key="s">{{ zelle }}</td></tr></tbody>
    </table>
  </template>

  <h3>Mein Ergebnis</h3>
  <template v-if="satzanfaenge.length">
    <p>{{ t(['Schreibe auf, was du herausgefunden hast. Setze die Satzanfänge fort.', 'Was hast du gelernt? Schreibe die Sätze weiter.']) }}</p>
    <template v-for="satz in satzanfaenge" :key="satz"><p>{{ satz }}</p><div class="linien"><i v-for="n in 2" :key="n"></i></div></template>
  </template>
  <template v-else><p>{{ t(auftrag) }}</p><div class="linien"><i v-for="n in 7" :key="n"></i></div></template>
</template>
