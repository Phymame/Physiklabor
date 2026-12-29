<script setup>
// Bild und Name einer Probe oder Kiste
import { computed, inject } from 'vue';
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { schrift } from '../../lib/anzeige.js';
import { DINGBILDER, STOFFBILDER } from '../../lib/stromkreis/bilder.js';

const props = defineProps({ stoff: { type: String, required: true } });
const L = inject('labor');
const { kiste } = Stromkreis.STOFFE[props.stoff];
const offen = computed(() => !!L.S.stoffe[props.stoff]?.offen);
</script>

<template>
  <div class="stoffkopf">
    <svg class="stoffbild" viewBox="0 0 120 60" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <template v-if="kiste">
        <path d="M2 42h26M92 42h26" stroke="#8b95a1" stroke-width="6" />
        <g v-if="offen" v-html="DINGBILDER[L.inhalt(stoff)]"></g>
        <path v-else d="M24 20h72" stroke="#8a6238" stroke-width="7" />
        <rect x="28" y="28" width="64" height="28" fill="#b98b57" stroke="#6e4c25" stroke-width="2" />
        <text v-if="!offen" x="60" y="50" v-bind="schrift(22)">{{ stoff.slice(-1) }}?</text>
      </template>
      <g v-else v-html="STOFFBILDER[stoff]"></g>
    </svg>
    <div>
      <b>{{ TEXTE.stoffe[stoff] }}</b>
      <template v-if="TEXTE.stoffinfo[stoff]"><br>{{ TEXTE.stoffinfo[stoff] }}</template>
      <template v-if="L.tisch.stoff === stoff"><br><em>liegt im Halter</em></template>
    </div>
  </div>
</template>
