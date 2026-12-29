<script setup>
import { computed, inject } from 'vue';
import { Physik } from '../../core/index.js';
import { TINTE, schrift } from '../../lib/anzeige.js';
import { ANORDNUNG, BUCHSEN } from '../../lib/kennlinie/konstanten.js';
import Schaltplan from '../Schaltplan.vue';

const props = defineProps({
  teile: { type: Array, required: true },
  kabel: { type: Array, required: true },
  bauteil: { type: String, required: true }, // R, L oder D
  laenge: { type: Number, default: 0 }, // eingestellte Länge des Drahts in cm
  schalterZu: { type: Boolean, default: true },
  bedienbar: { type: Boolean, default: false },
});
const L = inject('labor');
const namen = L.messart?.BUCHSEN || BUCHSEN; // auf leeren Druckzetteln ohne Angaben zum Versuch

const hat = geraet => props.teile.includes(geraet);
const wege = computed(() => ANORDNUNG.wege2d(props.teile, props.kabel));
const buchsen = computed(() => props.teile.flatMap(g => Physik.TEILE[g].buchsen).map(id => ({
  id, name: namen[id], ort: ANORDNUNG.P2[id], kabel: props.kabel.filter(k => k.includes(id)).length,
})));
</script>

<template>
  <Schaltplan titel="Schaltplan" :wege="wege" :buchsen="buchsen" :bedienbar="bedienbar" :gewaehlt="L.ui.wahl" @buchse="L.buchse">
    <g fill="none" :stroke="TINTE" stroke-width="3">
      <g v-if="hat('netz')">
        <path d="M250 60h32M318 60h32" />
        <circle cx="287" cy="60" r="6" /><circle cx="313" cy="60" r="6" />
        <text x="300" y="34" v-bind="schrift(17)">Netzgerät</text>
        <text x="268" y="50" v-bind="schrift(20)">+</text><text x="334" y="50" v-bind="schrift(20)">–</text>
      </g>
      <g v-if="hat('ampere')">
        <path d="M90 135v25M90 210v25" /><circle cx="90" cy="185" r="25" />
        <text x="90" y="194" v-bind="schrift(26)">A</text>
        <text x="70" y="140" v-bind="schrift(20)">+</text><text x="70" y="240" v-bind="schrift(20)">–</text>
      </g>
      <g v-if="hat('volt')">
        <path d="M230 380h45M325 380h45" /><circle cx="300" cy="380" r="25" />
        <text x="300" y="389" v-bind="schrift(26)">V</text>
        <text x="246" y="372" v-bind="schrift(20)">+</text><text x="354" y="372" v-bind="schrift(20)">–</text>
      </g>
      <g v-if="hat('halter') && bauteil === 'R'">
        <path d="M230 295h35M335 295h35" /><rect x="265" y="282" width="70" height="26" />
        <text x="300" y="272" v-bind="schrift(17)">Widerstand</text>
      </g>
      <g v-if="hat('halter') && bauteil === 'D'">
        <path d="M230 295h35M335 295h35" /><rect x="265" y="282" width="70" height="26" />
        <text x="300" y="272" v-bind="schrift(17)">{{ laenge ? `Draht, ${laenge} cm` : 'Messdraht' }}</text>
      </g>
      <g v-if="hat('halter') && bauteil === 'L'">
        <path d="M230 295h48M322 295h48M284 279l32 32M316 279l-32 32" /><circle cx="300" cy="295" r="22" />
        <text x="300" y="266" v-bind="schrift(17)">Glühlampe</text>
      </g>
      <g v-if="hat('schalter')">
        <path :d="`M520 135v25M520 210v25M520 210L${schalterZu ? '520 160' : '547 166'}`" />
        <text x="535" y="192" v-bind="schrift(16, 'start')">Schalter</text>
      </g>
      <g v-if="hat('zusatz')">
        <path d="M240 175h28M332 175h28" /><rect x="268" y="163" width="64" height="24" />
        <text x="300" y="154" v-bind="schrift(17)">Zusatzwiderstand</text>
      </g>
    </g>
  </Schaltplan>
</template>
