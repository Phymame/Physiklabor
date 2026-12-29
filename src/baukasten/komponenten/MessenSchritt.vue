<script setup>
import { computed, inject } from 'vue';
import Meldung from '../../components/Meldung.vue';
import Anzeige from './Anzeige.vue';
import MessEingabe from './MessEingabe.vue';
import MesswertTabelle from './MesswertTabelle.vue';
import MessZiele from './MessZiele.vue';
import ReglerListe from './ReglerListe.vue';

const L = inject('labor');
const { S, t, def, TEXTE } = L;
const anzeigen = computed(() => (L.z.value.aufgebaut && def.messen.anzeigen?.(L.z.value)) || []);
const x = def.messen.groessen.find(g => g.id === def.messen.x);
</script>

<template>
  <Meldung v-if="!L.z.value.aufgebaut" art="fehler" :text="t(TEXTE.aufbauZuerst)" />
  <ReglerListe />
  <div v-if="anzeigen.length" id="skalen" :class="{ skalen: anzeigen.length > 1 }"><Anzeige v-for="a in anzeigen" :key="a.name[0]" :a="a" :name="t(a.name)" /></div>
  <p v-if="S.niveau === 1 && L.naechsterWert() !== undefined">Nächster Wert: <b>{{ x.kopf }}: {{ L.zelle(x, L.naechsterWert()) }}</b></p>
  <MessEingabe />
  <h3 v-if="S.werte.length">Deine Messwerte</h3>
  <MesswertTabelle :alles="false" />
  <MessZiele />
</template>
