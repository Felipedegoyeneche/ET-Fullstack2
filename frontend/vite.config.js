import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Puerto fijo: el CORS del backend permite http://localhost:5173.
  // strictPort evita que Vite cambie a 5174 silenciosamente (lo que provocaría errores CORS).
  server: { port: 5173, strictPort: true },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/tests/setup.js',
  },
});
