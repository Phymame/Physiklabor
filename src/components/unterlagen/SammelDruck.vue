<script setup>
// Für die Lehrkraft: ganze Sätze leerer Zettel drucken, je Niveau so viele wie gebraucht
import { computed, inject } from 'vue';
import { NIVEAUS } from '../../lib/niveaus.js';
import { HOECHSTENS, ZETTEL, anzahlAus, stapelAus } from '../../lib/unterlagen/druck.js';

const { auswahl, druckeStapel } = inject('unterlagen');
const stapel = computed(() => stapelAus(auswahl));
const uebersicht = computed(() => {
  const zettel = stapel.value.filter(z => z.art !== 'lehrkraft').length;
  const teile = [];
  if (zettel) teile.push(`${zettel} Zettel für die Gruppen`);
  if (auswahl.lehrkraft) teile.push('1 Zettel für die Lehrkraft');
  return teile.length ? `Gedruckt werden ${teile.join(' und ')}. Ein Zettel kann mehrere Seiten haben. Drucke einseitig, sonst landen verschiedene Zettel auf einem Blatt.` : 'Es ist nichts ausgewählt.';
});
function setze(niveau, feld) {
  auswahl.anzahl[niveau] = anzahlAus(feld.value, auswahl.anzahl[niveau]);
  feld.value = auswahl.anzahl[niveau];
}
const aendere = (niveau, um) => { auswahl.anzahl[niveau] = anzahlAus(auswahl.anzahl[niveau] + um); };
</script>

<template>
  <section id="sammeldruck" class="nichtdrucken">
    <h3>Alle Zettel drucken</h3>
    <p>Wie viele vollständige Sätze brauchst du je Niveau? Die Zettel sind leer, auch wenn in der App schon etwas eingetragen ist.</p>
    <ul class="saetze">
      <li v-for="n in NIVEAUS" :key="n.wert">
        <label :for="'saetze-' + n.wert"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path :d="n.form" /></svg>{{ n.name }}</label>
        <span class="zaehler">
          <button :id="'weniger-' + n.wert" type="button" class="icon" :aria-label="`Ein Satz ${n.name} weniger`" :disabled="!auswahl.anzahl[n.wert]" @click="aendere(n.wert, -1)">−</button>
          <input :id="'saetze-' + n.wert" type="number" min="0" :max="HOECHSTENS" inputmode="numeric" :value="auswahl.anzahl[n.wert]" @change="setze(n.wert, $event.target)">
          <button :id="'mehr-' + n.wert" type="button" class="icon" :aria-label="`Ein Satz ${n.name} mehr`" :disabled="auswahl.anzahl[n.wert] >= HOECHSTENS" @click="aendere(n.wert, 1)">+</button>
        </span>
        <label class="bestaetigung"><input :id="'einfach-' + n.wert" v-model="auswahl.einfach[n.wert]" type="checkbox" :aria-label="`${n.name} in einfacher Sprache`">Einfache Sprache</label>
      </li>
    </ul>
    <fieldset>
      <legend>Ein Satz enthält</legend>
      <label v-for="z in ZETTEL" :key="z.id" class="bestaetigung"><input :id="'zettel-' + z.id" v-model="auswahl.zettel[z.id]" type="checkbox">{{ z.name }}</label>
    </fieldset>
    <fieldset>
      <legend>Außerdem</legend>
      <label class="bestaetigung"><input id="zettel-lehrkraft" v-model="auswahl.lehrkraft" type="checkbox">Diese Seite für die Lehrkraft, einmal</label>
    </fieldset>
    <p id="druckuebersicht" role="status">{{ uebersicht }}</p>
    <button id="alleDrucken" type="button" class="haupt" :disabled="!stapel.length" @click="druckeStapel(stapel)">Alle Zettel drucken</button>
  </section>
</template>
