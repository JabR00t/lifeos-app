import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' : le site construit fonctionne depuis n'importe quel dossier (GitHub Pages compris).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
})
