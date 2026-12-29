<script setup>
// Verschlossene Kiste: testen, aus der Beobachtung auf den Inhalt schließen, erst dann öffnen
import { computed, inject } from 'vue';
import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import Meldung from '../Meldung.vue';
import Beobachtung from './Beobachtung.vue';
import ProbenKopf from './ProbenKopf.vue';

const props = defineProps({ stoff: { type: String, required: true } });
const L = inject('labor');
const probe = computed(() => L.S.stoffe[props.stoff] || {});
const richtig = computed(() => L.beobachtet(props.stoff));
const passt = computed(() => L.schlussPasst(props.stoff));
const aufloesung = computed(() => {
  const drin = L.inhalt(props.stoff);
  const art = L.leitet(props.stoff) ? 'Das ist ein Leiter.' : 'Das ist ein Isolator.';
  const treffer = probe.value.v === drin ? 'Genau getroffen!' : 'Der Test zeigt nur, ob der Inhalt leitet, nicht was es genau ist.';
  return `In der Kiste: ${TEXTE.inhalt[drin]}. ${art} ${treffer}`;
});
</script>

<template>
  <div class="stoff" :class="{ aktiv: L.tisch.stoff === stoff }">
    <ProbenKopf :stoff="stoff" />
    <button :id="'e-' + stoff" type="button" @click="L.legeEin(stoff)">Kiste anschließen</button>
    <Beobachtung :stoff="stoff" />
    <Meldung v-if="probe.b && !richtig" art="fehler" :text="L.t(TEXTE.meldung.nochmal)" />
    <template v-if="richtig">
      <label :for="'v-' + stoff">Schluss: Der Inhalt {{ probe.b === 'ja' ? 'leitet' : 'leitet nicht' }}. Was könnte es sein?
        <select :id="'v-' + stoff" :value="probe.v || ''" :disabled="probe.offen" @change="L.vermute(stoff, $event.target.value)">
          <option value="">Bitte wählen</option>
          <option v-for="(name, inhalt) in TEXTE.inhalt" :key="inhalt" :value="inhalt">{{ name }}</option>
        </select>
      </label>
      <Meldung v-if="probe.offen" art="gut" :text="aufloesung" />
      <template v-else-if="probe.v">
        <Meldung :art="passt ? 'gut' : 'fehler'" :text="L.t(TEXTE.meldung[passt ? 'passt' : 'passtNicht'])" />
        <button v-if="passt" :id="'o-' + stoff" type="button" class="haupt" @click="L.oeffneKiste(stoff)">Kiste öffnen</button>
      </template>
    </template>
  </div>
</template>
