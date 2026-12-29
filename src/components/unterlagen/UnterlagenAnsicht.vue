<script setup>
// Echter Versuch im Klassenraum: Unterlagen statt Simulation. Gedruckt wird immer der gewählte Teil.
import { computed, nextTick, onUnmounted, provide, reactive, ref, shallowRef, watch } from 'vue';
import BaukastenEchtNachweis from '../../baukasten/komponenten/BaukastenEchtNachweis.vue';
import EchtBlatt from '../../baukasten/komponenten/EchtBlatt.vue';
import EchtProtokoll from '../../baukasten/komponenten/EchtProtokoll.vue';
import { useBaukastenEcht } from '../../baukasten/useBaukastenEcht.js';
import { useMessprotokoll } from '../../composables/useMessprotokoll.js';
import { folgeNiveau, niveau } from '../../composables/useNiveau.js';
import { useProtokoll } from '../../composables/useProtokoll.js';
import { TEXTE_STROMKREIS } from '../../core/index.js';
import { MIT_TABELLE } from '../../lib/stromkreis/konstanten.js';
import { neueAuswahl } from '../../lib/unterlagen/druck.js';
import { UNTERLAGEN } from '../../lib/unterlagen/texte.js';
import { istMessung } from '../../versuche.js';
import Icon from '../Icon.vue';
import Loeschfrage from '../Loeschfrage.vue';
import NachweisSchritt from '../NachweisSchritt.vue';
import NiveauWahl from '../NiveauWahl.vue';
import Rueckmeldung from '../Rueckmeldung.vue';
import ZahnradKarte from '../ZahnradKarte.vue';
import MessProtokoll from '../protokoll/MessProtokoll.vue';
import ProtokollTeil from '../protokoll/ProtokollTeil.vue';
import ArbeitsBlatt from './ArbeitsBlatt.vue';
import AufbauTeil from './AufbauTeil.vue';
import DruckZettel from './DruckZettel.vue';
import ProtokollDruck from './ProtokollDruck.vue';
import LehrkraftTeil from './LehrkraftTeil.vue';
import PlanFlaeche from './PlanFlaeche.vue';

const props = defineProps({
  versuch: { type: Object, required: true },
  stand: { type: Object, default: null },
});
const U = UNTERLAGEN[props.versuch.id];

// ---------- Zuletzt gewählte Einstellungen, Vorgabe für jeden neuen Stand ----------
const SPEICHERPLATZ = 'physiklabor-unterlagen-1';
function gemerkt() {
  try { return JSON.parse(localStorage.getItem(SPEICHERPLATZ)) || {}; } catch { return {}; }
}
const { einfach, gruppen } = gemerkt();
const vorgabe = { niveau: niveau.value || 1, einfach: einfach === true };
const messen = istMessung(props.versuch);
const baukasten = props.versuch.art === 'baukasten';
const L = (baukasten ? useBaukastenEcht : messen ? useMessprotokoll : useProtokoll)({ versuch: props.versuch, stand: props.stand, aufgaben: U.aufbauten.map(a => a.aufgabe), vorgabe });
const { S, V, t } = L;
folgeNiveau(S, n => { S.niveau = n; });
window.labor = L; // für Tests und die Aktualisierung als Artefakt
const klasse = reactive({
  gruppen: Number.isInteger(gruppen) && gruppen >= 1 && gruppen <= 40 ? gruppen : 8,
});
watch(() => [S.niveau, S.einfach, klasse.gruppen], ([n, e, g]) => {
  Object.assign(vorgabe, { niveau: n, einfach: e });
  try { localStorage.setItem(SPEICHERPLATZ, JSON.stringify({ einfach: e, gruppen: g })); } catch { /* privater Modus: ohne Merken weiter */ }
});

// ---------- Schaltpläne ----------
// Wo die Simulation den Plan erst als Hilfe zeigt, bleibt er auch hier zuerst verborgen.
const geholfen = ref([]);
watch(() => S.niveau, () => { geholfen.value = []; });
const selbstPlanen = (aufgabe, niveau) => (messen || baukasten || !MIT_TABELLE.includes(aufgabe) ? niveau === 3 : niveau >= 2);
const zeigtPlan = aufgabe => !selbstPlanen(aufgabe, S.niveau) || geholfen.value.includes(aufgabe);
const zeigePlan = aufgabe => { geholfen.value.push(aufgabe); };
const titelVon = aufgabe => (baukasten ? U.aufbauten.find(a => a.aufgabe === aufgabe).titel || 'Aufbau' : messen ? 'Schaltung' : TEXTE_STROMKREIS.aufgabe[aufgabe][0]);

// ---------- Sammeldruck der Lehrkraft ----------
const auswahl = reactive(neueAuswahl(S.einfach));
const stapel = shallowRef([]);
const raeumeStapel = () => { stapel.value = []; };
async function druckeStapel(liste) {
  stapel.value = liste;
  await nextTick();
  await document.fonts?.ready;
  window.print();
  // Manche Browser drucken erst später. Der Stapel bleibt deshalb bis zur nächsten Eingabe stehen.
  for (const art of ['pointerdown', 'keydown']) addEventListener(art, raeumeStapel, { once: true, capture: true });
}
onUnmounted(() => { for (const art of ['pointerdown', 'keydown']) removeEventListener(art, raeumeStapel, { capture: true }); });

