<script setup>
import Icon from './Icon.vue';

defineProps({
  art: { type: String, default: '' }, // gut, fehler, tipp oder leer
  text: { type: String, default: '' },
});
const ICON = { gut: 'haken', fehler: 'warnung', tipp: 'hilfe' };
</script>

<template>
  <div v-if="text" class="meldung" :class="art" role="alert"><Icon v-if="ICON[art]" :name="ICON[art]" /><div>{{ text }}</div></div>
</template>
