---
id: 4
type: story
title: "Optional: Regelwerk lässt sich zur Laufzeit im Demo-Bedienfeld ändern"
parent: epic-e02-regelbasierte-pruefung
covers: [E02-REQ-29, E02-REQ-30, E02-REQ-31, E02-REQ-32]
okrs: []
invariants: [INV-1, INV-12]
context:
  - MyCredit/specs/features/04-entscheidung.feature
after: [2, "1.3"]
refined: true
hitl: false
risk: medium
---

# Optional: Regelwerk lässt sich zur Laufzeit im Demo-Bedienfeld ändern

## Description

Im Demo-Bedienfeld lassen sich die Zahlen des Regelwerks ändern; jede gespeicherte Änderung ergibt eine neue Regelwerk-Version, nach der neue Prüfungen laufen, während alte Entscheidungen ihre Version behalten. Optional für das Release am 08.12.2026.

## Requirements

- **Szenarien zuerst:** Vor dem Code muss `04-entscheidung.feature` Szenarien zu neuer Regelwerk-Version, widersprüchlichen Werten und Rückkehr zur Datei-Version enthalten.
- **E02-REQ-29 — Regelwerk bearbeiten:** WENN der Nutzer im Demo-Bedienfeld geänderte Regelwerk-Werte speichert, muss MyCredit eine neue Regelwerk-Version anlegen.
- **E02-REQ-30 — Neue Version gilt:** WENN MyCredit eine neue Regelwerk-Version angelegt hat, muss MyCredit neue Prüfungen nach dieser Version durchführen.
- **E02-REQ-31 — Widersprüchliche Werte:** FALLS eine untere Schwelle die zugehörige obere Schwelle erreicht oder übersteigt, DANN muss MyCredit das Speichern der Regelwerk-Werte verweigern.
- **E02-REQ-32 — Zurück zur Datei:** WENN der Nutzer „Demo zurücksetzen“ wählt, muss MyCredit die Regelwerk-Version aus der Datei wieder aktivieren.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Entscheidungsprotokoll), `INV-12` (Ohne KI)
- Must not change: Regelwerk-Datei v1 im Repo; gespeicherte Entscheidungen und ihre Versionsangabe.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-29, -30 | Score-Schwelle für EN-01 auf 550, Antrag mit Score 560, Quote 40 % | ZUGESAGT mit neuer Version im Protokoll | Gherkin |
| INV-1 | älterer Antrag nach der Änderung | Protokoll nennt weiter v1 | Gherkin |
| E02-REQ-31 | Belastungsgrenze unten 85 %, oben 80 % | Speichern verweigert, Version unverändert | Negativtest |
| E02-REQ-32 | „Demo zurücksetzen“ | v1 aus der Datei aktiv | Gherkin |

Verify: Nach Senken der Score-Schwelle für EN-01 auf 550 wird ein Antrag mit Score 560 vorläufig zugesagt und nennt die neue Version; ein älterer Antrag nennt weiter v1.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e02-regelbasierte-pruefung/epic-e02-regelbasierte-pruefung.md, section Requirements
- spec — MyCredit/specs/features/04-entscheidung.feature

## Notes

- Decision (2026-12-07): Optional für das Release am 08.12.2026.
- Assumption: Bearbeitbar sind nur Zahlenwerte (Schwellen, Prüfzins, Pauschale), keine Regel-IDs, Grundtexte oder Merkmalslisten.
- Aus 2.1: Beim Anlegen einer Regelwerk-Version eine schon vergebene Versionsnummer abweisen (E02-REQ-25, A-35); Prüfablauf und Bedienfeld nutzen bisher fest AKTUELLES_REGELWERK.
- Aus 2.2: Der Quotenvergleich in src/pruefung/entscheidung.ts (rateCent * 100 > schwelle * freiCent) ist nur bei ganzzahligen Schwellen exakt; sind Nachkommastellen editierbar, Grenzfälle absichern (A-40).
