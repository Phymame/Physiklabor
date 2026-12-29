<script setup>
import { computed } from 'vue';
import { VERSUCHE, begonnen } from '../versuche.js';
import VersuchKarte from './VersuchKarte.vue';

const klassen = computed(() => [...new Set(VERSUCHE.map(v => v.klasse))].sort((a, b) => a - b));
const inKlasse = k => VERSUCHE.filter(v => v.klasse === k);
</script>

<template>
  <header>
    <div class="kopf">
      <h1 tabindex="-1">Physiklabor</h1>
      <p>Wähle deine Klassenstufe und dann einen Versuch.</p>
    </div>
  </header>
  <main class="menue">
    <section v-for="k in klassen" :key="k" :aria-labelledby="'k' + k">
      <h2 :id="'k' + k">Klasse {{ k }}</h2>
      <ul>
        <VersuchKarte v-for="v in inKlasse(k)" :key="v.id" :versuch="v" :schritt="begonnen(v.id)" />
      </ul>
    </section>
  </main>
  <footer>
    <p>Prototyp. Ohne Anmeldung, alles bleibt in diesem Browser gespeichert.</p>
  </footer>
</template>
