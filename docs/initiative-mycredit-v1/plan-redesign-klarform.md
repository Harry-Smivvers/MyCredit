---
title: 'Redesign Grund-CSS und App-Hülle: Richtung „Klarform“'
type: feature
ticket: ''
created: '2026-12-07'
status: built
baseline_revision: '5ae23acae76b214a37c9836d0716dc24bbc49a9d'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Die App-Hülle aus E01-S1 sieht generisch aus. Der Autor hat für MyCredit die Designrichtung B „Klarform“ gewählt (moderne, seriöse Direktbank). Alle späteren Stories bauen auf dem Grund-CSS auf, deshalb muss der Stil jetzt stehen.

**Approach:** Grund-CSS und App-Hülle auf die Klarform-Tokens umstellen. Die Schrift wird lokal mitgeliefert. Gestaltung nach der Skill `frontend-design`.

**Erfolgssignal:** `npm run preview` zeigt bei 360 px und 1280 px die Hülle im Klarform-Stil, mit der Schrift aus `dist/` und ohne Requests an fremde Hosts.

**Decisions (Autor, 2026-12-07):**
- Farben: Graphit `#1F2429` (Text, Kopfzeile), Kobalt `#1F43B8` (Aktion, Marke), Kobalt hell `#E8EDFB` (hervorgehobene Fläche), Nebel `#F1F3F6` (Eingabeflächen), Linie `#D7DCE3`, Zusage `#1E7A4C`, Fokus `#F2B705`.
- Schrift: nur Atkinson Hyperlegible Next (400, 500, 700), lokal über `@fontsource` gebündelt.
- Formen: weiche Flächen statt Linien. Eingaben in Nebel mit 2-px-Unterkante, die im Fokus Kobalt wird. Primärknopf in Kobalt, mindestens 48 px hoch, auf dem Handy volle Breite. Ecken: Eingaben 6 px oben, Knöpfe 8 px, Flächen 12 px.
- Kopfzeile in Graphit mit runder Kobalt-Bildmarke und „MyCredit“; Untertitel „Demo einer fiktiven Bank“.

## Boundaries & Constraints

**Always:**
- Keine Laufzeit-Requests an Dritte; Schriftdateien kommen aus dem Build.
- Bedienelemente mindestens 44 px hoch; Fokus sichtbar; Kontrast für Text mindestens WCAG AA (4,5 : 1).
- Responsiv: bei 360 px und 1280 px kein horizontales Scrollen.
- Checkboxen und Radiobuttons bleiben von Breite und Innenabstand der Eingaben ausgenommen (Review-Fix aus E01-S1).
- `prefers-reduced-motion` wird respektiert.
- Keine persönlichen Daten unter `MyCredit/`; nur lokal committen.

**Never:**
- Antragsformular, Schrittanzeige oder Laufzeit-Knöpfe (E01-S2 `1.2`); Rollen-Umschalter (E01-S3 `1.3`).
- Schriften oder Assets von Google Fonts oder anderen CDNs.
- Änderungen an Schema, Speicher-Schnittstelle oder Gherkin-Lauf.

</frozen-after-approval>

## Code Map

- `src/style.css` -- heutiges Grund-CSS (Mobile first, Breakpoint 48 rem, Klassen `.rahmen`, `.kopf`, `.marke`, `.untertitel`, `.fuss`); wird auf die Tokens umgestellt, Klassennamen bleiben
- `index.html` -- Kopf, `<main id="app">`, Fuß; Kopf bekommt die Bildmarke
- `src/main.ts` -- setzt den Willkommenstext in `#app`; importiert `style.css`; Speicher-Initialisierung bleibt unverändert
- `package.json` -- neue dependency `@fontsource/atkinson-hyperlegible-next`

## Tasks & Acceptance

**Execution:**
- [x] `package.json` -- `@fontsource/atkinson-hyperlegible-next` hinzufügen; in `src/main.ts` nur die Schnitte 400, 500, 700 (latin, latin-ext) importieren -- Schrift lokal
- [x] `src/style.css` -- Tokens als CSS-Variablen; Typo-Skala; Basis für `input`, `select`, `textarea`, `button`, `label`; Klassen `.flaeche` (Kobalt hell, 12 px) und `.hinweis` mit Variante `.hinweis--zusage` (grüner linker Rand, helle Fläche) für spätere Stories; Fokus, `prefers-reduced-motion` -- Klarform-Grundstil
- [x] `index.html` -- Kopfzeile Graphit mit Bildmarke (CSS-Kreis oder Inline-SVG) und Untertitel -- Marke
- [x] `src/main.ts` -- Willkommensbereich: Überschrift, ein Satz, eine `.flaeche` mit kurzem Hinweis, dass der Antrag hier entsteht -- Hülle zeigt den Stil

