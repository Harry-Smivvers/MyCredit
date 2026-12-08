---
title: 'E04: Sachbearbeiter-Arbeitsplatz mit Entscheidung und Rückfrage (4.1 + 4.2)'
type: feature
ticket: '1'
created: '2026-12-08'
status: built
baseline_revision: '20a718e2850cb841e21aeffde1f6ce23b9eab23f'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - MyCredit/specs/features/05-sachbearbeiter.feature
  - MyCredit/specs/features/06-mitteilung.feature
  - MyCredit/specs/features/07-demo-rollen-und-zuruecksetzen.feature
  - MyCredit/docs/initiative-mycredit-v1/tickets/epic-e04-sachbearbeiter-arbeitsplatz/tickets/01-story-sachbearbeiter-entscheidet-grenzfaelle-und-ueberpruefungen-mit-begruendung.md
  - MyCredit/docs/initiative-mycredit-v1/tickets/epic-e04-sachbearbeiter-arbeitsplatz/tickets/02-story-optional-sachbearbeiter-stellt-eine-rueckfrage-und-der-kunde-antwortet.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E04-REQ-01 … E04-REQ-33, INV-1, INV-2, INV-3, INV-4, INV-5, INV-7, INV-10, INV-11

**Problem:** Grenzfälle und Überprüfungen bleiben liegen: Die Sicht Sachbearbeiter ist nur eine Lesetabelle.

**Approach:** Arbeitsliste, Detailansicht mit Verlauf, Entscheidung mit Pflichtbegründung (4.1), Rückfrage und Antwort (4.2). Beide Storys gebündelt (Nutzerentscheidung). Die Anforderungen und Verification-Tabellen der zwei Story-Dateien in `context` gelten vollständig.

## Boundaries & Constraints

**Always:** INV-1 bis INV-5, INV-7, INV-10, INV-11. Verlauf wird nur ergänzt. Gespeicherte Daten gelten als ungeprüft (kein Absturz, `esc`). Kunde sieht nie Regel-ID, Begründung oder Sachbearbeiter. Die Fachfunktionen (nicht nur die Oberfläche) verweigern Unzulässiges und schreiben dann nichts.

**Never:** Prüflogik aus E02, Antrag-Schema v1 oder `SCHEMA_VERSION` ändern; Anmeldung; Datei-Upload; Revisions-Sicht; neue Abhängigkeiten.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected | Error Handling |
|----|----------|---------------|----------|----------------|
| E04-REQ-11, INV-3 | Begründung fehlt | leer / nur Leerzeichen | nichts gespeichert | „Bitte begründen Sie Ihre Entscheidung“ |
| E04-REQ-13, INV-10 | Zusage ausgeschlossen | KO-*, HH-01, EN-05, EN-06 | nur Ablehnung möglich, sperrende Regeln genannt | Fachfunktion wirft |
| E04-REQ-15 | kein brauchbares Auto-Protokoll | MANUELLE_PRUEFUNG ohne Eintrag | Detail ohne Entscheidung, mit Hinweis | wirft |
| E04-REQ-24 | veraltete Ansicht (zweiter Tab) | Status schon geändert | nichts geschrieben, Ansicht neu | wirft |
| E04-REQ-26, -29 | leere Rückfrage / Antwort | leer / Leerzeichen | nichts gespeichert, Status bleibt | Hinweis am Feld |
| E04-REQ-32 | Rückfrage bei Überprüfung | Antwort gespeichert | Kennzeichnung bleibt | – |

</frozen-after-approval>

## Code Map

