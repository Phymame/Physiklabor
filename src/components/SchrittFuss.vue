<script setup>
// Immer sichtbar unter der Aufgabe: links die Hilfe, rechts der eine Hauptknopf
import { inject } from 'vue';
import Icon from './Icon.vue';

const L = inject('labor');

// Ein Doppeltipp auf „prüfen“ soll nicht gleich „Weiter“ auslösen, denn beides liegt an derselben Stelle.
let zuletzt = '';
function tippe(ereignis) {
  const { id, tun } = L.hauptknopf.value;
  if (ereignis.detail > 1 && id !== zuletzt) return;
  zuletzt = id;
  tun();
}
</script>

<template>
  <div v-if="L.hauptknopf.value" class="fuss">
    <button v-if="L.hilfen().weitere" id="hilfe" type="button" class="still" @click="L.oeffneHilfe()">
      <Icon name="hilfe" />{{ L.hilfen().offen.length ? 'Nächste Hilfe' : 'Hilfe' }}
    </button>
    <button :id="L.hauptknopf.value.id" type="button" class="haupt" @click="tippe">{{ L.hauptknopf.value.text }}</button>
  </div>
</template>
