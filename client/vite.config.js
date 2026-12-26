import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // L'API n'autorise que cette adresse (CORS) : mieux vaut échouer que changer de port.
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
  test: { environment: 'jsdom', globals: true, setupFiles: './src/setupTests.js' },
});
