<script setup>
import { computed, inject, ref } from 'vue';

defineProps({ diagramm: { type: Boolean, default: false } }); // Diagramm statt Tisch zeigen

const L = inject('labor');
const canvas = ref(null);
defineExpose({ canvas });
const dreiD = computed(() => L.ui.ansicht === '3d' && L.ui.szene !== null);
</script>

<template>
  <section id="bild" aria-label="Versuchstisch">
    <div v-show="!diagramm" id="tisch">
      <div class="leiste">
        <div class="umschalter" role="group" aria-label="Ansicht">
          <button id="ansicht3d" type="button" :disabled="!L.ui.szene" :aria-pressed="dreiD" @click="L.ui.ansicht = '3d'">3D-Ansicht</button>
          <button id="ansicht2d" type="button" :aria-pressed="!dreiD" @click="L.ui.ansicht = '2d'">Schaltplan</button>
        </div>
        <div v-show="dreiD" id="blick" class="umschalter" role="group" aria-label="Blickrichtung">
          <button id="bSchraeg" type="button" @click="L.ui.szene.blick('schraeg')">Schräg</button>
          <button id="bOben" type="button" @click="L.ui.szene.blick('oben')">Oben</button>
          <button id="bVorn" type="button" @click="L.ui.szene.blick('vorn')">Vorn</button>
          <button id="bPlus" type="button" aria-label="Näher heran" @click="L.ui.szene.zoom(0.85)">+</button>
          <button id="bMinus" type="button" aria-label="Weiter weg" @click="L.ui.szene.zoom(1.18)">−</button>
        </div>
      </div>
      <canvas v-show="dreiD" id="c3d" ref="canvas" aria-label="3D-Ansicht des Aufbaus. Mit der Tastatur bitte die Ansicht Schaltplan nutzen."></canvas>
      <div v-if="!dreiD" id="plan"><slot name="plan" /></div>
      <p id="status" role="status">{{ L.ui.hinweis || L.status() }}</p>
      <div v-if="L.kasten().length" id="kasten" role="group" aria-label="Geräte bedienen">
        <button v-for="k in L.kasten()" :id="k.id" :key="k.id" type="button" :aria-pressed="k.gedrueckt" @click="k.tun()">{{ k.text }}</button>
      </div>
    </div>
    <div v-if="diagramm" id="diagramm"><slot name="diagramm" /></div>
  </section>
</template>
