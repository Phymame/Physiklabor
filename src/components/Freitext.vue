<script setup>
import { computed, inject, nextTick, ref } from 'vue';

const L = inject('labor');
const feld = ref(null);
const aufgabe = computed(() => L.offen[L.S.niveau][0]);
const satzanfaenge = computed(() => L.offen[L.S.niveau][1]);

async function ergaenze(satz) {
  L.ergaenzeSatz(satz);
  await nextTick();
  feld.value.focus();
  feld.value.setSelectionRange(L.S.text.length, L.S.text.length);
}
</script>

<template>
  <h3>Dein Ergebnis in eigenen Worten</h3>
  <label for="text">{{ L.t(aufgabe) }}</label>
  <div v-if="satzanfaenge.length" class="knoepfe">
    <button v-for="(satz, i) in satzanfaenge" :id="'satz' + i" :key="satz" type="button" @click="ergaenze(satz)">{{ satz }}</button>
  </div>
  <textarea id="text" ref="feld" v-model="L.S.text"></textarea>
  <p>Diesen Text prüft nicht die App, sondern deine Lehrkraft.</p>
</template>
