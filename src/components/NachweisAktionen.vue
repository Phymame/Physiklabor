<script setup>
import { inject } from 'vue';
import Meldung from './Meldung.vue';
import Loeschfrage from './Loeschfrage.vue';
const L = inject('labor');
</script>

<template>
  <div class="zeile">
    <label for="kuerzel">Dein Kürzel (kein voller Name nötig)<input type="text" id="kuerzel" maxlength="20" autocomplete="off" :value="L.S.kuerzel" @input="L.S.kuerzel = $event.target.value"></label>
    <button type="button" class="haupt" id="speichern" @click="L.speichern()">Nachweis speichern</button>
    <button type="button" id="kopieren" @click="L.kopieren()">Als Text kopieren</button>
    <button type="button" id="neufrage" @click="L.neufrage()">Für die Nächsten leeren</button>
  </div>
  <Loeschfrage />
  <Meldung v-if="L.ui.meldung.nachweis" :art="L.ui.meldung.nachweis[0]" :text="L.ui.meldung.nachweis[1]" />
  <div class="nachweis" id="nachweis" v-html="L.nachweisHtml()"></div>
</template>
