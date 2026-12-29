<script setup>
// Zeigt die Rückmeldung zu einem Bereich, falls es gerade eine gibt.
import { inject } from 'vue';
import Meldung from './Meldung.vue';

defineProps({ zu: { type: String, required: true } });
const L = inject('labor');
</script>

<template>
  <Meldung v-if="L.ui.meldung[zu]" :art="L.ui.meldung[zu][0]" :text="L.ui.meldung[zu][1]" />
</template>
