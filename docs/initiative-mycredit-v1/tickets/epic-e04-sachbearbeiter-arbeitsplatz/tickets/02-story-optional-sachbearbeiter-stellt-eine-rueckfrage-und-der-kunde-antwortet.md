---
id: 2
type: story
title: "Optional: Sachbearbeiter stellt eine Rückfrage und der Kunde antwortet"
parent: epic-e04-sachbearbeiter-arbeitsplatz
covers: [E04-REQ-25, E04-REQ-26, E04-REQ-27, E04-REQ-28, E04-REQ-29, E04-REQ-30, E04-REQ-31, E04-REQ-32, E04-REQ-33]
okrs: []
invariants: [INV-7]
context:
  - MyCredit/specs/features/05-sachbearbeiter.feature
  - MyCredit/specs/features/06-mitteilung.feature
after: [1, "3.1"]
refined: true
hitl: false
risk: medium
---

# Optional: Sachbearbeiter stellt eine Rückfrage und der Kunde antwortet

## Description

Der Sachbearbeiter fragt beim Kunden nach, der Kunde antwortet in seiner Sicht, und der Antrag kehrt mit der Antwort in die Arbeitsliste zurück (UJ-3). Optional für das Release am 08.12.2026, wird im unbeaufsichtigten Lauf aber gebaut (annahmen.md A-04).

## Requirements

- **Szenarien zuerst:** Vor dem Code muss `05-sachbearbeiter.feature` Szenarien zu leerer Rückfrage, leerer Antwort und Verlauf enthalten.
- **E04-REQ-25 — Rückfrage stellen:** WENN der Sachbearbeiter eine Rückfrage stellt, muss MyCredit den Antrag auf RUECKFRAGE setzen.
- **E04-REQ-26 — Leere Rückfrage:** FALLS die Rückfrage leer ist, DANN muss MyCredit das Speichern der Rückfrage verweigern.
- **E04-REQ-27 — Rückfrage sehen:** WENN ein Antrag den Status RUECKFRAGE hat, muss MyCredit dem Kunden die Rückfrage mit einem Antwortfeld zeigen.
- **E04-REQ-28 — Antwort:** WENN der Kunde die Rückfrage beantwortet, muss MyCredit den Antrag auf MANUELLE_PRUEFUNG setzen.
- **E04-REQ-29 — Leere Antwort:** FALLS die Antwort leer ist, DANN muss MyCredit das Speichern der Antwort verweigern.
- **E04-REQ-30 — Antwort zeigen:** WENN eine Antwort vorliegt, muss die Detailansicht Rückfrage und Antwort zeigen.
- **E04-REQ-31 — Rückfrage im Verlauf:** WENN eine Rückfrage oder Antwort gespeichert wird, muss MyCredit sie mit Zeitpunkt an den Verlauf anhängen.
- **E04-REQ-32 — Kennzeichnung bleibt:** WENN eine Überprüfung nach einer Rückfrage in die Arbeitsliste zurückkehrt, muss MyCredit die Kennzeichnung „Überprüfung auf Kundenwunsch“ behalten.
- **E04-REQ-33 — Hinweis Freitext:** MyCredit muss am Antwortfeld darum bitten, keine besonders sensiblen Daten wie Gesundheit oder Religion einzutragen.

## Invariants & Boundaries

- Binding invariants: `INV-7` (Überprüfung in der Arbeitsliste)
- Must not change: Entscheidung mit Pflichtbegründung aus S1; Mitteilungen aus E03; Antrag-Schema v1.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E04-REQ-25, -27 | Rückfrage zu den Gehaltsnachweisen stellen | Status RUECKFRAGE; Kunde sieht Rückfrage und Antwortfeld; nicht in der Arbeitsliste | Gherkin aus 05 und 06 |
| E04-REQ-26 | leere Rückfrage | nichts gespeichert | Negativtest |
| E04-REQ-28, -30 | Kunde antwortet | Status MANUELLE_PRUEFUNG; Antrag in der Arbeitsliste mit Antwort | Gherkin |
| E04-REQ-29 | leere Antwort | nichts gespeichert, Status bleibt RUECKFRAGE | Negativtest |
| E04-REQ-31 | Frage und Antwort gespeichert | beide mit Zeitpunkt im Verlauf; frühere Einträge unverändert | Gherkin |
| E04-REQ-32 (INV-7) | Rückfrage zu einer Überprüfung | nach der Antwort weiter „Überprüfung auf Kundenwunsch“ | neues Gherkin-Szenario |
| E04-REQ-33 | Antwortfeld ansehen | Bitte, keine sensiblen Daten einzutragen | Gherkin |

Verify: Im lokalen Build stellt der Sachbearbeiter eine Rückfrage, der Kunde antwortet, der Antrag steht mit Antwort wieder in der Arbeitsliste und lässt sich entscheiden; alle Szenarien aus 05-sachbearbeiter.feature und „Hinweis auf Rückfrage“ aus 06-mitteilung.feature sind grün.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e04-sachbearbeiter-arbeitsplatz/epic-e04-sachbearbeiter-arbeitsplatz.md, section Requirements
- spec — MyCredit/specs/features/05-sachbearbeiter.feature
- spec — MyCredit/specs/features/06-mitteilung.feature

## Notes

- Decision (2026-12-07): Frage und Antwort liegen vollständig in dieser Story, damit E03 nicht auf E04 wartet (annahmen.md A-21).
- Assumption: Die Antwort ist nur Text; Dateien lassen sich nicht hochladen (annahmen.md A-21).
