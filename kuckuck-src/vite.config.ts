import { defineConfig } from 'vitest/config'
export default defineConfig({ base: './', build: { outDir: '../kuckuck', emptyOutDir: true, modulePreload: false, assetsInlineLimit: 0 }, test: { include: ['tests/*.test.ts'] } })
