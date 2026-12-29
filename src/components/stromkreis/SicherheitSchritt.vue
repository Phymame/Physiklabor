<script setup>
import { inject } from 'vue';
import FragenGruppe from './FragenGruppe.vue';

const { schritt } = inject('labor');
</script>

<template>
  <FragenGruppe :gruppe="schritt.f" />
</template>
