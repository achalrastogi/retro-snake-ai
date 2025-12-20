import { defineConfig } from 'vite'

export default defineConfig({
  base: '/retro-snake-ai/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild'
  },
  server: {
    port: 5173,
    open: true
  }
})