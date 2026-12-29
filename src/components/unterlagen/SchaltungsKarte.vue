<script setup>
// Schaltplan und Bauschritte. Wo die Simulation den Plan erst als Hilfe zeigt, bleibt er auch hier zuerst verborgen.
import { computed, inject, ref, watch } from 'vue';
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { GRUNDTEILE, MUSTERKABEL } from '../../lib/kennlinie/konstanten.js';
import { MIT_TABELLE } from '../../lib/stromkreis/konstanten.js';
import Messplan from '../kennlinie/Messplan.vue';
import Stromkreisplan from '../stromkreis/Stromkreisplan.vue';

const props = defineProps({ aufbau: { type: Object, required: true } });
const { versuch, U, wahl, t } = inject('unterlagen');
const { aufgabe } = props.aufbau;
const messen = versuch.art === 'kennlinie';
const titel = messen ? 'Schaltung' : TEXTE.aufgabe[aufgabe][0];
const auftrag = messen
  ? ['Baut eine Schaltung, mit der ihr Spannung und Stromstärke am Bauteil gleichzeitig messt.', 'Baut den Stromkreis. Messt am Bauteil Volt und Ampere.']
  : TEXTE.aufgabe[aufgabe][1];

const gezeigt = ref(false);
watch(() => wahl.niveau, () => { gezeigt.value = false; });
const selbstPlanen = computed(() => (messen || !MIT_TABELLE.includes(aufgabe) ? wahl.niveau === 3 : wahl.niveau >= 2));
</script>

<template>
  <section class="schaltung">
    <h3>Aufbau{{ U.aufbauten.length > 1 || messen ? `: ${titel}` : '' }}</h3>
    <p>{{ t(auftrag) }}</p>
    <template v-if="!selbstPlanen || gezeigt">
      <div class="muster">
        <Messplan v-if="messen" :teile="GRUNDTEILE" :kabel="MUSTERKABEL" :bauteil="aufgabe" />
        <Stromkreisplan v-else :aufgabe="aufgabe" :kabel="Stromkreis.AUFGABEN[aufgabe].muster" />
      </div>
      <ol><li v-for="paar in aufbau.schritte" :key="paar[0]">{{ t(paar) }}</li></ol>
    </template>
    <template v-else>
      <p>Plant die Schaltung selbst und zeichnet sie auf. Lasst sie vor dem Einschalten von eurer Lehrkraft prüfen.</p>
      <button :id="'plan-' + aufgabe" type="button" class="nichtdrucken" @click="gezeigt = true">Hilfe: Schaltplan und Schritte zeigen</button>
    </template>
  </section>
</template>
