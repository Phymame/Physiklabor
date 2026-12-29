<script setup>
import { inject } from 'vue';
import { TEXTE_KENNLINIE as TEXTE } from '../../core/index.js';
import Auswahlfrage from '../Auswahlfrage.vue';
import Freitext from '../Freitext.vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import SchrittFuss from '../SchrittFuss.vue';

const L = inject('labor');
const { S, teil } = L;
</script>

<template>
  <p v-if="S.vermutung[teil]" class="meldung">Deine Vermutung: {{ L.t(TEXTE.vermutung[S.vermutung[teil]]) }}.</p>
  <Auswahlfrage
    v-for="f in L.fragen" :key="f.id" :name="f.id" :frage="L.t(f.f)" :antworten="f.a.map(([wert, text]) => [wert, L.t(text)])"
    :gewaehlt="S.deuten[f.id]" @waehle="L.deute(f.id, $event)"
  >
    <Rueckmeldung :zu="f.id" />
  </Auswahlfrage>
  <button id="pruefeDeuten" type="button" class="haupt" @click="L.pruefeDeutung()">Antworten prüfen</button>
  <Freitext />
  <SchrittFuss />
</template>
