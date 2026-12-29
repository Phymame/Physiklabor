<script setup>
// Erst bauen, dann Tabelle oder Fragen dazu
import { inject } from 'vue';
import BauAufgabe from './BauAufgabe.vue';
import FragenGruppe from './FragenGruppe.vue';
import Helligkeitsvergleich from './Helligkeitsvergleich.vue';
import Schaltertabelle from './Schaltertabelle.vue';

const L = inject('labor');
</script>

<template>
  <BauAufgabe v-if="L.abschnitt.value.art === 'bauen'" />
  <Schaltertabelle v-else-if="L.abschnitt.value.art === 'tabelle'" />
  <template v-else>
    <Helligkeitsvergleich v-if="L.S.aktiv === 'reihe' || L.S.aktiv === 'parallel'" />
    <FragenGruppe :gruppe="L.schritt.value.f" />
  </template>
</template>
