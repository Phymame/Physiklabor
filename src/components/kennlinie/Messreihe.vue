<script setup>
import { inject } from 'vue';
import Icon from '../Icon.vue';
import { komma } from '../../lib/anzeige.js';
import { BAUTEIL } from '../../lib/kennlinie/konstanten.js';

const L = inject('labor');
</script>

<template>
  <h3>Messreihe {{ BAUTEIL[L.teil] }}</h3>
  <table v-if="L.werte().length">
    <thead><tr><th>U in V</th><th>I in mA</th><th>Ablesung</th><th>Löschen</th></tr></thead>
    <tbody>
      <tr v-for="(w, i) in L.werte()" :key="i">
        <td>{{ komma(w.U) }}</td>
        <td>{{ komma(w.I, w.I % 1 ? 1 : 0) }}</td>
        <td>{{ w.ok ? 'passt' : 'prüfen' }}</td>
        <td><button :id="'ww' + i" type="button" class="icon" title="Messwert löschen" :aria-label="`Messwert ${komma(w.U)} Volt löschen`" @click="L.loescheWert(i)"><Icon name="schliessen" :groesse="18" /></button></td>
      </tr>
    </tbody>
  </table>
</template>
