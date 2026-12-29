<script setup>
import { inject } from 'vue';
import { komma } from '../../lib/anzeige.js';
import Rueckmeldung from '../Rueckmeldung.vue';

const L = inject('labor');
const { S } = L;
const FORMEL = { 1: 'R = U : I, mit I in Ampere', 2: 'R = U : I' };

const ansatz = ({ U, I }) => (S.niveau === 1
  ? `R = ${komma(U)} V : ${komma(I / 1000, 4)} A`
  : `U = ${komma(U)} V, I = ${komma(I, I % 1 ? 1 : 0)} mA`);
</script>

<template>
  <h3>Widerstand berechnen</h3>
  <p v-if="FORMEL[S.niveau]">{{ FORMEL[S.niveau] }}</p>
  <template v-for="{ id, name, wert } in L.rechnungen()" :key="id">
    <label :for="'r-' + id">{{ name }}: {{ ansatz(wert) }}</label>
    <div class="zeile">
      <input
        :id="'r-' + id" class="ergebnis" type="text" inputmode="decimal" autocomplete="off"
        :value="S.rechnung[id]?.text" @input="L.rechne(id, $event.target.value)"
      >
      <span>Ω</span>
    </div>
    <Rueckmeldung :zu="'r' + id" />
  </template>
  <div class="knoepfe"><button id="pruefeR" type="button" class="haupt" @click="L.pruefeRechnungen()">Rechnung prüfen</button></div>
</template>
