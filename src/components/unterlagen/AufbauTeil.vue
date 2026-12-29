<script setup>
// Für die Gruppe: Sicherheit, Material zum Abhaken, Aufbau, Durchführung, Hilfe bei Fehlern
import { computed, inject } from 'vue';
import { materialFuer, sicherheitFuer } from '../../lib/unterlagen/material.js';
import { definitionZu } from '../../baukasten/register.js';
import Meldung from '../Meldung.vue';
import SchaltungsKarte from './SchaltungsKarte.vue';

const { versuch, V, U, S, t } = inject('unterlagen');
const vorfuehrung = definitionZu(versuch.id)?.echt?.vorfuehrung;
const material = computed(() => materialFuer(versuch.id, S.niveau));
const sicherheit = computed(() => sicherheitFuer(versuch.id, S.niveau));
</script>

<template>
  <h2>{{ versuch.titel }}</h2>
  <p><b>Forscherfrage:</b> {{ t(V.frage) }}</p>

  <Meldung v-if="vorfuehrung" id="vorfuehrung" art="tipp" :text="t(vorfuehrung)" />

  <section class="sicherheit">
    <h3>Zuerst: Sicherheit</h3>
    <ul><li v-for="paar in sicherheit" :key="paar[0]">{{ t(paar) }}</li></ul>
  </section>

  <section v-if="material.length">
    <h3>Material für eine Gruppe</h3>
    <ul class="material">
      <li v-for="m in material" :key="m.id">
        <label><input type="checkbox"><span>{{ m.anzahl }} × {{ m.name }}<small v-if="m.hinweis">{{ m.hinweis }}</small></span></label>
      </li>
    </ul>
  </section>

  <SchaltungsKarte v-for="a in U.aufbauten" :key="a.aufgabe" :aufbau="a" />

  <section>
    <h3>Durchführung</h3>
    <ol><li v-for="paar in U.durchfuehrung" :key="paar[0]">{{ t(paar) }}</li></ol>
  </section>

  <section>
    <h3>Es klappt nicht?</h3>
    <dl>
      <template v-for="[beobachtung, hilfe] in U.fehler" :key="beobachtung[0]"><dt>{{ t(beobachtung) }}</dt><dd>{{ t(hilfe) }}</dd></template>
    </dl>
  </section>
</template>
