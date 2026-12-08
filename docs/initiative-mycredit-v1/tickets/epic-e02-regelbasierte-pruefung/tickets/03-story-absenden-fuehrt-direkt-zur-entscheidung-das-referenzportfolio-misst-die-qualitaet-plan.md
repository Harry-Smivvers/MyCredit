---
title: 'Absenden führt direkt zur Entscheidung, das Referenzportfolio misst die Qualität'
type: feature
ticket: '3'
created: '2026-12-07'
status: built
baseline_revision: '5acac61503f81e2b871d20479ecd20af4b4d6cc5'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
followup_review_recommended: false
context:
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/docs/initiative-mycredit-v1/annahmen.md
warnings: [oversized]
deferred:
  - summary: >-
      Verlaufseintrag und Statuswechsel sind zwei Schreibvorgänge; scheitert nur der zweite, bleibt der Antrag ERFASST, obwohl ein Entscheidungsprotokoll gespeichert ist.
    evidence: |-
      src/pruefung/underwriting.ts hängt zuerst an den Verlauf an und schreibt danach die Anträge. Seit 2.3 läuft das beim Absenden; der Fehlerfall aus A-45 deckt nur den ersten Schreibvorgang ab. Das Ticket schließt Änderungen an der Prüflogik aus.
    location: >-
      src/pruefung/underwriting.ts
    severity: medium
---

<intent-contract>

## Intent

**Traces:** E02-REQ-01, E02-REQ-26, E02-REQ-27, E02-REQ-28, OQ-4, OKR-1, OKR-3, OKR-4, INV-1

**Problem:** Die Prüfung läuft nur in Tests; ein abgesendeter Antrag bleibt „Erfasst“. Es gibt kein Referenzportfolio und keine Messung der Entscheidungsqualität.

**Approach:** Die App startet die Prüfung direkt nach dem Speichern. Ein Referenzportfolio als Spec-Datei mit erwarteter Entscheidung je Antrag und ein Lauf darüber weisen OKR-3 und OKR-4 aus; der Release-Test misst OKR-1 bis zur gespeicherten Entscheidung.

## Boundaries & Constraints

**Always:**
- INV-1: Jede Entscheidung speichert Regelwerk-Version, Eingangswerte, Kennzahlen, ausgelöste Regeln und Zeitpunkt.
- Die erwarteten Ergebnisse im Portfolio werden von Hand aus 02 bis 04 und Regelwerk v1 abgeleitet, nie aus Ausgaben des Programms übernommen. Weicht der Lauf ab, wird die Ursache berichtet; weder Mischung noch Erwartung wird passend gemacht.
- Annahmen in `annahmen.md` sind bindend (A-01 bis A-48). Nur fiktive Daten. Nur lokal committen, nie pushen.

**Never:**
- Formularfelder, Validierung und `einreichen()` aus E01-S2 ändern; Prüflogik aus 2.1 und 2.2 (`ko.ts`, `haushalt.ts`, `entscheidung.ts`, Ablauf in `underwriting.ts`), Antrag-Schema, Regelwerk-Datei, Demo-Profile ändern.
- Ergebnis, Gründe oder Rechte-Hinweis dem Kunden anzeigen (3.1). Arbeitsliste (E04). Regelwerk zur Laufzeit ändern (2.4).
- Fachlichen Inhalt bestehender Szenarien ändern.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E02-REQ-01, INV-1 | Absenden in der App | gültiger Antrag, Standardprofil | Status ZUGESAGT, genau ein Verlaufseintrag mit Protokoll; Antragsnummer sichtbar, keine Statuszeile (A-44) | – |
| E02-REQ-01 | ohne Einwilligung | Auskunftei nicht angehakt | ABGELEHNT mit KO-04 | – |
| E02-REQ-01 | Demo-Wahl wirkt | Profil „Mittel“ | MANUELLE_PRUEFUNG | – |
| E02-REQ-01 | zwei Absendungen | nacheinander | jeder Antrag eigene Entscheidung, zwei Einträge | – |
| E02-REQ-01 | Prüfung wirft | Fehler beim Prüfen | Antrag bleibt gespeichert und ERFASST, Nummer und „Erfasst“ sichtbar (A-45) | `console.error`, kein Absturz |
| E02-REQ-26 | OKR-3 | Portfolio-Lauf | 92,0 % (46 von 50), Ziel ≥ 90 % | Exit ≠ 0 unter 90 % |
| E02-REQ-27 | OKR-4 | Portfolio-Lauf | 100 % (50 von 50); je Fall erwartet, erhalten, Regeln | Exit ≠ 0 unter 100 %, Abweichung benannt |
| E02-REQ-27 | Abdeckung | Portfolio | jede Regel KO-01…04, HH-01, EN-01…06 mindestens einmal ausgelöst | Exit ≠ 0, fehlende Regel benannt |
| E02-REQ-28 | OKR-1 | Release-Test, 20 Absendungen | gibt P95 bis zur gespeicherten Entscheidung aus, ≤ 3000 ms | rot darüber |

