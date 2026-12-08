---
id: 3
type: story
title: "Absenden führt direkt zur Entscheidung, das Referenzportfolio misst die Qualität"
parent: epic-e02-regelbasierte-pruefung
covers: [E02-REQ-01, E02-REQ-26, E02-REQ-27, E02-REQ-28]
okrs: [OKR-1, OKR-3, OKR-4]
invariants: [INV-1]
context:
  - MyCredit/specs/features/04-entscheidung.feature
after: [2, "1.2"]
refined: true
hitl: true
risk: high
---

# Absenden führt direkt zur Entscheidung, das Referenzportfolio misst die Qualität

## Description

Ein in E01 abgesendeter Antrag wird sofort geprüft und entschieden. Ein Lauf über das Referenzportfolio weist Dunkelverarbeitung, Treffergenauigkeit und Zeit bis zur Entscheidung aus. **Person:** Der Autor legt die Zusammensetzung des Referenzportfolios mit erwarteter Entscheidung je Antrag fest (OQ-4).

## Requirements

- **E02-REQ-01 — Prüfung starten:** WENN MyCredit einen Antrag mit Status ERFASST speichert, muss MyCredit die Prüfung ohne Sachbearbeiter durchführen.
- **OQ-4 — Referenzportfolio:** Das Referenzportfolio muss als Spec-Datei unter `MyCredit/specs/` je Antrag die fachlich erwartete Entscheidung enthalten.
- **E02-REQ-26 (OKR-3) — Dunkelverarbeitung messen:** WENN der Lauf über das Referenzportfolio endet, muss er den Anteil ohne Sachbearbeiter entschiedener Anträge ausgeben.
- **E02-REQ-27 (OKR-4) — Treffergenauigkeit messen:** WENN der Lauf über das Referenzportfolio endet, muss er den Anteil fachlich erwarteter Entscheidungen mit der ausgelösten Regel je Fall ausgeben.
- **E02-REQ-28 (OKR-1) — Zeit bis Entscheidung:** WENN der automatisierte Release-Test läuft, muss er die P95-Zeit vom Absenden bis zur gespeicherten Entscheidung ausgeben.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Entscheidungsprotokoll)
- Must not change: Formular und Validierung aus E01-S2; Prüflogik aus S1 und S2.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-01 | gültigen Antrag absenden | Status ZUGESAGT, ABGELEHNT oder MANUELLE_PRUEFUNG mit Protokoll | Gherkin Ende-zu-Ende |
| E02-REQ-26 (OKR-3) | Lauf über das Referenzportfolio | Anteil ohne Sachbearbeiter ≥ 90 % | Portfolio-Lauf |
| E02-REQ-27 (OKR-4) | Lauf über das Referenzportfolio | 100 % erwartete Entscheidungen, Regel je Fall | Portfolio-Lauf |
| E02-REQ-28 (OKR-1) | Release-Test | P95 ≤ 3 s bis zur gespeicherten Entscheidung | Automatisierter Test |

Verify: Auf GitHub Pages hat ein abgesendeter Antrag sofort einen Entscheidungsstatus; der Portfolio-Lauf zeigt OKR-4 = 100 %, OKR-3 ≥ 90 % und OKR-1 P95 ≤ 3 s.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e02-regelbasierte-pruefung/epic-e02-regelbasierte-pruefung.md, section Requirements
- spec — MyCredit/specs/features/04-entscheidung.feature

## Notes

- Open question: OQ-4 — Welche Anträge bilden das Referenzportfolio, und wie viele liegen bewusst in den Grenzfall-Zeilen? Das entscheidet der Autor in dieser Story vor dem ersten Messlauf.
- Risk high: Ein ungeeignetes Portfolio macht OKR-3 bedeutungslos. Zusätzliche Prüfung: Jede Zeile der Entscheidungstabelle und jedes KO-Kriterium kommt im Portfolio mindestens einmal vor.
