<script setup>
import { inject } from 'vue';
import { MIT_TABELLE } from '../../lib/stromkreis/konstanten.js';
import BauAufgabe from './BauAufgabe.vue';
import FragenGruppe from './FragenGruppe.vue';
import Helligkeitsvergleich from './Helligkeitsvergleich.vue';
import Schaltertabelle from './Schaltertabelle.vue';
import StromkreisFuss from './StromkreisFuss.vue';

const { schritt } = inject('labor');
</script>

<template>
  <BauAufgabe />
  <Schaltertabelle v-if="MIT_TABELLE.includes(schritt.a)" />
  <Helligkeitsvergleich v-if="schritt.a === 'reihe' || schritt.a === 'parallel'" />
  <template v-if="schritt.f">
    <h3>{{ schritt.fh }}</h3>
    <FragenGruppe :gruppe="schritt.f" />
  </template>
  <StromkreisFuss />
</template>
