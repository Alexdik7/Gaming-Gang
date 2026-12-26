import { defineConfig } from 'vitest/config';

// Die App muss unter jedem Unterpfad laufen (z. B. /Gaming-Gang/grauhaven/) – darum base './'.
// Der Produktionsbuild landet in ../grauhaven und wird von GitHub Pages statisch ausgeliefert.
export default defineConfig({
  base: './',
  build: {
    outDir: '../grauhaven',
    emptyOutDir: true,
    target: 'es2020',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1500,
  },
  server: { host: '127.0.0.1', port: 5180, strictPort: false },
  test: { environment: 'node', include: ['tests/**/*.test.ts'], testTimeout: 20000 },
});
