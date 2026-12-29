<script setup>
// Leeres Arbeitsblatt zum Ausdrucken. In der App füllt die Gruppe das Protokoll aus.
import { computed, inject } from 'vue';
import { echtVon } from '../stand.js';
import { definitionZu } from '../register.js';

defineEmits(['protokoll']);
const { versuch, S, t, imStapel } = inject('unterlagen');
const def = definitionZu(versuch.id);
const { messen, beobachten, auswerten } = echtVon(def);
const eingaben = messen?.groessen || [];
const faelle = computed(() => beobachten?.faelle.filter(f => (f.ab || 1) <= S.niveau) || []);
const kopf = id => messen.groessen.find(g => g.id === id).kopf;
const satzanfaenge = computed(() => def.offen[S.niveau][1]);
const gitter = Array.from({ length: 27 }, (_, i) => i);
</script>

<template>
  <button v-if="!imStapel" id="zumAusfuellen" type="button" class="nichtdrucken zurueck" @click="$emit('protokoll')">In der App ausfüllen</button>
  <h2>{{ versuch.titel }}</h2>
  <p class="kopfzeile"><span>Name:</span><span>Gruppe:</span><span>Datum:</span></p>
  <p><b>Forscherfrage:</b> {{ t(def.frage) }}</p>
  <section>
    <h3>Meine Vermutung</h3>
    <p>{{ t(def.vermutung.frage) }}</p>
    <ul class="ankreuzen"><li v-for="[w, text] in def.vermutung.antworten" :key="w"><i></i>{{ t(text) }}</li></ul>
    <div class="linien"><i></i></div>
  </section>
  <template v-if="messen">
    <h3>Messwerte</h3>
    <table class="ausfuellen"><thead><tr><th v-for="g in eingaben" :key="g.id">{{ g.kopf }}</th></tr></thead><tbody><tr v-for="n in 7" :key="n"><td v-for="g in eingaben" :key="g.id"></td></tr></tbody></table>
  </template>
  <template v-else>
    <h3>Beobachtungen</h3>
    <table class="ausfuellen"><thead><tr><th>Fall</th><th v-for="x in beobachten.felder" :key="x.id">{{ t(x.name) }}<br><small>{{ x.wahl.map(([, text]) => t(text)).join(' / ') }}</small></th></tr></thead><tbody><tr v-for="f in faelle" :key="f.id"><td>{{ t(f.name) }}</td><td v-for="x in beobachten.felder" :key="x.id"></td></tr></tbody></table>
  </template>
  <template v-if="auswerten?.diagramm">
    <h3>Diagramm</h3>
    <p>Nach rechts: {{ kopf(auswerten.diagramm.x) }}. Nach oben: {{ kopf(auswerten.diagramm.y) }}.</p>
    <svg class="gitter" viewBox="0 0 560 380" role="img" aria-label="Leeres Diagramm zum Zeichnen">
      <path v-for="i in gitter" :key="'x' + i" :d="`M${20 + i * 20} 20V360`" stroke="#b9c0cc" /><path v-for="i in gitter.slice(0, 18)" :key="'y' + i" :d="`M20 ${20 + i * 20}H540`" stroke="#b9c0cc" />
      <path d="M20 8V360H552M14 18L20 6l6 12M542 354l12 6-12 6" fill="none" stroke="#141a2e" stroke-width="2.5" />
    </svg>
  </template>
  <template v-if="def.echt?.rechenauftrag"><h3>Rechnung</h3><p>{{ t(def.echt.rechenauftrag) }}</p><div class="linien"><i v-for="n in 3" :key="n"></i></div></template>
  <h3>Mein Ergebnis</h3>
  <template v-if="satzanfaenge.length"><template v-for="satz in satzanfaenge" :key="satz"><p>{{ satz }}</p><div class="linien"><i v-for="n in 2" :key="n"></i></div></template></template>
  <template v-else><p>{{ t(def.offen[S.niveau][0]) }}</p><div class="linien"><i v-for="n in 6" :key="n"></i></div></template>
</template>
