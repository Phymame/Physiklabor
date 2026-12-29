<script setup>
import { computed, inject } from 'vue';
import { schrift } from '../../lib/anzeige.js';
import { ACHSKURZ, FARBE } from '../../lib/kennlinie/konstanten.js';
import MessDiagramm from '../MessDiagramm.vue';

const props = defineProps({ fest: { type: Boolean, default: false } }); // im Nachweis: nur ansehen
const L = inject('labor');
const { S, teil } = L;

// Längen über 1 m kommen nur beim echten Versuch vor.
const lang = computed(() => Math.max(0, ...L.guteWerte().map(w => w.l)) > 110);
const rechts = computed(() => ({ ende: lang.value ? 220 : 110, schritt: lang.value ? 10 : 5, start: 50, taste: 1, titel: ACHSKURZ[S.achsen.x] }));
const oben = computed(() => {
  const ende = L.obenEnde();
  const teile = /^[48]/.test(String(ende)) ? 16 : 20;
  return { ende, schritt: ende / teile, start: ende / 2, taste: ende / 100, titel: ACHSKURZ[S.achsen.y] };
});
const punkte = computed(() => {
  if (!L.achsenOk() || !L.gerechnet()) return [];
  return (L.gezeichnet() ? L.guteWerte() : L.guteWerte().slice(0, S.punkte[teil])).map(({ l, R }) => [l, R]);
});
// Ausgleichsgerade durch den Ursprung: Widerstand je cm
const steigung = computed(() => {
  const werte = L.guteWerte();
  if (!L.achsenOk() || !L.gerechnet() || !L.gezeichnet() || werte.length < 2) return 0;
  return werte.reduce((s, w) => s + w.l * w.R, 0) / werte.reduce((s, w) => s + w.l ** 2, 0);
});
const ende = computed(() => Math.min(rechts.value.ende, oben.value.ende / steigung.value));
const bedienbar = computed(() => !props.fest && L.zeichnetGerade() && !!L.naechsterPunkt());
</script>

<template>
  <MessDiagramm name="Diagramm: Widerstand und Länge" :rechts="rechts" :oben="oben" :punkte="punkte" :farbe="FARBE[teil]" :bedienbar="bedienbar" @setze="L.setzePunkt">
    <template #default="{ x, y }">
      <g v-if="steigung" font-weight="700">
        <path :d="`M${x(0)} ${y(0)}L${x(ende)} ${y(ende * steigung)}`" fill="none" :stroke="FARBE[teil]" stroke-width="2.5" />
        <text :x="x(ende * 0.55) + 16" :y="y(ende * 0.55 * steigung) + 26" v-bind="schrift(16, 'start')" :fill="FARBE[teil]">Ausgleichsgerade</text>
      </g>
    </template>
  </MessDiagramm>
</template>
