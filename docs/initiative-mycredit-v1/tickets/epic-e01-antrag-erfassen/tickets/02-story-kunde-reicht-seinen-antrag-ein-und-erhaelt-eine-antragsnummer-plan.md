---
title: 'Kunde reicht seinen Antrag ein und erhält eine Antragsnummer'
type: feature
ticket: '2'
created: '2026-12-07'
status: built
baseline_revision: '417443273fb0975ac28491497104636d38fa85ac'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - MyCredit/specs/features/01-antrag-erfassen.feature
  - MyCredit/docs/initiative-mycredit-v1/plan-redesign-klarform.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05, E01-REQ-06, E01-REQ-07, E01-REQ-08, E01-REQ-09, E01-REQ-10, E01-REQ-11, E01-REQ-12, E01-REQ-18, INV-8, OKR-1

**Problem:** Die App hat nur eine leere Hülle. Der Kunde kann noch keinen Antrag erfassen.

**Approach:** Antragsformular in der Sicht Antragsteller im Klarform-Stil. Eine Prüfung der Eingaben setzt jeden Hinweis am Feld. Ein gültiger Antrag wird über die Speicher-Schnittstelle mit Status ERFASST gespeichert, danach sieht der Kunde seine Antragsnummer. Alle Szenarien aus `01-antrag-erfassen.feature` laufen grün, und ein Release-Test misst die P95-Zeit vom Absenden bis zur Anzeige.

**Decisions (Autor, 2026-12-07):**
- Aufbau: eine Seite mit vier Abschnitten (Ihr Kreditwunsch, Zu Ihrer Person, Ihr Haushalt, Einwilligungen) und einem Knopf „Antrag einreichen“; keine Schritte mit Weiter. Bei Fehlern springt der Fokus zum ersten fehlerhaften Feld.
- Laufzeit: Zahlenfeld in Monaten, darunter Schnellwahl-Knöpfe 12, 24, 36, 48, 60, 72, 84, die das Feld füllen; jeder Wert ist eingebbar, 11 und 85 werden am Feld abgewiesen.
- Testweg: Die Gherkin-Schritte bedienen das echte Formular in happy-dom (`npm test`). Die P95-Messung für OKR-1 ist ein eigener Release-Test mit Playwright in Chromium (`npm run test:release`, 20 Absendungen), der im Pages-Workflow vor dem Deploy läuft und bei P95 über 3000 ms rot wird.

## Boundaries & Constraints

**Always:**
- INV-8: Das Formular fragt nur Felder des Antrag-Schemas v1 ab; Verwendungszwecke, Beschäftigungsarten und Länder kommen aus `VERWENDUNGSZWECKE`, `BESCHAEFTIGUNGSARTEN` und `LAENDER` in `src/schema/antrag.ts`.
- Gespeichert wird nur ein Antrag, der `validateAntrag()` besteht, und nur über `createBrowserSpeicher()` bzw. `createSpeicher()`.
- Die Hinweistexte stehen wörtlich so in der Feature-Datei: „Bitte ausfüllen“, „Der Betrag darf nicht negativ sein“, „Ohne Zustimmung zur Datenverarbeitung können wir Ihren Antrag nicht bearbeiten“, „Ohne Auskunftei-Abfrage können wir Ihren Antrag nicht positiv entscheiden“.
- Grundstil aus `src/style.css` (Klarform) nutzen; Auswahlfelder stehen in ihrem Label.
- Wohnsitzland: Drop-Down, Deutschland vorausgewählt und oben abgesetzt, darunter alle Länder alphabetisch.
- Keine persönlichen Daten unter `MyCredit/`; nur lokal committen.

