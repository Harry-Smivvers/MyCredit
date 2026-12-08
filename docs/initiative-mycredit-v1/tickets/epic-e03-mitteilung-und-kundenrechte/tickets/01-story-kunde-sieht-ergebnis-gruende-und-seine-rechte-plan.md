---
title: 'Kunde sieht Ergebnis, Gründe und seine Rechte'
type: feature
ticket: '1'
created: '2026-12-07'
status: built
baseline_revision: '766947ec73e0408b73e41969ddc7aa6c2a3e01ad'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
followup_review_recommended: false
context:
  - MyCredit/specs/features/06-mitteilung.feature
  - MyCredit/specs/features/02-ko-kriterien.feature
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
warnings: [oversized]
deferred:
  - summary: >-
      Ein null-Eintrag in den gespeicherten Anträgen oder im Verlauf lässt die Sicht Sachbearbeiter abstürzen und die Prüfung nach dem Absenden scheitern.
    evidence: |-
      Bestand vor 3.1: `zeigeArbeitsplatz` liest `antragsnummer` ungeprüft, `fuehreUnderwritingDurch` sucht mit `a.antragsnummer`; der Antrag bliebe "Erfasst". Nur bei von außen verändertem Browser-Speicher erreichbar. `src/pruefung/*` durfte 3.1 nicht ändern.
    location: >-
      src/demo/arbeitsplatz.ts, src/pruefung/underwriting.ts, src/pruefung/verlauf.ts
    severity: low
---

<intent-contract>

## Intent

**Traces:** E03-REQ-01, E03-REQ-02, E03-REQ-03, E03-REQ-04, E03-REQ-05, E03-REQ-06, E03-REQ-07, E03-REQ-08, E03-REQ-09, E03-REQ-10, E03-REQ-11, E03-REQ-12, E03-REQ-13, INV-4, INV-5, INV-6, INV-11, OKR-1, OKR-2

**Problem:** Nach dem Absenden sieht der Kunde nur seine Antragsnummer; Ergebnis, Gründe und Rechte bleiben ihm verborgen.

**Approach:** Die Bestätigung wird zur Mitteilung (abgeleitet aus Antrag, Verlauf und Grundtexten), die Sicht Antragsteller listet alle gespeicherten Anträge zum Wiederöffnen; ein Lesbarkeits-Skript und der Release-Test messen OKR-2 und OKR-1.

## Boundaries & Constraints

**Always:**
- INV-4: Der Kunde sieht jeden Grund nur als Grundtext; nirgends in Mitteilung oder Antragsliste eine Regel-ID.
- INV-5: Eine Ablehnung zeigt zu jeder ausgelösten Regel den Grundtext.
- INV-6: Nach automatischer Zusage oder Ablehnung steht der Rechte-Hinweis in der Mitteilung.
- INV-11: Jede Zusage heißt „vorläufige Zusage“.
- Die Antragsnummer bleibt nach dem Absenden sichtbar. Alle gespeicherten Werte werden vor dem Einsetzen in HTML maskiert.
- `annahmen.md` (A-01 bis A-56) ist bindend; neue Annahmen ab A-57. Nur fiktive Daten. Nur lokal committen. Ein Server auf Port 4173 gehört dem Nutzer: nicht beenden.

