<script setup>
import { inject } from 'vue';
const L = inject('labor');
</script>

<template>
  <div v-if="L.ui.loeschfrage" class="meldung fehler">
    Alle Eingaben werden gelöscht. Hast du gespeichert?
    <div class="knoepfe">
      <button type="button" id="neuja" @click="L.neuja()">Alles löschen</button>
      <button type="button" id="neunein" @click="L.neunein()">Behalten</button>
    </div>
  </div>
</template>