</intent-contract>

## Code Map

- `src/antrag/formular.ts` -- `FormularOptionen` (nur `jetzt`); Submit-Handler ruft `einreichen()` dann `zeigeBestaetigung()`; `bestaetigungHtml` zeigt Status. Hier nur: optionaler Rückruf und Statuszeile. `zeigeBestaetigung` reicht `opt` an das nächste Formular weiter
- `src/demo/app.ts` -- `starteApp(dokument, speicher, opt)` ruft `zeigeAntragsformular` zweimal (Start, nach Zurücksetzen): beide brauchen den Rückruf
- `src/pruefung/underwriting.ts` -- `fuehreUnderwritingDurch(antragsnummer, { speicher, auskunftei, jetzt })`; importiert aus `formular.ts` (deshalb Rückruf statt Gegenimport). Nur Kopfkommentar aktualisieren
- `src/auskunftei/auskunftei.ts` -- `createAuskunftei(speicher)`, `speichereWahl`, `Auskunftei`-Schnittstelle (im Lauf durch feste Auskunft je Fall ersetzen)
- `src/pruefung/verlauf.ts` -- `leseVerlauf(speicher, nr)`
- `tests/release/okr1.spec.ts` -- misst Klick bis Antragsnummer (E01-REQ-18, bleibt); 20 Absendungen, localStorage `mycredit.antraege`, `mycredit.verlauf`
- `specs/steps/demo.steps.ts` -- App-Hülle in happy-dom (`ladeSeite`, `trageEin`, `waehle`, `ANGABEN`, Uhr 2026-12-07T10:15+01:00); wiederverwenden. Fenster schließt der After-Hook
- `specs/features/01-antrag-erfassen.feature` -- erwartet ERFASST beim Formular ohne App: bleibt so
- `specs/beispiele/antrag-beispiel.json` -- Muster eines Antrags
- `scripts/gherkin-lauf.ts` -- Muster für tsx-Skripte; rot auch bei unbenutzter Schritt-Definition
- `.github/workflows/pages.yml`, `package.json`, `README.md`

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/04-entscheidung.feature` -- neue `Regel: E02-REQ-01 – Das Absenden löst die Prüfung aus` mit Szenarien: Absenden mit Einwilligung (ZUGESAGT, ein Verlaufseintrag mit Version, Eingangswerten, Regeln, Zeitpunkt) und ohne (ABGELEHNT, KO-04). Als eigener lokaler Commit (nur diese Datei) vor jedem Code, Meldung `spec(e02-s3): …`, Ende `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; danach nichts weiter committen, nie pushen
- [x] `src/antrag/formular.ts` -- `FormularOptionen.nachEinreichen?: (antragsnummer: string) => void`; nach dem Speichern in try/catch aufrufen, Antrag neu lesen, Bestätigung damit zeigen; Statuszeile nur bei Status ERFASST (A-44, A-45)
- [x] `src/demo/app.ts` -- Rückruf mit `fuehreUnderwritingDurch`, `createAuskunftei(speicher)` und `opt.jetzt` an beide Formular-Aufrufe -- E02-REQ-01
- [x] `specs/steps/demo.steps.ts` (oder neue Datei) -- Schritte zu den neuen Szenarien über die echte App
- [x] `specs/referenzportfolio/referenzportfolio-v1.json` -- 50 fiktive Anträge nach Design Notes -- OQ-4
- [x] `scripts/portfolio.ts` (Lauf als Funktion), `scripts/portfolio-lauf.ts` (Ausgabe, Exit-Code), `package.json` Skript `portfolio` -- E02-REQ-26, -27
- [x] `tests/referenzportfolio.test.ts` -- Datei gültig, Mischung wie in Design Notes, Abdeckung, OKR-3 ≥ 90, OKR-4 = 100; Negativfälle: falsche Erwartung, falsche Regelmenge, fehlende Regel machen den Lauf rot
- [x] `tests/` (z. B. `tests/absenden.test.ts`) -- Matrix-Zeilen zu E02-REQ-01
- [x] `tests/release/okr1.spec.ts` -- zusätzlich je Absendung Klick bis gespeicherte Entscheidung (Status ≠ ERFASST und Verlaufseintrag zur Nummer, per `page.waitForFunction`), eigene Zeile „OKR-1 P95 (gespeicherte Entscheidung): … ms“, Grenze 3000 ms; Messung bis Antragsnummer bleibt
- [x] `.github/workflows/pages.yml` -- Schritt `npm run portfolio` nach `npm test`
- [x] `README.md`, `docs/initiative-mycredit-v1/invarianten-szenarien.md` (Zeile INV-1), `specs`-Aufbau -- neuer Stand
- [x] `docs/initiative-mycredit-v1/annahmen.md` -- A-42 bis A-48 liegen vor (vom Planer); neue Entscheidungen ab A-49 ergänzen

