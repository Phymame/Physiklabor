<script setup>
// Messwerte vom echten Gerät eintragen. Auffällige Werte werden benannt, bleiben aber stehen.
import { computed, inject, nextTick, ref } from 'vue';
import { genauOhneNull, komma } from '../../lib/anzeige.js';
import Icon from '../Icon.vue';
import Meldung from '../Meldung.vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import AuffaelligeWerte from './AuffaelligeWerte.vue';

const L = inject('labor');
const { S, TEXTE, t, messart: { groessen } } = L;
const leer = () => Object.fromEntries(groessen.map(({ id }) => [id, '']));
const eingabe = ref(leer());
const felder = ref([]);
const zahl = (w, { id, stellen }) => (id === 'l' ? genauOhneNull(w.l) : komma(w[id], stellen));
const name = w => (groessen[0].id === 'l' ? `${genauOhneNull(w.l)} Zentimeter` : `${komma(w.U, 2)} Volt`);
const reihe = computed(() => L.messreihe());
const auffaellig = computed(() => L.auffaellig());

function trageEin() {
  if (L.trageEin(eingabe.value)) eingabe.value = leer();
}
async function mitEnter() {
  trageEin();
  await nextTick();
  felder.value[0].focus();
}
</script>

<template>
  <section id="messen">
    <h3>Messen</h3>
    <p>{{ t(TEXTE.echt.messen) }}</p>
    <p v-if="S.niveau === 1 && L.naechsterWert() !== undefined">Nächster Wert: <b>ungefähr {{ groessen[0].id === 'l' ? `${L.naechsterWert()} cm` : `${komma(L.naechsterWert())} V` }}</b></p>
    <p v-else-if="S.niveau === 3 && !L.werte().length">Plant eure Messreihe selbst: Wie viele Werte braucht ihr und wo?</p>
    <div class="zeile">
      <label v-for="g in groessen" :key="g.id" :for="'e' + g.id">{{ g.kopf }}<input :id="'e' + g.id" ref="felder" v-model="eingabe[g.id]" type="text" inputmode="decimal" autocomplete="off" @keydown.enter="mitEnter"></label>
      <button id="eintragen" type="button" @click="trageEin">Eintragen</button>
    </div>
    <Rueckmeldung zu="messen" />
    <table v-if="L.werte().length">
      <thead><tr><th v-for="g in groessen" :key="g.id">{{ g.kopf }}</th><th>Hinweis</th><th>Löschen</th></tr></thead>
      <tbody>
        <tr v-for="(w, i) in L.werte()" :key="i">
          <td v-for="g in groessen" :key="g.id">{{ zahl(w, g) }}</td><td>{{ auffaellig.includes(w) ? 'auffällig' : '' }}</td>
          <td><button :id="'ww' + i" type="button" class="icon" title="Messwert löschen" :aria-label="`Messwert ${name(w)} löschen`" @click="L.loescheWert(i)"><Icon name="schliessen" :groesse="18" /></button></td>
        </tr>
      </tbody>
    </table>
    <AuffaelligeWerte />
    <ul class="krit">
      <li v-for="[ok, text] in reihe.ziele" :key="text" :class="ok ? 'ja' : 'nein'"><b>{{ ok ? 'Erfüllt' : 'Offen' }}</b> {{ text }}</li>
    </ul>
    <Meldung v-if="reihe.ok" art="gut" :text="t(['Eure Messreihe ist vollständig. Dreht den Regler auf 0 und schaltet das Netzgerät aus.', 'Ihr habt alles gemessen! Regler auf 0. Netzgerät aus.'])" />
  </section>
</template>
