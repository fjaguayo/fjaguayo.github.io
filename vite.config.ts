import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Repo de usuario (fjaguayo.github.io): se sirve desde la raíz.
// Dos páginas: la ciudad (index.html) y el panel para editar contenidos (admin/index.html -> /admin/).
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        admin: 'admin/index.html',
      },
    },
  },
})
