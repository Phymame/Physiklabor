<script setup>
defineProps({
  art: { type: String, default: '' },
  text: { type: String, default: '' },
});
</script>

<template>
  <div v-if="text" class="meldung" :class="art" role="alert">{{ text }}</div>
</template>
