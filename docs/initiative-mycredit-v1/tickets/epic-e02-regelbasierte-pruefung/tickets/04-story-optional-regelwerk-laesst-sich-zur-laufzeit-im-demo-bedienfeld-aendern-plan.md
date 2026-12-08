---
title: 'Regelwerk lässt sich zur Laufzeit im Demo-Bedienfeld ändern'
type: feature
ticket: '4'
created: '2026-12-07'
status: built
baseline_revision: '014afe8cf22512bcd9e49456dc8d5ec7074055d0'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
followup_review_recommended: false
context:
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/docs/initiative-mycredit-v1/annahmen.md
warnings: [oversized]
deferred: []
---

<intent-contract>

## Intent

**Traces:** E02-REQ-29, E02-REQ-30, E02-REQ-31, E02-REQ-32, E02-REQ-25, INV-1, INV-12

**Problem:** Die Zahlen des Regelwerks stehen fest in der Datei v1; in der Demo lässt sich nicht zeigen, wie eine geänderte Regel neue Entscheidungen verändert und alte unberührt lässt.

**Approach:** Ein Demo-Bedienfeld „Regelwerk“ im Seitenfuß ändert die Zahlenwerte; jedes Speichern legt im Browser eine neue, unveränderliche Version an, nach der neue Prüfungen entscheiden. „Demo zurücksetzen“ aktiviert wieder die Datei-Version.

## Boundaries & Constraints

**Always:**
- INV-1: Jede Entscheidung speichert Regelwerk-Version, Eingangswerte, ausgelöste Regeln und Zeitpunkt; gespeicherte Einträge und ihre Versionsangabe bleiben unverändert.
- INV-12: Entschieden wird nur nach festen, versionierten Regeln.
- E02-REQ-25: Eine vergebene Versionsnummer wird abgewiesen; jedes geladene Regelwerk ist tief eingefroren.
- Annahmen in `annahmen.md` sind bindend (A-01 bis A-55). Nur fiktive Daten. Nur lokal committen, nie pushen.

**Never:**
- `specs/regelwerk/regelwerk-v1.json`, Antrag-Schema, Speicher-Schnittstelle, Demo-Profile, Referenzportfolio ändern.
- Regel-IDs, Grundtexte, Merkmalsliste, Mindestalter, Wohnsitzland, Zinsstaffel editierbar machen (A-50).
- Rechenlogik in `ko.ts`, `haushalt.ts`, `entscheidung.ts` oder Ablauf in `underwriting.ts` ändern (nur der Standardwert des Regelwerks).
- Arbeitsliste, Detail, Verlaufsansicht (E04); Ergebnisanzeige für Kunden (3.1); Versionen löschen, bearbeiten oder auswählen; ältere Anträge neu prüfen.
- Fachlichen Inhalt bestehender Szenarien ändern.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E02-REQ-29, -30 | Zusage-Score senken | 600 → 550, speichern; Antrag Score 560, Quote ≈ 40 % | Version 2 aktiv und angezeigt; ZUGESAGT, EN-01, Protokoll Version 2 | – |
| INV-1 | älterer Antrag | vor der Änderung geprüft (Score 560) | bleibt MANUELLE_PRUEFUNG, Protokoll Version 1, unverändert | – |
| E02-REQ-30 | jeder Wert wirkt | Quoten, Prüfzins, Pauschale geändert | Prüfung rechnet mit den neuen Werten | – |
| E02-REQ-30 | Neuladen | nach dem Speichern | Version 2 und Werte bleiben | – |
| E02-REQ-29 | zweite Änderung | von Version 2 aus | Version 3; Version 2 unverändert | – |
| E02-REQ-29 | unverändert | speichern ohne Änderung | keine neue Version | Meldung „Keine Änderung“ |
| E02-REQ-31 | Quoten widersprüchlich | unten 85, oben 80; ebenso gleich | nicht gespeichert, Version unverändert | Hinweis nennt beide Felder |
| E02-REQ-31 | Scores widersprüchlich | Prüfung 600, Zusage 600 | wie oben | wie oben |
| E02-REQ-29 | ungültige Eingabe | leer, Text, negativ, außerhalb Rahmen (A-51), Quote 60,5, Score 599,5, Prüfzins 9,999, Prüf-Score 449 | nicht gespeichert, Version unverändert, Eingaben bleiben stehen | Hinweis am Feld |
| E02-REQ-25 | Nummer vergeben | Anlegen mit 1 oder vorhandener Nummer | abgewiesen, Speicher unverändert | Fehler |
| E02-REQ-32 | Zurücksetzen | nach Version 2 | Version 1 aktiv, Felder zeigen Datei-Werte; nächste Prüfung Version 1 | – |
| E02-REQ-30 | Speicher kaputt | Sammlung kein Array oder Eintrag ungültig | ungültige Einträge zählen nicht; ohne gültige gilt Version 1; ihre Nummern werden nicht neu vergeben | kein Absturz |

