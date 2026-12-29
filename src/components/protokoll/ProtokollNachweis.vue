<script setup>
// Nachweis des echten Versuchs, auch für die gespeicherte Datei
import { inject } from 'vue';
import { TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { zeilenVon } from '../../lib/protokoll/aufgaben.js';
import { antwortenZu } from '../../lib/stromkreis/stand.js';
import NachweisKopf from '../NachweisKopf.vue';
import ZeichnungsBild from '../unterlagen/ZeichnungsBild.vue';

const L = inject('labor');
const { S, V, protokoll } = L;
const antworten = () => [...protokoll.vorher, ...protokoll.fragen].filter(g => g !== 'zeichen').flatMap(g => TEXTE.fragen[g]).map(frage => {
  const gewaehlt = S.antwort[frage.id];
  return { id: frage.id, frage: frage.f[0], antwort: antwortenZu(frage).find(([wert]) => wert === gewaehlt)?.[1][0] || '–', falsch: !!gewaehlt && gewaehlt !== frage.r };
});
</script>

<template>
  <NachweisKopf :titel="'Echter Versuch: ' + V.titel" :stand="S" :pruefliste="L.pruefliste()" />
  <p>Mit echten Geräten durchgeführt. Die App hat den Aufbau nicht gesehen. Sie prüft nur, ob die Beobachtungen zusammenpassen.</p>

  <h3>Vermutung</h3>
  <p class="text">{{ S.vermutung || '–' }}</p>

  <template v-if="S.zeichnung.length">
    <h3>Schaltplan der Gruppe</h3>
    <ZeichnungsBild :striche="S.zeichnung" style="max-width:560px" />
  </template>

  <h3>Beobachtungen</h3>
  <table v-for="x in protokoll.tabellen" :key="x.id">
    <thead><tr><th v-for="(k, i) in x.kopf" :key="k">{{ i || x.kopf.length === 1 ? '' : x.titel + ': ' }}{{ k }}</th><th v-for="f in x.felder" :key="f.id">{{ f.name[0] }}</th></tr></thead>
    <tbody><tr v-for="z in zeilenVon(x, S.niveau)" :key="z.id"><td v-for="(zelle, i) in z.zellen" :key="i">{{ zelle }}</td><td v-for="f in x.felder" :key="f.id">{{ L.wertText(f, S.beob[x.id][z.id][f.id]) }}</td></tr></tbody>
  </table>

  <h3>Antworten</h3>
  <p v-for="a in antworten()" :key="a.id">{{ a.frage }} <b>{{ a.antwort }}</b>{{ a.falsch ? ' (falsch)' : '' }}</p>

  <h3>Eigener Text (von der Lehrkraft zu lesen)</h3>
  <p class="text">{{ S.text || '–' }}</p>
</template>
