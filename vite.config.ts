import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Relative base so the same build works at a domain root and under a
// GitHub Pages project sub-path (e.g. /rematter/). The app uses in-page
// state routing (no URL router), so relative assets are safe.
export default defineConfig({ plugins: [react()], base: './' })
