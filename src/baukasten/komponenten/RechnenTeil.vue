<script setup>
import { inject } from 'vue';
import Rueckmeldung from '../../components/Rueckmeldung.vue';

const L = inject('labor');
const { S, t } = L;
const ansatz = r => (Array.isArray(r.ansatz) ? r.ansatz : r.ansatz?.[S.niveau]);
</script>

<template>
  <div v-for="r in L.rechnungen()" :key="r.id" class="gruppe">
    <label :for="'r-' + r.id">{{ t(r.name) }}</label>
    <p v-if="ansatz(r)">{{ t(ansatz(r)) }}</p>
    <div class="zeile">
      <input :id="'r-' + r.id" class="ergebnis" type="text" inputmode="decimal" autocomplete="off" :value="S.rechnung[r.id]?.text" @input="L.rechne(r.id, $event.target.value)">
      <span>{{ r.einheit }}</span>
    </div>
    <Rueckmeldung :zu="'r' + r.id" />
  </div>
</template>
