<script setup>
defineProps({
  hilfen: { type: Array, required: true }, // schon geöffnete Hilfen
  knopf: { type: String, default: '' }, // leer: keine weitere Hilfe
});
defineEmits(['mehr']);
</script>

<template>
  <div v-for="(text, i) in hilfen" :key="i" class="meldung">Hilfe {{ i + 1 }}: {{ text }}</div>
  <button v-if="knopf" id="hilfe" type="button" @click="$emit('mehr')">{{ knopf }}</button>
</template>