**Never:**
- Score, Auskunfts-Profil oder Demo-Bedienfeld im Formular (E02-S1).
- Rollen-Umschalter, „Demo zurücksetzen“, Beispielanträge (E01-S3 `1.3`).
- Prüfung oder Entscheidung des Antrags (E02).
- Änderungen am Antrag-Schema v1 oder an der Speicher-Schnittstelle.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E01-REQ-01, -02 | Vollständig | alle Pflichtfelder gültig, Zustimmung erteilt | gespeichert mit Status ERFASST, Antragsnummer sichtbar | – |
| E01-REQ-04, -05 | Pflichtfeld leer | je eines der 13 Pflichtfelder leer | „Bitte ausfüllen“ am Feld, nichts gespeichert | Fokus auf das erste fehlerhafte Feld |
| E01-REQ-06 | Ohne Zustimmung | Datenverarbeitung nicht angehakt | Hinweistext, nichts gespeichert | – |
| E01-REQ-07 | Betragsgrenzen | 999 / 1000 / 50000 / 50001 € | ungültig / gültig / gültig / ungültig | Hinweis am Feld nennt den Rahmen |
| E01-REQ-08 | Laufzeitgrenzen | 11 / 12 / 84 / 85 Monate | ungültig / gültig / gültig / ungültig | Hinweis am Feld nennt den Rahmen |
| E01-REQ-09 | Negativer Betrag | −1 in Nettoeinkommen, Wohnkosten, sonstigen Ausgaben oder Kreditraten | „Der Betrag darf nicht negativ sein“, nichts gespeichert | – |
| E01-REQ-10 | Verwendungszweck | Auswahl | nur die 8 Einträge des Schemas | – |
| E01-REQ-11, -12 | Ohne Auskunftei | sonst vollständig, Auskunftei nicht angehakt | Hinweis sichtbar; Antrag trotzdem ERFASST | – |
| E01-REQ-18, OKR-1 | Zeitmessung | Release-Test, mehrere Absendungen | P95 vom Absenden bis zur Anzeige der Antragsnummer ausgegeben; Test rot über 3 s | – |

</frozen-after-approval>

## Code Map

- `specs/features/01-antrag-erfassen.feature` -- alle Szenarien; Schritttexte nicht ändern
- `specs/steps/antrag-erfassen.steps.ts` -- hat Grundlage und INV-8; neue Schritte für das Formular hier ergänzen; `this.antragEntwurf` aus der Grundlage weiterverwenden
- `specs/steps/welt.ts` -- `MyCreditWelt`; um Formular-Zustand ergänzen
- `src/schema/antrag.ts` -- `Antrag`, `validateAntrag()`, Listen; nur nutzen, nicht ändern
- `src/storage/speicher.ts` -- `createSpeicher`, `createBrowserSpeicher`, `MemoryStorage`; Sammlung `antraege`
- `src/main.ts` -- ersetzt den Willkommensbereich durch das Formular; Speicher-Initialisierung bleibt
- `src/style.css` -- Klarform-Grundstil, `.flaeche`, `.hinweis`, `.hinweis--zusage`, `--schrift-betrag`
- `scripts/gherkin-lauf.ts` -- rot bei unbenutzten Schritt-Definitionen: jede neue Definition muss einen Schritt treffen
- `.github/workflows/pages.yml` -- führt `npm test` vor dem Deploy aus

## Tasks & Acceptance

**Execution:**
- [x] `src/antrag/pruefe-eingaben.ts` -- reine Funktion: Formularwerte (Strings) → Fehler je Feld oder Antrag-Daten; Texte aus der Feature-Datei -- testbar ohne DOM
- [x] `src/antrag/antragsnummer.ts` -- fortlaufende Nummer `MC-<Jahr>-<6 Stellen>` aus der Zahl gespeicherter Anträge -- E01-REQ-02
- [x] `src/antrag/formular.ts` -- Formular rendern, Hinweise am Feld (`aria-describedby`, `aria-invalid`), Auskunftei-Hinweis live, Absenden → prüfen, `validateAntrag()`, speichern, Bestätigung mit Antragsnummer -- E01-REQ-01 … -12
- [x] `src/main.ts`, `src/style.css` -- Formular einbinden; Formular-Styles (großes Betragsfeld, Abschnitte) -- Klarform
- [x] `tests/pruefe-eingaben.test.ts`, `tests/antragsnummer.test.ts` -- Matrix-Zeilen auf Funktionsebene
- [x] `specs/steps/antrag-erfassen.steps.ts`, `specs/steps/welt.ts` -- Schritte aller Szenarien aus 01 gegen das gerenderte Formular
- [x] `tests/release/okr1.spec.ts`, `playwright.config.ts`, `package.json`, `.github/workflows/pages.yml` -- Playwright gegen `vite preview`, 20 Absendungen, P95 ausgeben, rot über 3000 ms; im Workflow Chromium installieren und `npm run test:release` vor dem Deploy -- OKR-1
- [x] `README.md` -- Release-Test kurz beschreiben

