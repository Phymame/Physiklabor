<script setup>
import { computed, inject } from 'vue';
import { TEXTE_KENNLINIE as TEXTE } from '../../core/index.js';
import { BAUTEIL } from '../../lib/kennlinie/konstanten.js';
import Auswahlfrage from '../Auswahlfrage.vue';
import Startcode from '../Startcode.vue';

const L = inject('labor');
const { S, teil } = L;
const antworten = computed(() => Object.entries(TEXTE.vermutung).map(([wert, text]) => [wert, L.t(text)]));
const codeHinweis = computed(() => 'Jeder Code hat eigene Bauteilwerte. Mit demselben Code bekommt man dieselben Werte.' + (teil === 'L' ? ` ${L.t(TEXTE.codetipp)}` : ''));
</script>

<template>
  <Auswahlfrage
    :name="'v' + teil" :frage="`${BAUTEIL[teil]}: Die Spannung wird größer. Was passiert?`"
    :antworten="antworten" :gewaehlt="S.vermutung[teil]" @waehle="S.vermutung[teil] = $event"
  />
  <div class="gruppe">
    <label for="warum">{{ S.niveau === 1 ? 'Begründung (freiwillig). Satzanfang: „Ich vermute das, weil …“' : 'Begründe deine Vermutung' }}</label>
    <textarea id="warum" v-model="S.warum"></textarea>
  </div>
  <Startcode :hinweis="codeHinweis" :fest="L.werte().length > 0" />
</template>
