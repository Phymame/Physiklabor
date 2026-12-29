<script setup>
import { computed, inject, nextTick, ref } from 'vue';
import { TEXTE_KENNLINIE as TEXTE } from '../../core/index.js';
import Meldung from '../Meldung.vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import SchrittFuss from '../SchrittFuss.vue';
import Messreihe from './Messreihe.vue';
import SchrittHilfen from './SchrittHilfen.vue';
import Zeigerinstrument from './Zeigerinstrument.vue';

const L = inject('labor');
const { S, anzeige } = L;
const eingabe = ref({ U: '', I: '' });
const feldU = ref(null);

const ziele = computed(() => {
  const r = L.messreihe();
  return [
    [r.genug, `6 verschiedene Werte (${r.anzahl})`], [r.unten, 'Wert bis 2,5 V'],
    [r.oben, 'Wert ab 10 V'], [r.luecken, 'Keine Lücke über 3 V'],
  ];
});

function trageEin() {
  if (L.trageEin(eingabe.value.U, eingabe.value.I)) eingabe.value = { U: '', I: '' };
}
async function mitEnter() {
  trageEin();
  await nextTick();
  feldU.value.focus();
}
</script>

<template>
  <label for="regler">Drehregler am Netzgerät</label>
  <div class="regler">
    <button id="rm" type="button" aria-label="Spannung etwas kleiner" @click="L.stelleRegler(S.regler - 1)">−</button>
    <input id="regler" type="range" min="0" max="100" :value="S.regler" @input="L.stelleRegler(+$event.target.value)">
    <button id="rp" type="button" aria-label="Spannung etwas größer" @click="L.stelleRegler(S.regler + 1)">+</button>
  </div>
  <div id="skalen" class="skalen">
    <Zeigerinstrument name="Voltmeter" einheit="V" :max="15" :wert="anzeige.U" :digital="S.digital" />
    <Zeigerinstrument name="Amperemeter" einheit="mA" :max="150" :wert="anzeige.I" :digital="S.digital" />
  </div>
  <p v-if="S.niveau === 1 && L.naechsteSpannung() !== undefined"><b>Nächster Wert: ungefähr {{ L.naechsteSpannung() }} V</b></p>
  <div class="zeile">
    <label for="eU">U in V<input id="eU" ref="feldU" v-model="eingabe.U" type="text" inputmode="decimal" autocomplete="off" @keydown.enter="mitEnter"></label>
    <label for="eI">I in mA<input id="eI" v-model="eingabe.I" type="text" inputmode="decimal" autocomplete="off" @keydown.enter="mitEnter"></label>
    <button id="eintragen" type="button" class="haupt" @click="trageEin">Eintragen</button>
  </div>
  <Rueckmeldung zu="messen" />
  <Messreihe />
  <p v-if="S.niveau === 3 && !L.werte().length">Plane deine Messreihe selbst: Wie viele Werte brauchst du und wo?</p>
  <p v-else>{{ L.t(TEXTE.ziel[3]) }}</p>
  <ul class="krit">
    <li v-for="[ok, text] in ziele" :key="text" :class="ok ? 'ja' : 'nein'"><b>{{ ok ? 'Erfüllt' : 'Offen' }}</b> {{ text }}</li>
  </ul>
  <SchrittHilfen />
  <Meldung v-if="L.fertig('messen')" art="gut" :text="L.t(TEXTE.meldung.pause)" />
  <SchrittFuss />
</template>
