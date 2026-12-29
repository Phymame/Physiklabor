<script setup>
// Fälle einstellen und beobachten. In der Simulation öffnet sich ein Feld erst, wenn der Fall eingestellt war.
import { computed, inject } from 'vue';
import Auswahlfrage from '../../components/Auswahlfrage.vue';
import Meldung from '../../components/Meldung.vue';
import Rueckmeldung from '../../components/Rueckmeldung.vue';
import Anzeige from './Anzeige.vue';
import ReglerListe from './ReglerListe.vue';

const L = inject('labor');
const { S, t, TEXTE } = L;
const { felder, anzeigen } = L.teile.beobachten;
const zusatz = computed(() => (!L.echt && L.z.value.aufgebaut && anzeigen?.(L.z.value)) || []);
const offen = f => L.echt || !!S.gesehen[f.id];
</script>

<template>
  <template v-if="!L.echt">
    <Meldung v-if="!L.z.value.aufgebaut" art="fehler" :text="t(TEXTE.aufbauZuerst)" />
    <ReglerListe />
    <div v-if="zusatz.length" id="skalen" :class="{ skalen: zusatz.length > 1 }"><Anzeige v-for="a in zusatz" :key="a.name[0]" :a="a" :name="t(a.name)" /></div>
  </template>
  <div v-for="f in L.faelle()" :id="'fall-' + f.id" :key="f.id" class="stoff" :class="{ aktiv: !L.echt && L.eingestellt(f) }">
    <h3>{{ t(f.name) }} <em v-if="!L.echt && L.eingestellt(f)">jetzt eingestellt</em></h3>
    <p v-if="!offen(f)" class="klein">{{ t(TEXTE.erstEinstellen) }}</p>
    <template v-else>
      <Auswahlfrage v-for="x in felder" :key="x.id" :name="`${f.id}-${x.id}`" :frage="t(x.name)" :antworten="x.wahl.map(([w, text]) => [w, t(text)])" :gewaehlt="S.beob[f.id][x.id]" @waehle="L.beobachte(f.id, x.id, $event)" />
    </template>
  </div>
  <Rueckmeldung zu="beobachten" />
</template>
