<script setup>
import { inject } from 'vue';
import Auswahlfrage from '../../components/Auswahlfrage.vue';
import Startcode from '../../components/Startcode.vue';

const L = inject('labor');
const { S, t, def } = L;
</script>

<template>
  <Auswahlfrage name="v" :frage="t(def.vermutung.frage)" :antworten="def.vermutung.antworten.map(([w, text]) => [w, t(text)])" :gewaehlt="S.vermutung" @waehle="S.vermutung = $event" />
  <div class="gruppe">
    <label for="warum">{{ L.echt ? (S.niveau === 1 ? 'Begründung (freiwillig). Satzanfang: „Wir vermuten das, weil …“' : 'Begründet eure Vermutung') : (S.niveau === 1 ? 'Begründung (freiwillig). Satzanfang: „Ich vermute das, weil …“' : 'Begründe deine Vermutung') }}</label>
    <textarea id="warum" v-model="S.warum"></textarea>
  </div>
  <Startcode v-if="!L.echt" hinweis="Jeder Code hat eigene Werte. Mit demselben Code bekommt man dieselben Werte." :fest="S.werte.length > 0 || Object.keys(S.gesehen || {}).length > 0" />
</template>
