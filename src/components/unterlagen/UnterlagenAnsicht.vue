<script setup>
// Echter Versuch im Klassenraum: Unterlagen statt Simulation. Gedruckt wird immer der gewählte Teil.
import { computed, nextTick, provide, reactive, ref, watch } from 'vue';
import { TEXTE_KENNLINIE, TEXTE_STROMKREIS } from '../../core/index.js';
import { MIT_TABELLE } from '../../lib/stromkreis/konstanten.js';
import { UNTERLAGEN } from '../../lib/unterlagen/texte.js';
import Icon from '../Icon.vue';
import ModusWahl from '../ModusWahl.vue';
import NiveauWahl from '../NiveauWahl.vue';
import ArbeitsBlatt from './ArbeitsBlatt.vue';
import AufbauTeil from './AufbauTeil.vue';
import LehrkraftTeil from './LehrkraftTeil.vue';
import PlanFlaeche from './PlanFlaeche.vue';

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

// ---------- Schaltpläne ----------
// Wo die Simulation den Plan erst als Hilfe zeigt, bleibt er auch hier zuerst verborgen.
const messen = props.versuch.art === 'kennlinie';
const geholfen = ref([]);
watch(() => wahl.niveau, () => { geholfen.value = []; });
const selbstPlanen = aufgabe => (messen || !MIT_TABELLE.includes(aufgabe) ? wahl.niveau === 3 : wahl.niveau >= 2);
const zeigtPlan = aufgabe => !selbstPlanen(aufgabe) || geholfen.value.includes(aufgabe);
const zeigePlan = aufgabe => { geholfen.value.push(aufgabe); };
const titelVon = aufgabe => (messen ? 'Schaltung' : TEXTE_STROMKREIS.aufgabe[aufgabe][0]);

provide('unterlagen', { versuch: props.versuch, V, U: UNTERLAGEN[props.versuch.id], wahl, t, zeigtPlan, zeigePlan, titelVon });
provide('labor', { ui: { wahl: null }, buchse() {} }); // Die Schaltpläne werden hier nur angesehen.

const TEILE = [
  { id: 'aufbau', name: 'Material und Aufbau', kurz: 'Aufbau', icon: 'aufbau', komponente: AufbauTeil },
  { id: 'blatt', name: 'Arbeitsblatt', kurz: 'Arbeitsblatt', icon: 'blatt', komponente: ArbeitsBlatt },
  { id: 'lehrkraft', name: 'Für die Lehrkraft', kurz: 'Lehrkraft', icon: 'lehrkraft', komponente: LehrkraftTeil },
];
const offen = ref('aufbau');
const teil = computed(() => TEILE.find(x => x.id === offen.value));
function oeffne(id) {
  offen.value = id;
  scrollTo(0, 0); // auf dem Handy scrollt die ganze Seite
}
const drucke = () => window.print();

// ---------- Einstellungen ----------
const karte = ref(false);
const kartentitel = ref(null);
const zahnrad = ref(null);
async function schalteKarte() {
  karte.value = !karte.value;
  await nextTick();
  (karte.value ? kartentitel : zahnrad).value.focus({ preventScroll: true });
}
</script>

<template>
  <div class="versuch echt">
    <header class="kopf">
      <div class="appbar">
        <a id="zumMenue" class="icon" :href="'#klasse-' + versuch.klasse" aria-label="Zurück zu den Versuchen" title="Zurück zu den Versuchen"><Icon name="zurueck" :groesse="22" /></a>
        <div class="titel">
          <h1 tabindex="-1">{{ versuch.titel }}</h1>
          <p id="frage">{{ t(V.frage) }}</p>
        </div>
        <ModusWahl :versuch="versuch" echt />
        <button id="einstellungen" ref="zahnrad" type="button" class="icon" aria-label="Einstellungen" title="Einstellungen" :aria-expanded="karte" @click="schalteKarte"><Icon name="zahnrad" /></button>
      </div>
    </header>
    <main :class="{ breit: offen !== 'aufbau' }">
      <div class="tabs" role="group" aria-label="Unterlagen">
        <button v-for="x in TEILE" :id="'teil-' + x.id" :key="x.id" type="button" :title="x.name" :aria-pressed="offen === x.id" @click="oeffne(x.id)"><Icon :name="x.icon" :groesse="22" />{{ x.kurz }}</button>
      </div>
      <PlanFlaeche v-if="offen === 'aufbau'" />
      <div :key="offen" class="lesen"><article class="blatt" :aria-label="teil.name"><component :is="teil.komponente" /></article></div>
      <button id="drucken" type="button" class="icon schwebt" aria-label="Drucken" title="Drucken" @click="drucke"><Icon name="drucken" :groesse="24" /></button>
      <section v-if="karte" id="karte" class="karte-tisch" aria-labelledby="kartentitel" @keydown.esc="schalteKarte">
        <header>
          <h2 id="kartentitel" ref="kartentitel" tabindex="-1">Einstellungen</h2>
          <button id="karteZu" type="button" class="icon" aria-label="Schließen" title="Schließen" @click="schalteKarte"><Icon name="schliessen" /></button>
        </header>
        <NiveauWahl :niveau="wahl.niveau" @waehle="wahl.niveau = $event" />
        <div class="gruppe">
          <h3>Darstellung</h3>
          <label class="schalter">Einfache Sprache<input id="einfach" v-model="wahl.einfach" type="checkbox" role="switch"></label>
        </div>
      </section>
    </main>
  </div>
</template>
