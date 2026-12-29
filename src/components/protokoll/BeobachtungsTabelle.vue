<script setup>
// Beobachtungen eintragen. Die App weist auf Auffälliges hin, der eingetragene Wert bleibt immer stehen.
import { computed, inject } from 'vue';
import { zeilenVon, zeilenname } from '../../lib/protokoll/aufgaben.js';
import Meldung from '../Meldung.vue';
import BeobachtungsFeld from './BeobachtungsFeld.vue';

const props = defineProps({ tabelle: { type: Object, required: true } });
const L = inject('labor');
const { S, t } = L;
const zeilen = computed(() => zeilenVon(props.tabelle, S.niveau));
const rueckmeldung = computed(() => {
  if (!S.beobGeprueft[props.tabelle.id].geprueft) return null;
  if (!L.vollstaendig(props.tabelle)) return ['tipp', t(['Es fehlen noch Beobachtungen.', 'Es fehlt noch etwas.'])];
  const namen = L.auffaelligeNamen(props.tabelle);
  if (!namen) return ['gut', t(['Eure Beobachtungen passen zusammen.', 'Das passt.'])];
  return ['tipp', `${t(['Das ist auffällig', 'Schaut hier noch einmal'])}: ${namen}. ${t(['Testet es noch einmal. Bleibt es dabei, lasst die Beobachtung stehen und erwähnt sie in eurem Ergebnis.', 'Testet noch einmal. Ist es wieder so? Dann ändert nichts. Schreibt es in euer Ergebnis.'])}`];
});
</script>

<template>
  <section :id="'beob-' + tabelle.id">
    <h3>{{ t(['Beobachtungen', 'Was seht ihr?']) }}: {{ tabelle.titel }}</h3>
    <template v-if="tabelle.karten">
      <fieldset v-for="z in zeilen" :key="z.id" class="stoff">
        <legend>{{ z.zellen[0] }}</legend>
        <label v-for="f in tabelle.felder" :key="f.id" :for="`b-${tabelle.id}-${z.id}-${f.id}`">{{ t(f.name) }}<BeobachtungsFeld :tabelle="tabelle.id" :zeile="z.id" :feld="f" /></label>
      </fieldset>
    </template>
    <table v-else>
      <thead><tr><th v-for="k in tabelle.kopf" :key="k">{{ k }}</th><th v-for="f in tabelle.felder" :key="f.id">{{ t(f.name) }}</th></tr></thead>
      <tbody>
        <tr v-for="z in zeilen" :key="z.id">
          <td v-for="(zelle, i) in z.zellen" :key="i">{{ zelle }}</td>
          <td v-for="f in tabelle.felder" :key="f.id"><BeobachtungsFeld :tabelle="tabelle.id" :zeile="z.id" :feld="f" :beschriftung="`${t(f.name)} bei ${zeilenname(tabelle, z)}`" /></td>
        </tr>
      </tbody>
    </table>
    <button :id="'pruefe-' + tabelle.id" type="button" @click="L.pruefeBeobachtung(tabelle.id)">Beobachtungen prüfen</button>
    <Meldung v-if="rueckmeldung" :art="rueckmeldung[0]" :text="rueckmeldung[1]" />
  </section>
</template>