**Acceptance Criteria:**
- E02-REQ-01: WHEN ein Kunde in der App einen gültigen Antrag absendet, the system shall ihn ohne Zutun eines Sachbearbeiters mit Status ZUGESAGT, ABGELEHNT oder MANUELLE_PRUEFUNG und Protokoll speichern.
- E02-REQ-26: WHEN `npm run portfolio` endet, the system shall den Anteil ohne Sachbearbeiter entschiedener Anträge ausgeben (OKR-3).
- E02-REQ-27: WHEN `npm run portfolio` endet, the system shall den Anteil erwarteter Entscheidungen und je Fall die ausgelösten Regeln ausgeben (OKR-4).
- E02-REQ-28: WHEN `npm run test:release` läuft, the system shall die P95-Zeit vom Absenden bis zur gespeicherten Entscheidung ausgeben (OKR-1).

## Implementation Notes

- Spec-Commit `e73f52c` (nur `04-entscheidung.feature`); Code und Dokumente liegen uncommittet im Arbeitsbaum.
- Prüfraten der Portfolio-Erwartungen mit einem eigenen Rechner nach der Formel aus 03 ermittelt (an den drei Beispielraten abgeglichen), ohne Projektcode; der erste Portfolio-Lauf traf 50 von 50.
- Neue Annahme A-49 (Umfang der Protokollprüfung im Lauf).
- Offen: Die Verify-Prüfung auf GitHub Pages ist wegen A-01/A-46 nur lokal über den Release-Test gegen den gebauten Stand belegt.
- Restrisiko (Prüflogik nicht geändert): `fuehreUnderwritingDurch` schreibt zuerst den Verlauf, dann den Status. Scheitert nur das zweite Schreiben, bleibt der Antrag ERFASST, hat aber schon ein Protokoll.
- Verifiziert: `npm test` (321 Vitest, Gherkin 87 Szenarien passed, 37 undefined), `npm run portfolio` (92,0 % / 100 %), `npm run build`, `npm run test:release` (P95 61 ms / 75 ms).

## Plan Change Log

## Review Triage Log

### 2026-12-07 — Review pass
- verdicts: 4 findings — high 0, medium 1, low 3, false 0, maybe-false 0
- findings:
  - `[low]` `[patch]` `eingangswerte.antragstag` wird im Portfolio-Lauf nur auf Vorhandensein geprüft, entgegen A-49 — Vergleich mit dem Datum des Stichtags und Negativfall in `tests/referenzportfolio.test.ts` ergänzt.
  - `[low]` `[reject]` Ergebnis des Portfolio-Laufs hängt ab UTC+12 von der Zeitzone ab (RP-31 wäre dann 18) — real, aber im Alltag (Deutschland, CI in UTC) nicht erreichbar; die Abhilfe wäre eine zusätzliche Zeitzonen-Behandlung.
  - `[medium]` `[defer]` Scheitert nur der zweite Schreibvorgang der Prüfung, bleibt der Antrag „Erfasst“ trotz gespeichertem Protokoll — real, stammt aus 2.1; das Ticket schließt Änderungen an der Prüflogik aus.
  - `[low]` `[patch]` Rundung in der Herleitung von RP-13 uneinheitlich — „20,79 %“ statt „20,78 %“.

## Design Notes

**Portfolio-Datei:** `{ "version": 1, "stichtag": "2026-12-07T12:00:00Z", "faelle": [{ "id": "RP-01", "gruppe", "beschreibung", "daten": {antragsteller, haushalt, kreditwunsch, einwilligungen}, "auskunft": {score, merkmale}, "erwartet": {entscheidung, regeln}, "herleitung" }] }`. `herleitung`: kurz von Hand gerechnet (frei, Prüfrate, Quote, Score bzw. KO-Grund). Namen offensichtlich erfunden. Antworten der Auskunftei stehen je Fall fest, unabhängig von den Demo-Profilen.

**Mischung (50 Fälle, A-42):**

