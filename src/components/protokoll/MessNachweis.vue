<script setup>
// Nachweis der echten Messung, für die Mappe und die gespeicherte Datei
import { inject } from 'vue';
import { genauOhneNull, komma } from '../../lib/anzeige.js';
import { BAUTEIL } from '../../lib/kennlinie/konstanten.js';
import MappenBlatt from '../MappenBlatt.vue';
import DrahtDiagramm from '../draht/DrahtDiagramm.vue';
import KennlinienDiagramm from '../kennlinie/KennlinienDiagramm.vue';
import SchaltplanMuster from '../unterlagen/SchaltplanMuster.vue';

const L = inject('labor');
const { S, TEXTE, t, teil, messart: { groessen } } = L;
const Diagramm = teil === 'D' ? DrahtDiagramm : KennlinienDiagramm;
const zahl = (w, { id, stellen }) => (id === 'l' ? genauOhneNull(w.l) : komma(w[id], stellen));
const antwort = frage => { const a = frage.a.find(([wert]) => wert === S.deuten[frage.id]); return a ? t(a[1]) : '–'; };
const falsch = frage => !!S.deuten[frage.id] && S.deuten[frage.id] !== frage.r;
</script>

<template>
  <MappenBlatt echt :gemacht="S.gesehen && L.messreihe().ok">
    <template #vermutung>
      <h4>{{ t(['Unsere Vermutung', 'Das haben wir geglaubt']) }}</h4>
      <p>{{ S.vermutung[teil] ? t(TEXTE.vermutung[S.vermutung[teil]]) : '–' }}</p>
      <p v-if="S.warum" class="text">{{ S.warum }}</p>
    </template>

    <template v-if="S.gesehen">
      <h4>Aufbau</h4>
      <div class="paar"><div><SchaltplanMuster :aufgabe="teil" /></div></div>
    </template>

    <h4>Messwerte</h4>
    <p>{{ BAUTEIL[teil] }}{{ S.aufschrift && ', Aufschrift: ' + S.aufschrift }}, höchstens {{ komma(S.umax) }} V</p>
    <table>
      <thead><tr><th v-for="g in groessen" :key="g.id">{{ g.kopf }}</th><th>Hinweis</th></tr></thead>
      <tbody><tr v-for="(w, i) in L.werte()" :key="i"><td v-for="g in groessen" :key="g.id">{{ zahl(w, g) }}</td><td>{{ L.auffaellig().includes(w) ? 'auffällig' : '' }}</td></tr></tbody>
    </table>

    <template v-if="L.rechnungen().length">
      <h4>{{ t(['Berechnung', 'Rechnung']) }}: R = U : I</h4>
      <p v-for="r in L.rechnungen()" :key="r.id">
        {{ r.name }}{{ teil === 'D' ? ` (${genauOhneNull(r.wert.l)} cm)` : '' }}: {{ komma(r.wert.U, 2) }} V, {{ komma(r.wert.I) }} mA, also <b>{{ S.rechnung[r.id]?.text || '–' }} Ω</b>{{ L.rechnungStatus(r) === 'ok' ? '' : ' (offen oder falsch)' }}
      </p>
    </template>

    <h4>Diagramm</h4>
    <div class="bildbreit"><Diagramm fest /></div>
    <p v-if="L.vergleichR && L.vergleichR()">Vergleichsgerade: {{ S.vergleich }} Ω (Angabe der Gruppe)</p>

    <h4>{{ t(['Deutung', 'Das bedeutet es']) }}</h4>
    <p v-for="f in L.fragen" :key="f.id">{{ t(f.f) }} <b>{{ antwort(f) }}</b>{{ falsch(f) ? ' (noch nicht richtig)' : '' }}</p>
  </MappenBlatt>
</template>