provide('unterlagen', { versuch: props.versuch, V, U, S, klasse, t, selbstPlanen, zeigtPlan, zeigePlan, titelVon, auswahl, druckeStapel });
provide('labor', L);

const TEILE = [
  { id: 'aufbau', name: 'Material und Aufbau', kurz: 'Aufbau', icon: 'aufbau', komponente: AufbauTeil },
  { id: 'protokoll', name: 'Protokoll in der App', kurz: 'Protokoll', icon: 'stift', komponente: baukasten ? EchtProtokoll : messen ? MessProtokoll : ProtokollTeil },
  { id: 'blatt', name: 'Arbeitsblatt', kurz: 'Arbeitsblatt', icon: 'blatt', komponente: baukasten ? EchtBlatt : ArbeitsBlatt },
  { id: 'lehrkraft', name: 'Für die Lehrkraft', kurz: 'Lehrkraft', icon: 'lehrkraft', komponente: LehrkraftTeil },
];
const offen = ref('aufbau');
const teil = computed(() => TEILE.find(x => x.id === offen.value));
const nachweis = ref(false); // statt des Protokolls
const mitPlan = computed(() => offen.value === 'aufbau' || (offen.value === 'protokoll' && !nachweis.value));
function oeffne(id, zumNachweis = false) {
  offen.value = id;
  nachweis.value = zumNachweis;
  scrollTo(0, 0); // auf dem Handy scrollt die ganze Seite
}
const beiTeil = computed(() => ({ protokoll: { nachweis: () => oeffne('protokoll', true) }, blatt: { protokoll: () => oeffne('protokoll') } }[offen.value] || {}));
const drucke = () => window.print();

// ---------- Einstellungen ----------
const karte = ref(false);
async function lade(feld) {
  await L.laden(feld.files[0]);
  feld.value = ''; // dieselbe Datei darf noch einmal gewählt werden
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
        <ZahnradKarte :offen="karte" @schalte="karte = !karte">
          <NiveauWahl :niveau="S.niveau" @waehle="S.niveau = $event" />
          <div class="gruppe">
            <h3>Darstellung</h3>
            <label class="schalter">Einfache Sprache<input id="einfach" v-model="S.einfach" type="checkbox" role="switch"></label>
          </div>
          <div class="gruppe">
            <h3>Dieses Protokoll</h3>
            <button id="zwischenstand" type="button" class="eintrag" @click="L.speichern()"><Icon name="speichern" />Stand speichern</button>
            <label class="eintrag datei"><Icon name="laden" />Stand laden<input id="laden" type="file" accept=".html,text/html" @change="lade($event.target)"></label>
            <button id="neubeginn" type="button" class="eintrag" @click="L.ui.loeschfrage = 'karte'"><Icon name="neu" />Neu beginnen</button>
            <Loeschfrage ort="karte" />
            <Rueckmeldung zu="nachweis" />
            <Rueckmeldung zu="laden" />
            <p v-if="L.ui.hinweis" class="klein" role="status">{{ L.ui.hinweis }}</p>
          </div>
        </ZahnradKarte>
      </div>
    </header>
    <main :class="{ breit: !mitPlan }">
      <div class="tabs" role="group" aria-label="Unterlagen">
        <button v-for="x in TEILE" :id="'teil-' + x.id" :key="x.id" type="button" :title="x.name" :aria-pressed="offen === x.id" @click="oeffne(x.id)"><Icon :name="x.icon" :groesse="22" />{{ x.kurz }}</button>
      </div>
      <PlanFlaeche v-if="mitPlan" />
      <div :key="offen + nachweis" class="lesen">
        <article class="blatt" :aria-label="teil.name">
          <template v-if="nachweis">
            <button id="zumProtokoll" type="button" class="nichtdrucken zurueck" @click="oeffne('protokoll')">Zurück zum Protokoll</button>
            <h2 class="nichtdrucken">Euer Versuchsnachweis</h2>
            <NachweisSchritt />
          </template>
          <template v-else>
            <component :is="teil.komponente" v-on="beiTeil" />
            <template v-if="offen === 'protokoll'">
              <div v-if="baukasten" class="protokolldruck"><BaukastenEchtNachweis /></div>
              <ProtokollDruck v-else />
            </template>
          </template>
        </article>
      </div>
      <button id="drucken" type="button" class="icon schwebt" aria-label="Drucken" title="Drucken" @click="drucke"><Icon name="drucken" :groesse="24" /></button>
    </main>
    <div v-if="stapel.length" class="stapel" inert>
      <DruckZettel v-for="(z, i) in stapel" :key="i" v-bind="z" />
    </div>
  </div>
</template>
