<script setup>
// Zusammenfassung eines Versuchs für die digitale Mappe. Aus genau diesem Inhalt entsteht das PDF (src/lib/nachweis/pdf.js),
// deshalb nur einfache Bausteine verwenden: h3, h4, p, b, ul.krit, table, svg, img, div.paar, div.merke, div.zusammen.
import { computed, inject } from 'vue';
import { NIVEAU, heute } from '../lib/anzeige.js';
import { MAPPE } from '../lib/nachweis/mappe.js';
import { versuchZu } from '../versuche.js';

defineProps({ mitCode: { type: Boolean, default: false } });
const L = inject('labor');
const { S, V, t } = L;
const { weg, merke } = MAPPE[S.versuch];
const pruefliste = computed(() => L.pruefliste());
const offen = computed(() => pruefliste.value.filter(p => !p.ok).map(p => p.name));
// Der letzte Punkt ist immer das Deuten. Die Durchführung steht nur da, wenn alles davor wirklich gemacht wurde.
const durchgefuehrt = computed(() => pruefliste.value.slice(0, -1).every(p => p.ok));
</script>

<template>
  <h3>{{ V.titel }}</h3>
  <p>{{ [S.kuerzel || 'ohne Kürzel', `Klasse ${versuchZu(S.versuch).klasse}`, heute(), 'Simulation im Physiklabor'].join(' · ') }}</p>
  <h4>Forscherfrage</h4>
  <p>{{ t(V.frage) }}</p>
  <slot name="vermutung" />
  <h4>{{ t(['Durchführung', 'Das habe ich gemacht']) }}</h4>
  <p>{{ durchgefuehrt ? t(weg) : t(['Noch nicht vollständig durchgeführt.', 'Der Versuch ist noch nicht fertig.']) }}</p>
  <slot />
  <h4>{{ t(['Mein Ergebnis', 'Das habe ich gelernt']) }}</h4>
  <p class="text">{{ S.text || '–' }}</p>
  <div v-if="!offen.length" class="merke"><p><b>Merke:</b> {{ t(merke) }}</p></div>
  <p v-else><b>Noch nicht fertig:</b> {{ offen.join(', ') }}</p>
  <div class="zusammen">
    <h4>Für die Lehrkraft</h4>
    <p>Niveau {{ NIVEAU[S.niveau] }}{{ mitCode ? `, Startcode ${S.code}` : '' }}. Die App hat die Schritte geprüft, den eigenen Text nicht.</p>
    <ul class="krit">
      <li v-for="{ name, ok, info } in pruefliste" :key="name" :class="ok ? 'ja' : 'nein'"><b>{{ ok ? 'Erfüllt' : 'Offen' }}</b> {{ name }}: {{ info }}</li>
    </ul>
  </div>
</template>
