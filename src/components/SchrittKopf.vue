<script setup>
import { inject } from 'vue';

const L = inject('labor');
</script>

<template>
  <h2 tabindex="-1">{{ L.schrittKopf().titel }}</h2>
  <p>{{ L.t(L.schrittKopf().text) }}</p>
</template>
