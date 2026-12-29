<script setup>
import { inject } from 'vue';
import KabelListe from '../KabelListe.vue';
import Meldung from '../Meldung.vue';
import Schaltplan from '../Schaltplan.vue';

const L = inject('labor');
const a = () => L.S.aktiv;
const b = () => L.B();
const vorlage = () => b().hilfen >= 3 || L.mitVorlage();
const maxHilfe = () => (vorlage() && b().hilfen < 3 ? 2 : 3);
</script>

<template>
  <h3>{{ L.X.aufgabe[a()][0] }}</h3>
  <p>{{ L.t(L.X.aufgabe[a()][1]) }}</p>
  <Schaltplan v-if="vorlage()" muster :html="L.plan(a(), L.C.AUFGABEN[a()].muster, false)" />
  <KabelListe :kabel="b().kabel" :namen="L.BUCHSE" @entfernen="L.kabelweg" />
  <Meldung v-if="L.ui.meldung.bau" :art="L.ui.meldung.bau[0]" :text="L.ui.meldung.bau[1]" />
  <div v-else-if="b().ok" class="meldung gut">{{ L.t(L.X.pruefung.ok) }}</div>
  <div class="knoepfe"><button type="button" class="haupt" id="pruefe" @click="L.pruefe()">Schaltung prüfen</button></div>
  <div v-for="(x, i) in L.X.hilfen[a()].slice(0, b().hilfen)" :key="i" class="meldung">Hilfe {{ i + 1 }}: {{ L.t(x) }}</div>
  <div v-if="b().hilfen >= 3" class="meldung">Hilfe 3: {{ L.t(L.X.hilfen.plan) }}</div>
  <button v-if="b().hilfen < maxHilfe()" type="button" id="hilfe" @click="L.hilfe()">Hilfe {{ b().hilfen + 1 }} zeigen</button>
</template>
