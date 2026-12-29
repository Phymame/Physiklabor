<script setup>
import { inject } from 'vue';
import { genau, komma } from '../../lib/anzeige.js';
import { BAUTEIL } from '../../lib/kennlinie/konstanten.js';
import MappenBlatt from '../MappenBlatt.vue';
import DrahtDiagramm from '../draht/DrahtDiagramm.vue';
import KennlinienDiagramm from './KennlinienDiagramm.vue';
import Messplan from './Messplan.vue';

const L = inject('labor');
const { S, TEXTE, teil, t } = L;
const mitLaenge = teil === 'D';
const Diagramm = mitLaenge ? DrahtDiagramm : KennlinienDiagramm;
const strom = I => komma(I, I % 1 ? 1 : 0);
const antwort = frage => { const a = frage.a.find(([wert]) => wert === S.deuten[frage.id]); return a ? t(a[1]) : '–'; };
const falsch = frage => !!S.deuten[frage.id] && S.deuten[frage.id] !== frage.r;
// Der letzte Punkt der Prüfliste ist das Deuten, alles davor gehört zur Durchführung.
const gemacht = () => L.pruefliste().slice(0, -1).every(p => p.ok);
</script>

<template>
  <MappenBlatt :gemacht="gemacht()" mit-code>
    <template #vermutung>
      <h4>{{ t(['Meine Vermutung', 'Das habe ich geglaubt']) }}</h4>
      <p>{{ S.vermutung[teil] ? t(TEXTE.vermutung[S.vermutung[teil]]) : '–' }}</p>
      <p v-if="S.warum" class="text">{{ S.warum }}</p>
    </template>

    <h4>Aufbau</h4>
    <div class="paar">
      <div v-if="L.aufbaubild.url"><img :src="L.aufbaubild.url" alt="Bild des Aufbaus"></div>
      <div><Messplan v-bind="L.tischplan()" /></div>
    </div>

    <h4>Messwerte</h4>
    <p>{{ BAUTEIL[teil] }}</p>
    <table>
      <thead><tr><th v-if="mitLaenge">ℓ in cm</th><th>U in V</th><th>I in mA</th><th v-if="mitLaenge">R in Ω</th><th>Ablesung</th></tr></thead>
      <tbody>
        <tr v-for="(w, i) in L.werte()" :key="i"><td v-if="mitLaenge">{{ w.l }}</td><td>{{ genau(w.U) }}</td><td>{{ strom(w.I) }}</td><td v-if="mitLaenge">{{ w.ok && L.gerechnet() ? komma(1000 * w.U / w.I) : '–' }}</td><td>{{ w.ok ? 'passt' : 'falsch' }}</td></tr>
      </tbody>
    </table>

    <template v-if="L.rechnungen().length">
      <h4>{{ t(['Berechnung', 'Rechnung']) }}: R = U : I</h4>
      <p v-for="r in L.rechnungen()" :key="r.id">
        {{ r.name }}{{ mitLaenge ? ` (${r.wert.l} cm)` : '' }}: {{ genau(r.wert.U) }} V : {{ komma(r.wert.I / 1000, 4) }} A = <b>{{ S.rechnung[r.id]?.text || '–' }} Ω</b>{{ L.rechnungStatus(r) === 'ok' ? '' : ' (offen oder falsch)' }}
      </p>
    </template>

    <h4>Diagramm</h4>
    <div class="bildbreit"><Diagramm fest /></div>

    <h4>{{ t(['Deutung', 'Das bedeutet es']) }}</h4>
    <p v-for="f in L.fragen" :key="f.id">{{ t(f.f) }} <b>{{ antwort(f) }}</b>{{ falsch(f) ? ' (noch nicht richtig)' : '' }}</p>
  </MappenBlatt>
</template>
