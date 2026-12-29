<script setup>
import { inject } from 'vue';
import MappenBlatt from '../../components/MappenBlatt.vue';
import NachweisTeile from './NachweisTeile.vue';
import Zeichnung from './Zeichnung.vue';

const L = inject('labor');
const { S, t, def } = L;
const vermutung = () => def.vermutung.antworten.find(([w]) => w === S.vermutung)?.[1];
</script>

<template>
  <MappenBlatt echt :gemacht="S.gesehen && L.erfasst()">
    <template #vermutung>
      <h4>{{ t(['Unsere Vermutung', 'Das haben wir geglaubt']) }}</h4>
      <p>{{ vermutung() ? t(vermutung()) : '–' }}</p>
      <p v-if="S.warum" class="text">{{ S.warum }}</p>
    </template>
    <template v-if="S.gesehen"><h4>Aufbau</h4><div class="paar"><div><Zeichnung :versuch="L.versuch.id" /></div></div></template>
    <NachweisTeile />
  </MappenBlatt>
</template>
