<script setup>
// Zahnrad in der App Bar. Die Einstellungen klappen direkt darunter auf.
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import Icon from './Icon.vue';

const props = defineProps({ offen: { type: Boolean, default: false } });
const emit = defineEmits(['schalte']);
const huelle = ref(null);
const knopf = ref(null);
const titel = ref(null);

watch(() => props.offen, async offen => {
  await nextTick();
  if (offen) titel.value?.focus({ preventScroll: true });
});
function schliesse() {
  if (!props.offen) return;
  emit('schalte');
  knopf.value.focus({ preventScroll: true });
}
// Ein Tipp daneben schließt die Karte, der Fokus geht dorthin, wo getippt wurde.
const beiTipp = e => { if (props.offen && !huelle.value.contains(e.target)) emit('schalte'); };
onMounted(() => document.addEventListener('pointerdown', beiTipp, true));
onUnmounted(() => document.removeEventListener('pointerdown', beiTipp, true));
</script>

<template>
  <div ref="huelle" class="zahnrad" @keydown.esc="schliesse">
    <button id="einstellungen" ref="knopf" type="button" class="icon" aria-label="Einstellungen" title="Einstellungen" :aria-expanded="offen" @click="emit('schalte')"><Icon name="zahnrad" /></button>
    <section v-if="offen" id="karte" class="klappkarte" aria-labelledby="kartentitel">
      <header>
        <h2 id="kartentitel" ref="titel" tabindex="-1">Einstellungen</h2>
        <button id="karteZu" type="button" class="icon" aria-label="Schließen" title="Schließen" @click="schliesse"><Icon name="schliessen" /></button>
      </header>
      <slot />
    </section>
  </div>
</template>
