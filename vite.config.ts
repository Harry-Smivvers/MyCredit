import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative Pfade, damit dist/ unter jeder GitHub-Pages-URL (/<repo>/) lädt.
  base: './',
  build: {
    outDir: 'dist',
    // Drei Seiten: Die App, die Anleitung und die Entstehung.
    rollupOptions: { input: ['index.html', 'anleitung.html', 'entstehung.html'] },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
