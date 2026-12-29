<script setup>
// Vergrößerte Anzeige eines Messgeräts neben der Aufgabe. art: digital, zeiger, thermometer, lineal, uhr, bild
import { computed } from 'vue';
import { SCHRIFT, TINTE, komma, schrift } from '../../lib/anzeige.js';
import Zeigerinstrument from '../../components/kennlinie/Zeigerinstrument.vue';

const props = defineProps({ a: { type: Object, required: true }, name: { type: String, required: true } });
const min = computed(() => props.a.min || 0);
const lage = wert => (Math.max(min.value, Math.min(props.a.max, wert)) - min.value) / (props.a.max - min.value);
// Lineal und Thermometer: Striche alle `strich`, Zahlen alle `zahl`
const striche = computed(() => {
  const { max, strich, zahl } = props.a;
  return Array.from({ length: Math.round((max - min.value) / strich) + 1 }, (_, i) => {
    const wert = +(min.value + i * strich).toFixed(6), n = (wert / zahl);
    return { wert, gross: Math.abs(n - Math.round(n)) < 1e-6 };
  });
});
const zahltext = wert => String(+wert.toFixed(4)).replace('.', ',').replace('-', '−');
</script>

<template>
  <Zeigerinstrument v-if="a.art === 'zeiger'" :name="name" :einheit="a.einheit" :max="a.max" :wert="a.wert" :digital="false" />
  <figure v-else class="anzeige">
    <figcaption>{{ name }}</figcaption>
    <svg v-if="a.art === 'digital' || a.art === 'uhr'" viewBox="0 0 240 90" role="img" :aria-label="`${name}: ${komma(a.wert, a.stellen ?? 1)} ${a.einheit}`" :font-family="SCHRIFT">
      <rect x="4" y="4" width="232" height="82" rx="10" fill="#dfe9d2" :stroke="TINTE" stroke-width="3" />
      <text x="120" y="57" v-bind="schrift(36)" font-weight="700">{{ komma(a.wert, a.stellen ?? 1).replace('-', '−') }} {{ a.einheit }}</text>
    </svg>
    <svg v-else-if="a.art === 'thermometer'" viewBox="0 0 240 300" role="img" :aria-label="`Thermometer in ${a.einheit}. Lies die Höhe der roten Säule ab.`" :font-family="SCHRIFT">
      <rect x="90" y="12" width="26" height="250" rx="13" fill="#fff" :stroke="TINTE" stroke-width="3" /><circle cx="103" cy="272" r="22" fill="#d7263d" :stroke="TINTE" stroke-width="3" />
      <rect x="98" :y="246 - 220 * lage(a.wert)" width="10" :height="16 + 220 * lage(a.wert)" fill="#d7263d" />
      <g v-for="s in striche" :key="s.wert"><path :d="`M116 ${246 - 220 * lage(s.wert)}h${s.gross ? 20 : 11}`" :stroke="TINTE" :stroke-width="s.gross ? 2.5 : 1.5" /><text v-if="s.gross" x="142" :y="252 - 220 * lage(s.wert)" v-bind="schrift(17, 'start')">{{ zahltext(s.wert) }}</text></g>
      <text x="200" y="22" v-bind="schrift(18)" font-weight="700">{{ a.einheit }}</text>
    </svg>
    <svg v-else-if="a.art === 'lineal'" viewBox="0 0 600 120" role="img" :aria-label="`Lineal in ${a.einheit}. Lies die Marke ab.`" :font-family="SCHRIFT">
      <rect x="2" y="44" width="596" height="72" fill="#ffd84d" :stroke="TINTE" stroke-width="2" />
      <g v-for="s in striche" :key="s.wert"><path :d="`M${25 + 550 * lage(s.wert)} 44v${s.gross ? 28 : 15}`" :stroke="TINTE" :stroke-width="s.gross ? 2.5 : 1.3" /><text v-if="s.gross" :x="25 + 550 * lage(s.wert)" y="98" v-bind="schrift(20)">{{ zahltext(s.wert) }}</text></g>
      <path v-if="a.von !== undefined" :d="`M${25 + 550 * lage(a.von)} 30H${25 + 550 * lage(a.wert)}`" stroke="#c01530" stroke-width="7" />
      <path :d="`M${25 + 550 * lage(a.wert)} 44l-10 -20h20z`" fill="#c01530" /><text x="590" y="24" v-bind="schrift(18, 'end')">{{ a.einheit }}</text>
    </svg>
    <svg v-else :viewBox="a.flaeche || '0 0 600 380'" role="img" :aria-label="name" :font-family="SCHRIFT" v-html="a.svg"></svg>
  </figure>
</template>
