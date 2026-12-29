<script setup>
// Zusammenfassung eines Versuchs für die digitale Mappe. Aus genau diesem Inhalt entsteht das PDF (src/lib/nachweis/pdf.js),
// deshalb nur einfache Bausteine verwenden: h3, h4, p, b, ul.krit, table, svg, img, div.paar, div.merke, div.zusammen.
import { computed, inject } from 'vue';
import { NIVEAU, heute } from '../lib/anzeige.js';
import { MAPPE } from '../lib/nachweis/mappe.js';
import { versuchZu } from '../versuche.js';

const props = defineProps({
  echt: { type: Boolean, default: false }, // echter Versuch: Die Gruppe hat mit Geräten gearbeitet
  gemacht: { type: Boolean, required: true }, // Aufbau und Messung oder Beobachtung sind vollständig
  mitCode: { type: Boolean, default: false },
});
const L = inject('labor');
const { S, V, t } = L;
const kennung = S.versuch.replace(/-real$/, '');
const { weg, echt: wegEcht, merke } = MAPPE[kennung];
const pruefliste = computed(() => L.pruefliste());
const offen = computed(() => pruefliste.value.filter(p => !p.ok).map(p => p.name));
const kopf = () => [S.kuerzel || 'ohne Kürzel', `Klasse ${versuchZu(kennung).klasse}`, heute(), props.echt ? 'mit echten Geräten' : 'Simulation im Physiklabor'].join(' · ');
const TEXT = props.echt
  ? { weg: ['Durchführung', 'Das haben wir gemacht'], ergebnis: ['Unser Ergebnis', 'Das haben wir gelernt'], app: 'Die App hat den Aufbau und die Geräte nicht gesehen. Sie prüft nur, ob die Angaben vollständig sind und zusammenpassen. Den eigenen Text prüft sie nicht.' }
  : { weg: ['Durchführung', 'Das habe ich gemacht'], ergebnis: ['Mein Ergebnis', 'Das habe ich gelernt'], app: 'Die App hat die Schritte geprüft, den eigenen Text nicht.' };
</script>

<template>
  <h3>{{ echt ? 'Echter Versuch: ' : '' }}{{ V.titel }}</h3>
  <p>{{ kopf() }}</p>
  <h4>Forscherfrage</h4>
  <p>{{ t(V.frage) }}</p>
  <slot name="vermutung" />
  <h4>{{ t(TEXT.weg) }}</h4>
  <p>{{ gemacht ? t(echt ? wegEcht : weg) : t(['Noch nicht vollständig durchgeführt.', 'Der Versuch ist noch nicht fertig.']) }}</p>
  <slot />
  <h4>{{ t(TEXT.ergebnis) }}</h4>
  <p class="text">{{ S.text || '–' }}</p>
  <div v-if="!offen.length" class="merke"><p><b>Merke:</b> {{ t(merke) }}</p></div>
  <p v-else><b>Noch nicht fertig:</b> {{ offen.join(', ') }}</p>
  <div class="zusammen">
    <h4>Für die Lehrkraft</h4>
    <p>Niveau {{ NIVEAU[S.niveau] }}{{ mitCode ? `, Startcode ${S.code}` : '' }}. {{ TEXT.app }}</p>
    <ul class="krit">
      <li v-for="{ name, ok, info } in pruefliste" :key="name" :class="ok ? 'ja' : 'nein'"><b>{{ ok ? 'Erfüllt' : 'Offen' }}</b> {{ name }}: {{ info }}</li>
    </ul>
  </div>
</template>
