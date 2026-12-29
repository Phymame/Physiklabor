<script setup>
// Protokoll auf Papier: Sicherheit, Freigabe des Aufbaus und Fragen zum Ankreuzen. Beobachtungen, Messwerte und Ergebnis
// stehen auf dem Arbeitsblatt oder kommen mit den Einträgen der Gruppe über die Slots dazu (ProtokollDruck.vue).
import { inject } from 'vue';
import { TEXTE_STROMKREIS } from '../../core/index.js';
import { fragenZu } from '../../lib/kennlinie/stand.js';
import { messartZu } from '../../lib/messarten.js';
import { PROTOKOLL } from '../../lib/protokoll/aufgaben.js';
import { antwortenZu } from '../../lib/stromkreis/stand.js';
import { istMessung } from '../../versuche.js';
import Schaltzeichen from '../stromkreis/Schaltzeichen.vue';

const props = defineProps({ stand: { type: Object, default: null } }); // Einträge der Gruppe, ohne Angabe leer
const { versuch, V, U, t, titelVon } = inject('unterlagen');
const messen = istMessung(versuch);
const TEXTE = messen && messartZu(versuch.id).TEXTE;
const TITEL = { sicher: ['Fragen zur Sicherheit', 'Fragen zur Sicherheit'], zeichen: ['Schaltzeichen', 'Schaltzeichen'] };
const DEUTEN = ['Deuten', 'Was bedeutet das?'];
const gruppen = messen
  ? [
    { titel: ['Vermutung: ', 'Was glaubt ihr? '].map((anfang, i) => anfang + TEXTE.vermutungsfrage[i]), fragen: [{ id: 'v', antworten: Object.entries(TEXTE.vermutung) }] },
    { titel: DEUTEN, fragen: fragenZu(versuch.id).map(f => ({ id: f.id, text: f.f, antworten: f.a })) },
  ]
  : [...PROTOKOLL[versuch.id].vorher, ...PROTOKOLL[versuch.id].fragen].map(g => ({
    titel: TITEL[g] || DEUTEN, fragen: TEXTE_STROMKREIS.fragen[g].map(f => ({ id: f.id, bild: f.bild, text: f.f, antworten: antwortenZu(f) })),
  }));
const mitte = messen ? 1 : PROTOKOLL[versuch.id].vorher.length; // so viele Fragengruppen stehen vor dem Beobachten und Messen
function gewaehlt(frage) {
  if (!props.stand) return '';
  if (!messen) return props.stand.antwort[frage];
  return frage === 'v' ? props.stand.vermutung[V.teil] : props.stand.deuten[frage];
}
const gesehen = aufgabe => !!props.stand && (messen ? props.stand.gesehen : props.stand.gesehen[aufgabe]);
</script>

<template>
  <h2>{{ versuch.titel }}: Protokoll</h2>
  <p class="kopfzeile"><span>Name: {{ stand?.kuerzel }}</span><span>Gruppe: {{ stand?.kopf.gruppe }}</span><span>Datum: {{ stand?.kopf.datum }}</span></p>
  <slot name="anfang" />

  <section class="sicherheit">
    <h3>{{ messen ? 'Vor dem Einschalten' : 'Vor dem Anschließen' }}</h3>
    <ul class="ankreuzen">
      <li><i>{{ stand?.gelesen ? '×' : '' }}</i>{{ t(['Wir haben die Sicherheitshinweise gelesen.', 'Wir kennen die Regeln zur Sicherheit.']) }}</li>
      <li v-for="a in U.aufbauten" :key="a.aufgabe"><i>{{ gesehen(a.aufgabe) ? '×' : '' }}</i>{{ titelVon(a.aufgabe) }}: {{ t(messen ? ['Unsere Lehrkraft hat den Aufbau und die Höchstspannung gesehen.', 'Unsere Lehrkraft war da und hat geschaut: Aufbau und Volt.'] : ['Unsere Lehrkraft hat den Aufbau gesehen.', 'Unsere Lehrkraft war da und hat geschaut.']) }}</li>
    </ul>
  </section>

  <template v-for="(g, i) in gruppen" :key="i">
    <slot v-if="i === mitte" name="mitte" />
    <section>
      <h3>{{ t(g.titel) }}</h3>
      <div v-for="f in g.fragen" :key="f.id" class="papierfrage">
        <p v-if="f.text"><b>{{ t(f.text) }}</b></p>
        <svg v-if="f.bild" class="zeichen" viewBox="0 0 120 64" role="img" aria-label="Schaltzeichen"><Schaltzeichen :typ="f.bild" /></svg>
        <ul class="ankreuzen" :class="{ kurz: f.antworten.every(([, text]) => t(text).length < 14) }"><li v-for="[wert, text] in f.antworten" :key="wert"><i>{{ gewaehlt(f.id) === wert ? '×' : '' }}</i>{{ t(text) }}</li></ul>
      </div>
    </section>
  </template>
  <slot name="ende" />
  <p v-if="!stand" class="klein">{{ t(['Beobachtungen, Messwerte und euer Ergebnis stehen auf dem Arbeitsblatt.', 'Alles andere schreibt ihr auf das Arbeitsblatt.']) }}</p>
</template>
