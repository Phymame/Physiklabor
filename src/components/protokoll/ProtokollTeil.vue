<script setup>
// Protokoll des echten Versuchs: vermuten, Aufbau bestätigen, beobachten, deuten
import { inject } from 'vue';
import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import Freitext from '../Freitext.vue';
import FragenGruppe from '../stromkreis/FragenGruppe.vue';
import BeobachtungsTabelle from './BeobachtungsTabelle.vue';

defineEmits(['nachweis']);
const L = inject('labor');
const { S, V, t, protokoll } = L;
const TITEL = { sicher: 'Fragen zur Sicherheit', zeichen: 'Schaltzeichen' };
const titelZu = g => TITEL[g] || t(['Deuten', 'Was bedeutet das?']);
</script>

<template>
  <h2>Euer Protokoll</h2>
  <p><b>Forscherfrage:</b> {{ t(V.frage) }}</p>

  <section>
    <h3><label for="vermutung">{{ t(['Eure Vermutung', 'Was glaubt ihr?']) }}</label></h3>
    <textarea id="vermutung" v-model="S.vermutung"></textarea>
  </section>

  <section class="sicherheit">
    <h3>Vor dem Anschließen</h3>
    <label class="bestaetigung"><input id="gelesen" v-model="S.gelesen" type="checkbox"><span>{{ t(['Wir haben die Sicherheitshinweise gelesen.', 'Wir kennen die Regeln zur Sicherheit.']) }}</span></label>
    <label v-for="a in L.aufgaben" :key="a" class="bestaetigung"><input :id="'gesehen-' + a" v-model="S.gesehen[a]" type="checkbox"><span>{{ TEXTE.aufgabe[a][0] }}: {{ t(['Unsere Lehrkraft hat den Aufbau gesehen.', 'Unsere Lehrkraft war da und hat geschaut.']) }}</span></label>
  </section>

  <section v-for="g in protokoll.vorher" :key="g">
    <h3>{{ titelZu(g) }}</h3>
    <FragenGruppe :gruppe="g" />
    <button :id="'pf-' + g" type="button" @click="L.pruefeFragen(g)">Antworten prüfen</button>
  </section>

  <BeobachtungsTabelle v-for="x in protokoll.tabellen" :key="x.id" :tabelle="x" />

  <section v-for="g in protokoll.fragen" :key="g">
    <h3>{{ titelZu(g) }}</h3>
    <FragenGruppe :gruppe="g" />
    <button :id="'pf-' + g" type="button" @click="L.pruefeFragen(g)">Antworten prüfen</button>
  </section>

  <section><Freitext /></section>
  <button id="zumNachweis" type="button" class="haupt" @click="$emit('nachweis')">Nachweis ansehen</button>
</template>
