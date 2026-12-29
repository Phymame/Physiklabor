<script setup>
import { inject } from 'vue';
import { genau, komma } from '../../lib/anzeige.js';
import { BAUTEIL } from '../../lib/kennlinie/konstanten.js';
import NachweisKopf from '../NachweisKopf.vue';
import DrahtDiagramm from '../draht/DrahtDiagramm.vue';
import KennlinienDiagramm from './KennlinienDiagramm.vue';
import Messplan from './Messplan.vue';

const L = inject('labor');
const { S, TEXTE, V, teil } = L;
const mitLaenge = teil === 'D';
const Diagramm = mitLaenge ? DrahtDiagramm : KennlinienDiagramm;
const antwort = frage => frage.a.find(([wert]) => wert === S.deuten[frage.id])?.[1][0] || '–';
</script>

<template>
  <NachweisKopf :titel="V.titel" :stand="S" mit-code :pruefliste="L.pruefliste()" />

  <div class="paar">
    <div>
      <h3>Aufbau</h3>
      <img v-if="L.aufbaubild.url" :src="L.aufbaubild.url" alt="Bild des Aufbaus">
      <Messplan v-bind="L.tischplan()" />
    </div>
    <div>
      <h3>Diagramm</h3>
      <Diagramm fest />
    </div>
  </div>

  <table>
    <thead><tr><th v-if="mitLaenge">Messdraht: ℓ in cm</th><th>{{ mitLaenge ? '' : `${BAUTEIL[teil]}: ` }}U in V</th><th>I in mA</th><th>Ablesung</th></tr></thead>
    <tbody>
      <tr v-for="(w, i) in L.werte()" :key="i"><td v-if="mitLaenge">{{ w.l }}</td><td>{{ genau(w.U) }}</td><td>{{ komma(w.I, w.I % 1 ? 1 : 0) }}</td><td>{{ w.ok ? 'passt' : 'falsch' }}</td></tr>
    </tbody>
  </table>

  <h3>Berechnete Widerstände</h3>
  <p v-for="r in L.rechnungen()" :key="r.id">
    {{ r.name }} ({{ mitLaenge ? `${r.wert.l} cm, ` : '' }}{{ genau(r.wert.U) }} V, {{ komma(r.wert.I, 0) }} mA): {{ S.rechnung[r.id]?.text || '–' }} Ω,
    {{ L.rechnungStatus(r) === 'ok' ? 'passt zu den Messwerten' : 'offen oder falsch' }}
  </p>

  <h3>Vermutung</h3>
  <p>{{ TEXTE.vermutung[S.vermutung[teil]]?.[0] || '–' }}</p>
  <p class="text">{{ S.warum }}</p>

  <h3>Deutung</h3>
  <p v-for="f in L.fragen" :key="f.id">{{ f.f[0] }} <b>{{ antwort(f) }}</b></p>

  <h3>Eigener Text (von der Lehrkraft zu lesen)</h3>
  <p class="text">{{ S.text || '–' }}</p>
</template>
