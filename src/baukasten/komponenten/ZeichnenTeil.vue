<script setup>
import { computed, inject } from 'vue';
import Rueckmeldung from '../../components/Rueckmeldung.vue';

const L = inject('labor');
const { S } = L;
const d = L.diagramm;
const groesse = id => L.teile.messen.groessen.find(g => g.id === id);
const wahl = L.teile.messen.groessen.map(g => [g.id, g.kopf]);
const punkt = computed(() => L.naechsterPunkt());
</script>

<template>
  <template v-if="!L.echt && S.niveau === 3">
    <h3>Achsen wählen</h3>
    <div class="zeile">
      <label v-for="[a, name] in [['x', 'nach rechts'], ['y', 'nach oben']]" :key="a" :for="'achse-' + a">{{ name }}
        <select :id="'achse-' + a" :value="S.achsen[a]" @change="L.setzeAchse(a, $event.target.value)"><option value="">Bitte wählen</option><option v-for="[id, kopf] in wahl" :key="id" :value="id">{{ kopf }}</option></select>
      </label>
    </div>
    <Rueckmeldung zu="achsen" />
  </template>
  <template v-if="L.achsenOk()">
    <h3>Punkte setzen</h3>
    <template v-if="punkt">
      <p>Tippe im Diagramm auf die richtige Stelle, Punkt {{ S.punkte + 1 }} von {{ L.punkteSoll() }}:</p>
      <p><b>{{ groesse(d.x).kopf }}: {{ L.zelle(groesse(d.x), punkt[d.x]) }}, {{ groesse(d.y).kopf }}: {{ L.zelle(groesse(d.y), punkt[d.y]) }}</b></p>
    </template>
    <p v-else-if="L.gezeichnet()">Die Punkte sitzen richtig.{{ L.guteWerte().length > L.punkteSoll() ? ' Die übrigen Werte hat die App ergänzt.' : '' }}</p>
    <Rueckmeldung zu="punkt" />
  </template>
</template>
