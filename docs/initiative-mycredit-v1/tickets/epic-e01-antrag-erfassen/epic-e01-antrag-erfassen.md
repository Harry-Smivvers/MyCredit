---
type: epic
title: "E01: Antrag erfassen"
parent: initiative-mycredit-v1
covers: [CAP-1, E01]
okrs: [OKR-1]
invariants: [INV-8]
sources:
  - MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md
  - MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md
  - MyCredit/specs/features/01-antrag-erfassen.feature
companions:
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
after: []
refined: true
risk: medium
---

# E01: Antrag erfassen

## Description

Der Kunde erfasst in der Web-App Kreditwunsch, Person, Beschäftigung, Einkommen, Ausgaben, bestehende Kreditraten und Einwilligungen und erhält eine Antragsnummer. Das Epic legt auch das gemeinsame Fundament für E02: Antrag-Schema, Speicher-Schnittstelle im localStorage, Gherkin-Lauf und Deployment auf GitHub Pages, dazu Rollen-Umschalter und „Demo zurücksetzen“. Startmaterial ist `01-antrag-erfassen.feature`.

## Outcome

Ein vollständiger Antrag hat den Status ERFASST und eine Antragsnummer, ein unvollständiger wird mit Hinweis am Feld abgewiesen, und das Ergebnis erscheint im Release-Test innerhalb von 3 s (OKR-1 Passable).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Zeit vom Absenden bis zur Anzeige des Ergebnisses, P95 im Browser | keiner | ≤ 3 s | ≤ 1 s | ≤ 0,3 s | Automatisierter Test, je Release | S2 (Messung), vervollständigt in E02 und E03 |

## Invariants

- **INV-8 — Keine unzulässigen Daten:** Das Datenmodell von MyCredit muss frei von Daten nach Art. 9 DSGVO und von Daten aus sozialen Netzwerken sein.

## Requirements

- **E01-REQ-01 — Antrag erfassen:** WENN der Kunde einen Antrag mit allen gültigen Pflichtangaben und der Zustimmung zur Datenverarbeitung einreicht, muss MyCredit den Antrag mit Status ERFASST speichern.
- **E01-REQ-02 — Antragsnummer:** WENN MyCredit einen Antrag mit Status ERFASST speichert, muss MyCredit dem Kunden die Antragsnummer anzeigen.
- **E01-REQ-03 — Angaben:** Das Antragsformular muss die Pflichtfelder aus `01-antrag-erfassen.feature` sowie sonstige feste Ausgaben und bestehende Kreditraten abfragen.
- **E01-REQ-04 — Pflichtangabe fehlt:** FALLS eine Pflichtangabe fehlt, DANN muss MyCredit am Feld den Hinweis „Bitte ausfüllen“ zeigen.
- **E01-REQ-05 — Kein Speichern bei Fehler:** FALLS eine Angabe fehlt oder ungültig ist, DANN muss MyCredit das Speichern des Antrags verweigern.
- **E01-REQ-06 — Zustimmung Datenverarbeitung:** FALLS die Zustimmung zur Datenverarbeitung fehlt, DANN muss MyCredit den Hinweis „Ohne Zustimmung zur Datenverarbeitung können wir Ihren Antrag nicht bearbeiten“ zeigen.
- **E01-REQ-07 — Kreditbetrag:** FALLS der Kreditbetrag unter 1.000 € oder über 50.000 € liegt, DANN muss MyCredit den Kreditbetrag als ungültig abweisen.
- **E01-REQ-08 — Laufzeit:** FALLS die Laufzeit unter 12 oder über 84 Monaten liegt, DANN muss MyCredit die Laufzeit als ungültig abweisen.
- **E01-REQ-09 — Negative Beträge:** FALLS ein Betragsfeld negativ ist, DANN muss MyCredit am Feld den Hinweis „Der Betrag darf nicht negativ sein“ zeigen.
- **E01-REQ-10 — Verwendungszweck:** Das Antragsformular muss den Verwendungszweck nur aus einer festen Liste ohne Kategorien nach Art. 9 DSGVO anbieten.
- **E01-REQ-11 — Hinweis Auskunftei:** WENN der Kunde der Auskunftei-Abfrage nicht zustimmt, muss MyCredit den Hinweis „Ohne Auskunftei-Abfrage können wir Ihren Antrag nicht positiv entscheiden“ zeigen.
- **E01-REQ-12 — Einreichen ohne Auskunftei:** WENN der Kunde ohne Zustimmung zur Auskunftei-Abfrage, aber sonst vollständig einreicht, muss MyCredit den Antrag mit Status ERFASST speichern.
- **E01-REQ-13 — Speicher-Schnittstelle:** MyCredit muss alle Daten über eine Speicher-Schnittstelle im localStorage mit einer Schema-Version speichern.
- **E01-REQ-14 — Statische App:** MyCredit muss als statische Web-App ohne Backend auf GitHub Pages laufen.
- **E01-REQ-15 — Rollen-Umschalter:** WENN der Nutzer den Rollen-Umschalter betätigt, muss MyCredit zwischen der Sicht Antragsteller und der Sicht Sachbearbeiter wechseln.
- **E01-REQ-15 — Sicht Sachbearbeiter vor E04:** WENN die Sicht Sachbearbeiter erscheint, muss MyCredit alle Anträge als Tabelle nur zum Lesen zeigen.
- **E01-REQ-16 — Demo zurücksetzen:** WENN der Nutzer „Demo zurücksetzen“ wählt, muss MyCredit alle gespeicherten Daten löschen.
- **E01-REQ-16 — Bestätigung:** WENN der Nutzer „Demo zurücksetzen“ wählt, muss MyCredit vor dem Löschen eine Bestätigung verlangen.
- **E01-REQ-18 (OKR-1) — Zeitmessung:** WENN der automatisierte Release-Test läuft, muss er die Zeit vom Absenden bis zur Anzeige des Ergebnisses als P95 ausgeben.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Gemeinsames Fundament: Antrag-Schema, Speicher-Schnittstelle, App-Gerüst, Gherkin-Lauf, Deployment | E01-REQ-13, E01-REQ-14 | INV-8 | – |
| **S2** | Kunde reicht seinen Antrag ein und erhält eine Antragsnummer | E01-REQ-01 … E01-REQ-12, E01-REQ-18 | INV-8 | OKR-1 |
| **S3** | Demo: Rollen-Umschalter und „Demo zurücksetzen“ | E01-REQ-15, E01-REQ-16 | – | – |

