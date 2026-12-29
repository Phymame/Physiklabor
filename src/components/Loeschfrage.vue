<script setup>
import { inject } from 'vue';
import Icon from './Icon.vue';

defineProps({ ort: { type: String, required: true } }); // wo gefragt wurde: karte oder nachweis
const L = inject('labor');
</script>

<template>
  <div v-if="L.ui.loeschfrage === ort" class="meldung fehler">
    <Icon name="warnung" />
    <div>
      Alle Eingaben werden gelöscht. Hast du gespeichert?
      <div class="knoepfe">
        <button id="neuja" type="button" @click="L.leeren()">Alles löschen</button>
        <button id="neunein" type="button" @click="L.ui.loeschfrage = ''">Behalten</button>
      </div>
    </div>
  </div>
</template>
