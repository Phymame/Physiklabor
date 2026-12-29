<script setup>
// 2D-Zeichnung eines Versuchs aus def.plan(z). Der SVG-Text stammt nur aus dem Quelltext, nie aus Eingaben.
import { computed, inject } from 'vue';
import { SCHRIFT } from '../../lib/anzeige.js';
import { richtigePlaetze } from '../pruefstand.js';
import { startwerte } from '../stand.js';
import { zufallAus } from '../rechnen.js';
import { definitionZu } from '../register.js';

const props = defineProps({
  zustand: { type: Object, default: null }, // ohne Angabe: fertiger Aufbau in Grundstellung
  versuch: { type: String, default: '' },
});
const L = props.versuch ? null : inject('labor');
const def = L ? L.def : definitionZu(props.versuch);
// Im echten Versuch kann der Aufbau ein anderer sein als in der Simulation
const echterPlan = props.versuch && def.echt?.plan;
const z = computed(() => {
  if (props.zustand) return props.zustand;
  const e = startwerte(def), p = L ? L.z.value.p : def.parameter(zufallAus('MUSTER'));
  return { e, p, r: def.rechne(e, p, 0), zeit: 0, fertig: !def.lauf, plaetze: richtigePlaetze(def), aufgebaut: true, niveau: 1, skizze: !L };
});
</script>

<template>
  <svg viewBox="0 0 600 380" role="img" :aria-label="'Zeichnung: ' + def.titel" :font-family="SCHRIFT" v-html="echterPlan ? echterPlan() : def.plan(z)"></svg>
</template>
