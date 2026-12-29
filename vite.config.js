import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const leer = fileURLToPath(new URL('./src/lib/nachweis/leer.js', import.meta.url));

export default defineConfig({
  base: './', // läuft auch in einem Unterordner des Webservers
  plugins: [vue()],
  resolve: { alias: { html2canvas: leer, canvg: leer, dompurify: leer } }, // jsPDF lädt sie nur für Funktionen, die wir nicht nutzen
});