**Acceptance Criteria:**
- WHEN `npm run build` läuft, the build shall die Schriftdateien unter `dist/assets/` enthalten, und `dist/index.html` und das CSS shall keine Verweise auf fremde Hosts enthalten.
- The Hülle shall bei 360 px und 1280 px ohne horizontales Scrollen in Atkinson Hyperlegible Next erscheinen.
- WHEN ein Bedienelement den Tastaturfokus hat, the system shall einen sichtbaren Fokusrahmen in `#F2B705` zeigen.

## Implementation Notes

- Schrift über `@fontsource/atkinson-hyperlegible-next/{400,500,700}.css` importiert; jede dieser Dateien enthält genau die Subsets latin und latin-ext mit `unicode-range`. Vite legt dazu auch `.woff`-Fallbacks in `dist/assets/` ab (werden von modernen Browsern nicht geladen).
- Unterkante der Eingaben `#6B7685` statt `#9aa4b1` aus dem Beispiel: `#9aa4b1` erreicht auf Nebel nur ca. 2,3 : 1, für Grenzen von Bedienelementen sind 3 : 1 nötig (WCAG 1.4.11).
- Fokus: `outline: 3px solid #F2B705` plus Graphit-Saum (`box-shadow`), weil Gelb auf Weiß allein zu schwach ist.
- Alte Variablennamen (`--farbe-*`) bleiben als Aliase auf die neuen Tokens erhalten.

## Plan Change Log

## Review Triage Log

Pass 1 (quick), 2026-12-07 — high 0, medium 2, low 4, false 0, maybe-false 0.

| # | Fundstelle | Verdict | Route | Evidenz / Aktion |
|---|---|---|---|---|
| 1 | `src/style.css` `label { display: block }` | medium | patch | Bestätigt: trifft auch Labels von Checkboxen und Radios; die Einwilligungen in E01-S2 würden umbrechen. Fix: Labels, die eine Checkbox oder einen Radiobutton enthalten, als Flex-Zeile. |
| 2 | `src/style.css` Checkbox/Radio 20 × 20 px | medium | patch | Bestätigt: keine 44-px-Trefferfläche (Always-Regel). Fix: Das umschließende Label aus #1 bekommt `min-height: var(--bedien-hoehe)`. |
| 3 | `src/style.css` `.hinweis` mit 8-px-Ecken | low | patch | Fläche nach Autor-Entscheidung 12 px. Direkte Korrektur auf `--ecke-flaeche`. |
| 4 | `src/main.ts` Einleitung widerspricht der Fläche | low | patch | „Hier beantragen Sie …“ verspricht eine Funktion, die erst E01-S2 bringt. Direkte Korrektur des Satzes. |
| 5 | `src/style.css` Aliase `--farbe-*` mit anderer Bedeutung | low | patch | Bestätigt: Fläche und Hintergrund sind vertauscht. Niemand nutzt die Namen; direkte Löschung der Aliase. |
| 6 | `index.html` SVG-Farben fest eingetragen | low | patch | Direkte Korrektur: Farben per CSS aus den Tokens. |

## Design Notes

Der Blickfang der Richtung, der Kreditbetrag als großes Eingabefeld, gehört zum Formular in E01-S2. Hier entsteht nur die Basis dafür: `.flaeche` und die Typo-Skala mit einer Stufe für große Beträge (`--schrift-betrag: 2.6rem`, `font-variant-numeric: tabular-nums`). Die Schrift zeigt die Null mit Schrägstrich; das ist so gewollt, damit sich 0 und O gut unterscheiden lassen.

Beispiel-Eingabe:

```css
input:not([type='checkbox']):not([type='radio']), select, textarea {
  background: var(--nebel); border: 1px solid transparent;
  border-bottom: 2px solid #9aa4b1; border-radius: 6px 6px 0 0; min-height: 48px; }
```

## Verification

**Commands:**
- `npm test` -- expected: unverändert grün (Vitest, Gherkin-Lauf)
- `npm run build` -- expected: `.woff2` unter `dist/assets/`; `grep -E "https?://" dist/index.html dist/assets/*.css` ohne Treffer auf fremde Hosts

**Manual checks (if no CLI):**
- Screenshots von `npm run preview` bei 360 px und 1280 px: Klarform-Stil, Schrift geladen, kein horizontales Scrollen, Fokusrahmen per Tab sichtbar.
