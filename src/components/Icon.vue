<script setup>
// Alle Icons der App: 24 x 24, Strichstärke 2, Farbe des umgebenden Textes. Die Beschriftung steht am Knopf.
defineProps({
  name: { type: String, required: true },
  groesse: { type: Number, default: 20 },
});
</script>

<script>
const PFADE = {
  zurueck: 'M19 12H5M12 19l-7-7 7-7',
  rueckgaengig: 'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11',
  schliessen: 'M18 6L6 18M6 6l12 12',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  haken: 'M20 6L9 17l-5-5',
  weiter: 'M9 6l6 6-6 6',
  ton: 'M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14',
  buch: 'M4 19.5A2.5 2.5 0 016.5 17H20V2H6.5A2.5 2.5 0 004 4.5zM4 19.5A2.5 2.5 0 006.5 22H20v-5',
  hilfe: 'M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0012 2z',
  blick: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  warnung: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  speichern: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  laden: 'M12 15V3M7 8l5-5 5 5M4 21h16',
  drucken: 'M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z',
  aufbau: 'M9 3v5M15 3v5M6 8h12v4a6 6 0 01-12 0zM12 18v4',
  blatt: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 13h8M8 17h6',
  stift: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z',
  lehrkraft: 'M2 4h20v12H2zM8 21l4-5 4 5M7 9h7',
  neu: 'M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8M3 3v5h5',
  zahnrad: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-2.8 1.17V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-2.9-1.08l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00-1.17-2.8H3a2 2 0 010-4h.09a1.65 1.65 0 001.08-2.9l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 002.8-1.17V3a2 2 0 014 0v.09a1.65 1.65 0 002.9 1.08l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 001.17 2.8H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z',
};
</script>

<template>
  <svg :width="groesse" :height="groesse" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">
    <path :d="PFADE[name]" />
  </svg>
</template>
