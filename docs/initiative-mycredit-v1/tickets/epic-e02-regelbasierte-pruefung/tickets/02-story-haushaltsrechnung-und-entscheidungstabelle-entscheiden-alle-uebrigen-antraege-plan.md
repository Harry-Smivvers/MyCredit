---
title: 'Haushaltsrechnung und Entscheidungstabelle entscheiden alle übrigen Anträge'
type: feature
ticket: '2'
created: '2026-12-07'
status: built
baseline_revision: 'fe1e7407ad1d0cd89554c0376f7560ef16723bfa'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
followup_review_recommended: false
context:
  - MyCredit/specs/features/03-haushaltsrechnung.feature
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/docs/initiative-mycredit-v1/annahmen.md
warnings: [oversized]
deferred: []
---

<intent-contract>

## Intent

**Traces:** E02-REQ-15, E02-REQ-16, E02-REQ-17, E02-REQ-18, E02-REQ-19, E02-REQ-20, E02-REQ-21, E02-REQ-22, INV-1, INV-5, INV-10

**Problem:** Die Prüfung endet nach den KO-Kriterien; Anträge ohne KO bleiben unentschieden.

**Approach:** Spec zuerst (`@E05`-Markierung), dann Haushaltsrechnung, Prüfrate, Belastungsquote und Entscheidungstabelle EN-01 bis EN-06 nach Regelwerk v1 an den Prüfablauf anschließen; jede Entscheidung wird mit Kennzahlen im Verlauf gespeichert und setzt den Status.

## Boundaries & Constraints

**Always:**
- INV-1: Jede Entscheidung speichert Regelwerk-Version, Eingangswerte, Kennzahlen, ausgelöste Regeln und Zeitpunkt.
- INV-5: Eine Ablehnung speichert alle ausgelösten HH- und EN-Regeln.
- INV-10: HH-01, EN-04, EN-05, EN-06 führen ohne Ausnahme zu ABGELEHNT.
- Schwellen, Pauschale und Prüfzins kommen aus dem übergebenen Regelwerk, nicht aus dem Code.
- Annahmen in `annahmen.md` sind bindend (A-01 bis A-41). Nur fiktive Daten. Nur lokal committen, nie pushen.

**Never:**
- Verhalten von KO-Prüfung und Verlauf aus 2.1 ändern; Antrag-Schema, Speicher-Schnittstelle, Regelwerk-Datei ändern.
- Prüfung beim Absenden, Referenzportfolio (2.3). Regelwerk zur Laufzeit ändern (2.4).
- Sollzins, Angebotsrate, Gesamtbetrag, effektiver Jahreszins (E05, nach A-06 in 3.2). Oberfläche für Ergebnisse (E03, E04).
- Fachlichen Inhalt bestehender Szenarien ändern.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E02-REQ-15 | Pauschale | 1 / 2 / 4 Personen | 900 / 1.200 / 1.800 € | – |
| E02-REQ-16 | frei verfügbar | vier Zeilen aus 03; Beträge mit Cent | 1.000 / 800 / 0 / −200 €; centgenau, keine Float-Reste | – |
| E02-REQ-17 | HH-01 | frei 0 € / −200 €, Score 720 | ABGELEHNT, nur HH-01; Quote null | – |
| E02-REQ-17, INV-5 | HH-01 und Score | frei 0 €, Score 400 | ABGELEHNT, HH-01 und EN-06 | – |
| E02-REQ-18 | Prüfrate | 5.000/24, 10.000/36, 20.000/48 | 230,49 / 322,20 / 506,29 € | – |
| E02-REQ-19 | Quote | frei 1.000, Rate 322,20 | 32,22 % (gerundet 32,2) | – |
| E02-REQ-20 | Tabelle und Grenzen | alle Zeilen aus 04 | erwartete Entscheidung, genau die genannte Regel | – |
| E02-REQ-20 | Grenzen mit krummen Beträgen | Quote genau 60 / 80 %, sowie 1 Cent weniger frei | genau: ≤-Seite; 1 Cent weniger: >-Seite (A-40) | – |
| E02-REQ-20 | Zwischenzone | Quote 70 %, Score 449 / 450 / 599 / 600 | EN-06 / EN-04 / EN-04 / EN-03 | – |
| E02-REQ-21, INV-5 | zwei Gründe | Quote 90 %, Score 400 | ABGELEHNT, EN-05 und EN-06 | – |
| E02-REQ-22, INV-1 | Status und Protokoll | Quote 40 %, Score 700 | Status ZUGESAGT, Eintrag mit Pauschale, frei, Rate, Quote, Score, EN-01 | – |
| E02-REQ-22 | manuell | Quote 40 %, Score 500 | Status MANUELLE_PRUEFUNG, EN-02 | – |
| INV-10 | KO bleibt | 17 Jahre | wie in 2.1, `haushaltsrechnung: null` | – |

</intent-contract>

## Code Map

