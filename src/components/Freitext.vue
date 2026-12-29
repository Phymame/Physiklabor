<script setup>
import { inject, nextTick } from 'vue';
const L = inject('labor');
const o = () => L.offen();

async function satz(i) {
  L.satz(i);
  await nextTick();
  const f = document.getElementById('text');
  f?.focus();
  f?.setSelectionRange(f.value.length, f.value.length);
}
</script>

<template>
  <h3>Dein Ergebnis in eigenen Worten</h3>
  <label for="text">{{ L.t(o()[0]) }}</label>
  <div v-if="o()[1].length" class="knoepfe">
    <button v-for="(s, i) in o()[1]" :key="i" type="button" :id="'satz' + i" @click="satz(i)">{{ s }}</button>
  </div>
  <textarea id="text" :value="L.S.text" @input="L.S.text = $event.target.value"></textarea>
  <p>Diesen Text prüft nicht die App, sondern deine Lehrkraft.</p>
</template>
