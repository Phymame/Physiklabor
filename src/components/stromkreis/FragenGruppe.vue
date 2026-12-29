<script setup>
import { computed, inject } from 'vue';
import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { antwortenZu } from '../../lib/stromkreis/stand.js';
import Auswahlfrage from '../Auswahlfrage.vue';
import Meldung from '../Meldung.vue';
import Schaltzeichen from './Schaltzeichen.vue';

const props = defineProps({ gruppe: { type: String, required: true } });
const L = inject('labor');

const fragen = computed(() => TEXTE.fragen[props.gruppe].map(frage => {
  const gewaehlt = L.S.antwort[frage.id];
  const richtig = gewaehlt === frage.r;
  return {
    id: frage.id, bild: frage.bild, gewaehlt, richtig,
    text: L.t(frage.f),
    antworten: antwortenZu(frage).map(([wert, text]) => [wert, L.t(text)]),
    rueckmeldung: L.t(richtig ? TEXTE.meldung.richtig : gewaehlt ? frage.t : TEXTE.meldung.waehle),
  };
}));
</script>

<template>
  <Auswahlfrage
    v-for="f in fragen" :key="f.id" :name="f.id" :frage="f.text" :antworten="f.antworten" :gewaehlt="f.gewaehlt"
    @waehle="L.antworte(gruppe, f.id, $event)"
  >
    <template v-if="f.bild" #bild>
      <svg class="zeichen" viewBox="0 0 120 64" role="img" aria-label="Schaltzeichen"><Schaltzeichen :typ="f.bild" /></svg>
    </template>
    <Meldung v-if="L.S.gruppe[gruppe]?.geprueft" :art="f.richtig ? 'gut' : 'fehler'" :text="f.rueckmeldung" />
  </Auswahlfrage>
  <button :id="'pf-' + gruppe" type="button" class="haupt" @click="L.pruefeFragen(gruppe)">Antworten prüfen</button>
</template>