**Never:**
- Prüflogik, Protokoll, Verlauf (`src/pruefung/*`) und Antrag-Schema v1 ändern.
- Konditionen, Sollzins, Ratenplan (3.2); Schaltfläche „Überprüfung beantragen“, Standpunkt (3.3); Rückfrage, Mitteilung nach manueller Entscheidung, Arbeitsliste (E04); E-Mail; Widerrufshinweis (E05).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E03-REQ-01 | Absenden | gültiger Antrag, entschieden | direkt Mitteilung mit Antragsnummer | – |
| E03-REQ-03, -04, INV-5 | Ablehnung | 17 Jahre und Wohnsitz AT | „Ihr Antrag wurde leider abgelehnt“, beide Grundtexte | – |
| E03-REQ-06, -07, INV-6, -11 | Zusage | ZUGESAGT | Titel „Ihr Kredit wurde vorläufig zugesagt“, Text „vorläufige Zusage“, Rechte-Hinweis, keine Gründe, keine Konditionen | – |
| E03-REQ-08 | Manuell | MANUELLE_PRUEFUNG | „Ihr Antrag wird von einer Mitarbeiterin oder einem Mitarbeiter geprüft“; keine Gründe, kein Rechte-Hinweis | – |
| E03-REQ-09 | Schuldnerberatung | Ablehnung mit HH-01, EN-04, EN-05 oder KO-03 / sonst | Verweis / kein Verweis | – |
| E03-REQ-10 | Auskunft | Ablehnung mit KO-03, EN-04, EN-06 / sonst | simulierte Auskunftei, Score, Negativmerkmale genannt / nicht | – |
| E03-REQ-02 | Wiederöffnen | Seite neu geladen | Liste „Ihre Anträge“ (neueste zuerst); Öffnen zeigt dieselbe Mitteilung | ohne Anträge keine Liste |
| E03-REQ-02 | Formular-Eingaben | halb ausgefüllt, Mitteilung geöffnet, zurück | Eingaben stehen noch da | – |
| E03-REQ-02 | Zurücksetzen | Mitteilung offen, „Demo zurücksetzen“ | Liste und Mitteilung weg, leeres Formular | – |
| E03-REQ-05 | gespeicherte Daten kaputt | unbekannte Regel-ID im Protokoll, Eintrag `null` | Mitteilung ohne diese ID | kein Absturz |
| – | Prüfung gescheitert / kein passendes Protokoll | Status ERFASST (A-45) oder Status ohne Protokoll | „Vielen Dank, Ihr Antrag ist eingegangen“ mit Statuszeile; keine Gründe | kein Absturz |
| E03-REQ-12, -13, OKR-2 | Lesbarkeit | Regelwerk v1 / Testtext unter 50 | Index je Grundtext, alle ≥ 50, Exit 0 / Exit ≠ 0 | auch ohne Grundtexte Exit ≠ 0 |
| E03-REQ-11, OKR-1 | Release-Test | 20 Absendungen | P95 bis Mitteilung ausgegeben, ≤ 3000 ms | rot darüber |

</intent-contract>

## Code Map

