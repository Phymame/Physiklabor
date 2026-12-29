<script setup>
import { inject } from 'vue';
import MappenBlatt from '../../components/MappenBlatt.vue';
import NachweisTeile from './NachweisTeile.vue';
import Zeichnung from './Zeichnung.vue';

const L = inject('labor');
const { S, t, def } = L;
const vermutung = () => def.vermutung.antworten.find(([w]) => w === S.vermutung)?.[1];
const gemacht = () => L.fertig('aufbauen') && L.fertig(def.messen ? 'messen' : 'beobachten');
</script>

<template>
  <MappenBlatt :gemacht="gemacht()" mit-code>
    <template #vermutung>
      <h4>{{ t(['Meine Vermutung', 'Das habe ich geglaubt']) }}</h4>
      <p>{{ vermutung() ? t(vermutung()) : '–' }}</p>
      <p v-if="S.warum" class="text">{{ S.warum }}</p>
    </template>
    <h4>Aufbau</h4>
    <div class="paar">
      <div v-if="L.aufbaubild.url"><img :src="L.aufbaubild.url" alt="Bild des Aufbaus"></div>
      <div><Zeichnung :zustand="L.z.value" /></div>
    </div>
    <NachweisTeile />
  </MappenBlatt>
</template>
