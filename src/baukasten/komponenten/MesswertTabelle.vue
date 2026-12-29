<script setup>
import { computed, inject } from 'vue';
import Icon from '../../components/Icon.vue';
import { ergaenzt } from '../pruefstand.js';

const props = defineProps({ fest: { type: Boolean, default: false }, alles: { type: Boolean, default: true } }); // fest: für den Nachweis
const L = inject('labor');
const { groessen } = L.teile.messen;
const spalten = computed(() => groessen.filter(g => props.alles || g.aus !== 'rechnen'));
const zeilen = computed(() => L.S.werte.map(w => ergaenzt(groessen, w)));
const auffaellig = computed(() => (L.echt ? L.auffaellig() : []));
</script>

<template>
  <table v-if="zeilen.length || fest">
    <thead><tr><th v-for="g in spalten" :key="g.id">{{ g.kopf }}</th><th v-if="L.echt">Hinweis</th><th v-if="!fest">Löschen</th></tr></thead>
    <tbody>
      <tr v-for="(w, i) in zeilen" :key="i">
        <td v-for="g in spalten" :key="g.id">{{ L.zelle(g, w[g.id]) }}</td>
        <td v-if="L.echt">{{ auffaellig.includes(i) ? 'auffällig' : '' }}</td>
        <td v-if="!fest"><button :id="'ww' + i" type="button" class="icon" title="Messwert löschen" :aria-label="`Messwert ${i + 1} löschen`" @click="L.loescheWert(i)"><Icon name="schliessen" :groesse="18" /></button></td>
      </tr>
    </tbody>
  </table>
</template>
