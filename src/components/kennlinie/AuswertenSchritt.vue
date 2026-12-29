<script setup>
import { inject } from 'vue';
import Meldung from '../Meldung.vue';
import PunkteSetzen from './PunkteSetzen.vue';
import RechnenAufgabe from './RechnenAufgabe.vue';

const L = inject('labor');
</script>

<template>
  <Meldung v-if="!L.guteWerte().length" art="fehler" text="Dir fehlen noch Messwerte. Geh zurück zu „Messen“." />
  <PunkteSetzen />
  <RechnenAufgabe v-if="L.gezeichnet()" />
</template>
