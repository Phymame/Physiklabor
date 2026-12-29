<script setup>
// Nachweis des echten Versuchs, für die Mappe und die gespeicherte Datei
import { inject } from 'vue';
import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { zeilenVon } from '../../lib/protokoll/aufgaben.js';
import { antwortenZu } from '../../lib/stromkreis/stand.js';
import MappenBlatt from '../MappenBlatt.vue';
import SchaltplanMuster from '../unterlagen/SchaltplanMuster.vue';
import ZeichnungsBild from '../unterlagen/ZeichnungsBild.vue';

const L = inject('labor');
const { S, t, protokoll, aufgaben } = L;
const antworten = () => [...protokoll.vorher, ...protokoll.fragen].filter(g => g !== 'zeichen').flatMap(g => TEXTE.fragen[g]).map(frage => {
  const gewaehlt = S.antwort[frage.id];
  const antwort = antwortenZu(frage).find(([wert]) => wert === gewaehlt);
  return { id: frage.id, frage: t(frage.f), antwort: antwort ? t(antwort[1]) : '–', falsch: !!gewaehlt && gewaehlt !== frage.r };
});
const gesehen = aufgaben.filter(a => S.gesehen[a]); // vorher würde der fertige Plan die Lösung verraten
const gemacht = () => gesehen.length === aufgaben.length && protokoll.tabellen.every(L.beobachtet);
</script>

<template>
  <MappenBlatt echt :gemacht="gemacht()">
    <template #vermutung>
      <h4>{{ t(['Unsere Vermutung', 'Das haben wir geglaubt']) }}</h4>
      <p class="text">{{ S.vermutung || '–' }}</p>
    </template>

    <template v-if="S.zeichnung.length">
      <h4>Unser Schaltplan</h4>
      <div class="bildbreit"><ZeichnungsBild :striche="S.zeichnung" /></div>
    </template>
    <template v-if="gesehen.length">
      <h4>{{ S.zeichnung.length ? 'Schaltplan zum Vergleich' : 'Aufbau' }}</h4>
      <div class="paar">
        <div v-for="a in gesehen" :key="a">
          <p><b>{{ TEXTE.aufgabe[a][0] }}</b></p>
          <SchaltplanMuster :aufgabe="a" />
        </div>
      </div>
    </template>

    <h4>Beobachtungen</h4>
    <table v-for="x in protokoll.tabellen" :key="x.id">
      <thead><tr><th v-for="(k, i) in x.kopf" :key="k">{{ i || x.kopf.length === 1 ? '' : x.titel + ': ' }}{{ k }}</th><th v-for="f in x.felder" :key="f.id">{{ t(f.name) }}</th></tr></thead>
      <tbody><tr v-for="z in zeilenVon(x, S.niveau)" :key="z.id"><td v-for="(zelle, i) in z.zellen" :key="i">{{ zelle }}</td><td v-for="f in x.felder" :key="f.id">{{ L.wertText(f, S.beob[x.id][z.id][f.id]) }}</td></tr></tbody>
    </table>

    <h4>Unsere Antworten</h4>
    <p v-for="a in antworten()" :key="a.id">{{ a.frage }} <b>{{ a.antwort }}</b>{{ a.falsch ? ' (noch nicht richtig)' : '' }}</p>
  </MappenBlatt>
</template>
