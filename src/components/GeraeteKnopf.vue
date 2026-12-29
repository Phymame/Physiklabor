<script setup>
// Knopf unter dem Tisch. Drei Arten, die sich auch ohne Farbe unterscheiden:
// Material holen (Plus oder Haken), ein Gerät bedienen (Kippschalter) und einfache Aktionen.
import Icon from './Icon.vue';

defineProps({ knopf: { type: Object, required: true } });
</script>

<template>
  <span v-if="knopf.art === 'material'" class="geraet">
    <button :id="knopf.id" type="button" class="material-knopf" :aria-pressed="knopf.da" @click="knopf.tun()"><Icon :name="knopf.da ? 'haken' : 'plus'" :groesse="16" />{{ knopf.text }}</button>
    <GeraeteKnopf v-if="knopf.bedienung" :knopf="knopf.bedienung" />
  </span>
  <button v-else-if="knopf.art === 'kipp'" :id="knopf.id" type="button" class="kipp" @click="knopf.tun()">
    <span :class="{ nurlesen: knopf.amGeraet }">{{ knopf.name }}: </span><i :class="{ rechts: knopf.rechts, an: knopf.an }" aria-hidden="true"></i>{{ knopf.stellung }}
  </button>
  <button v-else :id="knopf.id" type="button" :disabled="knopf.aus" @click="knopf.tun()">{{ knopf.text }}</button>
</template>
