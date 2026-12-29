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
    <legend :class="{ nurlesen: $slots.bild }">{{ frage }}</legend>
    <div class="zeichenzeile">
      <slot name="bild" />
      <div class="antworten" :class="{ kurz }">
        <label v-for="[wert, text] in antworten" :key="wert" class="wahl">
          <input :id="`${name}-${wert}`" type="radio" :name="name" :value="wert" :checked="gewaehlt === wert" @change="$emit('waehle', wert)">{{ text }}
        </label>
      </div>
    </div>
    <slot />
  </fieldset>
</template>