| Erwartung | Anzahl | Inhalt |
|---|---|---|
| ZUGESAGT EN-01 | 26 | übliche Haushalte (1–5 Personen, verschiedene Beträge, Laufzeiten, Zwecke, Beschäftigungsarten); darunter die Grenzen: genau 18 Jahre, Score 600, Quote knapp unter oder genau 60 %, nur weiches Merkmal |
| MANUELLE_PRUEFUNG EN-02 | 2 | Score 599; Score 450 |
| MANUELLE_PRUEFUNG EN-03 | 2 | Quote knapp über 60 %; Quote knapp bis genau 80 % |
| ABGELEHNT KO | 10 | KO-01 ×2 (eins: einen Tag vor 18), KO-02 ×2, KO-03 ×3 (verschiedene harte Merkmale), KO-04 ×2, mehrere KO zugleich ×1 |
| ABGELEHNT HH-01 | 3 | frei genau 0 €; negativ; HH-01 mit EN-06 |
| ABGELEHNT EN | 7 | EN-04 ×2, EN-05 ×2 (eins knapp über 80 %), EN-06 ×2 (eins Score 449), EN-05 mit EN-06 ×1 |

**Zählung (A-43):** Jeder Fall läuft über `einreichen()` und `fuehreUnderwritingDurch` in einem eigenen flüchtigen Speicher, Uhr = Stichtag. OKR-3 = erhaltene Entscheidung ZUGESAGT oder ABGELEHNT / alle. Ein Fall zählt für OKR-4 nur, wenn Entscheidung und Regelmenge (ohne Reihenfolge) stimmen, genau ein Protokoll mit allen INV-1-Angaben vorliegt und der Status zur Entscheidung passt. Ein abgewiesener Fall zählt als falsch und nicht als automatisch. Der Lauf gibt zusätzlich die Verteilung nach Entscheidung und Regel aus.

## Verification

**Commands:**
- `npm test` -- expected: Vitest grün; Gherkin ohne failed/ambiguous, neue Szenarien passed
- `npm run portfolio` -- expected: OKR-3 92,0 %, OKR-4 100 %, alle elf Regeln abgedeckt
- `npm run build` -- expected: ohne Typfehler
- `npm run test:release` -- expected: beide P95-Zeilen ≤ 3000 ms
- Diff vor dem Commit auf persönliche Daten durchsehen -- expected: nur fiktive Daten

## Auto Run Result

Status: built

**Umgesetzt:** Ein in der App abgesendeter Antrag wird sofort geprüft und mit Protokoll entschieden. Das Referenzportfolio v1 (50 erfundene Anträge, A-42) liegt als Spec-Datei vor; `npm run portfolio` weist OKR-3 und OKR-4 aus, der Release-Test zusätzlich OKR-1 bis zur gespeicherten Entscheidung.

**Geänderte Dateien:**
- `specs/features/04-entscheidung.feature` – Szenarien zu E02-REQ-01 (eigener Commit `e73f52c`)
- `src/antrag/formular.ts`, `src/demo/app.ts` – Rückruf nach dem Speichern startet die Prüfung; Bestätigung ohne Status, sobald entschieden
- `src/pruefung/underwriting.ts` – nur Kopfkommentar
- `specs/referenzportfolio/referenzportfolio-v1.json` – neu: Referenzportfolio
- `scripts/portfolio.ts`, `scripts/portfolio-lauf.ts`, `package.json` – neu: Portfolio-Lauf
- `specs/steps/demo.steps.ts`, `tests/absenden.test.ts`, `tests/referenzportfolio.test.ts` – Gherkin-Schritte und Tests
- `tests/release/okr1.spec.ts`, `playwright.config.ts`, `.github/workflows/pages.yml` – OKR-1-Messung, Portfolio-Schritt
- `README.md`, `invarianten-szenarien.md`, `annahmen.md` (A-42 bis A-49)

**Review (quick):** 4 Funde, 2 Patches (beide low), 1 zurückgestellt (medium), 1 verworfen (low, Zeitzone ab UTC+12; im Alltag nicht erreichbar). Folge-Review empfohlen: nein.

**Prüfungen (nach den Patches):**
- `npm test` – Vitest 322/322; Gherkin 124 Szenarien, 87 passed, 37 undefined, 0 failed/ambiguous
- `npm run portfolio` – OKR-3 92,0 % (46/50), OKR-4 100 % (50/50), alle elf Regeln ausgelöst
- `npm run build` – ohne Typfehler
- `npm run test:release` – bestanden; OKR-1 P95 72 ms bis zur gespeicherten Entscheidung, 60 ms bis zur Antragsnummer
- Suche im Diff nach persönlichen Daten und lokalen Pfaden: keine Treffer

**Restrisiken:**
- Ticket-Risiko high, Ticket hitl: Die Mischung des Portfolios (A-42) ist eine Annahme; OKR-3 ist keine Prognose für echte Anträge.
- Die Erwartungen sind von Hand aus der Spezifikation hergeleitet und maschinell gegengerechnet, aber nicht fachlich unabhängig geprüft.
- Verify auf GitHub Pages nicht ausgeführt (A-01, A-46).
- Der Kunde sieht bis 3.1 nur die Antragsnummer; das Ergebnis steht in der Sicht Sachbearbeiter.
