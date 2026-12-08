---
title: 'Vorläufige Zusage zeigt ein vollständiges Angebot, die Startseite ein repräsentatives Beispiel'
type: feature
ticket: '1'
created: '2026-12-08'
status: built
baseline_revision: '80035c08238e73001ef00f1934f2639eea7fc34c'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/specs/features/06-mitteilung.feature
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E05-REQ-01, E05-REQ-02, E05-REQ-03, E05-REQ-04, E05-REQ-05, E05-REQ-06, E05-REQ-07, E05-REQ-08, INV-11, INV-12, OKR-5

**Problem:** Die Mitteilung zeigt nur „Ihre Konditionen“, ohne Gebührenangabe, Widerrufshinweis und Status; die Startseite hat kein repräsentatives Beispiel.

**Approach:** Den vorhandenen Konditionen-Block zum Angebot erweitern und über dem Antragsformular ein Beispiel aus derselben Berechnung zeigen. Szenarien zuerst.

## Boundaries & Constraints

**Always:** INV-11 (jede Zusage heißt „vorläufige Zusage“), INV-12 (nur feste, versionierte Regeln). Wortlaute, Ort und Werte nach `docs/initiative-mycredit-v1/annahmen.md` A-87 bis A-92. Verweise auf die Demo als eigener Absatz mit Klasse `demo-hinweis`.

**Never:** Antrag-Schema v1, Entscheidung, Protokoll, Verlauf, Zinsstaffel und die Berechnung in `konditionen` ändern. Keine Standardinformationen, Gebühren, Annehmen/Ablehnen/Verfall, keine Funktion zu Vertrag, Legitimation, Auszahlung. Keine persönlichen Daten.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E05-REQ-01..04 | automatische Zusage | 10.000 €, 36 Monate, Score 700 | „Ihr Angebot“: 7,9 %, 8,19 %, 312,90 €, 11.264,40 €, 36 Raten, keine Gebühren, Widerrufshinweis, drei Status „noch offen“ | — |
| E05-REQ-01, -03, -04 | Zusage durch Sachbearbeiter | manuelle Entscheidung | dasselbe Angebot | — |
| E05-REQ-05 | Statusanzeige | Angebot offen | keine Schaltfläche, kein Link, kein Eingabefeld darin; gespeicherter Antrag unverändert | — |
| E05-REQ-06 | Ablehnung, manuelle Prüfung, Rückfrage, Zusage ohne brauchbares Protokoll | Konditionen null | kein Angebot, kein Widerrufshinweis, keine Status | kein Absturz |
| E05-REQ-07 | Sicht Antragsteller beim Antragsformular | Start, auch nach Regelwerk-Änderung | 10.000 €, 36 Monate, 7,9 % p. a., 8,19 %, 312,90 €, 11.264,40 €, keine Gebühren, als Beispiel mit Zwei-Drittel-Zins bezeichnet; nicht in Mitteilung und Sicht Sachbearbeiter | — |
| E05-REQ-08 | Referenzwerte | 10.000/36 bei 5,9/7,9/9,9 %; 1.000/12/5,9; 20.000/48/7,9; 50.000/84/9,9 | 6,06 / 8,19 / 10,36 %; 6,06 / 8,19 / 10,36 % | — |

</frozen-after-approval>

## Code Map

- `specs/features/04-entscheidung.feature` -- Regel „Rate und Gesamtbetrag“ als Vorbild; neue Regel Effektivzins mit den sechs Referenzfällen.
- `specs/features/06-mitteilung.feature` -- Szenarien Konditionen ab Zeile 49, Sachbearbeiter-Zusage um Zeile 187; hier Angebot, kein Angebot, Beispiel ergänzen.
- `specs/steps/pruefung.steps.ts` -- ab Zeile 440 Konditionen-Schritte (`this.konditionen`); Schritt für effektiven Jahreszins ergänzen.
- `specs/steps/mitteilung.steps.ts` -- ab Zeile 289 `pruefeKondition`, „keine Konditionen und keinen Ratenplan“.
- `src/konditionen/konditionen.ts` -- `konditionenZumZins`, `sollzinsZumScore`; nur nutzen, nicht ändern.
- `src/mitteilung/ansicht.ts` -- `konditionenHtml` (Überschrift „Ihre Konditionen“, `data-konditionen`, `data-wert`); wird nur bei `m.konditionen` gerendert. Formatter `euro`, `zweiStellen`, `zinssatz` wiederverwenden.
- `src/antrag/formular.ts` -- `formularHtml`/`zeigeAntragsformular`; Bestätigung und geöffnete Mitteilung ersetzen bzw. verbergen diesen Platz, damit ist A-92 erfüllt.
- `src/regelwerk/regelwerk.ts` -- `DATEI_REGELWERK.sollzins` (A-91: Datei, nicht aktive Version).
- `src/style.css` -- `.demo-hinweis`, `.konditionen`.

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/04-entscheidung.feature`, `06-mitteilung.feature` -- neue Szenarien zuerst, jede Matrixzeile
- [x] `specs/steps/*.ts` -- Schritte dazu; vor dem Code rot sehen
- [x] `src/mitteilung/ansicht.ts` -- „Ihr Angebot“, „Es fallen keine Gebühren an.“, Widerrufshinweis samt Demo-Absatz (A-89), Liste Vertrag/Legitimation/Auszahlung „noch offen“ (A-90)
- [x] `src/antrag/formular.ts` (Darstellung des Beispiels gern in eigener Datei) -- repräsentatives Beispiel mit Demo-Absatz (A-91)
- [x] `src/style.css` -- nur nötige Stile, bei 360 px ohne Querscrollen
- [x] `tests/` -- betroffene Unit-Tests anpassen/ergänzen
- [x] `docs/initiative-mycredit-v1/annahmen.md` -- nur neue Annahmen unten anhängen, falls welche entstehen

**Acceptance Criteria:**
- E05-REQ-08 (OKR-5): MyCredit shall den effektiven Jahreszins der sechs Referenzfälle mit höchstens 0,01 Prozentpunkten Abweichung berechnen.
- INV-11: WHEN das Angebot angezeigt wird, MyCredit shall die Zusage weiter „vorläufige Zusage“ nennen.

## Implementation Notes

- Das Angebot ist der bisherige Konditionen-Block (`angebotHtml` in `src/mitteilung/ansicht.ts`); das Attribut `data-konditionen` bleibt.
- Das Beispiel steht in `src/antrag/beispiel.ts` zwischen Einleitung und Formular und nutzt dieselbe Werteliste wie das Angebot; neue Annahme A-93.
- Die Szenarien zu E05-REQ-06 und -08 waren schon vor dem Code grün (vorhandenes Verhalten); die übrigen neuen waren rot.

## Plan Change Log

## Review Triage Log

- Durchlauf 1 (quick, Sonnet): 0 high, 0 medium, 1 low, 0 false, 0 maybe-false.
  - low, patch: `README.md`, Abschnitt „Demo“, beschrieb weder Angebot noch Beispiel; geprüft und bestätigt, vom Umsetzer ergänzt. Danach volle Prüfung grün.

## Verification

**Commands:**
- `npx tsx node_modules/@cucumber/cucumber/bin/cucumber.js --name "<Szenario>"` -- während der Arbeit
- `npm run typecheck && npm test && npm run portfolio && npm run lesbarkeit && npm run test:release` -- einmal am Ende, alles grün
