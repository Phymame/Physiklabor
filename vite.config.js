import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  base: './', // läuft auch in einem Unterordner des Webservers
  plugins: [vue()],
});