</intent-contract>

## Code Map

- `src/regelwerk/regelwerk.ts` -- `Regelwerk`, `friereTiefEin`, `AKTUELLES_REGELWERK` (ist künftig nur die Datei-Version: in `DATEI_REGELWERK` umbenennen, auch in `tests/`, `specs/steps/`, `scripts/portfolio.ts`)
- `src/pruefung/underwriting.ts` -- `UnderwritingOptionen.regelwerk`, Standard heute die Datei-Version; Standard wird das aktive Regelwerk aus `speicher`. Damit nutzt `src/demo/app.ts` (`nachEinreichen`) es ohne weitere Änderung. Portfolio-Lauf nutzt einen leeren Speicher, also v1
- `src/demo/auskunftei-feld.ts` -- Muster für Bedienfeld (`esc`, Fehler am Feld mit `aria-invalid`/`aria-describedby`); Zeile „Aktives Regelwerk“ (`data-regelwerk-version`) zieht ins neue Feld um (A-55)
- `src/demo/app.ts` -- `starteApp` rendert die Felder beim Start und nach dem Zurücksetzen; `speicher.loeschenAlles()` löscht Versionen mit
- `index.html` -- `<footer>`: neues `<div id="demo-regelwerk">` zwischen `#demo-auskunftei` und `#demo`
- `src/demo/arbeitsplatz.ts` -- `SPALTEN`, `zeile`: Spalte „Regelwerk“ nach „Status“ aus `leseVerlauf` (A-54); `tests/demo.test.ts` vergleicht Zellen
- `src/auskunftei/auskunftei.ts` -- `SCORE_RAHMEN` als Rahmen der Score-Schwellen
- `src/pruefung/entscheidung.ts` -- Quotenvergleich in ganzen Cent ist nur mit ganzzahligen Schwellen exakt: deshalb Quoten nur ganze Prozent (A-51)
- `src/style.css` -- `.auskunftei`, `.auskunftei-felder`, `.feld`, `.feld-fehler`: Stil wiederverwenden (gemeinsame Selektoren statt Kopie); Eingaben ≥ 16 px, Handy einspaltig
- `specs/steps/demo.steps.ts` -- `ladeSeite`, `trageEin`, `waehle`, `element`, `ANGABEN` (Score 560 mit ANGABEN: frei 800 €, Rate 322,20 €); nach einer Bestätigung führt „Weiteren Antrag stellen“ zum Formular
- `scripts/gherkin-lauf.ts` -- rot bei failed, ambiguous, unbenutzter Schritt-Definition
- `tests/auskunftei-feld.test.ts` -- Muster für happy-dom-Tests der ganzen App

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/04-entscheidung.feature` -- neue `Regel: E02-REQ-29 bis -32 – Das Regelwerk lässt sich zur Laufzeit ändern` mit Szenarien: neue Version gilt und älterer Antrag behält Version 1; widersprüchliche Werte (Szenariogrundriss Quoten und Scores); „Demo zurücksetzen“ aktiviert Version 1. Als eigener lokaler Commit (nur diese Datei) vor jedem Code, Meldung `spec(e02-s4): …`, letzte Zeile `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; danach nichts weiter committen, nie pushen
- [x] `src/regelwerk/regelwerk.ts` (ggf. neue Datei `versionen.ts`) -- editierbare Werte, Prüfung (A-51, E02-REQ-31), Versionen in Sammlung `regelwerk` anlegen und lesen, aktives Regelwerk = höchste gültige Version, sonst Datei -- E02-REQ-25, -29, -30 (A-52)
- [x] `src/pruefung/underwriting.ts` -- Standard `regelwerk` = aktives Regelwerk -- E02-REQ-30
- [x] `src/demo/regelwerk-feld.ts`, `app.ts`, `auskunftei-feld.ts`, `index.html`, `src/style.css` -- Bedienfeld „Demo: Regelwerk“ mit aktiver Version, einklappbarem Formular der sieben Werte, deutschem Dezimalkomma, Hinweisen am Feld, Statusmeldung; nach Zurücksetzen neu rendern -- E02-REQ-29, -31, -32
- [x] `src/demo/arbeitsplatz.ts` -- Spalte „Regelwerk“ („v1“, „v2“, ohne Entscheidung „–“) -- A-54
- [x] `specs/steps/` -- Schritte zu den neuen Szenarien über die echte App
- [x] `tests/regelwerk-versionen.test.ts`, `tests/regelwerk-feld.test.ts`, bestehende Tests -- alle Matrix-Zeilen
- [x] `README.md`, `docs/initiative-mycredit-v1/invarianten-szenarien.md` (INV-1, INV-12) -- neuer Stand
- [x] `docs/initiative-mycredit-v1/annahmen.md` -- A-50 bis A-55 liegen vor (vom Planer); neue Entscheidungen ab A-56 ergänzen

