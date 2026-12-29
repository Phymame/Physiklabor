<script setup>
import { inject } from 'vue';
import Freitext from '../Freitext.vue';
import FragenGruppe from './FragenGruppe.vue';
import StromkreisFuss from './StromkreisFuss.vue';

const { schritt } = inject('labor');
</script>

<template>
  <FragenGruppe :gruppe="schritt.f" />
  <Freitext />
  <StromkreisFuss />
</template>
