import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  publicDir: 'static',
  build: { target: 'es2020', assetsInlineLimit: 2048 },
})
