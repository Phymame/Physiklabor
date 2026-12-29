<script setup>
import { inject } from 'vue';
import Icon from './Icon.vue';
import Loeschfrage from './Loeschfrage.vue';
import NiveauWahl from './NiveauWahl.vue';
import Rueckmeldung from './Rueckmeldung.vue';

defineProps({ digital: { type: Boolean, default: false } });
const L = inject('labor');
</script>

<template>
  <NiveauWahl :niveau="L.S.niveau" @waehle="L.setzeNiveau" />
  <div class="gruppe">
    <h3>Darstellung</h3>
    <label class="schalter">Einfache Sprache<input id="einfach" v-model="L.S.einfach" type="checkbox" role="switch"></label>
    <label v-if="digital" class="schalter">Digitalanzeige
      <input id="digital" type="checkbox" role="switch" :checked="L.S.digital" @change="L.setzeDigital($event.target.checked)">
    </label>
  </div>
  <div class="gruppe">
    <h3>Dieser Versuch</h3>
    <button v-if="L.art() !== 'nachweis' || L.speichereNachweis" id="zwischenstand" type="button" class="eintrag" @click="L.speichern()"><Icon name="speichern" />Stand speichern</button>
    <label class="eintrag datei"><Icon name="laden" />Stand laden<input id="laden" type="file" accept=".html,text/html" @change="L.laden($event.target.files[0])"></label>
    <button id="neubeginn" type="button" class="eintrag" @click="L.ui.loeschfrage = 'karte'"><Icon name="neu" />Neu beginnen</button>
    <Loeschfrage ort="karte" />
    <Rueckmeldung v-if="L.art() !== 'nachweis' || L.speichereNachweis" zu="nachweis" />
    <Rueckmeldung zu="laden" />
  </div>
  <p class="klein">Alles bleibt in diesem Browser gespeichert. Es werden keine Daten an eine Schule oder Lehrkraft übertragen.</p>
</template>
