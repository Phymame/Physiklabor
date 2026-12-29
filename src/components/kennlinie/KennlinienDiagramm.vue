<script setup>
import { computed, inject } from 'vue';
import { Physik } from '../../core/index.js';
import { alsPfad, schrift } from '../../lib/anzeige.js';
import { ausgleichsgerade, ausgleichskurve } from '../../lib/kennlinie/ausgleich.js';
import { ACHSKURZ, BAUTEIL, FARBE } from '../../lib/kennlinie/konstanten.js';
import MessDiagramm from '../MessDiagramm.vue';

const props = defineProps({ fest: { type: Boolean, default: false } }); // im Nachweis: nur ansehen
const L = inject('labor');
const { S, teil } = L;

const rechts = computed(() => ({ ende: 13, schritt: 1, start: 6, taste: 0.25, titel: ACHSKURZ[S.achsen.x] }));
const oben = computed(() => ({ ende: 150, schritt: 10, start: 60, taste: 2, titel: ACHSKURZ[S.achsen.y] }));

const punkte = computed(() => {
  if (!L.achsenOk()) return [];
  return (L.gezeichnet() ? L.guteWerte() : L.guteWerte().slice(0, S.punkte[teil])).map(({ U, I }) => [U, I]);
});
const pfad = (strom, x, y) => alsPfad(Array.from({ length: 60 }, (_, i) => {
  const U = 12.8 * (i / 59) ** 2; // unten enger, dort krümmt sich die Kurve am stärksten
  return [x(U).toFixed(1), y(strom(U)).toFixed(1)];
}));

const kennlinie = computed(() => {
  const werte = L.guteWerte();
  if (!L.achsenOk() || !L.gezeichnet() || werte.length < 2 || werte[werte.length - 1].U <= 0.5) return null;
  return { strom: teil === 'R' ? ausgleichsgerade(werte) : ausgleichskurve(werte), mitte: werte[Math.floor(werte.length / 2)] };
});
const lage = ({ U, I }, x, y) => (teil === 'R' ? { x: x(U) + 14, y: y(I) + 24, ...schrift(16, 'start') } : { x: x(U) - 12, y: y(I) - 14, ...schrift(16, 'end') });
// Zur Lampe gibt es zum Vergleich den Widerstand mit demselben Startcode, im echten Versuch den selbst gemessenen.
const vergleich = computed(() => {
  if (teil !== 'L' || !L.achsenOk() || !L.gezeichnet()) return null;
  const R = L.vergleichR ? L.vergleichR() : Physik.bauteile(S.code).R;
  return R ? U => 1000 * U / R : null;
});
const bedienbar = computed(() => !props.fest && L.art() === 'auswerten' && !!L.naechsterPunkt());
</script>

<template>
  <MessDiagramm name="U-I-Diagramm" :rechts="rechts" :oben="oben" :punkte="punkte" :farbe="FARBE[teil]" :kreise="teil === 'L'" :bedienbar="bedienbar" @setze="L.setzePunkt">
    <template #default="{ x, y }">
      <g v-if="kennlinie" font-weight="700">
        <path v-if="kennlinie.strom" :d="pfad(kennlinie.strom, x, y)" fill="none" :stroke="FARBE[teil]" stroke-width="2.5" />
        <text v-bind="lage(kennlinie.mitte, x, y)" :fill="FARBE[teil]">{{ BAUTEIL[teil] }}</text>
      </g>
      <g v-if="vergleich" font-weight="700">
        <path :d="pfad(vergleich, x, y)" fill="none" :stroke="FARBE.R" stroke-width="2.5" stroke-dasharray="9 6" />
        <text :x="x(4.2)" :y="y(vergleich(4.2)) + 30" v-bind="schrift(16, 'start')" :fill="FARBE.R">Widerstand zum Vergleich</text>
      </g>
    </template>
  </MessDiagramm>
</template>
