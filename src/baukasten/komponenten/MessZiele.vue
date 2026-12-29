<script setup>
import { inject } from 'vue';

const L = inject('labor');
</script>

<template>
  <ul class="krit">
    <li v-for="[ok, text] in L.ziele()" :key="text[0]" :class="ok ? 'ja' : 'nein'"><b>{{ ok ? 'Erfüllt' : 'Offen' }}</b> {{ L.t(text) }}</li>
  </ul>
</template>
