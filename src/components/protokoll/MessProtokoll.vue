<script setup>
// Protokoll einer echten Kennlinie: vermuten, Aufbau bestätigen, messen, auswerten, deuten
import { computed, inject } from 'vue';
import { TEXTE_KENNLINIE as TEXTE } from '../../core/index.js';
import { BAUTEIL } from '../../lib/kennlinie/konstanten.js';
import { GRENZEN } from '../../lib/protokoll/messstand.js';
import Auswahlfrage from '../Auswahlfrage.vue';
import AuswertenSchritt from '../kennlinie/AuswertenSchritt.vue';
import DeutenSchritt from '../kennlinie/DeutenSchritt.vue';
import KennlinienDiagramm from '../kennlinie/KennlinienDiagramm.vue';
import MessTabelle from './MessTabelle.vue';

defineEmits(['nachweis']);
const L = inject('labor');
const { S, V, t, teil } = L;
const antworten = computed(() => Object.entries(TEXTE.vermutung).map(([wert, text]) => [wert, t(text)]));
const eigenerR = L.eigenerWiderstand();
</script>

<template>
  <h2>Euer Protokoll</h2>
  <p><b>Forscherfrage:</b> {{ t(V.frage) }}</p>

  <section>
    <h3>{{ t(['Eure Vermutung', 'Was glaubt ihr?']) }}</h3>
    <Auswahlfrage :name="'v' + teil" :frage="`${BAUTEIL[teil]}: Die Spannung wird größer. Was passiert?`" :antworten="antworten" :gewaehlt="S.vermutung[teil]" @waehle="S.vermutung[teil] = $event" />
    <label for="warum">{{ S.niveau === 1 ? 'Begründung (freiwillig). Satzanfang: „Wir vermuten das, weil …“' : 'Begründet eure Vermutung' }}</label>
    <textarea id="warum" v-model="S.warum"></textarea>
  </section>

  <section class="sicherheit">
    <h3>Vor dem Einschalten</h3>
    <label class="bestaetigung" for="umax"><input id="umax" type="number" :min="GRENZEN.umaxMin" :max="GRENZEN.umaxMax" step="0.5" :value="S.umax" @change="L.setzeUmax($event.target.value); $event.target.value = S.umax"><span>{{ t(['Volt Höchstspannung. Fragt eure Lehrkraft, ob das zu eurem Bauteil passt.', 'Volt, nicht mehr. Fragt eure Lehrkraft: Stimmt das?']) }}</span></label>
    <label for="aufschrift">{{ t(['Aufschrift auf dem Bauteil', 'Was steht auf dem Bauteil?']) }}<input id="aufschrift" v-model="S.aufschrift" type="text" maxlength="40" autocomplete="off" :placeholder="teil === 'R' ? 'zum Beispiel 100 Ω, 2 W' : 'zum Beispiel 12 V / 0,1 A'"></label>
    <label class="bestaetigung"><input id="gelesen" v-model="S.gelesen" type="checkbox"><span>{{ t(['Wir haben die Sicherheitshinweise gelesen.', 'Wir kennen die Regeln zur Sicherheit.']) }}</span></label>
    <label class="bestaetigung"><input id="gesehen" v-model="S.gesehen" type="checkbox"><span>{{ t(['Unsere Lehrkraft hat den Aufbau und die Höchstspannung gesehen.', 'Unsere Lehrkraft war da und hat geschaut: Aufbau und Volt.']) }}</span></label>
  </section>

  <MessTabelle />

  <section id="auswerten">
    <h3>Diagramm</h3>
    <p v-if="L.guteWerte().length < 2">{{ t(['Hier zeichnet ihr eure Kennlinie, sobald ihr gemessen habt.', 'Zuerst messen. Dann zeichnet ihr hier.']) }}</p>
    <template v-else><KennlinienDiagramm /><AuswertenSchritt /></template>
    <button v-if="L.gezeichnet() && L.rechnungen().length" id="pruefeR" type="button" @click="L.pruefeRechnungen()">Rechnung prüfen</button>
  </section>

  <section v-if="teil === 'L'" id="vergleichen">
    <h3>Vergleich mit dem Widerstand</h3>
    <label for="vergleich">{{ t(['Welchen Wert hatte euer Widerstand im anderen Versuch? Die App zeichnet dazu eine gestrichelte Gerade.', 'Wie viel Ohm hatte euer Widerstand? Dann kommt eine Linie dazu.']) }}</label>
    <div class="zeile"><input id="vergleich" v-model="S.vergleich" class="ergebnis" type="text" inputmode="decimal" maxlength="10" autocomplete="off"><span>Ω</span></div>
    <button v-if="eigenerR" id="eigenerR" type="button" @click="S.vergleich = String(eigenerR)">{{ eigenerR }} Ω aus dem Protokoll auf diesem Gerät übernehmen</button>
  </section>

  <section id="deuten">
    <h3>{{ t(['Deuten', 'Was bedeutet das?']) }}</h3>
    <DeutenSchritt />
    <button id="pruefeDeuten" type="button" @click="L.pruefeDeutung()">Antworten prüfen</button>
  </section>

  <button id="zumNachweis" type="button" class="haupt" @click="$emit('nachweis')">Nachweis ansehen</button>
</template>
