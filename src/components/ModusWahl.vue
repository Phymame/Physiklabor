<script setup>
// Wechsel zwischen Simulation und echtem Versuch. Beides hat eine eigene Adresse, die Lehrkraft kann sie weitergeben.
defineProps({
  versuch: { type: Object, required: true },
  echt: { type: Boolean, default: false },
});
</script>

<template>
  <nav class="modus" aria-label="Art des Versuchs">
    <a id="modusSimulation" :href="'#' + versuch.id" :aria-current="echt ? undefined : 'page'">Simulation</a>
    <a id="modusEcht" :href="`#${versuch.id}/real`" :aria-current="echt ? 'page' : undefined">Echter Versuch</a>
  </nav>
</template>
