<script setup>
import { inject } from 'vue';
import Icon from './Icon.vue';

const L = inject('labor');
</script>

<template>
  <nav aria-label="Versuchsschritte">
    <ol id="schritte" :class="{ viele: L.schrittNamen.length > 4 }">
      <li v-for="(name, i) in L.schrittNamen" :key="i" :class="{ fertig: L.schrittFertig(i + 1) }">
        <button :id="'s' + (i + 1)" type="button" :aria-current="L.S.schritt === i + 1 ? 'step' : undefined" @click="L.geheZu(i + 1)">
          <i aria-hidden="true"><Icon v-if="L.schrittFertig(i + 1)" name="haken" :groesse="16" /><template v-else>{{ i + 1 }}</template></i>
          <span>{{ name }}</span><span v-if="L.schrittFertig(i + 1)" class="nurlesen">, erledigt</span>
        </button>
      </li>
    </ol>
  </nav>
</template>