**Acceptance Criteria:**
- WHEN `npm test` läuft, the Gherkin-Lauf shall alle Szenarien aus `01-antrag-erfassen.feature` als passed melden.
- WHEN der Release-Test läuft, the test shall die P95-Zeit in Millisekunden ausgeben.
- The Formular shall bei 360 px und 1280 px ohne horizontales Scrollen bedienbar sein, alle Felder per Tastatur erreichbar.

## Implementation Notes

- Neue devDependencies: `happy-dom` (Gherkin-Schritte, `tests/formular.test.ts`) und `@playwright/test` (Release-Test).
- Zahlenfelder sind `type="text"` mit `inputmode`; `leseZahl()` liest deutsche Schreibweise („1.250,50“, „10.000 €“).
- Zusätzlicher Test `tests/formular.test.ts` (happy-dom): INV-8 (nur Schema-Felder), genau 8 Verwendungszwecke (E01-REQ-10), Länder-Drop-Down, Schnellwahl, Fokus bei Fehler.
- Gherkin: zusätzliche Definition „sieht der Kunde den Hinweis {string}“ für die Wortstellung in Zeile 97.
- Release-Test nutzt Port 4317 und `vite preview --bypass-lock`, damit ein lokal laufendes `npm run preview` (4173) nicht stört. Lokal gemessen: P95 55 ms.
- Nach dem Einreichen gibt es „Weiteren Antrag stellen“ (rendert das Formular neu).

## Plan Change Log

## Review Triage Log

Pass 1 (quick), 2026-12-07 — high 0, medium 3, low 1, false 0, maybe-false 0; 2 abgelehnt.

| # | Fundstelle | Verdict | Route | Evidenz / Aktion |
|---|---|---|---|---|
| 1 | `formular.ts` Auskunftei-Checkbox `aria-describedby` | medium | patch | Ein per `aria-describedby` referenziertes, verstecktes Element zählt in der Beschreibung mit; Screenreader nennen die Warnung auch nach der Einwilligung. Fix: Verweis nur setzen, solange der Haken fehlt. |
| 2 | `style.css` `.feld-fehler::before { content: '! ' }` | low | patch | Sichtbarer und vorgelesener Text weicht vom Wortlaut der Feature-Datei ab. Direkte Löschung. |
| 3 | `tests/release/okr1.spec.ts` Standard-Timeout 5 s | medium | patch | Bei einer Absendung über 5 s bricht der Test ab, ohne P95 auszugeben (AC). Fix: eigener Timeout für das Warten auf die Antragsnummer. |
| 4 | Steps: Wohnsitzland leer per `selectedIndex = -1` | low | reject | Leeres Wohnsitzland ist im Formular nicht erreichbar (DE vorausgewählt, Autor-Entscheidung); der Schritt prüft die Prüflogik für den Fall, dass es doch leer ankommt. Kein Schaden für Nutzer. |
| 5 | Steps: Auskunftei-Szenario schwach | low | reject | Hinweis ist ohne Haken von Anfang an korrekt sichtbar; das Umschalten deckt `tests/formular.test.ts` ab. Der Then-Schritt füllt gültige Daten, weil das Szenario sonst nichts einreichen könnte. |
| 6 | `pruefe-eingaben.ts` `leseZahl("3.20")` → 3,20 € | medium | patch | Bestätigt: Tippfehler für 3.200 wird still als 3,20 € gespeichert. Fix: Punkt nur als Tausendertrenner (Dreiergruppen), sonst Hinweis „Bitte eine Zahl eingeben“. |

## Design Notes

Prüfung und Darstellung sind getrennt: `pruefeEingaben(werte)` liefert `{ fehler: Record<Feld, string> }` oder `{ daten }`; das Formular zeigt nur an. Leere Zahl ist „Bitte ausfüllen“, negative Zahl „Der Betrag darf nicht negativ sein“. Kreditbetrag und Laufzeit außerhalb des Rahmens bekommen einen eigenen Hinweis, der den Rahmen nennt, z. B. „Bitte einen Betrag zwischen 1.000 € und 50.000 € eingeben“.

## Verification

**Commands:**
- `npm test` -- expected: Vitest grün (Playwright-Tests nicht in Vitest); Gherkin: alle Szenarien aus 01 passed, keine failed
- `npm run build` -- expected: Erfolg
- `npm run test:release` -- expected: „OKR-1 P95: … ms“ ausgegeben, ≤ 3000 ms

**Manual checks (if no CLI):**
- Screenshots bei 360 px und 1280 px: Formular, Fehlerzustand, Bestätigung.

