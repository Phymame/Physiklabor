<script setup>
// Messwerte vom echten Gerät eintragen. Auffällige Werte werden benannt, bleiben aber stehen.
import { computed, inject, nextTick, ref } from 'vue';
import { komma } from '../../lib/anzeige.js';
import Icon from '../Icon.vue';
import Meldung from '../Meldung.vue';
import Rueckmeldung from '../Rueckmeldung.vue';

const L = inject('labor');
const { S, t } = L;
const eingabe = ref({ U: '', I: '' });
const feldU = ref(null);
const reihe = computed(() => L.messreihe());
const auffaellig = computed(() => L.auffaellig());

function trageEin() {
  if (L.trageEin(eingabe.value.U, eingabe.value.I)) eingabe.value = { U: '', I: '' };
}
async function mitEnter() {
  trageEin();
  await nextTick();
  feldU.value.focus();
}
</script>

<template>
  <section id="messen">
    <h3>Messen</h3>
    <p>{{ t(['Stellt die Spannung ein, lest beide Messgeräte gleichzeitig ab und tragt die Werte sofort ein.', 'Spannung einstellen. Beide Geräte ablesen. Zahlen gleich hier eintragen.']) }}</p>
    <p v-if="S.niveau === 1 && L.naechsteSpannung() !== undefined">Nächster Wert: <b>ungefähr {{ komma(L.naechsteSpannung()) }} V</b></p>
    <p v-else-if="S.niveau === 3 && !L.werte().length">Plant eure Messreihe selbst: Wie viele Werte braucht ihr und wo?</p>
    <div class="zeile">
      <label for="eU">U in V<input id="eU" ref="feldU" v-model="eingabe.U" type="text" inputmode="decimal" autocomplete="off" @keydown.enter="mitEnter"></label>
      <label for="eI">I in mA<input id="eI" v-model="eingabe.I" type="text" inputmode="decimal" autocomplete="off" @keydown.enter="mitEnter"></label>
      <button id="eintragen" type="button" @click="trageEin">Eintragen</button>
    </div>
    <Rueckmeldung zu="messen" />
    <table v-if="L.werte().length">
      <thead><tr><th>U in V</th><th>I in mA</th><th>Hinweis</th><th>Löschen</th></tr></thead>
      <tbody>
        <tr v-for="(w, i) in L.werte()" :key="i">
          <td>{{ komma(w.U, 2) }}</td><td>{{ komma(w.I) }}</td><td>{{ auffaellig.includes(w) ? 'auffällig' : '' }}</td>
          <td><button :id="'ww' + i" type="button" class="icon" title="Messwert löschen" :aria-label="`Messwert ${komma(w.U, 2)} Volt löschen`" @click="L.loescheWert(i)"><Icon name="schliessen" :groesse="18" /></button></td>
        </tr>
      </tbody>
    </table>
    <Meldung
      v-if="auffaellig.length" id="auffaellig" art="tipp"
      :text="`${t(['Passt nicht zu euren übrigen Werten', 'Schaut hier noch einmal'])}: ${L.auffaelligBei()}. ${t(['Messt dort noch einmal und löscht den alten Wert nur, wenn ihr euch verlesen habt. Bleibt es dabei, erwähnt es in eurem Ergebnis.', 'Messt dort noch einmal. Verlesen? Dann löscht den alten Wert. Ist es wieder so? Dann lasst ihn stehen. Schreibt es in euer Ergebnis.'])}`"
    />
    <ul class="krit">
      <li v-for="[ok, text] in reihe.ziele" :key="text" :class="ok ? 'ja' : 'nein'"><b>{{ ok ? 'Erfüllt' : 'Offen' }}</b> {{ text }}</li>
    </ul>
    <Meldung v-if="reihe.ok" art="gut" :text="t(['Eure Messreihe ist vollständig. Dreht den Regler auf 0 und schaltet das Netzgerät aus.', 'Ihr habt alles gemessen! Regler auf 0. Netzgerät aus.'])" />
  </section>
</template>
