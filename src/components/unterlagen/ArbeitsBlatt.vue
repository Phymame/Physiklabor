<script setup>
// Arbeitsblatt: in der App ausfüllen oder leer ausdrucken. Gedruckt wird, was zu sehen ist.
import { ref } from 'vue';
import BlattAusfuellen from './BlattAusfuellen.vue';
import BlattLeer from './BlattLeer.vue';

defineEmits(['protokoll']);
const leer = ref(false);
</script>

<template>
  <div class="blattwahl nichtdrucken" role="group" aria-label="Arbeitsblatt">
    <button id="blattAusfuellen" type="button" :aria-pressed="!leer" @click="leer = false">Ausfüllen</button>
    <button id="blattLeer" type="button" :aria-pressed="leer" @click="leer = true">Leeres Blatt</button>
  </div>
  <BlattLeer v-if="leer" />
  <BlattAusfuellen v-else @protokoll="$emit('protokoll')" />
</template>
