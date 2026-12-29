<script setup>
// Plätze besetzen: hier mit Auswahlfeldern, auf dem Tisch mit Tippen
import { inject } from 'vue';
import Rueckmeldung from '../../components/Rueckmeldung.vue';
import Zeichnung from './Zeichnung.vue';

const L = inject('labor');
const { S, t, def } = L;
</script>

<template>
  <div v-if="S.niveau === 1" class="muster"><Zeichnung /></div>
  <div v-for="p in def.aufbau.plaetze" :key="p.id" class="gruppe">
    <label :for="'platz-' + p.id">{{ t(p.name) }}<small v-if="p.text" class="klein"> {{ t(p.text) }}</small></label>
    <select :id="'platz-' + p.id" :value="S.plaetze[p.id]" @change="L.setzeTeil(p.id, $event.target.value)">
      <option value="">Bitte wählen</option>
      <option v-for="x in L.teileWahl()" :key="x.id" :value="x.id">{{ t(x.name) }}</option>
    </select>
  </div>
  <Rueckmeldung zu="aufbau" />
</template>
