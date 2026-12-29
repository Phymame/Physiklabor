<script setup>
import { inject } from 'vue';
import Meldung from './Meldung.vue';

defineProps({
  pause: { type: Boolean, default: false },
  weiter: { type: Boolean, default: true },
  zwischen: { type: Boolean, default: false },
});
const L = inject('labor');
</script>

<template>
  <Meldung v-if="pause && L.pause?.()" art="gut" :text="L.pause()" />
  <div v-if="weiter" class="knoepfe"><button type="button" class="haupt" id="weiter" @click="L.weiter()">Weiter</button></div>
  <div v-if="zwischen" class="knoepfe"><button type="button" id="speichern" @click="L.speichern()">Zwischenstand speichern</button></div>
  <Meldung v-if="zwischen && L.ui.meldung.nachweis" :art="L.ui.meldung.nachweis[0]" :text="L.ui.meldung.nachweis[1]" />
</template>
