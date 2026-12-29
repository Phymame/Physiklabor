<script setup>
defineProps({
  html: { type: String, required: true },
  muster: { type: Boolean, default: false },
});
const emit = defineEmits(['buchse']);

function buchse(e) {
  const s = e.target.closest('[data-buchse]');
  if (s) emit('buchse', s.dataset.buchse);
}
function taste(e) {
  const b = e.target.dataset?.buchse;
  if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); emit('buchse', b); }
}
</script>

<template>
  <div :class="muster ? 'muster' : ''" @click="buchse" @keydown="taste" v-html="html"></div>
</template>
