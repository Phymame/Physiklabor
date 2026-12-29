<script setup>
// Rahmen für Diagramme: Gitter, Achsen, Punkte und das Setzen von Punkten mit Finger, Maus oder Pfeiltasten.
// Linien kommen über den Slot dazu, er bekommt die Umrechnung x(wert), y(wert) in Zeichnungspunkte.
import { computed, ref } from 'vue';
import { SCHRIFT, TINTE, schrift } from '../lib/anzeige.js';

const props = defineProps({
  name: { type: String, required: true },
  rechts: { type: Object, required: true }, // { ende, schritt, start, taste, titel }: beschriftet wird jede zweite Gitterlinie
  oben: { type: Object, required: true },
  punkte: { type: Array, required: true }, // [[rechts, oben], …]
  farbe: { type: String, required: true },
  kreise: { type: Boolean, default: false }, // sonst Kreuze
  bedienbar: { type: Boolean, default: false },
});
const emit = defineEmits(['setze']);

// 570 x 432, das Gitter ist 481 x 345 groß
const BREITE = 570;
const x = wert => 62 + wert * 481 / props.rechts.ende;
const y = wert => 380 - wert * 345 / props.oben.ende;
const linien = ({ ende, schritt }) => Array.from({ length: Math.floor(ende / schritt + 1e-6) + 1 }, (_, i) => ({ wert: +(i * schritt).toFixed(4), betont: i % 2 === 0 }));
const gitterfarbe = betont => (betont ? '#c3cadd' : '#e8ebf3');
const zahl = wert => String(wert).replace('.', ',');

const begrenze = (wert, max) => Math.max(0, Math.min(max, wert));
const cursor = ref([props.rechts.start, props.oben.start]);
const bewege = (rechts, oben) => { cursor.value = [begrenze(rechts, props.rechts.ende), begrenze(oben, props.oben.ende)]; };
const setze = () => emit('setze', ...cursor.value);

function klick(e) {
  if (!props.bedienbar) return;
  const rahmen = e.currentTarget.getBoundingClientRect();
  const massstab = BREITE / rahmen.width;
  bewege(((e.clientX - rahmen.left) * massstab - 62) * props.rechts.ende / 481, (380 - (e.clientY - rahmen.top) * massstab) * props.oben.ende / 345);
  setze();
}
const PFEILE = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
function taste(e) {
  if (!props.bedienbar) return;
  if (e.key === 'Enter') setze();
  if (!PFEILE[e.key]) return;
  e.preventDefault();
  const [dx, dy] = PFEILE[e.key];
  bewege(cursor.value[0] + dx * props.rechts.taste, cursor.value[1] + dy * props.oben.taste);
}
const rolle = computed(() => (props.bedienbar
  ? { id: 'gitter', tabindex: 0, role: 'application', 'aria-label': 'Diagramm. Mit den Pfeiltasten bewegen, mit Enter den Punkt setzen.' }
  : { role: 'img', 'aria-label': props.name }));
</script>

<template>
  <svg :viewBox="`0 0 ${BREITE} 432`" v-bind="rolle" :font-family="SCHRIFT" @click="klick" @keydown="taste">
    <g v-for="{ wert, betont } in linien(rechts)" :key="'x' + wert">
      <path :d="`M${x(wert)} 380V35`" :stroke="gitterfarbe(betont)" />
      <text v-if="betont" :x="x(wert)" y="400" v-bind="schrift(15)">{{ zahl(wert) }}</text>
    </g>
    <g v-for="{ wert, betont } in linien(oben)" :key="'y' + wert">
      <path :d="`M62 ${y(wert)}H543`" :stroke="gitterfarbe(betont)" />
      <text v-if="betont" x="54" :y="y(wert) + 5" v-bind="schrift(15, 'end')">{{ zahl(wert) }}</text>
    </g>
    <path d="M62 25V380H555" fill="none" :stroke="TINTE" stroke-width="3" />
    <text x="553" y="424" v-bind="schrift(17, 'end')" font-weight="700">{{ rechts.titel || 'Achse wählen' }}</text>
    <text :x="(oben.titel || '').length > 13 ? 4 : 62" y="17" v-bind="schrift(17, (oben.titel || '').length > 13 ? 'start' : 'middle')" font-weight="700">{{ oben.titel || '?' }}</text>

    <slot :x="x" :y="y" />
    <template v-for="([a, b], i) in punkte" :key="i">
      <circle v-if="kreise" :cx="x(a)" :cy="y(b)" r="6" fill="#fff" :stroke="farbe" stroke-width="3" />
      <path v-else :d="`M${x(a) - 6} ${y(b) - 6}l12 12m0-12l-12 12`" :stroke="farbe" stroke-width="3" />
    </template>

    <g v-if="bedienbar" fill="none" :stroke="TINTE">
      <path :d="`M${x(cursor[0])} 380V${y(cursor[1])}H62`" stroke-dasharray="4 4" />
      <circle :cx="x(cursor[0])" :cy="y(cursor[1])" r="8" stroke-width="2" />
    </g>
  </svg>
</template>
