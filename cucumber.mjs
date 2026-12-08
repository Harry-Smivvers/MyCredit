// Konfiguration des Gherkin-Laufs über alle Feature-Dateien (E01-REQ-14).
// Gestartet über scripts/gherkin-lauf.ts (npm run test:gherkin): Szenarien späterer Stories
// erscheinen als "undefined" und machen den Lauf nicht rot; Fehlschlag nur bei roten Schritten.
export default {
  paths: ['specs/features/**/*.feature'],
  import: ['specs/steps/**/*.ts'],
  language: 'de',
  strict: false,
  format: ['progress'],
};
