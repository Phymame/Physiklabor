<script setup>
import { inject } from 'vue';
import Meldung from './Meldung.vue';

const props = defineProps({
  gruppe: { type: String, required: true },
});
const L = inject('labor');
const fragen = () => L.fragenDer(props.gruppe);
const geprueft = () => L.S.gruppe[props.gruppe]?.geprueft;
const kurz = q => L.antworten(q).every(a => L.t(a[1]).length < 14);
</script>

<template>
  <fieldset v-for="q in fragen()" :key="q.id" class="frage">
    <legend>{{ L.t(q.f) }}</legend>
    <svg v-if="q.bild" class="zeichen" viewBox="0 0 120 64" role="img" aria-label="Schaltzeichen" v-html="L.zeichenbild(q.bild)"></svg>
    <div :class="kurz(q) ? 'auswahl' : ''">
      <label v-for="[v, s] in L.antworten(q)" :key="v" class="wahl">
        <input type="radio" :name="q.id" :id="q.id + '-' + v" :value="v" :checked="L.S.antwort[q.id] === v" @change="L.setAntwort(q.id, v)">{{ L.t(s) }}
      </label>
    </div>
    <Meldung v-if="geprueft()" :art="L.S.antwort[q.id] === q.r ? 'gut' : 'fehler'" :text="L.t(L.S.antwort[q.id] === q.r ? L.X.meldung.richtig : L.S.antwort[q.id] ? q.t : L.X.meldung.waehle)" />
  </fieldset>
  <button type="button" class="haupt" :id="'pf-' + gruppe" @click="L.pruefeFragen(gruppe)">Antworten prüfen</button>
</template>
