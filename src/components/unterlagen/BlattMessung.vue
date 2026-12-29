<script setup>
// Mittelteil des Arbeitsblatts bei den Kennlinien: Vermutung, Messwerte, Diagramm, Rechnung
import { computed, inject, reactive } from 'vue';
import { TEXTE_KENNLINIE as TEXTE } from '../../core/index.js';
import { komma } from '../../lib/anzeige.js';
import { GRENZEN } from '../../lib/protokoll/messstand.js';
import Rueckmeldung from '../Rueckmeldung.vue';
import AuffaelligeWerte from '../protokoll/AuffaelligeWerte.vue';
import MessAuswertung from '../protokoll/MessAuswertung.vue';
import DruckText from './DruckText.vue';
import LeeresDiagramm from './LeeresDiagramm.vue';

const { U } = inject('unterlagen');
const L = inject('labor');
const { S, t, teil } = L;

// Jede Spalte ist ein Messwert. Halb ausgefüllte Spalten warten im Entwurf, bis U und I da sind.
const entwurf = reactive({});
const spalten = computed(() => Math.max(U.blatt.messwerte, L.werte().length + 1));
const alsText = zahl => (zahl === undefined ? '' : String(zahl).replace('.', ','));
const zelle = (i, groesse) => entwurf[i]?.[groesse] ?? alsText(L.werte()[i]?.[groesse]);
function trageEin(i, groesse, text) {
  entwurf[i] = { U: zelle(i, 'U'), I: zelle(i, 'I'), [groesse]: text.trim() };
  const { U: u, I: strom } = entwurf[i];
  const leer = !u && !strom;
  if (leer && L.werte()[i]) {
    L.loescheWert(i);
    for (const k of Object.keys(entwurf)) delete entwurf[k]; // die Spalten dahinter rücken auf
  } else if (leer || (u && strom && L.setzeWert(i, u, strom))) delete entwurf[i];
}
const auffaellig = computed(() => L.auffaellig());
const rechnung = computed(() => ['k', 'g'].map(id => {
  const r = L.rechnungen().find(x => x.id === id);
  return { id, name: id === 'k' ? 'bei kleiner Spannung' : 'bei großer Spannung', U: r ? komma(r.wert.U, 2) : '', I: r ? komma(r.wert.I / 1000, 4) : '', R: S.rechnung[id]?.text || '' };
}));
</script>

<template>
  <section>
    <h3>Meine Vermutung</h3>
    <label for="blattVermutung">Die Spannung wird größer. Was passiert?
      <select id="blattVermutung" v-model="S.vermutung[teil]"><option value="">Bitte wählen</option><option v-for="(text, wert) in TEXTE.vermutung" :key="wert" :value="wert">{{ t(text) }}</option></select>
      <b v-if="S.vermutung[teil]" class="nurdruck">{{ t(TEXTE.vermutung[S.vermutung[teil]]) }}</b>
    </label>
    <label for="warum">Begründung</label>
    <textarea id="warum" v-model="S.warum" class="kurz"></textarea>
    <DruckText :text="S.warum" :zeilen="2" />
  </section>

  <section id="blattMessen">
    <h3>Messwerte</h3>
    <div class="kopfzeile">
      <label for="aufschrift">Aufschrift auf dem Bauteil<input id="aufschrift" v-model="S.aufschrift" type="text" maxlength="40" autocomplete="off"><b class="nurdruck">{{ S.aufschrift }}</b></label>
      <label for="umax">Höchstspannung in V (Lehrkraft fragen)<input id="umax" type="number" :min="GRENZEN.umaxMin" :max="GRENZEN.umaxMax" step="0.5" :value="S.umax" @change="L.setzeUmax($event.target.value); $event.target.value = S.umax"><b class="nurdruck">{{ komma(S.umax) }}</b></label>
    </div>
    <div class="rollbar" tabindex="0" role="region" aria-label="Messwerte">
      <table class="ausfuellen messwerte weit">
        <tbody>
          <tr v-for="[g, name] in [['U', 'U in V'], ['I', 'I in mA']]" :key="g">
            <th scope="row">{{ name }}</th>
            <td v-for="i in spalten" :key="i" :class="{ auffaellig: auffaellig.includes(L.werte()[i - 1]) }"><input :id="`w${g}${i - 1}`" type="text" inputmode="decimal" autocomplete="off" :aria-label="`${name}, Messwert ${i}`" :value="zelle(i - 1, g)" @change="trageEin(i - 1, g, $event.target.value)"><span class="nurdruck">{{ zelle(i - 1, g) }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
    <Rueckmeldung class="nichtdrucken" zu="messen" />
    <AuffaelligeWerte class="nichtdrucken" />
  </section>

  <MessAuswertung />
  <div v-if="L.guteWerte().length < 2" class="nurdruck"><LeeresDiagramm /></div>
  <table class="ausfuellen nurdruck-tabelle">
    <caption>Widerstand berechnen: R = U : I</caption>
    <thead><tr><th>Messwert</th><th>U in V</th><th>I in A</th><th>R in Ω</th></tr></thead>
    <tbody><tr v-for="r in rechnung" :key="r.id"><td>{{ r.name }}</td><td>{{ r.U }}</td><td>{{ r.I }}</td><td>{{ r.R }}</td></tr></tbody>
  </table>
</template>
