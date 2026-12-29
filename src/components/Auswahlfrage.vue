<script setup>
import { computed } from 'vue';

const props = defineProps({
  name: { type: String, required: true },
  frage: { type: String, required: true },
  antworten: { type: Array, required: true }, // [Wert, Text]
  gewaehlt: { type: String, default: '' },
});
defineEmits(['waehle']);
const kurz = computed(() => props.antworten.every(([, text]) => text.length < 14)); // passt nebeneinander
</script>

<template>
  <fieldset class="frage">
    <legend>{{ frage }}</legend>
    <slot name="bild" />
    <div :class="{ auswahl: kurz }">
      <label v-for="[wert, text] in antworten" :key="wert" class="wahl">
        <input :id="`${name}-${wert}`" type="radio" :name="name" :value="wert" :checked="gewaehlt === wert" @change="$emit('waehle', wert)">{{ text }}
      </label>
    </div>
    <slot />
  </fieldset>
</template>
