<script setup>
import { computed, inject } from 'vue';
import { zeilenVon, zeilenname } from '../../lib/protokoll/aufgaben.js';
import BeobachtungsFeld from '../protokoll/BeobachtungsFeld.vue';

const props = defineProps({ tabelle: { type: Object, required: true } });
const L = inject('labor');
const { S, t } = L;
const zeilen = computed(() => zeilenVon(props.tabelle, S.niveau));
const gedruckt = (z, f) => { const wert = S.beob[props.tabelle.id][z.id][f.id]; return wert ? L.wertText(f, wert) : ''; };
</script>

<template>
  <div class="rollbar" tabindex="0" role="region" :aria-label="'Tabelle ' + tabelle.titel">
    <table class="ausfuellen" :class="{ weit: tabelle.felder.length > 2 }">
      <caption>{{ tabelle.titel }}</caption>
      <thead><tr><th v-for="k in tabelle.kopf" :key="k">{{ k }}</th><th v-for="f in tabelle.felder" :key="f.id">{{ t(f.name) }}</th></tr></thead>
      <tbody>
        <tr v-for="z in zeilen" :key="z.id">
          <td v-for="(zelle, i) in z.zellen" :key="i">{{ zelle }}</td>
          <td v-for="f in tabelle.felder" :key="f.id"><BeobachtungsFeld :tabelle="tabelle.id" :zeile="z.id" :feld="f" :beschriftung="`${t(f.name)} bei ${zeilenname(tabelle, z)}`" /><span class="nurdruck">{{ gedruckt(z, f) }}</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