- `src/pruefung/underwriting.ts` -- `fuehreUnderwritingDurch`; Zweig ohne KO liefert heute `entscheidung: null` und speichert nichts: ersetzen. Protokoll, Verlauf, Statuswechsel für beide Wege gemeinsam nutzen
- `src/pruefung/verlauf.ts` -- `AutomatischeEntscheidung`: `entscheidung` ist `'ABGELEHNT'`, `kennzahlen.haushaltsrechnung` ist `null`: Typen erweitern
- `src/pruefung/ko.ts` -- reine KO-Prüfung; unverändert; ohne KO ist `auskunft` vorhanden (sonst KO-04)
- `src/regelwerk/regelwerk.ts` -- `Regelwerk.haushalt`, `.pruefzinsProzent`, `.entscheidung`, `RegelId` (HH-01, EN-01 bis EN-06 vorhanden)
- `specs/steps/pruefung.steps.ts`, `welt.ts` -- Schritte zu 02 und 04; `pruefe()`, `neuerAntrag()`, `speicherVon()` wiederverwenden. Bestehende Schritte „lautet die Entscheidung“, „die Begründung enthält die Regel(n)“, „enthält die ausgelösten Regeln / den Zeitpunkt / Version“ nicht doppelt definieren
- `specs/beispiele/antrag-beispiel.json` -- frei 1.000 €, Rate 322,20 €
- `tests/pruefung.test.ts` -- Test „ohne KO: keine Entscheidung“ und „weiches Merkmal“ (Ergebnis) an das neue Verhalten anpassen; `tests/auskunftei-feld.test.ts` ruft den Prüfablauf ebenfalls auf
- `scripts/gherkin-lauf.ts` -- rot bei failed, ambiguous oder unbenutzter Schritt-Definition; `undefined` ist erlaubt

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/04-entscheidung.feature` -- Tag `@E05` (eingerückt, direkt über der Zeile `Regel:`) an die Regeln „Der Sollzins richtet sich nach dem Score“ und „Die Konditionen enthalten Rate und Gesamtbetrag zum Angebotszins“; sonst nichts. Als eigener lokaler Commit (nur diese Datei) vor jedem Code, Meldung endet mit der Zeile `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; danach nichts weiter committen und nie pushen -- Markierung zuerst
- [x] `src/pruefung/haushalt.ts` -- reine Funktionen: Pauschale, frei verfügbar, Monatsrate (Annuität, Monatszins = Jahreszins/12, auf Cent), Belastungsquote, `rechneHaushalt` -- E02-REQ-15, -16, -18, -19
- [x] `src/pruefung/entscheidung.ts` -- reine Entscheidungstabelle wie in Design Notes -- E02-REQ-17, -20, -21
- [x] `src/pruefung/underwriting.ts`, `src/pruefung/verlauf.ts` -- KO-frei: rechnen, entscheiden, protokollieren, Status setzen; veraltete Kommentare anpassen -- E02-REQ-22, INV-1
- [x] `specs/steps/pruefung.steps.ts` (oder neue Datei `haushalt.steps.ts`), `specs/steps/welt.ts` -- Schritte für alle Szenarien aus 03, die Entscheidungstabelle, „alle zutreffenden Gründe“ und „Entscheidung speichert alle Eingangswerte“ aus 04. Underwriting-Szenarien laufen über den echten Prüfablauf mit gespeichertem Antrag: Quote bzw. frei verfügbaren Betrag über die Haushaltsangaben herstellen. Die `@E05`-Szenarien bleiben „undefined“
- [x] `tests/haushalt.test.ts` (neu), `tests/pruefung.test.ts` -- alle Matrix-Zeilen
- [x] `README.md`, `docs/initiative-mycredit-v1/invarianten-szenarien.md` -- Stand der Prüfung und der Zeile INV-1
- [x] `docs/initiative-mycredit-v1/annahmen.md` -- A-40 ff. liegen vor (vom Planer); bei neuen Entscheidungen ergänzen

**Acceptance Criteria:**
- WHEN der Gherkin-Lauf endet, the system shall alle Szenarien aus `03-haushaltsrechnung.feature` sowie Entscheidungstabelle, Alle-Gründe, Nachvollziehbarkeit und INV-12 aus `04-entscheidung.feature` als passed melden.
- E02-REQ-22: WHEN die Prüfung eines Antrags endet, the system shall genau einen Verlaufseintrag und den Status ZUGESAGT, ABGELEHNT oder MANUELLE_PRUEFUNG speichern.

## Implementation Notes

- Spec-Commit `34034ee` (`@E05`-Markierung in 04) liegt vor jedem Code.
- Rechnung in `src/pruefung/haushalt.ts`, Tabelle in `src/pruefung/entscheidung.ts`; beide rein, Parameter aus dem übergebenen Regelwerk. Der Prüfablauf entscheidet jetzt jeden Antrag; `UnderwritingErgebnis.entscheidung` ist nie mehr null (löst A-29 ab).
- Gherkin stellt eine Quote über den centgenauen frei verfügbaren Betrag her; die exakten Grenzen mit krummen Beträgen prüft `tests/haushalt.test.ts`.
- Neue Annahmen A-40 und A-41. Notiz an Ticket 2.4 über `tickets.py note` (Schwellen mit Nachkommastellen).

