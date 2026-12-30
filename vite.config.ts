import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base path so the app works identically on GitHub Pages subpaths
// (https://<user>.github.io/<repo>/) as well as root domains (Vercel, Netlify).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
