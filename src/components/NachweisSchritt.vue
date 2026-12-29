<script setup>
import { inject, onMounted } from 'vue';
import Loeschfrage from './Loeschfrage.vue';
import Rueckmeldung from './Rueckmeldung.vue';

const L = inject('labor');
const alsPdf = !!L.speichereNachweis; // Simulation: PDF für die Mappe, echter Versuch: ladbare HTML-Datei
onMounted(() => { if (alsPdf) import('../lib/nachweis/pdf.js').catch(() => {}); }); // schon einmal bereitlegen
</script>

<template>
  <div class="zeile">
    <label for="kuerzel">Dein Kürzel (kein voller Name nötig)
      <input id="kuerzel" v-model="L.S.kuerzel" type="text" maxlength="20" autocomplete="off">
    </label>
    <button id="speichern" type="button" class="haupt" :disabled="L.ui.pdfLaeuft" @click="alsPdf ? L.speichereNachweis() : L.speichern()">{{ alsPdf ? 'Nachweis als PDF speichern' : 'Nachweis speichern' }}</button>
    <button id="kopieren" type="button" @click="L.kopieren()">Als Text kopieren</button>
    <button id="neufrage" type="button" class="still" @click="L.ui.loeschfrage = 'nachweis'">Für die Nächsten leeren</button>
  </div>
  <Loeschfrage ort="nachweis" />
  <Rueckmeldung zu="nachweis" />
  <div id="nachweis" class="nachweis"><component :is="L.Nachweis" /></div>
</template>
