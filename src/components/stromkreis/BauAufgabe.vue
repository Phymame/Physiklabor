<script setup>
import { inject } from 'vue';
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { BUCHSEN } from '../../lib/stromkreis/konstanten.js';
import KabelListe from '../KabelListe.vue';
import Meldung from '../Meldung.vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import Startcode from '../Startcode.vue';
import Stromkreisplan from './Stromkreisplan.vue';

const L = inject('labor');
const { bau } = L;
const aufgabe = L.S.aktiv;
const [titel, auftrag] = TEXTE.aufgabe[aufgabe];
</script>

<template>
  <p class="auftrag"><b v-if="titel !== L.V.titel">{{ titel }}. </b>{{ L.t(auftrag) }}</p>
  <div v-if="L.zeigtVorlage()">
    <p class="beschriftung">Vorlage</p>
    <div class="muster"><Stromkreisplan :aufgabe="aufgabe" :kabel="Stromkreis.AUFGABEN[aufgabe].muster" /></div>
  </div>
  <KabelListe :kabel="bau.kabel" :namen="BUCHSEN" @entferne="L.entferneKabel" />
  <Rueckmeldung zu="bau" />
  <Meldung v-if="bau.ok && !L.ui.meldung.bau" art="gut" :text="L.t(TEXTE.pruefung.ok)" />
  <Startcode v-if="L.V.mitCode" hinweis="Der Startcode bestimmt, was in den Kisten steckt." :fest="Object.keys(L.S.stoffe).length > 0" />
</template>