**Acceptance Criteria:**
- E02-REQ-29/-30: WHEN der Nutzer im Bedienfeld die Zusage-Schwelle auf 550 speichert und danach einen Antrag mit Score 560 einreicht, the system shall ihn in der Sicht Sachbearbeiter als „Vorläufige Zusage“ mit Regelwerk „v2“ zeigen.
- INV-1: WHEN danach ein vorher eingereichter Antrag angesehen wird, the system shall weiter Regelwerk „v1“ zeigen.
- E02-REQ-31: IF eine untere Schwelle die obere erreicht oder übersteigt, THEN the system shall nicht speichern und die aktive Version unverändert anzeigen.
- E02-REQ-32: WHEN der Nutzer „Demo zurücksetzen“ bestätigt, the system shall „Version 1“ als aktiv anzeigen.

## Implementation Notes

- Spec-Commit `05fe840` (nur `04-entscheidung.feature`) liegt vor jedem Code.
- Neue Dateien: `src/regelwerk/versionen.ts` (Rahmen, Prüfung, Anlegen, aktives Regelwerk), `src/demo/regelwerk-feld.ts`.
- `legeVersionAn` gibt ohne geänderten Wert `null` zurück und wirft bei vergebener Nummer oder ungültigen Werten.
- Ein Widerspruch wird an beiden Feldern gezeigt; der Fokus springt auf das erste markierte Feld.
- Neue Annahme A-56 (Zahlenschreibweise im Bedienfeld).
- Keine Notiz an ein späteres Ticket: 2.4 ist das letzte Ticket von E02.

## Plan Change Log

## Review Triage Log

### 2026-12-07 — Review pass
- verdicts: 5 findings — high 0, medium 0, low 5, false 0, maybe-false 0
- findings:
  - `[low]` `[reject]` Ein veraltetes Formular in einem zweiten Tab überschreibt die Änderung des ersten und zeigt bis zum Neuladen die alte Version — real, aber zwei gleichzeitig bediente Tabs sind in der Demo unüblich; die Werte der neuen Version stehen sichtbar im Formular, und die Abhilfe wäre ein zusätzlicher Vergleich oder ein `storage`-Listener.
  - `[low]` `[reject]` Eine schon protokollierte Versionsnummer kann neu vergeben werden, wenn die Sammlung `regelwerk` zerstört ist und der Verlauf nicht — nur mit manipuliertem Speicher erreichbar; die Abhilfe wäre eine zusätzliche Suche im Verlauf.
  - `[low]` `[patch]` `legeVersionAn` nahm eine freie Nummer unter der höchsten an, die nie aktiv wurde — Nummer muss jetzt höher als jede vergebene sein; Testfall ergänzt.
  - `[low]` `[patch]` Überlange Nachkommastellen wurden still gerundet und gespeichert — Muster erlaubt höchstens zwei Nachkommastellen; Testfall ergänzt.
  - `[low]` `[patch]` Verweis auf E02-REQ-02 stand noch im Kopf von `auskunftei-feld.ts` — nach `regelwerk-feld.ts` verschoben.

## Design Notes

