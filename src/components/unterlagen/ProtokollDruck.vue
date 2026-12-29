<script setup>
// Druckfassung des Protokolls mit den Einträgen der Gruppe. Was noch fehlt, bleibt als leeres Feld zum Ausfüllen stehen.
import { inject } from 'vue';
import { genauOhneNull, komma } from '../../lib/anzeige.js';
import { zeilenVon } from '../../lib/protokoll/aufgaben.js';
import { istMessung } from '../../versuche.js';
import DrahtDiagramm from '../draht/DrahtDiagramm.vue';
import KennlinienDiagramm from '../kennlinie/KennlinienDiagramm.vue';
import BlattProtokoll from './BlattProtokoll.vue';
import DruckText from './DruckText.vue';
import LeeresDiagramm from './LeeresDiagramm.vue';

const { versuch, V, U, S, t } = inject('unterlagen');
const L = inject('labor');
const messen = istMessung(versuch);
const eintrag = (tabelle, zeile, f) => { const wert = S.beob[tabelle.id][zeile.id][f.id]; return wert ? L.wertText(f, wert) : ''; };
const spalten = () => Math.max(U.blatt.messwerte, L.werte().length);
const Diagramm = V.teil === 'D' ? DrahtDiagramm : KennlinienDiagramm;
const zahl = (i, { id, stellen }) => { const w = L.werte()[i]; return !w ? '' : id === 'l' ? genauOhneNull(w.l) : komma(w[id], stellen); };
</script>

<template>
  <div class="protokolldruck">
    <BlattProtokoll :stand="S">
      <template #anfang>
        <p><b>Forscherfrage:</b> {{ t(V.frage) }}</p>
        <section v-if="!messen">
          <h3>{{ t(['Eure Vermutung', 'Was glaubt ihr?']) }}</h3>
          <DruckText :text="S.vermutung" />
        </section>
      </template>

      <template #mitte>
        <template v-if="messen">
          <section>
            <h3>Begründung der Vermutung</h3>
            <DruckText :text="S.warum" />
          </section>
          <section>
            <h3>Messwerte</h3>
            <p class="kopfzeile"><span>{{ U.blatt.bauteil }}: {{ S.aufschrift }}</span><span>Höchstspannung: {{ komma(S.umax) }} V</span></p>
            <table class="ausfuellen messwerte">
              <tbody>
                <tr v-for="g in L.messart.groessen" :key="g.id"><th scope="row">{{ g.kopf }}</th><td v-for="i in spalten()" :key="i">{{ zahl(i - 1, g) }}</td></tr>
              </tbody>
            </table>
            <p v-if="L.auffaellig().length">Passt nicht zu den übrigen Werten: {{ L.auffaelligBei() }}</p>
          </section>
          <section class="diagrammblock">
            <h3>Diagramm</h3>
            <Diagramm v-if="L.gezeichnet()" fest />
            <LeeresDiagramm v-else />
          </section>
          <section v-if="L.rechnungen().length">
            <h3>Widerstand berechnen: R = U : I</h3>
            <p v-for="r in L.rechnungen()" :key="r.id">{{ r.name }} ({{ V.teil === 'D' ? `${genauOhneNull(r.wert.l)} cm, ` : '' }}{{ komma(r.wert.U, 2) }} V, {{ komma(r.wert.I) }} mA): R = {{ S.rechnung[r.id]?.text || '__________' }} Ω</p>
          </section>
          <p v-if="V.teil === 'L' && S.vergleich">Widerstand im anderen Versuch: {{ S.vergleich }} Ω</p>
        </template>
        <section v-else>
          <h3>Beobachtungen</h3>
          <table v-for="x in L.protokoll.tabellen" :key="x.id" class="ausfuellen">
            <caption>{{ x.titel }}</caption>
            <thead><tr><th v-for="k in x.kopf" :key="k">{{ k }}</th><th v-for="f in x.felder" :key="f.id">{{ t(f.name) }}</th></tr></thead>
            <tbody><tr v-for="z in zeilenVon(x, S.niveau)" :key="z.id"><td v-for="(zelle, i) in z.zellen" :key="i">{{ zelle }}</td><td v-for="f in x.felder" :key="f.id">{{ eintrag(x, z, f) }}</td></tr></tbody>
          </table>
        </section>
      </template>

      <template #ende>
        <section>
          <h3>Ergebnis in eigenen Worten</h3>
          <p>{{ t(V.offen[S.niveau][0]) }}</p>
          <DruckText :text="S.text" :zeilen="6" />
        </section>
      </template>
    </BlattProtokoll>
  </div>
</template>
