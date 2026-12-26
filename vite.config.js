import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/deepcode/' : '/',
  optimizeDeps: { exclude: ['pyodide'] },
});
