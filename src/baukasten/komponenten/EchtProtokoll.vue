<script setup>
// Protokoll des echten Versuchs: vermuten, Aufbau bestätigen, messen oder beobachten, auswerten, deuten
import { inject } from 'vue';
import BaukastenDiagramm from './BaukastenDiagramm.vue';
import BeobachtenSchritt from './BeobachtenSchritt.vue';
import DeutenSchritt from './DeutenSchritt.vue';
import MessEingabe from './MessEingabe.vue';
import MesswertTabelle from './MesswertTabelle.vue';
import MessZiele from './MessZiele.vue';
import RechnenTeil from './RechnenTeil.vue';
import VermutenSchritt from './VermutenSchritt.vue';
import ZeichnenTeil from './ZeichnenTeil.vue';

defineEmits(['nachweis']);
const L = inject('labor');
const { S, t, def, teile } = L;
</script>

<template>
  <h2>Euer Protokoll</h2>
  <p><b>Forscherfrage:</b> {{ t(def.frage) }}</p>
  <section><h3>{{ t(['Eure Vermutung', 'Was glaubt ihr?']) }}</h3><VermutenSchritt /></section>
  <section class="sicherheit">
    <h3>Bevor ihr anfangt</h3>
    <label class="bestaetigung"><input id="gelesen" v-model="S.gelesen" type="checkbox"><span>{{ t(['Wir haben die Sicherheitshinweise gelesen.', 'Wir kennen die Regeln zur Sicherheit.']) }}</span></label>
    <label class="bestaetigung"><input id="gesehen" v-model="S.gesehen" type="checkbox"><span>{{ t(['Unsere Lehrkraft hat den Aufbau gesehen.', 'Unsere Lehrkraft war da und hat geschaut.']) }}</span></label>
  </section>
  <section v-if="teile.messen">
    <h3>Messwerte</h3>
    <MessEingabe />
    <MesswertTabelle :alles="false" />
    <p v-if="L.auffaellig().length" class="meldung">Einige Werte sind auffällig. Messt sie noch einmal nach.</p>
    <MessZiele />
  </section>
  <section v-else>
    <h3>Beobachtungen</h3>
    <BeobachtenSchritt />
    <button id="pruefeBeob" type="button" @click="L.pruefeBeobachtung()">Beobachtungen prüfen</button>
  </section>
  <section v-if="L.diagramm && L.guteWerte().length > 1"><h3>Diagramm</h3><BaukastenDiagramm /><ZeichnenTeil /></section>
  <section v-if="L.rechnungen().length"><h3>Rechnung</h3><RechnenTeil /><button id="pruefeR" type="button" @click="L.pruefeRechnungen()">Rechnung prüfen</button></section>
  <section><h3>{{ t(['Deuten', 'Was bedeutet das?']) }}</h3><DeutenSchritt /><button id="pruefeDeuten" type="button" @click="L.pruefeDeutung()">Antworten prüfen</button></section>
  <button id="zumNachweis" type="button" class="haupt" @click="$emit('nachweis')">Nachweis ansehen</button>
</template>
