<script setup>
import { inject } from 'vue';
import { BUCHSEN, GRUNDTEILE, MUSTERKABEL } from '../../lib/kennlinie/konstanten.js';
import KabelListe from '../KabelListe.vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import SchrittFuss from '../SchrittFuss.vue';
import Messplan from './Messplan.vue';
import SchrittHilfen from './SchrittHilfen.vue';

const L = inject('labor');
const { S } = L;
</script>

<template>
  <template v-if="S.niveau < 3 || S.hilfen[2] >= 3">
    <h3>Schaltplan als Vorlage</h3>
    <div class="muster"><Messplan :teile="GRUNDTEILE" :kabel="MUSTERKABEL" :bauteil="L.teil" /></div>
  </template>
  <p v-else>Plane selbst eine Schaltung, mit der du Spannung und Stromstärke am Bauteil gleichzeitig misst. Hole die Geräte unter dem Tisch.</p>
  <h3>Deine Kabel ({{ S.kabel.length }})</h3>
  <KabelListe :kabel="S.kabel" :namen="BUCHSEN" @entferne="L.entferneKabel" />
  <Rueckmeldung zu="aufbau" />
  <div class="knoepfe"><button id="pruefeAufbau" type="button" class="haupt" @click="L.pruefeAufbau()">Aufbau prüfen</button></div>
  <SchrittHilfen />
  <SchrittFuss v-if="S.aufbau.ok" :speichern="false" />
</template>
