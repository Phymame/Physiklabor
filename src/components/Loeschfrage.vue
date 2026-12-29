<script setup>
import { inject } from 'vue';

const L = inject('labor');
</script>

<template>
  <div v-if="L.ui.loeschfrage" class="meldung fehler">
    Alle Eingaben werden gelöscht. Hast du gespeichert?
    <div class="knoepfe">
      <button id="neuja" type="button" @click="L.leeren()">Alles löschen</button>
      <button id="neunein" type="button" @click="L.ui.loeschfrage = false">Behalten</button>
    </div>
  </div>
</template>
