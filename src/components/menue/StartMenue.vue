<script setup>
import { VERSUCHE, begonnen } from '../../versuche.js';
import VersuchKarte from './VersuchKarte.vue';

const einmalig = werte => [...new Set(werte)];
const klassen = einmalig(VERSUCHE.map(v => v.klasse)).sort((a, b) => a - b).map(klasse => {
  const versuche = VERSUCHE.filter(v => v.klasse === klasse);
  const themen = einmalig(versuche.map(v => v.thema)).map(name => ({ name, versuche: versuche.filter(v => v.thema === name) }));
  return { klasse, themen };
});
</script>

<template>
  <header>
    <div class="kopf">
      <h1 tabindex="-1">Physiklabor</h1>
      <p>Wähle deine Klassenstufe und dann einen Versuch.</p>
    </div>
  </header>
  <main class="menue">
    <section v-for="{ klasse, themen } in klassen" :key="klasse" :aria-labelledby="'k' + klasse">
      <h2 :id="'k' + klasse">Klasse {{ klasse }}</h2>
      <div>
        <template v-for="thema in themen" :key="thema.name">
          <h3>{{ thema.name }}</h3>
          <ul>
            <VersuchKarte v-for="v in thema.versuche" :key="v.id" :versuch="v" :schritt="begonnen(v.id)" />
          </ul>
        </template>
      </div>
    </section>
  </main>
  <footer>
    <p>Prototyp. Ohne Anmeldung, alles bleibt in diesem Browser gespeichert.</p>
  </footer>
</template>
