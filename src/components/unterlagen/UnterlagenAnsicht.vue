<script setup>
// Echter Versuch im Klassenraum: Unterlagen statt Simulation. Gedruckt wird immer der gewählte Teil.
import { computed, provide, reactive, ref, watch } from 'vue';
import { TEXTE_KENNLINIE, TEXTE_STROMKREIS } from '../../core/index.js';
import { UNTERLAGEN } from '../../lib/unterlagen/texte.js';
import Icon from '../Icon.vue';
import ModusWahl from '../ModusWahl.vue';
import ArbeitsBlatt from './ArbeitsBlatt.vue';
import AufbauTeil from './AufbauTeil.vue';
import LehrkraftTeil from './LehrkraftTeil.vue';

const props = defineProps({ versuch: { type: Object, required: true } });
const V = (props.versuch.art === 'kennlinie' ? TEXTE_KENNLINIE : TEXTE_STROMKREIS).versuche[props.versuch.id];

// ---------- Auswahl, für alle Versuche gemeinsam gemerkt ----------
const SPEICHERPLATZ = 'physiklabor-unterlagen-1';
function gemerkt() {
  try { return JSON.parse(localStorage.getItem(SPEICHERPLATZ)) || {}; } catch { return {}; }
}
const { niveau, einfach, gruppen } = gemerkt();
const wahl = reactive({
  niveau: [1, 2, 3].includes(niveau) ? niveau : 1,
  einfach: einfach === true,
  gruppen: Number.isInteger(gruppen) && gruppen >= 1 && gruppen <= 40 ? gruppen : 8,
});
watch(wahl, () => {
  try { localStorage.setItem(SPEICHERPLATZ, JSON.stringify(wahl)); } catch { /* privater Modus: ohne Merken weiter */ }
});
const t = paar => paar[wahl.einfach ? 1 : 0];

provide('unterlagen', { versuch: props.versuch, V, U: UNTERLAGEN[props.versuch.id], wahl, t });
provide('labor', { ui: { wahl: null }, buchse() {} }); // Die Schaltpläne werden hier nur angesehen.

const TEILE = [
  { id: 'aufbau', name: 'Material und Aufbau', komponente: AufbauTeil },
  { id: 'blatt', name: 'Arbeitsblatt', komponente: ArbeitsBlatt },
  { id: 'lehrkraft', name: 'Für die Lehrkraft', komponente: LehrkraftTeil },
];
const offen = ref('aufbau');
const teil = computed(() => TEILE.find(x => x.id === offen.value));
const NIVEAUS = [[1, 'Kreis'], [2, 'Dreieck'], [3, 'Quadrat']];
const drucke = () => window.print();
</script>

<template>
  <div class="echt">
    <header class="kopf">
      <div class="appbar">
        <a id="zumMenue" class="icon" :href="'#klasse-' + versuch.klasse" aria-label="Zurück zu den Versuchen" title="Zurück zu den Versuchen"><Icon name="zurueck" :groesse="22" /></a>
        <div class="titel">
          <h1 tabindex="-1">{{ versuch.titel }}</h1>
          <p id="frage">{{ t(V.frage) }}</p>
        </div>
        <ModusWahl :versuch="versuch" echt />
      </div>
    </header>
    <main class="unterlagen">
      <div class="leiste">
        <div class="knoepfe" role="group" aria-label="Unterlagen">
          <button v-for="x in TEILE" :id="'teil-' + x.id" :key="x.id" type="button" :aria-pressed="offen === x.id" @click="offen = x.id">{{ x.name }}</button>
        </div>
        <button id="drucken" type="button" class="haupt" @click="drucke">Drucken</button>
      </div>
      <div class="leiste">
        <label for="stufe" class="stufe">Niveau
          <select id="stufe" v-model="wahl.niveau"><option v-for="[wert, name] in NIVEAUS" :key="wert" :value="wert">{{ name }}</option></select>
        </label>
        <label class="schalter">Einfache Sprache<input id="einfach" v-model="wahl.einfach" type="checkbox" role="switch"></label>
      </div>
      <article class="blatt" :aria-label="teil.name"><component :is="teil.komponente" :key="versuch.id" /></article>
    </main>
  </div>
</template>
