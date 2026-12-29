<script setup>
defineProps({ eintraege: { type: Array, required: true } });
</script>

<template>
  <div v-for="(e, i) in eintraege" :key="i" class="wort">
    <svg viewBox="0 0 100 60" aria-hidden="true" fill="none" stroke="#141a2e" stroke-width="3" v-html="e.bild"></svg>
    <p><b>{{ e.wort }}</b><template v-if="e.extra"> ({{ e.extra }})</template><br>{{ e.satz }}</p>
  </div>
</template>
