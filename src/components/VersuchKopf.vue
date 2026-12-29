<script setup>
import { inject } from 'vue';
import Icon from './Icon.vue';
import ModusWahl from './ModusWahl.vue';
import SchritteNav from './SchritteNav.vue';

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
      <ModusWahl :versuch="versuch" />
      <button
        id="einstellungen" type="button" class="icon" aria-label="Einstellungen" title="Einstellungen"
        :aria-expanded="L.ui.karte === 'einstellungen'" @click="L.schalteKarte('einstellungen')"
      ><Icon name="zahnrad" /></button>
    </div>
    <SchritteNav />
  </header>
</template>
