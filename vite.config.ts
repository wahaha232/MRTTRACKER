import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { renderStaticPages } from './src/pages/staticPages';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      // 說明頁只在 build 時輸出；npm run dev 看不到，請用 npm run preview
      name: 'static-pages',
      generateBundle() {
        for (const [fileName, source] of Object.entries(renderStaticPages())) {
          this.emitFile({ type: 'asset', fileName, source });
        }
      },
    },
  ],
  base: '/MRTTRACKER/',
  server: {
    port: 5173,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
