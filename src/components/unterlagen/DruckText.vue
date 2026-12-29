<script setup>
// Nur auf Papier: der eingetippte Text oder Linien zum Schreiben
defineProps({ text: { type: String, default: '' }, zeilen: { type: Number, default: 2 } });
</script>

<template>
  <p v-if="text.trim()" class="nurdruck text">{{ text }}</p>
  <div v-else class="nurdruck linien"><i v-for="n in zeilen" :key="n"></i></div>
</template>
