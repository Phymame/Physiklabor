<script setup>
import { inject } from 'vue';
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import Lampenbild from './Lampenbild.vue';

const { S, tisch, ergebnis } = inject('labor');
const { teile, muster } = Stromkreis.AUFGABEN.einfach;
const allein = Stromkreis.loese({ teile, kabel: muster, schalter: { schalter1: true }, code: '' }).hell.lampe1;
</script>

<template>
  <h3>Helligkeit vergleichen</h3>
  <div class="vergleich">
    <Lampenbild :hell="allein" text="Zum Vergleich: eine Lampe allein" />
    <Lampenbild
      v-for="n in 2" :key="n" :hell="ergebnis.hell['lampe' + n]" :raus="!!tisch.entfernt['lampe' + n]"
      :text="`${TEXTE.aufgabe[S.aktiv][0]}: Lampe ${n}`"
    />
  </div>
</template>
