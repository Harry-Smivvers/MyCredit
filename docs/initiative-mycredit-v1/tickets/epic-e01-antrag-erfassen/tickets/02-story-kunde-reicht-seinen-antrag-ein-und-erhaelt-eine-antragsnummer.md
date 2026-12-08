---
id: 2
type: story
title: "Kunde reicht seinen Antrag ein und erhält eine Antragsnummer"
parent: epic-e01-antrag-erfassen
covers: [E01-REQ-01, E01-REQ-02, E01-REQ-03, E01-REQ-04, E01-REQ-05, E01-REQ-06, E01-REQ-07, E01-REQ-08, E01-REQ-09, E01-REQ-10, E01-REQ-11, E01-REQ-12, E01-REQ-18]
okrs: [OKR-1]
invariants: [INV-8]
context:
  - MyCredit/specs/features/01-antrag-erfassen.feature
after: [1]
refined: true
hitl: false
risk: medium
---

# Kunde reicht seinen Antrag ein und erhält eine Antragsnummer

## Description

Der Kunde füllt das Antragsformular in der Sicht Antragsteller aus und reicht es ein. Ein gültiger Antrag wird mit Status ERFASST gespeichert und zeigt eine Antragsnummer; ein ungültiger wird mit Hinweis am Feld abgewiesen.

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
- **E01-REQ-10 — Verwendungszweck:** Das Antragsformular muss den Verwendungszweck nur aus der festen Liste des Antrag-Schemas anbieten.
- **E01-REQ-11 — Hinweis Auskunftei:** WENN der Kunde der Auskunftei-Abfrage nicht zustimmt, muss MyCredit den Hinweis „Ohne Auskunftei-Abfrage können wir Ihren Antrag nicht positiv entscheiden“ zeigen.
- **E01-REQ-12 — Einreichen ohne Auskunftei:** WENN der Kunde ohne Zustimmung zur Auskunftei-Abfrage, aber sonst vollständig einreicht, muss MyCredit den Antrag mit Status ERFASST speichern.
- **E01-REQ-18 (OKR-1) — Zeitmessung:** WENN der automatisierte Release-Test läuft, muss er die P95-Zeit vom Absenden bis zur Anzeige des Ergebnisses ausgeben.

## Invariants & Boundaries

- Binding invariants: `INV-8` (Keine unzulässigen Daten)
- Must not change: Antrag-Schema aus E01-S1 nur über eine neue Schema-Version; Auskunfts-Profil und Score gehören nicht ins Formular (E02-S1).

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-01, -02 | alle Pflichtfelder gültig, Zustimmung erteilt | Status ERFASST, Antragsnummer sichtbar | Gherkin „Vollständiger Antrag wird angenommen“ |
| E01-REQ-04, -05 | je ein Pflichtfeld leer (11 Fälle) | „Bitte ausfüllen“ am Feld, nichts gespeichert | Gherkin-Szenariogrundriss |
| E01-REQ-06 | Zustimmung Datenverarbeitung fehlt | Hinweistext, nichts gespeichert | Gherkin |
| E01-REQ-07 | 999 / 1000 / 50000 / 50001 € | ungültig / gültig / gültig / ungültig | Gherkin-Grenzwerte |
| E01-REQ-08 | 11 / 12 / 84 / 85 Monate | ungültig / gültig / gültig / ungültig | Gherkin-Grenzwerte |
| E01-REQ-09 | −1 in einem der vier Betragsfelder | „Der Betrag darf nicht negativ sein“ | Gherkin |
| E01-REQ-10 | Auswahl Verwendungszweck | nur Einträge der festen Liste | Automatisierter Test |
| E01-REQ-11, -12 | Auskunftei-Zustimmung fehlt | Hinweis sichtbar, Antrag trotzdem ERFASST | Gherkin |
| E01-REQ-18 | Release-Test | P95-Zeit ausgegeben, ≤ 3 s | Automatisierter Test |

Verify: Auf GitHub Pages wird ein vollständiger Antrag mit Antragsnummer angenommen, ein Antrag ohne Nettoeinkommen zeigt „Bitte ausfüllen“, und alle Szenarien aus `01-antrag-erfassen.feature` sind grün.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e01-antrag-erfassen/epic-e01-antrag-erfassen.md, section Requirements
- spec — MyCredit/specs/features/01-antrag-erfassen.feature

## Notes

- Assumption: Bis E02-S3 die Prüfung anbindet, ist das angezeigte Ergebnis der Status ERFASST mit Antragsnummer; danach misst E01-REQ-18 bis zur Anzeige der Entscheidung.
- Assumption: Ohne eigenen UX-Entwurf legt der Builder das Layout fest; Texte kommen aus der Feature-Datei.
