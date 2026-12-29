<script setup>
defineProps({
  kabel: { type: Array, required: true },
  namen: { type: Object, required: true },
  leer: { type: String, default: 'Noch kein Kabel gesteckt. Tippe auf zwei Buchsen.' },
});
const emit = defineEmits(['entfernen']);
const farben = () => window.KABELFARBEN;
</script>

<template>
  <ul v-if="kabel.length" class="kabel">
    <li v-for="([x, y], i) in kabel" :key="i">
      <i :style="{ background: farben()[i % 6] }"></i>
      <span>{{ namen[x] }} mit {{ namen[y] }}</span>
      <button type="button" :id="'kw' + i" :aria-label="'Kabel ' + namen[x] + ' mit ' + namen[y] + ' entfernen'" @click="emit('entfernen', i)">Entfernen</button>
    </li>
  </ul>
  <p v-else>{{ leer }}</p>
</template>
