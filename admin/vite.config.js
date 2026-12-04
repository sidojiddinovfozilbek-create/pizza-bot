import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Vercel'da admin alohida saytda ildizda turadi, Render/kompyuterda esa /admin/ ostida.
  base: process.env.VERCEL ? '/' : '/admin/',
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
