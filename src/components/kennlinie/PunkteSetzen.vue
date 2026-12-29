<script setup>
// Achsen wählen und Messpunkte ins Diagramm setzen
import { computed, inject } from 'vue';
import { BAUTEIL } from '../../lib/kennlinie/konstanten.js';
import { genau, komma } from '../../lib/anzeige.js';
import Rueckmeldung from '../Rueckmeldung.vue';

const L = inject('labor');
const { S, teil, messart: { ACHSEN } } = L;
const punkt = computed(() => L.naechsterPunkt());
</script>

<template>
  <h3>Achsen</h3>
  <div class="zeile">
    <label v-for="[achse, name] in [['x', 'Nach rechts'], ['y', 'Nach oben']]" :key="achse" :for="'a' + achse">{{ name }}
      <select :id="'a' + achse" :value="S.achsen[achse]" @change="L.setzeAchse(achse, $event.target.value)">
        <option value="">Bitte wählen</option>
        <option v-for="(text, groesse) in ACHSEN" :key="groesse" :value="groesse">{{ text }}</option>
      </select>
    </label>
  </div>
  <Rueckmeldung zu="achsen" />

  <template v-if="L.achsenOk()">
    <h3>Punkte setzen</h3>
    <template v-if="punkt">
      <p>Tippe im Diagramm auf die richtige Stelle, {{ BAUTEIL[teil] }}, Punkt {{ S.punkte[teil] + 1 }} von {{ L.punkteSoll() }}:</p>
      <p v-if="teil === 'D'"><b>ℓ = {{ punkt.l }} cm, R = {{ komma(punkt.R) }} Ω</b></p>
      <p v-else><b>U = {{ genau(punkt.U) }} V, I = {{ komma(punkt.I, punkt.I % 1 ? 1 : 0) }} mA</b></p>
    </template>
    <p v-else-if="L.gezeichnet()">Deine Punkte sind richtig gesetzt.{{ S.niveau < 3 ? ' Die übrigen Werte hat die App ergänzt.' : '' }}</p>
    <Rueckmeldung zu="punkt" />
  </template>
</template>
