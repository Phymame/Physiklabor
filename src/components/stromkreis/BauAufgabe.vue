<script setup>
import { computed, inject } from 'vue';
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { BUCHSEN } from '../../lib/stromkreis/konstanten.js';
import HilfeListe from '../HilfeListe.vue';
import KabelListe from '../KabelListe.vue';
import Meldung from '../Meldung.vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import Stromkreisplan from './Stromkreisplan.vue';

const L = inject('labor');
const { bau } = L;
const aufgabe = L.S.aktiv;
const [titel, auftrag] = TEXTE.aufgabe[aufgabe];
const hilfen = computed(() => [...TEXTE.hilfen[aufgabe], TEXTE.hilfen.plan].slice(0, bau.value.hilfen).map(L.t));
</script>

<template>
  <h3>{{ titel }}</h3>
  <p>{{ L.t(auftrag) }}</p>
  <div v-if="L.zeigtVorlage()" class="muster"><Stromkreisplan :aufgabe="aufgabe" :kabel="Stromkreis.AUFGABEN[aufgabe].muster" /></div>
  <KabelListe :kabel="bau.kabel" :namen="BUCHSEN" @entferne="L.entferneKabel" />
  <Rueckmeldung zu="bau" />
  <Meldung v-if="bau.ok && !L.ui.meldung.bau" art="gut" :text="L.t(TEXTE.pruefung.ok)" />
  <div class="knoepfe"><button id="pruefe" type="button" class="haupt" @click="L.pruefeSchaltung()">Schaltung prüfen</button></div>
  <HilfeListe :hilfen="hilfen" :knopf="bau.hilfen < L.hilfenMoeglich() ? `Hilfe ${bau.hilfen + 1} zeigen` : ''" @mehr="L.oeffneHilfe()" />
</template>
