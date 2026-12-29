<script setup>
import { inject } from 'vue';
import Freitext from '../Freitext.vue';
import FragenGruppe from './FragenGruppe.vue';

const { schritt } = inject('labor');
</script>

<template>
  <FragenGruppe :gruppe="schritt.f" />
  <Freitext />
</template>
