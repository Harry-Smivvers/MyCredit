import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative Pfade, damit die Seiten unter jeder GitHub-Pages-URL (/<repo>/) laden.
  base: './',
  build: {
    outDir: 'dist',
    // Quellen sind die *-dev.html; scripts/baue-seiten.ts erzeugt daraus die veröffentlichten Seiten.
    rollupOptions: { input: ['index-dev.html', 'anleitung-dev.html', 'entstehung-dev.html'] },
  },
  server: { open: '/index-dev.html' },
  plugins: [
    {
      // Im Entwicklungsserver führen die Verweise auf die Quellseiten statt auf die gebauten.
      name: 'verweise-auf-dev-seiten',
      apply: 'serve',
      transformIndexHtml: (html, { path }) =>
        path.endsWith('-dev.html')
          ? html.replace(/href="\.\/(index|anleitung|entstehung)\.html"/g, 'href="./$1-dev.html"')
          : html,
    },
  ],
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
