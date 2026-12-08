---
id: 3
type: story
title: "Kunde beantragt die Überprüfung durch eine Person"
parent: epic-e03-mitteilung-und-kundenrechte
covers: [E03-REQ-20, E03-REQ-21, E03-REQ-22, E03-REQ-23, E03-REQ-24, E03-REQ-25]
okrs: []
invariants: [INV-7]
context:
  - MyCredit/specs/features/06-mitteilung.feature
  - MyCredit/specs/features/05-sachbearbeiter.feature
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
after: [1]
refined: true
hitl: false
risk: high
---

# Kunde beantragt die Überprüfung durch eine Person

## Description

Nach einer automatischen Ablehnung gibt der Kunde freiwillig seinen Standpunkt an und beantragt die Überprüfung; der Antrag steht danach gekennzeichnet zur manuellen Prüfung.

## Requirements

- **Szenarien zuerst:** Vor dem Code muss `06-mitteilung.feature` Szenarien zu Standpunkt, Statuswechsel und einmaliger Überprüfung enthalten.
- **E03-REQ-20 — Überprüfung anbieten:** WENN MyCredit einen Antrag automatisch abgelehnt hat, muss die Mitteilung die Schaltfläche „Überprüfung beantragen“ zeigen.
- **E03-REQ-21 — Standpunkt:** MyCredit muss vor dem Beantragen der Überprüfung ein freiwilliges Textfeld für den Standpunkt des Kunden anbieten.
- **E03-REQ-22 — Überprüfung beantragen:** WENN der Kunde eine Überprüfung beantragt, muss MyCredit den Antrag auf MANUELLE_PRUEFUNG setzen.
- **E03-REQ-23 — Überprüfung festhalten:** WENN der Kunde eine Überprüfung beantragt, muss MyCredit „Überprüfung auf Kundenwunsch“, Standpunkt und Zeitpunkt an den Verlauf anhängen.
- **E03-REQ-24 — Nur einmal:** FALLS für einen Antrag bereits eine Überprüfung beantragt wurde, DANN muss MyCredit keine weitere Überprüfung anbieten.
- **E03-REQ-25 — Hinweis Freitext:** MyCredit muss am Textfeld für den Standpunkt darum bitten, keine besonders sensiblen Daten wie Gesundheit oder Religion einzutragen.

## Invariants & Boundaries

- Binding invariants: `INV-7` (Überprüfung in der Arbeitsliste)
- Must not change: Die automatische Entscheidung im Verlauf; Antrag-Schema v1; Arbeitsliste und manuelle Entscheidung baut E04.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E03-REQ-20 | automatisch abgelehnten Antrag öffnen | Schaltfläche „Überprüfung beantragen“ | Gherkin |
| E03-REQ-21 | ohne Standpunkt beantragen | Überprüfung wird angenommen | Gherkin |
| E03-REQ-22, -23 (INV-7) | mit Standpunkt beantragen | Status MANUELLE_PRUEFUNG; Verlauf mit Kennzeichnung, Standpunkt, Zeitpunkt; erste Entscheidung unverändert | Gherkin |
| E03-REQ-24 | Antrag nach dem Beantragen erneut öffnen | keine Schaltfläche, Hinweis auf laufende Prüfung | Negativtest |
| E03-REQ-25 | Textfeld ansehen | Bitte, keine sensiblen Daten einzutragen | Gherkin |

Verify: Im lokalen Build beantragt der Kunde zu einer Ablehnung mit Standpunkt die Überprüfung; danach zeigt die Sicht Sachbearbeiter den Antrag mit Status „In manueller Prüfung“, und der Gherkin-Lauf ist grün.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e03-mitteilung-und-kundenrechte/epic-e03-mitteilung-und-kundenrechte.md, section Requirements
- spec — MyCredit/specs/features/06-mitteilung.feature
- spec — MyCredit/specs/features/05-sachbearbeiter.feature
- companion — MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md

## Notes

- Assumption: Eine Überprüfung lässt sich nur nach automatischer Ablehnung beantragen, wie im Zustandsmodell des PRD; nach automatischer Zusage erscheint nur der Hinweis (annahmen.md A-18).
- Assumption: Standpunkt freiwillig, höchstens 1.000 Zeichen, eine Überprüfung je Antrag (annahmen.md A-19).
- Assumption: Der Überprüfungsantrag ist ein Eintrag im Verlauf; das Antrag-Schema v1 bleibt unverändert (annahmen.md A-20).
- Risk high: Geht eine beantragte Überprüfung verloren, ist ein Kundenrecht verletzt. Zusätzliche Prüfung: Antrag nach Neuladen der Seite erneut ansehen.
