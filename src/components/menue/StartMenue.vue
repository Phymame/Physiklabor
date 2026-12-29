<script setup>
// Erst die Klasse, dann ihre Versuche. Beides hat eine eigene Adresse, damit die Zurück-Taste funktioniert.
import { KLASSEN, begonnen } from '../../versuche.js';
import Icon from '../Icon.vue';
import VersuchKarte from './VersuchKarte.vue';

defineProps({ auswahl: { type: Object, default: null } }); // gewählte Klasse
</script>

<template>
  <header class="kopf">
    <div class="appbar"><a class="marke" href="#start">Physiklabor</a></div>
  </header>
  <main v-if="!auswahl" class="menue klassen">
    <h1 tabindex="-1">In welcher Klasse bist du?</h1>
    <ul class="klassenwahl">
      <li v-for="k in KLASSEN" :key="k.id">
        <a :id="k.id" class="klasse" :href="'#' + k.id">
          <b aria-hidden="true">{{ k.klasse }}</b>
          <span><strong>Klasse {{ k.klasse }}</strong><small>{{ k.text }}</small></span>
          <Icon name="weiter" :groesse="24" />
        </a>
      </li>
    </ul>
    <p class="klein">Ohne Anmeldung. Alles bleibt in diesem Browser gespeichert. <a class="textlink" href="#datenschutz">Datenschutz</a></p>
  </main>
  <main v-else class="menue">
    <div class="menuekopf">
      <h1 tabindex="-1">Welchen Versuch möchtest du machen?</h1>
      <nav class="reiter" aria-label="Klasse">
        <a v-for="k in KLASSEN" :key="k.id" :href="'#' + k.id" :aria-current="k.id === auswahl.id ? 'page' : undefined">Klasse {{ k.klasse }}</a>
      </nav>
    </div>
    <template v-for="thema in auswahl.themen" :key="thema.name">
      <h2 v-if="auswahl.themen.length > 1">{{ thema.name }}</h2>
      <ul class="versuche">
        <VersuchKarte v-for="v in thema.versuche" :key="v.id" :versuch="v" :schritt="begonnen(v.id)" />
      </ul>
    </template>
    <p class="klein">Ohne Anmeldung. Alles bleibt in diesem Browser gespeichert. <a class="textlink" href="#datenschutz">Datenschutz</a></p>
  </main>
</template>
