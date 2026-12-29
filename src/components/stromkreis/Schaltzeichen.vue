<script setup>
// Ein Schaltzeichen zwischen seinen Buchsen, waagerecht oder senkrecht
import { computed } from 'vue';
import { TINTE, schrift } from '../../lib/anzeige.js';

const props = defineProps({
  typ: { type: String, required: true }, // batterie, lampe, schalter, probe, wechsel
  name: { type: String, default: '' }, // leer: ohne Beschriftung
  orte: { type: Array, default: () => [[10, 32], [110, 32]] }, // Buchsen, beim Wechselschalter Mitte, A, B
  hell: { type: Number, default: 0 },
  zu: { type: Boolean, default: false },
  raus: { type: Boolean, default: false },
});

const g = computed(() => {
  const [[x0, y0], [x1, y1]] = props.orte;
  return { x0, y0, x1, y1, mx: (x0 + x1) / 2, my: (y0 + y1) / 2, waagerecht: y0 === y1 };
});
const LUECKE = { batterie: 6, lampe: 19, schalter: 24, probe: 26 }; // halbe Breite des Zeichens

const leitung = computed(() => {
  const { x0, y0, x1, y1, mx, my, waagerecht } = g.value;
  const d = LUECKE[props.typ];
  return waagerecht ? `M${x0} ${y0}H${mx - d}M${mx + d} ${y0}H${x1}` : `M${x0} ${y0}V${my - d}M${x0} ${my + d}V${y1}`;
});
const hebel = computed(() => {
  const { x0, y0, mx, my, waagerecht } = g.value;
  if (waagerecht) return `M${mx + 24} ${y0}L` + (props.zu ? `${mx - 24} ${y0}` : `${mx - 20} ${y0 - 20}`);
  return `M${x0} ${my + 24}L` + (props.zu ? `${x0} ${my - 24}` : `${x0 - 20} ${my - 20}`);
});
const wechsel = computed(() => {
  const { x0, y0, x1, y1 } = g.value;
  const [bx, by] = props.orte[2];
  return { bx, by, pfad: `M${x0} ${y0}v30M${x1} ${y1}v-28M${bx} ${by}v-28M${x0} ${y0 + 30}L${props.zu ? bx : x1} ${y1 - 28}` };
});
const beschriftung = computed(() => {
  const { x0, y0, mx, my, waagerecht } = g.value;
  const text = { probe: 'Probe', schalter: props.name.replace('Schalter ', 'S') }[props.typ] || props.name;
  if (props.typ === 'schalter') return { text, lage: { x: x0 + 14, y: my + 5, ...schrift(16, 'start') } };
  if (props.typ === 'batterie') return { text, lage: { x: mx, y: y0 - 30, ...schrift() } };
  return { text, lage: waagerecht ? { x: mx, y: y0 - 27, ...schrift() } : { x: x0 + 24, y: my + 5, ...schrift(15, 'start') } };
});
const licht = computed(() => (props.hell > 0.05 ? `rgba(255,196,0,${0.25 + 0.75 * props.hell})` : '#fff'));
</script>

<template>
  <g v-if="typ === 'wechsel'" fill="none" :stroke="TINTE" stroke-width="3">
    <path :d="wechsel.pfad" />
    <text :x="g.x1 - 4" :y="g.y1 - 12" v-bind="schrift(14, 'end')">A</text>
    <text :x="wechsel.bx + 4" :y="wechsel.by - 12" v-bind="schrift(14, 'start')">B</text>
  </g>
  <g v-else fill="none" :stroke="TINTE" stroke-width="3">
    <path :d="leitung" />
    <template v-if="typ === 'batterie'">
      <path :d="`M${g.mx - 6} ${g.y0 - 20}v40`" />
      <path :d="`M${g.mx + 6} ${g.y0 - 10}v20`" stroke-width="7" />
      <text :x="g.mx - 24" :y="g.y0 - 8" v-bind="schrift(20)">+</text>
      <text :x="g.mx + 24" :y="g.y0 - 8" v-bind="schrift(20)">–</text>
    </template>
    <template v-else-if="typ === 'lampe'">
      <circle :cx="g.mx" :cy="g.my" r="19" :fill="licht" />
      <text v-if="raus" :x="g.mx" :y="g.my + 5" v-bind="schrift(13)">raus</text>
      <path v-else :d="`M${g.mx - 13} ${g.my - 13}l26 26m0-26l-26 26`" />
    </template>
    <path v-else-if="typ === 'schalter'" :d="hebel" />
    <rect v-else-if="typ === 'probe'" :x="g.x0 - 15" :y="g.my - 26" width="30" height="52" stroke-width="2.5" stroke-dasharray="5 4" />
    <text v-if="name" v-bind="beschriftung.lage">{{ beschriftung.text }}</text>
  </g>
</template>
