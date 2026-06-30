import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// IMPORTANT: change base to '/your-repo-name/' before deploying to GitHub Pages
export default defineConfig({
  plugins: [react()],
  base: '/',
})
