import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/deepcode/' : '/',
  resolve: { dedupe: ['react', 'react-dom'] },
  optimizeDeps: { exclude: ['pyodide'] },
});
