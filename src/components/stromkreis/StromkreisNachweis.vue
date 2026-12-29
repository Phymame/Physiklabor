<script setup>
import { inject } from 'vue';
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { MIT_TABELLE, STELLUNGEN, stellungsname } from '../../lib/stromkreis/konstanten.js';
import { antwortenZu, aufgabenVon, gruppenVon } from '../../lib/stromkreis/stand.js';
import MappenBlatt from '../MappenBlatt.vue';
import Stromkreisplan from './Stromkreisplan.vue';

const L = inject('labor');
const { S, V, t } = L;
const aufgaben = aufgabenVon(V.schritte);
const gebaut = () => aufgaben.filter(a => S.bau[a].kabel.length);
const tabellen = () => aufgaben.filter(a => MIT_TABELLE.includes(a) && S.tab[a].some(Boolean));

const proben = () => L.probenliste().map(stoff => {
  const { v, b, offen } = S.stoffe[stoff] || {};
  const { kiste } = Stromkreis.STOFFE[stoff];
  return {
    name: TEXTE.stoffe[stoff] + (kiste && offen ? ` (${TEXTE.inhalt[L.inhalt(stoff)]})` : ''),
    vermutung: (kiste ? TEXTE.inhalt[v] : { ja: 'leitet', nein: 'leitet nicht' }[v]) || '–',
    lampe: { ja: 'leuchtet', nein: 'aus' }[b] || '–',
    urteil: !b ? '–' : L.beobachtet(stoff) ? 'passt' : 'falsch',
  };
});

const antworten = () => gruppenVon(V.schritte).filter(g => g !== 'zeichen').flatMap(g => TEXTE.fragen[g]).map(frage => {
  const gewaehlt = S.antwort[frage.id];
  const antwort = antwortenZu(frage).find(([wert]) => wert === gewaehlt);
  return { id: frage.id, frage: t(frage.f), antwort: antwort ? t(antwort[1]) : '–', falsch: !!gewaehlt && gewaehlt !== frage.r };
});
// Der letzte Punkt der Prüfliste ist das Deuten, alles davor gehört zur Durchführung.
const gemacht = () => L.pruefliste().slice(0, -1).every(p => p.ok);
</script>

<template>
  <MappenBlatt :gemacht="gemacht()" :mit-code="V.mitCode">
  <h4>Aufbau</h4>
  <p v-if="!gebaut().length">Keine</p>
  <div class="paar">
    <div v-for="a in gebaut()" :key="a">
      <p><b>{{ TEXTE.aufgabe[a][0] }}</b>{{ S.bau[a].ok ? '' : ' (nicht gelöst)' }}</p>
      <Stromkreisplan :aufgabe="a" :kabel="S.bau[a].kabel" />
    </div>
  </div>

  <template v-if="V.mitCode">
    <h4>Beobachtungen</h4>
    <table>
      <thead><tr><th>Probe</th><th>Vermutung</th><th>Lampe</th><th>Beobachtung</th></tr></thead>
      <tbody>
        <tr v-for="p in proben()" :key="p.name"><td>{{ p.name }}</td><td>{{ p.vermutung }}</td><td>{{ p.lampe }}</td><td>{{ p.urteil }}</td></tr>
      </tbody>
    </table>
  </template>

  <h4 v-if="tabellen().length">Beobachtungen</h4>
  <div v-if="tabellen().length" class="paar">
    <table v-for="a in tabellen()" :key="a">
      <thead><tr><th>{{ TEXTE.aufgabe[a][0] }}: S1</th><th>S2</th><th>Lampe</th></tr></thead>
      <tbody>
        <tr v-for="([s1, s2], i) in STELLUNGEN" :key="i"><td>{{ stellungsname(a, s1) }}</td><td>{{ stellungsname(a, s2) }}</td><td>{{ S.tab[a][i] || '–' }}</td></tr>
      </tbody>
    </table>
  </div>

  <h4>{{ t(['Meine Antworten', 'Meine Antworten']) }}</h4>
  <p v-for="a in antworten()" :key="a.id">{{ a.frage }} <b>{{ a.antwort }}</b>{{ a.falsch ? ' (noch nicht richtig)' : '' }}</p>

  </MappenBlatt>
</template>
