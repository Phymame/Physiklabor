<script setup>
// Fragt beim Öffnen der App nach dem Niveau. Ohne Wahl geht es nicht weiter.
import { onMounted, ref } from 'vue';
import NiveauWahl from './NiveauWahl.vue';

const emit = defineEmits(['fertig']);
const dialog = ref(null);
const wahl = ref(0);
const oeffne = () => { if (!dialog.value?.open) dialog.value?.showModal(); };
onMounted(oeffne);
</script>

<template>
  <!-- Manche Browser schließen bei wiederholtem Escape trotzdem, dann geht der Dialog wieder auf. -->
  <dialog id="niveauDialog" ref="dialog" aria-labelledby="niveauTitel" @cancel.prevent @close="oeffne">
    <form @submit.prevent="wahl && emit('fertig', wahl)">
      <h2 id="niveauTitel" tabindex="-1" autofocus>Auf welchem Niveau arbeitest du?</h2>
      <p>Das Niveau gilt für alle Versuche. Im Versuch kannst du es am Zahnrad ändern.</p>
      <NiveauWahl :niveau="wahl" @waehle="wahl = $event" />
      <button id="niveauFertig" type="submit" class="haupt" :disabled="!wahl">Los geht’s</button>
    </form>
  </dialog>
</template>
