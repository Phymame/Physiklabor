<script setup>
import { inject } from 'vue';
import Icon from './Icon.vue';
import Loeschfrage from './Loeschfrage.vue';
import Rueckmeldung from './Rueckmeldung.vue';

defineProps({ digital: { type: Boolean, default: false } });
const L = inject('labor');
const NIVEAUS = [
  { wert: 1, name: 'Kreis', info: 'geführt', form: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z' },
  { wert: 2, name: 'Dreieck', info: 'teilweise geführt', form: 'M12 3l10 18H2z' },
  { wert: 3, name: 'Quadrat', info: 'offen', form: 'M4 4h16v16H4z' },
];
</script>

<template>
  <fieldset id="niveau" class="gruppe">
    <legend>Niveau</legend>
    <label v-for="n in NIVEAUS" :key="n.wert" class="wahl niveau">
      <input :id="'niveau-' + n.wert" type="radio" name="niveau" :value="n.wert" :checked="L.S.niveau === n.wert" @change="L.setzeNiveau(n.wert)">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path :d="n.form" /></svg>
      <span>{{ n.name }}</span><small>{{ n.info }}</small>
    </label>
  </fieldset>
  <div class="gruppe">
    <h3>Darstellung</h3>
    <label class="schalter">Einfache Sprache<input id="einfach" v-model="L.S.einfach" type="checkbox" role="switch"></label>
    <label v-if="digital" class="schalter">Digitalanzeige
      <input id="digital" type="checkbox" role="switch" :checked="L.S.digital" @change="L.setzeDigital($event.target.checked)">
    </label>
  </div>
  <div class="gruppe">
    <h3>Dieser Versuch</h3>
    <button v-if="L.art() !== 'nachweis'" id="zwischenstand" type="button" class="eintrag" @click="L.speichern()"><Icon name="speichern" />Stand speichern</button>
    <label class="eintrag datei"><Icon name="laden" />Stand laden<input id="laden" type="file" accept=".html,text/html" @change="L.laden($event.target.files[0])"></label>
    <button id="neubeginn" type="button" class="eintrag" @click="L.ui.loeschfrage = 'karte'"><Icon name="neu" />Neu beginnen</button>
    <Loeschfrage ort="karte" />
    <Rueckmeldung v-if="L.art() !== 'nachweis'" zu="nachweis" />
    <Rueckmeldung zu="laden" />
  </div>
  <p class="klein">Alles bleibt in diesem Browser gespeichert. Es werden keine Daten an eine Schule oder Lehrkraft übertragen.</p>
</template>
