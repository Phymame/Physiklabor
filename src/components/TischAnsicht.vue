<script setup>
import { inject, ref } from 'vue';
import Schaltplan from './Schaltplan.vue';

defineProps({
  diagramm: { type: Boolean, default: false },
});
const L = inject('labor');
const c3d = ref(null);
defineExpose({ c3d });
const dreiD = () => L.ui.ansicht === '3d' && L.ui.szene;
</script>

<template>
  <section id="bild" aria-label="Versuchstisch" :hidden="L.ohneTisch()">
    <div id="tisch" :hidden="diagramm">
      <div class="leiste">
        <div class="umschalter" role="group" aria-label="Ansicht">
          <button id="ansicht3d" type="button" :disabled="!L.ui.szene" :aria-pressed="dreiD() ? 'true' : 'false'" @click="L.ui.ansicht = '3d'">3D-Ansicht</button>
          <button id="ansicht2d" type="button" :aria-pressed="!dreiD() ? 'true' : 'false'" @click="L.ui.ansicht = '2d'">Schaltplan</button>
        </div>
        <div id="blick" class="umschalter" role="group" aria-label="Blickrichtung" :hidden="!dreiD()">
          <button id="bSchraeg" type="button" @click="L.ui.szene.blick('schraeg')">Schräg</button>
          <button id="bOben" type="button" @click="L.ui.szene.blick('oben')">Oben</button>
          <button id="bVorn" type="button" @click="L.ui.szene.blick('vorn')">Vorn</button>
          <button id="bPlus" type="button" aria-label="Näher heran" @click="L.ui.szene.zoom(0.85)">+</button>
          <button id="bMinus" type="button" aria-label="Weiter weg" @click="L.ui.szene.zoom(1.18)">−</button>
        </div>
      </div>
      <canvas id="c3d" ref="c3d" aria-label="3D-Ansicht des Aufbaus. Mit der Tastatur bitte die Ansicht Schaltplan nutzen." :hidden="!dreiD()"></canvas>
      <div id="plan" :hidden="dreiD()">
        <Schaltplan :html="L.planHtml()" @buchse="L.buchse" />
      </div>
      <p id="status" role="status">{{ L.statusText() }}</p>
      <div id="kasten" role="group" aria-label="Geräte bedienen">
        <template v-for="b in L.kasten()" :key="b.id">
          <button type="button" :id="b.id" :aria-pressed="b.pressed" @click="b.run()">{{ b.label }}</button>
        </template>
      </div>
    </div>
    <div id="diagramm" :hidden="!diagramm" v-html="diagramm ? L.diagrammHtml?.() : ''" @click="L.diagrammKlick?.($event)" @keydown="L.diagrammTaste?.($event)"></div>
  </section>
</template>
