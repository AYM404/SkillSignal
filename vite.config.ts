import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  assetsInclude: ['**/*.traineddata.gz'],
  publicDir: false,
  build: { target: 'es2022' },
  base: './',
  plugins: [react()],
})
