import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  build: {
    outDir: 'assets/dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    rolldownOptions: {
      input: 'assets/src/main.js',
      output: {
        format: 'iife',
        entryFileNames: 'app.js',
        assetFileNames: asset => asset.names.some(name => name.endsWith('.css'))
          ? 'app.css' : 'assets/[name]-[hash][extname]'
      }
    }
  }
});
