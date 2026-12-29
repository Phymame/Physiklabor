<script setup>
// Nachweis der echten Messung, auch für die gespeicherte Datei
import { inject } from 'vue';
import { genauOhneNull, komma } from '../../lib/anzeige.js';
import { BAUTEIL } from '../../lib/kennlinie/konstanten.js';
import NachweisKopf from '../NachweisKopf.vue';
import DrahtDiagramm from '../draht/DrahtDiagramm.vue';
import KennlinienDiagramm from '../kennlinie/KennlinienDiagramm.vue';

const L = inject('labor');
const { S, TEXTE, V, teil, messart: { groessen } } = L;
const Diagramm = teil === 'D' ? DrahtDiagramm : KennlinienDiagramm;
const zahl = (w, { id, stellen }) => (id === 'l' ? genauOhneNull(w.l) : komma(w[id], stellen));
const antwort = frage => frage.a.find(([wert]) => wert === S.deuten[frage.id])?.[1][0] || '–';
</script>

<template>
  <NachweisKopf :titel="'Echter Versuch: ' + V.titel" :stand="S" :pruefliste="L.pruefliste()" />
  <p>Mit echten Geräten gemessen. Die App hat den Aufbau und die Messgeräte nicht gesehen. Sie prüft nur, ob die Messwerte zusammenpassen.</p>

  <div class="paar">
    <div>
      <h3>Messwerte</h3>
      <p>{{ BAUTEIL[teil] }}{{ S.aufschrift && ', Aufschrift: ' + S.aufschrift }}, höchstens {{ komma(S.umax) }} V</p>
      <table>
        <thead><tr><th v-for="g in groessen" :key="g.id">{{ g.kopf }}</th><th>Hinweis</th></tr></thead>
        <tbody><tr v-for="(w, i) in L.werte()" :key="i"><td v-for="g in groessen" :key="g.id">{{ zahl(w, g) }}</td><td>{{ L.auffaellig().includes(w) ? 'auffällig' : '' }}</td></tr></tbody>
      </table>
    </div>
    <div>
      <h3>Diagramm</h3>
      <Diagramm fest />
      <p v-if="L.vergleichR && L.vergleichR()">Vergleichsgerade: {{ S.vergleich }} Ω (Angabe der Gruppe)</p>
    </div>
  </div>

  <h3>Berechnete Widerstände</h3>
  <p v-for="r in L.rechnungen()" :key="r.id">
    {{ r.name }} ({{ teil === 'D' ? `${genauOhneNull(r.wert.l)} cm, ` : '' }}{{ komma(r.wert.U, 2) }} V, {{ komma(r.wert.I) }} mA): {{ S.rechnung[r.id]?.text || '–' }} Ω,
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
