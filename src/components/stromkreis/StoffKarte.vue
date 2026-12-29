<script setup>
import { inject } from 'vue';
import Meldung from '../Meldung.vue';

const props = defineProps({ id: { type: String, required: true } });
const L = inject('labor');
const kiste = () => L.C.STOFFE[props.id].kiste;
const s = () => L.S.stoffe[props.id] || {};
const aktiv = () => L.ui.stoff === props.id;
const gut = () => L.beobachtet(props.id);
const beobSperre = () => !s().getestet || s().offen;
</script>

<template>
  <div class="stoff" :class="{ aktiv: aktiv() }">
    <div class="stoffkopf">
      <span v-html="L.stoffbild(id)"></span>
      <div>
        <b>{{ L.X.stoffe[id] }}</b>
        <template v-if="L.X.stoffinfo[id]"><br>{{ L.X.stoffinfo[id] }}</template>
        <template v-if="aktiv()"><br><em>liegt im Halter</em></template>
      </div>
    </div>
    <template v-if="!kiste()">
      <label :for="'v-' + id">Vermutung: Der Stoff …
        <select :id="'v-' + id" :value="s().v || ''" :disabled="!!s().getestet" @change="L.setStoffV(id, $event.target.value)">
          <option value="">Bitte wählen</option>
          <option value="ja" :selected="s().v === 'ja'">leitet</option>
          <option value="nein" :selected="s().v === 'nein'">leitet nicht</option>
        </select>
      </label>
      <button type="button" :id="'e-' + id" :disabled="!s().v" @click="L.einlegen(id)">{{ s().v ? 'Einlegen' : 'Erst vermuten, dann einlegen' }}</button>
    </template>
    <template v-else>
      <button type="button" :id="'e-' + id" @click="L.einlegen(id)">Kiste anschließen</button>
    </template>
    <span v-if="aktiv()" v-html="L.lampenbild(L.loese().hell.lampe1 || 0)"></span>
    <label :for="'b-' + id">Beobachtung: Die Lampe …
      <select :id="'b-' + id" :value="s().b || ''" :disabled="beobSperre()" @change="L.setStoffB(id, $event.target.value)">
        <option value="">Bitte wählen</option>
        <option value="ja">leuchtet</option>
        <option value="nein">bleibt aus</option>
      </select>
    </label>
    <template v-if="!kiste() && s().b">
      <Meldung :art="gut() ? 'gut' : 'fehler'" :text="gut() ? ((s().b === 'ja' ? 'Leiter' : 'Isolator') + (s().v === s().b ? '. Richtig vermutet!' : '. Anders als vermutet.')) : L.t(L.X.meldung.nochmal)" />
    </template>
    <template v-if="kiste()">
      <Meldung v-if="s().b && !gut()" art="fehler" :text="L.t(L.X.meldung.nochmal)" />
      <label v-if="gut()" :for="'v-' + id">Schluss: Der Inhalt {{ s().b === 'ja' ? 'leitet' : 'leitet nicht' }}. Was könnte es sein?
        <select :id="'v-' + id" :value="s().v || ''" :disabled="!!s().offen" @change="L.setStoffV(id, $event.target.value)">
          <option value="">Bitte wählen</option>
          <option v-for="(n, w) in L.X.inhalt" :key="w" :value="w">{{ n }}</option>
        </select>
      </label>
      <Meldung v-if="gut() && s().v && !s().offen" :art="L.tippPasst(id) ? 'gut' : 'fehler'" :text="L.t(L.X.meldung[L.tippPasst(id) ? 'passt' : 'passtNicht'])" />
      <button v-if="gut() && L.tippPasst(id) && !s().offen" type="button" class="haupt" :id="'o-' + id" @click="L.oeffnen(id)">Kiste öffnen</button>
      <div v-if="s().offen" class="meldung gut">In der Kiste: {{ L.X.inhalt[L.inhalt(id)] }}. {{ L.leitet(id) ? 'Das ist ein Leiter.' : 'Das ist ein Isolator.' }}{{ s().v === L.inhalt(id) ? ' Genau getroffen!' : ' Der Test zeigt nur, ob der Inhalt leitet, nicht was es genau ist.' }}</div>
    </template>
  </div>
</template>
