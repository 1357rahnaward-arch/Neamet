import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // For GitHub Pages project sites, set base to '/<repo-name>/'.
  // You can override at build time with: VITE_BASE=/your-repo/ npm run build
  // Default './' works well with HashRouter on GitHub Pages.
  base: process.env.VITE_BASE || './',
  build: {
    target: 'es2019',
    sourcemap: false,
  },
})
