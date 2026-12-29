<script setup>
import { inject } from 'vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import KistenKarte from './KistenKarte.vue';
import StoffKarte from './StoffKarte.vue';
import StromkreisFuss from './StromkreisFuss.vue';

const L = inject('labor');
const { art } = L.schritt.value;
const Karte = { stoffe: StoffKarte, kisten: KistenKarte }[art];
</script>

<template>
  <Rueckmeldung zu="stoff" />
  <component :is="Karte" v-for="stoff in L.proben(art)" :key="stoff" :stoff="stoff" />
  <StromkreisFuss />
</template>
