<script setup>
import { inject } from 'vue';
import Auswahlfrage from '../../components/Auswahlfrage.vue';
import Freitext from '../../components/Freitext.vue';
import Rueckmeldung from '../../components/Rueckmeldung.vue';

const L = inject('labor');
const { S, t, def } = L;
const vermutung = () => def.vermutung.antworten.find(([w]) => w === S.vermutung)?.[1];
</script>

<template>
  <p v-if="vermutung()" class="meldung">{{ L.echt ? 'Eure' : 'Deine' }} Vermutung: {{ t(vermutung()) }}</p>
  <Auswahlfrage v-for="f in def.deuten" :key="f.id" :name="f.id" :frage="t(f.f)" :antworten="f.a.map(([w, text]) => [w, t(text)])" :gewaehlt="S.deuten[f.id]" @waehle="L.deute(f.id, $event)">
    <Rueckmeldung :zu="f.id" />
  </Auswahlfrage>
  <Freitext />
</template>
