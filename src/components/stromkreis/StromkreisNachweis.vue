<script setup>
import { inject } from 'vue';
import { Stromkreis, TEXTE_STROMKREIS as TEXTE } from '../../core/index.js';
import { MIT_TABELLE, STELLUNGEN, stellungsname } from '../../lib/stromkreis/konstanten.js';
import { antwortenZu, aufgabenVon, gruppenVon } from '../../lib/stromkreis/stand.js';
import NachweisKopf from '../NachweisKopf.vue';
import Stromkreisplan from './Stromkreisplan.vue';

const L = inject('labor');
const { S, V } = L;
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
  return { id: frage.id, frage: frage.f[0], antwort: antwort?.[1][0] || '–', falsch: !!gewaehlt && gewaehlt !== frage.r };
});
</script>

<template>
  <NachweisKopf :titel="V.titel" :stand="S" :mit-code="V.mitCode" :pruefliste="L.pruefliste()" />

  <h3>Gebaute Schaltungen</h3>
  <p v-if="!gebaut().length">Keine</p>
  <div class="paar">
    <div v-for="a in gebaut()" :key="a">
      <p><b>{{ TEXTE.aufgabe[a][0] }}</b>{{ S.bau[a].ok ? '' : ' (nicht gelöst)' }}</p>
      <Stromkreisplan :aufgabe="a" :kabel="S.bau[a].kabel" />
    </div>
  </div>

  <template v-if="V.mitCode">
    <h3>Leiter und Isolatoren</h3>
    <table>
      <thead><tr><th>Probe</th><th>Vermutung</th><th>Lampe</th><th>Beobachtung</th></tr></thead>
      <tbody>
        <tr v-for="p in proben()" :key="p.name"><td>{{ p.name }}</td><td>{{ p.vermutung }}</td><td>{{ p.lampe }}</td><td>{{ p.urteil }}</td></tr>
      </tbody>
    </table>
  </template>

  <div v-if="tabellen().length" class="paar">
    <table v-for="a in tabellen()" :key="a">
      <thead><tr><th>{{ TEXTE.aufgabe[a][0] }}: S1</th><th>S2</th><th>Lampe</th></tr></thead>
      <tbody>
        <tr v-for="([s1, s2], i) in STELLUNGEN" :key="i"><td>{{ stellungsname(a, s1) }}</td><td>{{ stellungsname(a, s2) }}</td><td>{{ S.tab[a][i] || '–' }}</td></tr>
      </tbody>
    </table>
  </div>

  <h3>Antworten</h3>
  <p v-for="a in antworten()" :key="a.id">{{ a.frage }} <b>{{ a.antwort }}</b>{{ a.falsch ? ' (falsch)' : '' }}</p>

  <h3>Eigener Text (von der Lehrkraft zu lesen)</h3>
  <p class="text">{{ S.text || '–' }}</p>
</template>