## Done when

- Ein vollständiger Antrag hat auf der veröffentlichten Seite den Status ERFASST und eine Antragsnummer; jeder Fall aus `01-antrag-erfassen.feature` ist im Gherkin-Lauf grün.
- Das INV-8-Szenario in `01-antrag-erfassen.feature` ist grün.
- Rollen-Umschalter und „Demo zurücksetzen“ funktionieren auf GitHub Pages.
- Der Release-Test gibt die P95-Zeit vom Absenden bis zur Anzeige aus (OKR-1).

## Boundaries

- Non-goal: Prüfung und Entscheidung des Antrags — owner epic-e02-regelbasierte-pruefung.
- Non-goal: echte Anmeldung; der Rollen-Umschalter ersetzt sie.
- Non-goal: Auskunfts-Profil und Score im Antragsformular — sie stehen im Demo-Bedienfeld von E02.
- Touch point: Hosting GitHub Pages — S1 richtet das Deployment ein.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md, section Capabilities
- prd — MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md, section Epic map (E01)
- spec — MyCredit/specs/features/01-antrag-erfassen.feature
- companion — MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md

## Notes

- Decision (2026-12-07): S1 ist eine hitl-Story statt eines Architektur-Spines; der Autor legt Stack, Antrag-Schema und Speicher-Schnittstelle mit fest. S2, S3 und E02 warten nur auf S1.
- Decision (2026-12-07): S2 und S3 laufen parallel; beide brauchen nur S1.
- Assumption: Passt die gespeicherte Schema-Version nicht zur App, verwirft MyCredit die gespeicherten Daten; die Demo ist danach leer.
- Decision (2026-12-07, Autor, Story 1.3): Keine Beispielanträge; die Demo ist beim ersten Besuch und nach jedem Zurücksetzen leer.
- Decision (2026-12-07, Autor, Story 1.3): Vor E04 zeigt die Sicht Sachbearbeiter alle gespeicherten Anträge als Tabelle nur zum Lesen.
- Dropped: E01-REQ-17 (Beispielanträge laden), 2026-12-07; die ID wird nicht neu vergeben.
- Assumption: Ohne eigenen UX-Entwurf legt der Builder Layout und Zustände fest; Texte kommen aus der Feature-Datei.
