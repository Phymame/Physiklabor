<script setup>
// Messwerte oder Beobachtungen, Diagramm, Rechnung und Deutung, gleich in Simulation und echtem Versuch
import { inject } from 'vue';
import BaukastenDiagramm from './BaukastenDiagramm.vue';
import MesswertTabelle from './MesswertTabelle.vue';

const L = inject('labor');
const { S, t, def, teile } = L;
const antwort = f => { const a = f.a.find(([w]) => w === S.deuten[f.id]); return a ? t(a[1]) : '–'; };
const falsch = f => !!S.deuten[f.id] && S.deuten[f.id] !== f.r;
</script>

<template>
  <template v-if="teile.messen"><h4>Messwerte</h4><MesswertTabelle fest /></template>
  <template v-else>
    <h4>Beobachtungen</h4>
    <table>
      <thead><tr><th>Fall</th><th v-for="x in teile.beobachten.felder" :key="x.id">{{ t(x.name) }}</th></tr></thead>
      <tbody><tr v-for="f in L.faelle()" :key="f.id"><td>{{ t(f.name) }}</td><td v-for="x in teile.beobachten.felder" :key="x.id">{{ L.feldtext(x, S.beob[f.id][x.id]) }}</td></tr></tbody>
    </table>
  </template>
  <template v-if="L.diagramm && L.guteWerte().length > 1"><h4>Diagramm</h4><div class="bildbreit"><BaukastenDiagramm fest /></div></template>
  <template v-if="L.rechnungen().length">
    <h4>{{ t(['Berechnung', 'Rechnung']) }}</h4>
    <p v-for="r in L.rechnungen()" :key="r.id">{{ t(r.name) }}{{ t(r.name).endsWith('?') ? '' : ':' }} <b>{{ S.rechnung[r.id]?.text || '–' }} {{ r.einheit }}</b>{{ L.rechnungStatus(r) === 'ok' ? '' : ' (offen oder falsch)' }}</p>
  </template>
  <h4>{{ t(['Deutung', 'Das bedeutet es']) }}</h4>
  <p v-for="f in def.deuten" :key="f.id">{{ t(f.f) }} <b>{{ antwort(f) }}</b>{{ falsch(f) ? ' (noch nicht richtig)' : '' }}</p>
</template>
