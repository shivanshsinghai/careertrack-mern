import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // A regular file cannot contain a directory with environment files.
  envDir: fileURLToPath(new URL('./package.json/isolated', import.meta.url)),
  test: {
    environment: 'jsdom',
    globals: false,
    isolate: true,
  },
});