## Plan Change Log

## Review Triage Log

### 2026-12-07 — Review pass
- verdicts: 2 findings — high 0, medium 0, low 2, false 0, maybe-false 0
- findings:
  - `[low]` `[reject]` Nicht endliche Zwischenwerte (Beträge ab etwa 10^307) führen zur Zusage und stehen als null im Protokoll — real: Schema und Formular begrenzen die Haushaltsbeträge nicht, `zuCent` läuft über. Im Alltag nicht erreichbar (rund 300 Ziffern oder manipulierter Speicher), die Abhilfe wäre eine zusätzliche Sicherung.
  - `[low]` `[reject]` Quotenvergleich nur bei ganzzahligen Schwellen exakt — mit Regelwerk v1 (60, 80) nicht auslösbar; editierbare Schwellen kommen erst mit 2.4, dort als Notiz vermerkt. Eine Sicherung jetzt wäre Vorratscode.

## Design Notes

**Entscheidungstabelle** (Vergleich in ganzen Cent, ohne gerundete Quote: `rateCent * 100 > schwelle * freiCent`):

1. Ablehnungsgründe sammeln: `freiCent <= 0` → HH-01, sonst Quote > 80 → EN-05; Score < 450 → EN-06; frei > 0, 60 < Quote ≤ 80 und 450 ≤ Score < 600 → EN-04.
2. Mindestens ein Grund → ABGELEHNT mit allen. Sonst Quote > 60 → MANUELLE_PRUEFUNG EN-03; Score < 600 → MANUELLE_PRUEFUNG EN-02; sonst ZUGESAGT EN-01.

**Kennzahlen:** `haushaltsrechnung: { lebenshaltungspauschale, freiVerfuegbar, monatsrate, belastungsquoteProzent /* null bei frei <= 0 */ }`, Beträge in Euro, Quote ungerundet.

## Verification

**Commands:**
- `npm test` -- expected: Vitest grün; Gherkin ohne failed/ambiguous, Szenarien aus 03 und die nicht mit `@E05` markierten aus 04 passed
- `npm run build` -- expected: ohne Typfehler
- `npm run test:release` -- expected: OKR-1-Test weiter grün
- Diff vor dem Commit auf persönliche Daten durchsehen -- expected: nur fiktive Daten

## Auto Run Result

Status: built

**Umgesetzt:** Anträge ohne KO-Kriterium durchlaufen Haushaltsrechnung, Prüfrate, Belastungsquote und Entscheidungstabelle (HH-01, EN-01 bis EN-06). Jede Prüfung hängt einen Eintrag mit Kennzahlen an den Verlauf an und setzt ZUGESAGT, ABGELEHNT oder MANUELLE_PRUEFUNG. Beim Einreichen läuft die Prüfung erst ab 2.3.

**Geänderte Dateien:**
- `specs/features/04-entscheidung.feature` – `@E05`-Markierung (eigener Commit `34034ee`)
- `src/pruefung/haushalt.ts`, `entscheidung.ts` – neu: Rechnung und Entscheidungstabelle
- `src/pruefung/underwriting.ts`, `verlauf.ts` – Anschluss an Prüfablauf und Protokoll
- `specs/steps/pruefung.steps.ts`, `welt.ts` – Gherkin-Schritte zu 03 und 04
- `tests/haushalt.test.ts` (neu), `tests/pruefung.test.ts` – Matrix-Fälle; Erwartungen an das neue Verhalten
- `README.md`, `invarianten-szenarien.md`, `annahmen.md` (A-40, A-41), Ticket 04 (Notiz)

**Review (quick):** 2 Funde, 0 Patches, 0 zurückgestellt, 2 verworfen (Gründe im Review Triage Log). Folge-Review empfohlen: nein.

**Prüfungen:**
- `npm test` – Vitest 295/295; Gherkin 122 Szenarien, 85 passed, 37 undefined, 0 failed/ambiguous
- Je Feature-Datei: 02 15/15 und 03 15/15 passed; 04 17 passed, die 9 `@E05`-Fälle undefined
- `npm run build` – ohne Typfehler
- `npm run test:release` – bestanden, OKR-1 P95 62 ms
- Suche im Diff nach persönlichen Daten und lokalen Pfaden: keine Treffer

**Restrisiken:**
- Ticket-Risiko high: A-40 (ungerundeter Quotenvergleich) und A-41 fachlich bestätigen.
- Haushaltsbeträge haben keine Obergrenze; absurd große Werte (etwa 300 Ziffern) führen zur Zusage.
- Aus 2.1 unverändert: Verlaufseintrag und Statuswechsel sind zwei Schreibvorgänge; das betrifft nun auch Zusagen und manuelle Prüfung.
