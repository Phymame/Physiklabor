<script setup>
import { inject } from 'vue';
import Meldung from '../../components/Meldung.vue';
import RechnenTeil from './RechnenTeil.vue';
import MesswertTabelle from './MesswertTabelle.vue';
import ZeichnenTeil from './ZeichnenTeil.vue';

const L = inject('labor');
</script>

<template>
  <Meldung v-if="L.teile.messen && L.guteWerte().length < 2" art="fehler" :text="L.t(L.TEXTE.werteFehlen)" />
  <template v-else>
    <ZeichnenTeil v-if="L.zeichnetGerade()" />
    <template v-else>
      <RechnenTeil />
      <template v-if="L.teile.messen"><h3>Deine Messwerte</h3><MesswertTabelle fest :alles="L.gerechnet()" /></template>
    </template>
  </template>
</template>
