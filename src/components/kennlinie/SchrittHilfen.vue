<script setup>
import { computed, inject } from 'vue';
import { TEXTE_KENNLINIE as TEXTE } from '../../core/index.js';
import HilfeListe from '../HilfeListe.vue';

const L = inject('labor');
const alle = TEXTE.hilfen[L.S.schritt];
const offen = computed(() => L.S.hilfen[L.S.schritt] || 0);
</script>

<template>
  <HilfeListe :hilfen="alle.slice(0, offen).map(L.t)" :knopf="offen < alle.length ? `Hilfe ${offen + 1} von ${alle.length} zeigen` : ''" @mehr="L.oeffneHilfe()" />
</template>
