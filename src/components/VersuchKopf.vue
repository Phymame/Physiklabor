<script setup>
import { inject } from 'vue';
import Einstellungen from './Einstellungen.vue';
import Icon from './Icon.vue';
import SchritteNav from './SchritteNav.vue';
import ZahnradKarte from './ZahnradKarte.vue';

defineProps({ versuch: { type: Object, required: true } });
const L = inject('labor');
</script>

<template>
  <header class="kopf">
    <div class="appbar">
      <a id="zumMenue" class="icon" :href="'#klasse-' + versuch.klasse" aria-label="Zurück zu den Versuchen" title="Zurück zu den Versuchen"><Icon name="zurueck" :groesse="22" /></a>
      <div class="titel">
        <h1 tabindex="-1">{{ versuch.titel }}</h1>
        <p id="frage">{{ L.t(L.frage) }}</p>
      </div>
      <ZahnradKarte :offen="L.ui.karte === 'einstellungen'" @schalte="L.schalteKarte('einstellungen')"><Einstellungen :digital="versuch.digital" /></ZahnradKarte>
    </div>
    <SchritteNav />
  </header>
</template>
