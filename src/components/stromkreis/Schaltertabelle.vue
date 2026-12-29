<script setup>
import { inject } from 'vue';
import { STELLUNGEN, stellungsname } from '../../lib/stromkreis/konstanten.js';
import Rueckmeldung from '../Rueckmeldung.vue';

const L = inject('labor');
const aufgabe = L.S.aktiv;
const name = zu => (aufgabe === 'wechsel' ? 'Weg ' : '') + stellungsname(aufgabe, zu);
</script>

<template>
  <h3>Tabelle</h3>
  <table class="wahrheit">
    <thead><tr><th>Schalter 1</th><th>Schalter 2</th><th>Lampe</th></tr></thead>
    <tbody>
      <tr v-for="([s1, s2], i) in STELLUNGEN" :key="i">
        <td>{{ name(s1) }}</td>
        <td>{{ name(s2) }}</td>
        <td>
          <select :id="'w-' + i" :aria-label="`Lampe bei Schalter 1 ${name(s1)}, Schalter 2 ${name(s2)}`" :value="L.S.tab[aufgabe][i]" @change="L.trageEin(i, $event.target.value)">
            <option value="">?</option>
            <option value="an">an</option>
            <option value="aus">aus</option>
          </select>
        </td>
      </tr>
    </tbody>
  </table>
  <Rueckmeldung zu="tab" />
  <button id="pruefeTab" type="button" class="haupt" @click="L.pruefeTabelle()">Tabelle prüfen</button>
</template>
