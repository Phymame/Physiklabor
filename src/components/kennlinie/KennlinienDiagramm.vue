<script setup>
import { computed, inject, ref } from 'vue';
import { Physik } from '../../core/index.js';
import { SCHRIFT, TINTE, alsPfad, schrift } from '../../lib/anzeige.js';
import { ausgleichsgerade, ausgleichskurve } from '../../lib/kennlinie/ausgleich.js';
import { BAUTEIL, FARBE } from '../../lib/kennlinie/konstanten.js';

const props = defineProps({ fest: { type: Boolean, default: false } }); // im Nachweis: nur ansehen
const L = inject('labor');
const { S, teil } = L;

// Umrechnung zwischen Messwert und Zeichnung (570 x 432)
const BREITE = 570;
const MAX = { U: 13, I: 150 };
const x = U => 62 + U * 37;
const y = I => 380 - I * 2.3;
const begrenze = (wert, max) => Math.max(0, Math.min(max, wert));

const KURZ = { U: 'U in V', I: 'I in mA', R: 'R in Ω', t: 't in s' };
const spannungen = Array.from({ length: MAX.U + 1 }, (_, i) => i);
const stroeme = Array.from({ length: MAX.I / 10 + 1 }, (_, i) => i * 10);
const gitterfarbe = betont => (betont ? '#c3cadd' : '#e8ebf3');

const punkte = computed(() => {
  if (!L.achsenOk()) return [];
  return L.gezeichnet() ? L.guteWerte() : L.guteWerte().slice(0, S.punkte[teil]);
});
const linie = strom => alsPfad(Array.from({ length: 60 }, (_, i) => {
  const U = 12.8 * (i / 59) ** 2; // unten enger, dort krümmt sich die Kurve am stärksten
  return [x(U).toFixed(1), y(strom(U)).toFixed(1)];
}));

const kennlinie = computed(() => {
  const werte = L.guteWerte();
  if (!L.achsenOk() || !L.gezeichnet() || werte.length < 2 || werte[werte.length - 1].U <= 0.5) return null;
  const strom = teil === 'R' ? ausgleichsgerade(werte) : ausgleichskurve(werte);
  const { U, I } = werte[Math.floor(werte.length / 2)];
  const lage = teil === 'R' ? { x: x(U) + 14, y: y(I) + 24, ...schrift(16, 'start') } : { x: x(U) - 12, y: y(I) - 14, ...schrift(16, 'end') };
  return { pfad: strom && linie(strom), lage };
});
// Zur Lampe gibt es zum Vergleich den Widerstand mit demselben Startcode, im echten Versuch den selbst gemessenen.
const vergleich = computed(() => {
  if (teil !== 'L' || !L.achsenOk() || !L.gezeichnet()) return null;
  const R = L.vergleichR ? L.vergleichR() : Physik.bauteile(S.code).R;
  if (!R) return null;
  const strom = U => 1000 * U / R;
  return { pfad: linie(strom), lage: { x: x(4.2), y: y(strom(4.2)) + 30, ...schrift(16, 'start') } };
});

// ---------- Punkte setzen mit Finger, Maus oder Pfeiltasten ----------
const bedienbar = computed(() => !props.fest && L.art() === 'auswerten' && !!L.naechsterPunkt());
const cursor = ref({ U: 6, I: 60 });
const bewege = (U, I) => { cursor.value = { U: begrenze(U, MAX.U), I: begrenze(I, MAX.I) }; };
const setze = () => L.setzePunkt(cursor.value.U, cursor.value.I);

function klick(e) {
  if (!bedienbar.value) return;
  const rahmen = e.currentTarget.getBoundingClientRect();
  const massstab = BREITE / rahmen.width;
  bewege(((e.clientX - rahmen.left) * massstab - x(0)) / 37, (y(0) - (e.clientY - rahmen.top) * massstab) / 2.3);
  setze();
}
const PFEILE = { ArrowRight: [0.25, 0], ArrowLeft: [-0.25, 0], ArrowUp: [0, 2], ArrowDown: [0, -2] };
function taste(e) {
  if (!bedienbar.value) return;
  if (e.key === 'Enter') setze();
  if (!PFEILE[e.key]) return;
  e.preventDefault();
  const [dU, dI] = PFEILE[e.key];
  bewege(cursor.value.U + dU, cursor.value.I + dI);
}
const rolle = computed(() => (bedienbar.value
  ? { id: 'gitter', tabindex: 0, role: 'application', 'aria-label': 'Diagramm. Mit den Pfeiltasten bewegen, mit Enter den Punkt setzen.' }
  : { role: 'img', 'aria-label': 'U-I-Diagramm' }));
</script>

<template>
  <svg :viewBox="`0 0 ${BREITE} 432`" v-bind="rolle" :font-family="SCHRIFT" @click="klick" @keydown="taste">
    <g v-for="U in spannungen" :key="'U' + U">
      <path :d="`M${x(U)} 380V35`" :stroke="gitterfarbe(U % 2 === 0)" />
      <text v-if="U % 2 === 0" :x="x(U)" y="400" v-bind="schrift(15)">{{ U }}</text>
    </g>
    <g v-for="I in stroeme" :key="'I' + I">
      <path :d="`M62 ${y(I)}H543`" :stroke="gitterfarbe(I % 20 === 0)" />
      <text v-if="I % 20 === 0" x="54" :y="y(I) + 5" v-bind="schrift(15, 'end')">{{ I }}</text>
    </g>
    <path d="M62 25V380H555" fill="none" :stroke="TINTE" stroke-width="3" />
    <text x="553" y="424" v-bind="schrift(17, 'end')" font-weight="700">{{ KURZ[S.achsen.x] || 'Achse wählen' }}</text>
    <text x="62" y="17" v-bind="schrift(17)" font-weight="700">{{ KURZ[S.achsen.y] || '?' }}</text>

    <g v-if="kennlinie" font-weight="700">
      <path v-if="kennlinie.pfad" :d="kennlinie.pfad" fill="none" :stroke="FARBE[teil]" stroke-width="2.5" />
      <text v-bind="kennlinie.lage" :fill="FARBE[teil]">{{ BAUTEIL[teil] }}</text>
    </g>
    <g v-if="vergleich" font-weight="700">
      <path :d="vergleich.pfad" fill="none" :stroke="FARBE.R" stroke-width="2.5" stroke-dasharray="9 6" />
      <text v-bind="vergleich.lage" :fill="FARBE.R">Widerstand zum Vergleich</text>
    </g>
    <template v-for="({ U, I }, i) in punkte" :key="i">
      <path v-if="teil === 'R'" :d="`M${x(U) - 6} ${y(I) - 6}l12 12m0-12l-12 12`" :stroke="FARBE.R" stroke-width="3" />
      <circle v-else :cx="x(U)" :cy="y(I)" r="6" fill="#fff" :stroke="FARBE.L" stroke-width="3" />
    </template>

    <g v-if="bedienbar" fill="none" :stroke="TINTE">
      <path :d="`M${x(cursor.U)} 380V${y(cursor.I)}H62`" stroke-dasharray="4 4" />
      <circle :cx="x(cursor.U)" :cy="y(cursor.I)" r="8" stroke-width="2" />
    </g>
  </svg>
</template>
