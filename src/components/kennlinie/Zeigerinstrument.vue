<script setup>
import { computed } from 'vue';
import { SCHRIFT, komma } from '../../lib/anzeige.js';

const props = defineProps({
  name: { type: String, required: true },
  einheit: { type: String, required: true },
  max: { type: Number, required: true },
  wert: { type: Number, required: true },
  digital: { type: Boolean, default: false },
});

const MITTE = [120, 142];
const RADIUS = 104;
const winkel = wert => Math.PI * (1.17 + 0.66 * wert / props.max);
const punkt = (wert, abstand) => [MITTE[0] + abstand * Math.cos(winkel(wert)), MITTE[1] + abstand * Math.sin(winkel(wert))].map(v => +v.toFixed(1));

const striche = Array.from({ length: 31 }, (_, i) => {
  const wert = props.max * i / 30;
  const gross = i % 10 === 0;
  const laenge = gross ? 16 : i % 2 === 0 ? 11 : 7;
  return { wert, gross, pfad: `M${punkt(wert, RADIUS).join(' ')}L${punkt(wert, RADIUS - laenge).join(' ')}`, zahl: punkt(wert, RADIUS + 11) };
});
const zeiger = computed(() => punkt(Math.max(-0.05 * props.max, Math.min(1.04 * props.max, props.wert)), RADIUS - 3));
const zahl = computed(() => `${komma(props.wert, props.max >= 100 ? 0 : props.max >= 10 ? 1 : 2)} ${props.einheit}`);
const beschreibung = computed(() => props.name + (props.digital ? `: ${zahl.value}` : ', Zeigeranzeige. Für eine Zahl die Digitalanzeige einschalten.'));
</script>

<template>
  <svg viewBox="0 0 240 168" role="img" :aria-label="beschreibung" :font-family="SCHRIFT" text-anchor="middle" fill="#111">
    <template v-for="s in striche" :key="s.wert">
      <path :d="s.pfad" stroke="#111" :stroke-width="s.gross ? 2.6 : 1.4" />
      <text v-if="s.gross" :x="s.zahl[0]" :y="s.zahl[1] + 4" font-size="14" font-weight="700">{{ s.wert }}</text>
    </template>
    <path :d="`M${MITTE.join(' ')}L${zeiger.join(' ')}`" stroke="#d7263d" stroke-width="2.4" />
    <circle :cx="MITTE[0]" :cy="MITTE[1]" r="6" />
    <template v-if="digital">
      <rect x="70" y="86" width="100" height="32" rx="5" fill="#141a2e" />
      <text x="120" y="109" font-size="21" font-weight="700" fill="#fff">{{ zahl }}</text>
    </template>
    <text v-else x="120" y="112" font-size="22" font-weight="700">{{ einheit }}</text>
    <text x="120" y="163" font-size="14">{{ name }}</text>
  </svg>
</template>
