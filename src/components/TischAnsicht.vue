<script setup>
import { computed, inject, ref } from 'vue';
import GeraeteKnopf from './GeraeteKnopf.vue';
import Icon from './Icon.vue';

defineProps({
  diagramm: { type: Boolean, default: false }, // Diagramm statt Tisch zeigen
  planname: { type: String, default: 'Schaltplan' },
});

const L = inject('labor');
const canvas = ref(null);
defineExpose({ canvas });
const dreiD = computed(() => L.ui.ansicht === '3d' && L.ui.szene !== null);

const blickOffen = ref(false);
const BLICKE = [['bSchraeg', 'schraeg', 'Schräg'], ['bOben', 'oben', 'Von oben'], ['bVorn', 'vorn', 'Von vorn']];
function schaueVon(art) {
  L.ui.szene.blick(art);
  blickOffen.value = false;
}
</script>

<template>
  <section id="bild" aria-label="Versuchstisch">
    <div v-show="!diagramm" id="tisch">
      <div class="buehne">
        <canvas v-show="dreiD" id="c3d" ref="canvas" :aria-label="`3D-Ansicht des Aufbaus. Mit der Tastatur bitte die Ansicht ${planname} nutzen.`"></canvas>
        <div v-if="!dreiD" id="plan"><slot name="plan" /></div>
        <div class="schwebt umschalter" role="group" aria-label="Ansicht">
          <button id="ansicht3d" type="button" :disabled="!L.ui.szene" :aria-pressed="dreiD" @click="L.ui.ansicht = '3d'">3D</button>
          <button id="ansicht2d" type="button" :aria-pressed="!dreiD" @click="L.ui.ansicht = '2d'">{{ planname }}</button>
        </div>
        <button
          id="rueckgaengig" type="button" class="icon schwebt" aria-label="Rückgängig" :disabled="!L.letzteAktion()"
          :title="L.letzteAktion() ? `Rückgängig: ${L.letzteAktion()}` : 'Rückgängig'" @click="L.rueckgaengig()"
        ><Icon name="rueckgaengig" /></button>
        <template v-if="dreiD">
          <div id="blick" class="schwebt" role="group" aria-label="Kamera">
            <button id="blickKnopf" type="button" class="icon" aria-label="Blickrichtung" title="Blickrichtung" :aria-expanded="blickOffen" @click="blickOffen = !blickOffen"><Icon name="blick" /></button>
            <button id="bPlus" type="button" class="icon" aria-label="Näher heran" title="Näher heran" @click="L.ui.szene.zoom(0.85)"><Icon name="plus" /></button>
            <button id="bMinus" type="button" class="icon" aria-label="Weiter weg" title="Weiter weg" @click="L.ui.szene.zoom(1.18)"><Icon name="minus" /></button>
          </div>
          <div v-if="blickOffen" class="schwebt blickwahl" role="group" aria-label="Blickrichtung" @keydown.esc="blickOffen = false">
            <button v-for="[id, art, name] in BLICKE" :id="id" :key="id" type="button" @click="schaueVon(art)">{{ name }}</button>
          </div>
        </template>
        <p id="status" role="status" :class="{ warnung: L.gefahr() }">{{ L.ui.hinweis || L.status() }}</p>
      </div>
      <div v-if="L.kasten().length" id="kasten" role="group" aria-label="Geräte bedienen">
        <GeraeteKnopf v-for="k in L.kasten()" :key="k.id" :knopf="k" />
      </div>
    </div>
    <div v-if="diagramm" id="diagramm"><slot name="diagramm" /></div>
  </section>
</template>
