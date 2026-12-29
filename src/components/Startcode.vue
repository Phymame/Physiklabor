<script setup>
import { inject } from 'vue';

defineProps({
  hinweis: { type: String, required: true },
  fest: { type: Boolean, default: false }, // es gibt schon Ergebnisse zu diesem Code
});
const L = inject('labor');

function setzeCode(feld) {
  L.S.code = feld.value.trim().toUpperCase() || L.S.code;
  feld.value = L.S.code;
}
</script>

<template>
  <div class="gruppe">
    <label for="code">Startcode</label>
    <input id="code" type="text" maxlength="8" autocomplete="off" aria-describedby="codehinweis" :value="L.S.code" :disabled="fest" @change="setzeCode($event.target)">
    <p id="codehinweis" class="klein">{{ hinweis }}</p>
  </div>
</template>
