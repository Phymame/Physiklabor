<script setup>
import { inject } from 'vue';
import Meldung from '../Meldung.vue';
const L = inject('labor');
const k = () => L.S.aktiv;
const wechsel = () => k() === 'wechsel';
const n = v => wechsel() ? 'Weg ' + 'AB'[v] : v ? 'zu' : 'offen';
</script>

<template>
  <h3>Tabelle</h3>
  <table class="wahrheit">
    <thead><tr><th>Schalter 1</th><th>Schalter 2</th><th>Lampe</th></tr></thead>
    <tbody>
      <tr v-for="([a, b], i) in L.STELLUNG" :key="i">
        <td>{{ n(a) }}</td>
        <td>{{ n(b) }}</td>
        <td>
          <select :id="'w-' + i" :aria-label="'Lampe bei Schalter 1 ' + n(a) + ', Schalter 2 ' + n(b)" :value="L.S.tab[k()][i]" @change="L.setTab(i, $event.target.value)">
            <option value="">?</option>
            <option value="an">an</option>
            <option value="aus">aus</option>
          </select>
        </td>
      </tr>
    </tbody>
  </table>
  <Meldung v-if="L.ui.meldung.tab" :art="L.ui.meldung.tab[0]" :text="L.ui.meldung.tab[1]" />
  <button type="button" class="haupt" id="pruefeTab" @click="L.pruefeTab()">Tabelle prüfen</button>
</template>