- `src/pruefung/verlauf.ts` -- Typen und `haengeAnVerlauf`; neue Eintragsarten hier.
- `src/pruefung/ueberpruefung.ts` -- Muster „Status zuerst, Eintrag, bei Fehler zurück“ (A-76); als gemeinsamen Helfer auslagern und wiederverwenden.
- `src/mitteilung/mitteilung.ts` -- leitet alles aus dem letzten Verlaufseintrag ab; `automatischeEntscheidung` bleibt streng (verhindert so die zweite Überprüfung). `konditionenAus` wiederverwenden.
- `src/mitteilung/ansicht.ts` -- Kunden-HTML; ohne `id`-Attribute. `STANDPUNKT_HINWEIS` als Muster.
- `src/demo/arbeitsplatz.ts` -- heutige Tabelle; `eingang()` wird von `meine-antraege.ts` importiert.
- `src/demo/meine-antraege.ts` -- Submit-Handler, `stelleNeuDar`, Umgang mit veraltetem Formular.
- `src/demo/app.ts` -- ruft `zeigeArbeitsplatz` bei Rollenwechsel und Zurücksetzen.
- `src/regelwerk/regelwerk.ts` -- `RegelId`, `DATEI_REGELWERK.regeln[id].grundtext` (A-61).
- `src/style.css` -- vorhandene Klassen (`tabelle`, `flaeche`, `hinweis`, `knopf-zweit`, `formular-fehler`, `feld-hilfe`) nutzen.
- `specs/steps/{welt,demo,mitteilung}.steps.ts` -- vorhandene Schritte bedienen die ganze App; wiederverwenden.

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/05-sachbearbeiter.feature`, `06-mitteilung.feature` -- zuerst ergänzen: Fälle aus beiden Verification-Tabellen (gesperrte Zusage als Szenariogrundriss, „nicht berechnet“, Nur-lesen-Verlauf, Gründe und verborgene Begründung, leere Rückfrage/Antwort, Verlauf, Kennzeichnung bleibt, Freitext-Hinweis); `@E04`-Marken entfernen
- [x] `src/pruefung/verlauf.ts` -- Arten `MANUELLE_ENTSCHEIDUNG`, `RUECKFRAGE_GESTELLT`, `RUECKFRAGE_BEANTWORTET`
- [x] `src/pruefung/` (neu: Fachfunktionen) -- entscheiden, Rückfrage stellen, beantworten; gemeinsamer Schreib-Helfer
- [x] `src/mitteilung/mitteilung.ts`, `ansicht.ts` -- manuelle Zusage/Ablehnung, Rückfrage mit Antwortformular, Stand nach Antwort
- [x] `src/demo/arbeitsplatz.ts` (bei Bedarf Detailansicht in eigene Datei), `app.ts`, `meine-antraege.ts`, `style.css` -- Arbeitsliste, Tabelle aller Anträge, Detail mit Verlauf und Aktionen, Antwort absenden
- [x] `specs/steps/*.ts` -- Schritte zu allen Szenarien aus 05 und 06
- [x] `tests/` -- Unit-Tests zur Matrix und Feld-für-Feld-Prüfung des manuellen Protokolls gegen INV-1/INV-2

**Acceptance Criteria:**
- WHEN der Gherkin-Lauf läuft, the system shall alle Szenarien aus 05, 06 und 07 grün und ohne undefinierte Schritte ausführen.
- WHEN die Detailansicht offen ist, the system shall Angaben, vier Kennzahlen (oder „nicht berechnet“), Regeln mit ID und Grundtext, ggf. Standpunkt, Rückfragen mit Antworten und den ganzen Verlauf zeigen.
- WHILE die Ansicht 360 px breit ist, the system shall ohne seitliches Scrollen der Seite bedienbar bleiben (Tabellen scrollen im Rahmen).

## Implementation Notes

- Neu: `src/pruefung/bearbeitung.ts`, `src/pruefung/statuswechsel.ts`, `src/demo/antrag-detail.ts`, `specs/steps/sachbearbeiter.steps.ts`, `tests/bearbeitung.test.ts`.
- Zusage zusätzlich gesperrt, wenn sich aus dem Auto-Protokoll keine Konditionen berechnen lassen.
- Ohne brauchbares Auto-Protokoll gibt es keine Entscheidung, die Rückfrage bleibt möglich.
- Sichtbare Mitteilungen des Kunden werden beim Rollenwechsel nachgezogen, wenn sich ihr Inhalt geändert hat.
- Bestehende Tests an die zweite Tabelle der Sicht Sachbearbeiter angepasst.

## Plan Change Log

## Review Triage Log

Durchlauf 1 (quick): 0 high, 3 medium, 3 low, 0 false, 0 maybe-false.

| Befund | Verdict | Route | Beleg / Aktion |
|---|---|---|---|
| Eingabe geht nach abgewiesenem Absenden beim Rollenwechsel verloren | medium | patch | Fehlerzustand zählt beim Vergleich nicht mehr; Test ergänzt |
| Altes Antwortformular beantwortet eine neuere Rückfrage | medium | patch | Verlaufsstand beim Anzeigen gemerkt, bei Abweichung nichts geschrieben; Test ergänzt |
| Veraltete Detailansicht entscheidet ohne neue Einträge | low | patch | wie oben, gleiche Ursache; Test ergänzt |
| Ablehnung nach EN-02/EN-03 zeigt „Deshalb prüft ein Mensch Ihren Antrag“ | medium | defer | folgt E04-REQ-19 und A-23; Wortlaut ist fachlich zu entscheiden |
| Auto-Protokoll mit leeren Objekten erlaubt eine Ablehnung | low | reject | setzt beschädigte Speicherdaten voraus; Korrektur bräuchte zusätzliche Prüfungen |
| README nennt neue Module nicht | low | patch | ergänzt |

## Design Notes

- Manueller Eintrag: `zeitpunkt`, `entscheidung`, `begruendung`, `sachbearbeiter: 'Demo-Sachbearbeiter'` (A-24) plus Kopie von `regelwerkVersion`, `eingangswerte`, `ausgeloesteRegeln`, `kennzahlen` aus dem Auto-Protokoll. So bleibt er allein prüfbar und liefert die Konditionen.
- Zusage nur, wenn die ausgelösten Regeln nicht leer sind und alle in {EN-02, EN-03, EN-04} liegen (im Zweifel gesperrt, A-22).
- Texte (Begründung, Rückfrage, Antwort): getrimmt, höchstens 1.000 Zeichen.
- Kennzeichnung: irgendein `UEBERPRUEFUNG_BEANTRAGT` des Antrags, nicht der letzte Eintrag.
- Mitteilung nach manueller Entscheidung: kein Hinweis „automatisch“, keine Überprüfung; Ablehnung mit eigenem Titel (E04-REQ-18), Grundtexten, Schuldnerberatung und Auskunft wie bei automatischer Ablehnung. Rückfrage-Titel: „Wir haben eine Rückfrage zu Ihrem Antrag“.
- Kundentexte in einfacher Sprache (`npm run lesbarkeit`).

## Verification

**Commands:**
- `npm run typecheck` -- fehlerfrei
- `npm test` -- Unit und Gherkin grün
- `npm run portfolio && npm run lesbarkeit && npm run test:release` -- grün

**Arbeitsweise:** Während der Arbeit nur betroffene Tests (`npx tsx node_modules/@cucumber/cucumber/bin/cucumber.js --name "<Szenario>"`, `npx vitest run <datei>`), die Verification-Befehle einmal am Ende; Ausgaben auf Ergebniszeilen kürzen. Nicht committen, `annahmen.md` nicht ändern – neue Annahmen im Bericht nennen.
