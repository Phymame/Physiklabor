<script setup>
import { inject } from 'vue';
import Rueckmeldung from './Rueckmeldung.vue';

defineProps({
  weiter: { type: Boolean, default: true },
  speichern: { type: Boolean, default: true },
});
const L = inject('labor');
</script>

<template>
  <Rueckmeldung zu="nachweis" />
  <div class="knoepfe">
    <button v-if="weiter" id="weiter" type="button" class="haupt" @click="L.weiter()">Weiter</button>
    <button v-if="speichern" id="speichern" type="button" @click="L.speichern()">Zwischenstand speichern</button>
  </div>
</template>
