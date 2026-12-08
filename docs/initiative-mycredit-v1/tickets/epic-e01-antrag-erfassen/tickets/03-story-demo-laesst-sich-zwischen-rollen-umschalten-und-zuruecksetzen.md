---
id: 3
type: story
title: "Demo lässt sich zwischen Rollen umschalten und zurücksetzen"
parent: epic-e01-antrag-erfassen
covers: [E01-REQ-15, E01-REQ-16]
okrs: []
invariants: []
context:
  - MyCredit/specs/features/01-antrag-erfassen.feature
after: [1]
refined: true
hitl: false
risk: low
---

# Demo lässt sich zwischen Rollen umschalten und zurücksetzen

## Description

Der Nutzer wechselt per Umschalter zwischen den Sichten Antragsteller und Sachbearbeiter, ohne echte Anmeldung, und setzt die Demo mit einer Schaltfläche auf den leeren Anfangsstand zurück.

## Requirements

- **Szenarien zuerst:** Vor dem Code muss eine Feature-Datei unter `MyCredit/specs/features/` Szenarien zu Rollen-Umschalter und „Demo zurücksetzen“ enthalten.
- **E01-REQ-15 — Rollen-Umschalter:** WENN der Nutzer den Rollen-Umschalter betätigt, muss MyCredit zwischen der Sicht Antragsteller und der Sicht Sachbearbeiter wechseln.
- **E01-REQ-15 — Rolle merken:** WENN der Nutzer die Seite neu lädt, muss MyCredit die zuletzt gewählte Rolle zeigen.
- **E01-REQ-16 — Demo zurücksetzen:** WENN der Nutzer „Demo zurücksetzen“ wählt, muss MyCredit alle gespeicherten Daten löschen.
- **E01-REQ-16 — Bestätigung:** WENN der Nutzer „Demo zurücksetzen“ wählt, muss MyCredit vor dem Löschen eine Bestätigung verlangen.
- **E01-REQ-15 — Sicht Sachbearbeiter vor E04:** WENN die Sicht Sachbearbeiter erscheint, muss MyCredit alle Anträge als Tabelle nur zum Lesen zeigen.

## Invariants & Boundaries

- Must not change: Speicher-Schnittstelle aus E01-S1; Arbeitsliste, Detailansicht und Entscheidungen der Sachbearbeiter-Sicht baut E04.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E01-REQ-15 | Umschalter auf Sachbearbeiter | Sicht Sachbearbeiter sichtbar | Gherkin |
| E01-REQ-15 | Rolle Sachbearbeiter, Seite neu laden | Sicht Sachbearbeiter bleibt | Gherkin |
| E01-REQ-15 | Sicht Sachbearbeiter mit eingereichtem Antrag / ohne Anträge | Tabellenzeile je Antrag, nur lesen / „Noch keine Anträge“ | Gherkin |
| E01-REQ-16 | eigener Antrag vorhanden, „Demo zurücksetzen“ bestätigen / abbrechen | kein Antrag mehr gespeichert / Antrag bleibt | Gherkin |

Verify: Im Build wechselt der Umschalter die Sicht, die Sicht Sachbearbeiter zeigt alle Anträge als Tabelle, und nach bestätigtem „Demo zurücksetzen“ ist die Demo leer.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e01-antrag-erfassen/epic-e01-antrag-erfassen.md, section Requirements
- spec — MyCredit/specs/features/07-demo-rollen-und-zuruecksetzen.feature

## Notes

- Decision (2026-12-07, Autor): Keine Beispielanträge; E01-REQ-17 entfällt.
- Decision (2026-12-07, Autor): Die Sicht Sachbearbeiter zeigt bis E04 alle Anträge als Tabelle nur zum Lesen.
- Aus E01-S2: Die Antragsnummer ist MC-<Jahr>-<6 Stellen> und ergibt sich aus der Zahl gespeicherter Anträge (Sammlung 'antraege'). Anträge daher nur alle zusammen löschen, sonst entstehen doppelte Nummern.
