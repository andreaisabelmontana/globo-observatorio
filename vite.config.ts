import { defineConfig } from 'vite';

export default defineConfig({
  base: '/globo-observatorio/',
  build: {
    outDir: 'docs', // GitHub Pages serves this folder
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ['recharts'],
          map: ['d3-geo', 'topojson-client', 'world-atlas/countries-110m.json'],
        },
      },
    },
  },
});
