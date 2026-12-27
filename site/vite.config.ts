import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
  // relative links, so the site works from /rv-there-yet-companion/ and from any other folder
  base: './',
  plugins: [svelte()],
  // the 3D viewer is one big file, fetched only when an item is opened
  build: { chunkSizeWarningLimit: 700 },
});
