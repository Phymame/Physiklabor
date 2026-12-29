<script setup>
// Alles, was sich am Versuch einstellen lässt: Schieber mit Plus und Minus oder Auswahl
import { inject } from 'vue';
import { komma } from '../../lib/anzeige.js';

const L = inject('labor');
const { S, t } = L;
const stellen = r => (String(r.schritt).split('.')[1] || '').length;
</script>

<template>
  <div v-for="r in L.regler()" :key="r.id" class="gruppe">
    <template v-if="r.wahl">
      <span :id="'rl-' + r.id" class="beschriftung">{{ t(r.name) }}</span>
      <div class="knoepfe" role="group" :aria-labelledby="'rl-' + r.id">
        <button v-for="[wert, text] in r.wahl" :id="`w-${r.id}-${wert}`" :key="wert" type="button" :aria-pressed="S.e[r.id] === wert" @click="L.stelle(r.id, wert)">{{ t(text) }}</button>
      </div>
    </template>
    <template v-else>
      <label :for="'g-' + r.id" class="beschriftung">{{ t(r.name) }}: <b>{{ komma(S.e[r.id], stellen(r)).replace('-', '−') }}{{ r.einheit === '°' ? '' : ' ' }}{{ r.einheit }}</b></label>
      <div class="regler">
        <button :id="'gm-' + r.id" type="button" :aria-label="t(r.name) + ' kleiner'" @click="L.stelle(r.id, S.e[r.id] - r.schritt)">−</button>
        <input :id="'g-' + r.id" type="range" :min="r.min" :max="r.max" :step="r.schritt" :value="S.e[r.id]" @input="L.stelle(r.id, +$event.target.value)">
        <button :id="'gp-' + r.id" type="button" :aria-label="t(r.name) + ' größer'" @click="L.stelle(r.id, S.e[r.id] + r.schritt)">+</button>
      </div>
    </template>
  </div>
</template>
