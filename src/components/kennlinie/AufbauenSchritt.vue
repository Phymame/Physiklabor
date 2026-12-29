<script setup>
import { inject } from 'vue';
import { GRUNDTEILE, MUSTERKABEL } from '../../lib/kennlinie/konstanten.js';
import KabelListe from '../KabelListe.vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import Messplan from './Messplan.vue';

const L = inject('labor');
const { S } = L;
</script>

<template>
  <div v-if="S.niveau < 3 || S.hilfen[2] >= 3">
    <p class="beschriftung">Vorlage</p>
    <div class="muster"><Messplan :teile="GRUNDTEILE" :kabel="MUSTERKABEL" :bauteil="L.teil" /></div>
  </div>
  <p v-else>Plane selbst eine Schaltung, mit der du Spannung und Stromstärke am Bauteil gleichzeitig misst. Hole die Geräte unter dem Tisch.</p>
  <KabelListe :kabel="S.kabel" :namen="L.messart.BUCHSEN" @entferne="L.entferneKabel" />
  <Rueckmeldung zu="aufbau" />
</template>
