<script setup>
// Zeichnen mit Finger, Stift oder Maus. Gespeichert werden Striche als Zahlenfolgen x, y, x, y …
import { computed, inject, ref } from 'vue';
import { ZEICHENFLAECHE as F } from '../../lib/protokoll/zeichnung.js';
import Icon from '../Icon.vue';
import ZeichnungsBild from './ZeichnungsBild.vue';

const { S } = inject('labor');
const gerade = ref(true);
const strich = ref(null);
const voll = computed(() => S.zeichnung.length >= F.striche);

function ort(e) {
  const r = e.currentTarget.getBoundingClientRect();
  const grenze = (wert, max) => Math.round(Math.max(0, Math.min(max, wert)));
  return [grenze((e.clientX - r.left) / r.width * F.breite, F.breite), grenze((e.clientY - r.top) / r.height * F.hoehe, F.hoehe)];
}
function beginne(e) {
  if (!e.isPrimary || e.button || voll.value) return;
  e.currentTarget.setPointerCapture(e.pointerId);
  strich.value = ort(e);
}
function ziehe(e) {
  if (!strich.value || !e.isPrimary) return;
  const [x, y] = ort(e), s = strich.value;
  if (gerade.value) strich.value = [s[0], s[1], x, y];
  else if (Math.hypot(x - s.at(-2), y - s.at(-1)) >= 3 && s.length < F.zahlen) strich.value = [...s, x, y];
}
function beende() {
  const s = strich.value;
  strich.value = null;
  if (!s) return;
  S.zeichnung.push(s.length > 2 ? s : [...s, s[0] + 1, s[1]]); // ein Tipp ist ein Punkt
}
</script>

<template>
  <div class="zeichnen">
    <div class="knoepfe nichtdrucken">
      <button id="linieGerade" type="button" :aria-pressed="gerade" @click="gerade = true">Gerade Linien</button>
      <button id="linieFrei" type="button" :aria-pressed="!gerade" @click="gerade = false">Freihand</button>
      <button id="strichZurueck" type="button" class="icon" aria-label="Letzten Strich zurücknehmen" title="Letzten Strich zurücknehmen" :disabled="!S.zeichnung.length" @click="S.zeichnung.pop()"><Icon name="rueckgaengig" /></button>
    </div>
    <ZeichnungsBild id="zeichenfeld" class="zeichenfeld" :striche="strich ? [...S.zeichnung, strich] : S.zeichnung" @pointerdown="beginne" @pointermove="ziehe" @pointerup="beende" @pointercancel="strich = null" />
    <p class="klein nichtdrucken">{{ voll ? 'Das Feld ist voll. Nehmt Striche zurück.' : 'Zeichnet mit Finger, Stift oder Maus. Auf Papier geht es auch.' }}</p>
  </div>
</template>
