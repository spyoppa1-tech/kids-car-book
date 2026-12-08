import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site under /kids-car-book/
export default defineConfig({
  base: '/kids-car-book/',
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
