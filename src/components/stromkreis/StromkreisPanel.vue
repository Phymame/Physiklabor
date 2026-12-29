<script setup>
import { inject } from 'vue';
import BauteilAufgabe from './BauteilAufgabe.vue';
import StoffKarte from './StoffKarte.vue';
import Wahrheitstabelle from './Wahrheitstabelle.vue';
import FragenGruppe from '../FragenGruppe.vue';
import SpeicherStand from '../SpeicherStand.vue';
import Freitext from '../Freitext.vue';
import NachweisAktionen from '../NachweisAktionen.vue';
import SchrittFuesse from '../SchrittFuesse.vue';
import Meldung from '../Meldung.vue';

const L = inject('labor');
const key = () => L.key();
const stoffe = kiste => L.stoffliste().filter(k => !!L.C.STOFFE[k].kiste === kiste);
</script>

<template>
  <h2>{{ L.titel() }}</h2>
  <p>{{ L.schritttext() }}</p>

  <template v-if="key() === 'sicher'">
    <FragenGruppe gruppe="sicher" />
    <SpeicherStand :mit-code="L.V.mitCode" :code-sperre="!!Object.keys(L.S.stoffe).length" :hinweis="L.V.mitCode ? 'Der Startcode bestimmt, was in den Kisten steckt.' : ''" />
    <SchrittFuesse />
  </template>

  <template v-else-if="key() === 'kreis'">
    <BauteilAufgabe />
    <h3>Schaltzeichen</h3>
    <FragenGruppe gruppe="zeichen" />
    <SchrittFuesse zwischen />
  </template>

  <template v-else-if="key() === 'leiter'">
    <BauteilAufgabe />
    <h3>Gegenstände testen</h3>
    <Meldung v-if="L.ui.meldung.stoff" :art="L.ui.meldung.stoff[0]" :text="L.ui.meldung.stoff[1]" />
    <StoffKarte v-for="k in stoffe(false)" :key="k" :id="k" />
    <h3>Verschlossene Kisten</h3>
    <p>{{ L.t(L.X.kisten) }}</p>
    <StoffKarte v-for="k in stoffe(true)" :key="k" :id="k" />
    <h3>Ergebnis</h3>
    <FragenGruppe gruppe="leiter" />
    <SchrittFuesse pause zwischen />
  </template>

  <template v-else-if="key() === 'lampen'">
    <div class="umschalter reiter" role="group" aria-label="Aufgabe">
      <button v-for="a in L.aufgabenIn()" :key="a" type="button" :id="'a-' + a" :aria-pressed="L.S.aktiv === a" @click="L.waehleAufgabe(a)">{{ L.X.aufgabe[a][0] }}{{ L.S.bau[a].ok ? ' ✓' : '' }}</button>
    </div>
    <BauteilAufgabe />
    <div v-html="L.vergleichHtml()"></div>
    <h3>Beobachtungen</h3>
    <FragenGruppe gruppe="lampen" />
    <SchrittFuesse pause zwischen />
  </template>

  <template v-else-if="key() === 'deuten'">
    <FragenGruppe gruppe="deuten" />
    <Freitext />
    <SchrittFuesse zwischen />
  </template>

  <template v-else-if="key() === 'wdh'">
    <BauteilAufgabe />
    <SpeicherStand :mit-code="L.V.mitCode" :code-sperre="!!Object.keys(L.S.stoffe).length" />
    <SchrittFuesse />
  </template>

  <template v-else-if="key() === 'und' || key() === 'oder'">
    <BauteilAufgabe />
    <Wahrheitstabelle />
    <SchrittFuesse pause zwischen />
  </template>

  <template v-else-if="key() === 'wechsel'">
    <BauteilAufgabe />
    <Wahrheitstabelle />
    <h3>Vergleich</h3>
    <FragenGruppe gruppe="wechsel" />
    <SchrittFuesse pause zwischen />
  </template>

  <template v-else-if="key() === 'alltag'">
    <FragenGruppe gruppe="alltag" />
    <Freitext />
    <SchrittFuesse zwischen />
  </template>

  <template v-else-if="key() === 'nachweis'">
    <NachweisAktionen />
  </template>
</template>
