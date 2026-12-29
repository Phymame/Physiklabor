<script setup>
import { computed, inject, nextTick, ref } from 'vue';
import Meldung from '../Meldung.vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import Messreihe from '../kennlinie/Messreihe.vue';
import Zeigerinstrument from '../kennlinie/Zeigerinstrument.vue';

const L = inject('labor');
const { S, TEXTE, anzeige, messart: { LAENGEN, bereich } } = L;
const eingabe = ref({ U: '', I: '' });
const feldU = ref(null);

const ziele = computed(() => {
  const r = L.messreihe();
  return [
    [r.genug, `5 verschiedene Längen (${r.anzahl})`], [r.unten, 'Länge bis 30 cm'], [r.oben, 'Länge ab 90 cm'],
    [r.luecken, 'Keine Lücke über 30 cm'], [r.fair, 'Spannung immer gleich'],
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
  <label for="laenge" class="beschriftung">Schieber: <b>ℓ = {{ S.laenge }} cm</b></label>
  <div class="regler">
    <button id="lm" type="button" aria-label="Draht 1 Zentimeter kürzer" @click="L.stelleLaenge(S.laenge - 1)">−</button>
    <input id="laenge" type="range" :min="LAENGEN[0]" :max="LAENGEN[1]" :value="S.laenge" :aria-valuetext="`${S.laenge} Zentimeter`" @input="L.stelleLaenge(+$event.target.value)">
    <button id="lp" type="button" aria-label="Draht 1 Zentimeter länger" @click="L.stelleLaenge(S.laenge + 1)">+</button>
  </div>
  <p v-if="S.niveau === 1">{{ L.t(TEXTE.fest) }}</p>
  <template v-else>
    <label for="regler" class="beschriftung">Drehregler am Netzgerät (Spannung)</label>
    <div class="regler">
      <button id="rm" type="button" aria-label="Spannung etwas kleiner" @click="L.stelleRegler(S.regler - 1)">−</button>
      <input id="regler" type="range" min="0" max="100" :value="S.regler" @input="L.stelleRegler(+$event.target.value)">
      <button id="rp" type="button" aria-label="Spannung etwas größer" @click="L.stelleRegler(S.regler + 1)">+</button>
    </div>
  </template>
  <div id="skalen" class="skalen">
    <Zeigerinstrument name="Voltmeter" einheit="V" :max="bereich.U" :wert="anzeige.U" :digital="S.digital" />
    <Zeigerinstrument name="Amperemeter" einheit="mA" :max="bereich.I" :wert="anzeige.I" :digital="S.digital" />
  </div>
  <p v-if="S.niveau === 1 && L.naechsterWert() !== undefined">Nächste Länge: <b>{{ L.naechsterWert() }} cm</b></p>
  <div class="zeile">
    <label for="eU">U in V<input id="eU" ref="feldU" v-model="eingabe.U" type="text" inputmode="decimal" autocomplete="off" @keydown.enter="mitEnter"></label>
    <label for="eI">I in mA<input id="eI" v-model="eingabe.I" type="text" inputmode="decimal" autocomplete="off" @keydown.enter="mitEnter"></label>
    <button id="eintragen" type="button" @click="trageEin">Eintragen</button>
  </div>
  <Rueckmeldung zu="messen" />
  <Messreihe />
  <p v-if="S.niveau === 3 && !L.werte().length">Plane deine Messreihe selbst: Welche Längen brauchst du? Was darfst du dabei nicht verändern?</p>
  <p v-else>{{ L.t(TEXTE.ziel[3]) }}</p>
  <ul class="krit">
    <li v-for="[ok, text] in ziele" :key="text" :class="ok ? 'ja' : 'nein'"><b>{{ ok ? 'Erfüllt' : 'Offen' }}</b> {{ text }}</li>
  </ul>
  <Meldung v-if="L.fertig('messen')" art="gut" :text="L.t(TEXTE.meldung.pause)" />
</template>
