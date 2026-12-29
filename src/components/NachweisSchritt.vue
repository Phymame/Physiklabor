<script setup>
import { inject } from 'vue';
import Loeschfrage from './Loeschfrage.vue';
import Rueckmeldung from './Rueckmeldung.vue';

const L = inject('labor');
</script>

<template>
  <div class="zeile">
    <label for="kuerzel">Dein Kürzel (kein voller Name nötig)
      <input id="kuerzel" v-model="L.S.kuerzel" type="text" maxlength="20" autocomplete="off">
    </label>
    <button id="speichern" type="button" class="haupt" @click="L.speichern()">Nachweis speichern</button>
    <button id="kopieren" type="button" @click="L.kopieren()">Als Text kopieren</button>
    <button id="neufrage" type="button" class="still" @click="L.ui.loeschfrage = 'nachweis'">Für die Nächsten leeren</button>
  </div>
  <Loeschfrage ort="nachweis" />
  <Rueckmeldung zu="nachweis" />
  <div id="nachweis" class="nachweis"><component :is="L.Nachweis" /></div>
</template>
