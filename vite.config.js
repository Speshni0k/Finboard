import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base matches the GitHub Pages repo path: https://speshni0k.github.io/Finboard/
export default defineConfig({
  plugins: [react()],
  base: '/Finboard/',
})