- Gespeichert werden je Version nur `{ version, werte }` mit den sieben Zahlen; das vollständige Regelwerk entsteht aus Datei plus Werten. So bleiben Regel-IDs, Grundtexte und Listen unveränderlich und folgen der Datei.
- Neue Nummer = höchste Nummer aller gespeicherten Einträge (auch ungültiger), mindestens die der Datei, plus 1.
- Gespeicherte Einträge werden beim Lesen mit derselben Prüfung wie Eingaben geprüft.
- Felder: „Zusage ab Score“, „Manuelle Prüfung ab Score“, „Zusage bis Belastungsquote (%)“, „Manuelle Prüfung bis Belastungsquote (%)“, „Prüfzins (% p. a.)“, „Pauschale Grundbetrag (€)“, „Pauschale je weitere Person (€)“. Knopf „Als neue Version speichern“.

## Verification

**Commands:**
- `npm test` -- expected: Vitest grün; Gherkin ohne failed/ambiguous, neue Szenarien passed
- `npm run portfolio` -- expected: OKR-3 92,0 %, OKR-4 100 %
- `npm run build` -- expected: ohne Typfehler
- `npm run test:release` -- expected: bestanden (eigener Port 4317; Port 4173 nicht anfassen)

**Manual checks:**
- Verify-Satz im Chromium gegen den gebauten Stand auf eigenem Port (A-53); Bedienfeld bei 375 px ohne horizontales Scrollen
- Diff auf persönliche Daten durchsehen: nur fiktive Daten

## Auto Run Result

Status: built

**Umgesetzt:** Im Seitenfuß gibt es „Demo: Regelwerk“: sieben Zahlen lassen sich ändern, jedes Speichern mit Änderung legt eine neue, unveränderliche Version im Browser an, nach der neue Prüfungen entscheiden. Widersprüchliche oder ungültige Werte werden nicht gespeichert. Alte Entscheidungen behalten ihre Version; die Sicht Sachbearbeiter zeigt sie in der Spalte „Regelwerk“. „Demo zurücksetzen“ aktiviert wieder Version 1 aus der Datei.

**Geänderte Dateien:**
- `specs/features/04-entscheidung.feature` – Szenarien zu E02-REQ-29 bis -32 (eigener Commit `05fe840`)
- `src/regelwerk/versionen.ts` – neu: Rahmen, Prüfung, Anlegen und aktives Regelwerk
- `src/regelwerk/regelwerk.ts` – `AKTUELLES_REGELWERK` heißt `DATEI_REGELWERK`
- `src/pruefung/underwriting.ts` – Standard ist das aktive Regelwerk
- `src/demo/regelwerk-feld.ts` (neu), `app.ts`, `auskunftei-feld.ts`, `arbeitsplatz.ts`, `index.html`, `src/style.css` – Bedienfeld und Spalte
- `specs/steps/`, `tests/`, `scripts/portfolio.ts` – Schritte, Tests, Umbenennung
- `README.md`, `invarianten-szenarien.md`, `annahmen.md` (A-50 bis A-56)

**Review (quick):** 5 Funde, alle low. 3 Patches, 0 zurückgestellt, 2 verworfen: zweiter Tab (unüblich, Abhilfe braucht zusätzliche Logik) und Nummernvergabe bei zerstörtem Speicher (nur durch Manipulation erreichbar).

**Folge-Review empfohlen:** nein (gepatcht: high 0, medium 0, low 3).

**Prüfungen (nach den Patches):**
- `npm test` – Vitest 408/408; Gherkin 130 Szenarien, 93 passed, 37 undefined, 0 failed/ambiguous
- `npm run portfolio` – OKR-3 92,0 % (46/50), OKR-4 100 % (50/50)
- `npm run build` – ohne Typfehler
- `npm run test:release` – bestanden; OKR-1 P95 72 ms bis zur gespeicherten Entscheidung, 60 ms bis zur Antragsnummer
- Chromium gegen den gebauten Stand auf eigenem Port, 375 und 1280 px (Implementierungs-Agent, vor den Patches): alter Antrag „v1“, neuer vorläufig zugesagt mit „v2“, Widerspruch nicht gespeichert, Neuladen und Zurücksetzen wie erwartet, kein horizontales Scrollen, keine Konsolenfehler
- Suche im Diff nach persönlichen Daten und lokalen Pfaden: keine Treffer

**Restrisiken:**
- Zwei offene Tabs: siehe verworfener Fund.
- Grundtexte passen sich geänderten Werten nicht an (A-50).
- Ein Widerspruch steht als gleicher Hinweis an beiden Feldern.
- Verify auf GitHub Pages nicht ausgeführt (A-01, A-53).
