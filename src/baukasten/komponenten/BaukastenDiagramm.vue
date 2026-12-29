<script setup>
import { computed, inject } from 'vue';
import MessDiagramm from '../../components/MessDiagramm.vue';
import { alsPfad } from '../../lib/anzeige.js';
import { LINIEN, achse } from '../rechnen.js';

const props = defineProps({ fest: { type: Boolean, default: false } });
const L = inject('labor');
const { S } = L;
const d = L.diagramm;
const FARBE = '#0b6e4f';
const gute = computed(() => L.guteWerte());
const achsen = computed(() => {
  const a = L.achsen(), kopf = id => L.teile.messen.groessen.find(g => g.id === id).kopf;
  // echte Messwerte können über die Achsen der Simulation hinausgehen
  const passend = (x, id) => { const max = Math.max(0, ...gute.value.map(w => Number.isFinite(w[id]) ? w[id] : 0)); return L.echt && gute.value.length && (max > x.ende || max < x.ende * 0.3) ? achse(max, kopf(id)) : { titel: kopf(id), ...x }; };
  const fertig = x => ({ start: x.ende / 2, taste: x.schritt / 5, ...x });
  return { rechts: fertig(passend(a.rechts, d.x)), oben: fertig(passend(a.oben, d.y)) };
});
const titelDa = computed(() => L.achsenOk());
const punkte = computed(() => (L.gezeichnet() || props.fest ? gute.value : gute.value.slice(0, S.punkte)).map(w => [w[d.x], w[d.y]]));
const linien = computed(() => {
  if (!L.gezeichnet() || d.linie === 'keine' || gute.value.length < 2) return [];
  const p = gute.value.map(w => [w[d.x], w[d.y]]), f = typeof d.linie === 'function' ? d.linie(gute.value) : LINIEN[d.linie](p), { rechts, oben } = achsen.value;
  const teile = [[]];
  for (let i = 0; i <= 160; i++) { const x = rechts.ende * i / 160, y = f(x); if (Number.isFinite(y) && y >= 0 && y <= oben.ende) teile.at(-1).push([x, y]); else if (teile.at(-1).length) teile.push([]); }
  return teile.filter(q => q.length > 1);
});
</script>

<template>
  <MessDiagramm
    :name="'Diagramm: ' + L.V.titel" :rechts="titelDa ? achsen.rechts : { ...achsen.rechts, titel: '' }" :oben="titelDa ? achsen.oben : { ...achsen.oben, titel: '' }"
    :punkte="punkte" :farbe="FARBE" :bedienbar="!fest && !!L.naechsterPunkt() && L.zeichnetGerade()" @setze="L.setzePunkt"
  >
    <template #default="{ x, y }"><path v-for="(q, i) in linien" :key="i" :d="alsPfad(q.map(([a, b]) => [x(a), y(b)]))" fill="none" :stroke="FARBE" stroke-width="3" /></template>
  </MessDiagramm>
</template>