- `specs/features/06-mitteilung.feature` -- zuerst anpassen (eigener Commit `spec(e03-s1)`)
- `specs/regelwerk/regelwerk-v1.json`, `src/regelwerk/regelwerk.ts` -- Grundtexte (`regeln`); neuer Block `mitteilung` mit den Regellisten zu REQ-09 und -10; KO-04-Text neu. `tests/regelwerk.test.ts` vergleicht alle Parameter und die Tabelle der Feature-Datei. `versionen.ts` klont die Datei, neue Felder wandern mit
- `src/antrag/formular.ts` -- `bestaetigungHtml`/`zeigeBestaetigung`, `esc`, `leseAntraege`; Rückruf `nachEinreichen` läuft vor der Bestätigung. Klasse `.bestaetigung`, `[data-antragsnummer]`, `[data-status]` (nur ERFASST) werden von Tests und Steps genutzt
- `src/pruefung/verlauf.ts` -- `leseVerlauf`: Protokoll mit `entscheidung`, `ausgeloesteRegeln` (nur lesen)
- `src/schema/antrag.ts` -- `ANTRAG_STATUS` (Titel je Status)
- `src/demo/app.ts` -- `starteApp`: Sicht `[data-sicht="antragsteller"]`, Zurücksetzen, Rollenwechsel
- `src/demo/arbeitsplatz.ts` -- `eingang()` für das Datum wiederverwenden
- `src/style.css` -- `.flaeche`, `.hinweis`, `.hinweis--zusage`, `.knopf-zweit`, `.bestaetigung`
- `specs/steps/demo.steps.ts` -- `ladeSeite`, `trageEin`, `waehle`, `element`, `istSichtbar`, `ANGABEN` (frei 800 €, Prüfrate 322,20 €); `scripts/gherkin-lauf.ts` ist rot bei unbenutzter Definition
- `tests/absenden.test.ts` -- erwartet noch „kein Ergebnis in der Bestätigung“: auf die Mitteilung anpassen
- `tests/release/okr1.spec.ts` -- OKR-1-Messung; `scripts/portfolio.ts` + `portfolio-lauf.ts` als Muster für Skript und Lauf
- `package.json`, `.github/workflows/pages.yml`, `README.md`

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/06-mitteilung.feature` -- „vorläufig“ überall; Szenarien: Titel der vorläufigen Zusage, FA-1 (Rechte-Hinweis nach Zusage, ohne Schaltfläche), Rechte-Hinweis nach Ablehnung ohne Schaltfläche (Schaltfläche als eigenes Szenario für 3.3), Konditionen als eigenes Szenario für 3.2, alle Gründe, Schuldnerberatung ja/nein, Auskunft ja/nein, direkt nach dem Absenden, Wiederöffnen; KO-04-Text -- Spec zuerst
- [x] `specs/regelwerk/regelwerk-v1.json`, `src/regelwerk/regelwerk.ts` -- KO-04 „Ohne Ihre Einwilligung zur Abfrage bei der Auskunftei können wir den Antrag nicht prüfen.“; `mitteilung.schuldnerberatungBei`, `mitteilung.auskunftGenanntBei`
- [x] `src/mitteilung/mitteilung.ts` (neu), `src/mitteilung/ansicht.ts` (neu), `src/html.ts` (neu, `esc`) -- Mitteilung aus Antrag, Verlauf, Grundtexten ableiten und darstellen
- [x] `src/antrag/formular.ts` -- Bestätigung zeigt die Mitteilung
- [x] `src/demo/app.ts`, `src/demo/meine-antraege.ts` (neu), `src/style.css` -- Liste „Ihre Anträge“ und geöffnete Mitteilung
- [x] `scripts/lesbarkeit.ts`, `scripts/lesbarkeit-lauf.ts`, `package.json` (`npm run lesbarkeit`, optional Pfad einer Regelwerk-Datei), `.github/workflows/pages.yml` -- OKR-2
- [x] `tests/release/okr1.spec.ts` -- zusätzlich P95 vom Klick bis zur sichtbaren Überschrift der Mitteilung
- [x] `specs/steps/` -- Schritte zu den neuen Szenarien über die ganze App
- [x] `tests/` -- Unit-Tests zur Matrix (Mitteilung, Liste, Lesbarkeit inkl. Negativtest); `absenden.test.ts`, `regelwerk.test.ts` anpassen
- [x] `README.md`, `invarianten-szenarien.md`, `annahmen.md` (ab A-57) -- Stand nachziehen

**Acceptance Criteria:**
- WHEN `npm test` läuft, the system shall alle Szenarien zu 3.1 in `06-mitteilung.feature` grün melden; offen bleiben nur Szenarien zu 3.2, 3.3 und E04.
- WHEN im Build ein Antrag mit Wohnsitz Österreich abgesendet wird, the system shall sofort Titel, Grundtext KO-02 und Rechte-Hinweis ohne Regel-ID zeigen.
- WHEN `npm run typecheck`, `npm run portfolio`, `npm run lesbarkeit` und `npm run test:release` laufen, the system shall jeweils mit Exit 0 enden.

## Implementation Notes

- Commits: Der Implementierer macht genau einen lokalen Commit, nur mit `specs/features/06-mitteilung.feature` (`spec(e03-s1): …`), vor dem Code. Alles andere bleibt uncommittet; den Story-Commit macht die Hauptsitzung nach dem Review. Nie pushen. Kein eigener Prozess bleibt laufen. Attribution je Commit: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Plan Change Log

## Review Triage Log

### 2026-12-07 — Review pass
- verdicts: 2 findings — high 0, medium 0, low 2, false 0, maybe-false 0
- findings:
  - `[low]` `[patch]` A-57 gibt die OKR-2-Werte missverständlich an — "KO-04 und EN-06 (58,9)" las sich als KO-04 = 58,9, richtig ist 57,4; Werte je Text ausgeschrieben. Der Zusatz des Reviewers, EN-06 sei 58,8, trifft nicht zu: `npm run lesbarkeit` gibt 58,9 aus.
  - `[low]` `[defer]` null-Einträge im Speicher brechen Sicht Sachbearbeiter und Prüfung — im Code bestätigt, Bestand vor 3.1; siehe `deferred`.

## Design Notes

- Automatisch entschieden heißt: Der letzte Verlaufseintrag des Antrags ist `AUTOMATISCHE_ENTSCHEIDUNG` und seine `entscheidung` gleich dem Status. 3.3/E04 hängen weitere Arten an; dann ändert sich nur diese eine Ableitung in `mitteilung.ts`.
- `mitteilung.ts` ist rein (Antrag, Verlaufseinträge, Regelwerk → Datenobjekt), `ansicht.ts` macht HTML; dieselbe Ansicht für Bestätigung und Wiederöffnen. Keine `id`-Attribute darin, weil beide gleichzeitig im DOM sein können.
- Grundtexte kommen aus `DATEI_REGELWERK`; alle Laufzeit-Versionen teilen sie (A-50).
- Rechte-Hinweis (ein Text für Zusage und Ablehnung): „Diese Entscheidung wurde automatisch getroffen. Sie haben das Recht, die Prüfung durch eine Person zu verlangen.“
- Flesch nach Amstad: `180 − Wörter/Sätze − 58,5 × Silben/Wörter`. Silben: Vokalgruppen (äu, eu, au, ei, ai, ey, ay, ie, aa, ee, oo zählen einfach; u nach q nicht), je Ziffer eine Silbe; Bindestrich-Wort = ein Wort; Satzende `.!?`.
- Antwort der Antragsliste: Antragsnummer, Eingang, Kreditbetrag, Status-Titel, Knopf „Mitteilung öffnen“.

## Verification

**Commands:**
- `npm run typecheck` -- expected: Exit 0
- `npm test` -- expected: Vitest grün, Gherkin grün
- `npm run portfolio` -- expected: OKR-3 und OKR-4 unverändert erfüllt
- `npm run lesbarkeit` -- expected: elf Indexwerte ≥ 50, Exit 0
- `npm run test:release` -- expected: drei P95-Werte ≤ 3000 ms (eigener Port 4317)

**Manual checks:**
- Ablehnung mit mehreren Gründen im gebauten Stand im Browser ansehen (Risk high), Desktop und Handybreite.

## Auto Run Result

Status: built

**Umgesetzt:** Die Bestätigung nach dem Absenden ist die Mitteilung mit Ergebnis, Gründen ohne Regel-IDs, Rechte-Hinweis, Auskunft und Schuldnerberatung; „Ihre Anträge“ öffnet sie wieder; Lesbarkeits-Skript (OKR-2) und dritte Messung im Release-Test (OKR-1).

**Dateien:**
- `specs/features/06-mitteilung.feature` — Szenarien zu 3.1 (eigener Commit vor dem Code)
- `specs/regelwerk/regelwerk-v1.json`, `src/regelwerk/regelwerk.ts` — KO-04-Text, Block `mitteilung`
- `src/mitteilung/mitteilung.ts`, `src/mitteilung/ansicht.ts` — Ableitung und Darstellung der Mitteilung
- `src/html.ts` — `esc` ausgelagert; `src/demo/auskunftei-feld.ts`, `regelwerk-feld.ts`, `arbeitsplatz.ts` — Import angepasst, `eingang` exportiert
- `src/antrag/formular.ts` — Bestätigung zeigt die Mitteilung
- `src/demo/app.ts`, `src/demo/meine-antraege.ts`, `src/style.css` — Antragsliste und Wiederöffnen
- `scripts/lesbarkeit.ts`, `scripts/lesbarkeit-lauf.ts`, `package.json`, `.github/workflows/pages.yml` — OKR-2
- `specs/steps/*`, `tests/*` — Schritte, Unit-Tests, Release-Test
- `README.md`, `invarianten-szenarien.md`, `annahmen.md` (A-57 bis A-67) — Stand nachgezogen

**Review (quick):** 1 Patch (low), 1 zurückgestellt (low), keine verworfenen Befunde. Folge-Review nicht empfohlen (`false`): gepatcht high 0, medium 0, low 1.

**Verifikation:** `npm run typecheck` Exit 0; `npm test` 458 Unit-Tests grün, Gherkin 152 Testfälle, 124 bestanden, 28 undefiniert (spätere Stories), keine roten; `npm run portfolio` OKR-3 92,0 %, OKR-4 100 %; `npm run lesbarkeit` 11 Texte, Minimum 57,4; `npm run test:release` P95 bis Mitteilung unter 100 ms. Von Hand: Ablehnung mit zwei Gründen im gebauten Stand bei 390 px angesehen (keine Regel-ID, keine Seitenfehler); der Implementierer zusätzlich bei 1280 und 360 px.

**Restrisiken:**
- Der Rechte-Hinweis steht, bevor sich die Prüfung beantragen lässt (3.3; A-62). Vor einem Release ohne 3.3 klären.
- Die Silbenzählung ist eine Näherung (A-57); die übrigen Texte der Mitteilung werden nicht gemessen (A-58).
- Die Kundentexte sind fachlich und rechtlich nicht geprüft (A-65).
- Der neue Workflow-Schritt lief noch nicht auf GitHub (kein Push).
