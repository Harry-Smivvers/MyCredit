---
type: epic
title: "E04: Sachbearbeiter-Arbeitsplatz"
parent: initiative-mycredit-v1
covers: [CAP-3, CAP-5, E04]
okrs: []
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-7, INV-10, INV-11]
sources:
  - MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md
  - MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md
  - MyCredit/specs/features/05-sachbearbeiter.feature
  - MyCredit/specs/features/06-mitteilung.feature
companions:
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
after: []
refined: true
risk: high
---

# E04: Sachbearbeiter-Arbeitsplatz

## Description

Der Sachbearbeiter sieht in einer Arbeitsliste Grenzfälle und Überprüfungen auf Kundenwunsch, öffnet die Detailansicht mit Kennzahlen und ausgelösten Regeln, entscheidet mit Pflichtbegründung oder stellt eine Rückfrage. Der Verlauf je Antrag zeigt alle Entscheidungen. Startmaterial ist `05-sachbearbeiter.feature`.

## Outcome

Ein Sachbearbeiter entscheidet Grenzfälle und Überprüfungen belegbar mit Begründung, und die Revision kann jede Entscheidung im Verlauf gegen die damalige Regelwerk-Version prüfen (UJ-4).

## OKRs

Kein OKR direkt; das Epic trägt INV-2, INV-3 und INV-7.

## Invariants

- **INV-1 — Entscheidungsprotokoll:** MyCredit muss zu jeder Entscheidung Regelwerk-Version, Eingangswerte, ausgelöste Regeln und Zeitpunkt speichern.
- **INV-2 — Protokoll manuell:** MyCredit muss zu jeder manuellen Entscheidung zusätzlich Begründung und Sachbearbeiter speichern.
- **INV-3 — Pflichtbegründung:** FALLS ein Sachbearbeiter ohne Begründung entscheidet, DANN muss MyCredit das Speichern der Entscheidung verweigern.
- **INV-4 — Keine Regel-IDs für Kunden:** MyCredit muss dem Kunden jeden Grund nur als Grundtext in Alltagssprache zeigen.
- **INV-5 — Alle Gründe:** WENN MyCredit einen Antrag ablehnt, muss MyCredit alle ausgelösten Ablehnungsgründe nennen.
- **INV-7 — Überprüfung in der Arbeitsliste:** WENN ein Kunde eine Überprüfung beantragt, muss MyCredit den Antrag als „Überprüfung auf Kundenwunsch“ in die Arbeitsliste stellen.
- **INV-10 — Ablehnung ohne Ausnahme:** FALLS die Prüfung die Rückzahlung als nicht wahrscheinlich bewertet, DANN muss MyCredit den Antrag ablehnen.
- **INV-11 — Vorläufige Zusage:** MyCredit muss jede Zusage als „vorläufige Zusage“ bezeichnen.

## Requirements

- **E04-REQ-01 — Arbeitsliste:** MyCredit muss in der Sicht Sachbearbeiter alle Anträge mit Status MANUELLE_PRUEFUNG in einer Arbeitsliste zeigen.
- **E04-REQ-02 — Andere Status:** FALLS ein Antrag einen anderen Status als MANUELLE_PRUEFUNG hat, DANN muss MyCredit ihn aus der Arbeitsliste weglassen.
- **E04-REQ-03 — Älteste zuerst:** MyCredit muss die Arbeitsliste nach Antragstag sortieren, den ältesten Antrag zuerst.
- **E04-REQ-04 — Kennzeichnung Überprüfung:** WENN der Kunde eine Überprüfung beantragt hat, muss die Arbeitsliste den Antrag als „Überprüfung auf Kundenwunsch“ kennzeichnen.
- **E04-REQ-05 — Detailansicht:** WENN der Sachbearbeiter einen Antrag öffnet, muss MyCredit die Angaben des Kunden zeigen.
- **E04-REQ-06 — Kennzahlen:** WENN der Sachbearbeiter einen Antrag öffnet, muss MyCredit frei verfügbaren Betrag, Monatsrate, Belastungsquote und Score zeigen.
- **E04-REQ-07 — Fehlende Kennzahlen:** FALLS die Prüfung eine Kennzahl nicht berechnet hat, DANN muss MyCredit an ihrer Stelle „nicht berechnet“ zeigen.
- **E04-REQ-08 — Regeln:** WENN der Sachbearbeiter einen Antrag öffnet, muss MyCredit jede ausgelöste Regel mit Regel-ID und Grundtext zeigen.
- **E04-REQ-09 — Standpunkt zeigen:** WENN eine Überprüfung mit Standpunkt vorliegt, muss die Detailansicht den Standpunkt des Kunden zeigen.
- **E04-REQ-10 — Entscheiden:** WENN der Sachbearbeiter Zusage oder Ablehnung mit Begründung wählt, muss MyCredit den Antrag auf ZUGESAGT oder ABGELEHNT setzen.
- **E04-REQ-11 — Pflichtbegründung:** FALLS die Begründung leer ist oder nur Leerzeichen enthält, DANN muss MyCredit das Speichern der Entscheidung verweigern.
- **E04-REQ-12 — Hinweis Begründung:** FALLS die Begründung fehlt, DANN muss MyCredit „Bitte begründen Sie Ihre Entscheidung“ zeigen.
- **E04-REQ-13 — Keine Zusage bei Ausschluss:** FALLS die Prüfung eine KO-Regel, HH-01, EN-05 oder EN-06 ausgelöst hat, DANN muss MyCredit die Zusage verweigern.
- **E04-REQ-14 — Sperre erklären:** WENN die Zusage ausgeschlossen ist, muss MyCredit dem Sachbearbeiter die sperrenden Regeln nennen.
- **E04-REQ-15 — Protokoll manuell:** MyCredit muss je manueller Entscheidung Regelwerk-Version, Eingangswerte, ausgelöste Regeln, Zeitpunkt, Begründung und Sachbearbeiter speichern.
- **E04-REQ-16 — Verlauf anhängen:** WENN MyCredit eine manuelle Entscheidung speichert, muss MyCredit sie an den Verlauf anhängen, ohne frühere Einträge zu ändern.
- **E04-REQ-17 — Mitteilung Zusage:** WENN der Sachbearbeiter zugesagt hat, muss MyCredit dem Kunden die vorläufige Zusage mit Konditionen zeigen.
- **E04-REQ-18 — Mitteilung Ablehnung:** WENN der Sachbearbeiter abgelehnt hat, muss MyCredit „Ihr Antrag wurde nach persönlicher Prüfung leider abgelehnt“ zeigen.
- **E04-REQ-19 — Gründe nach Prüfung:** WENN der Sachbearbeiter abgelehnt hat, muss die Mitteilung die Grundtexte der ausgelösten Regeln ohne Regel-IDs zeigen.
- **E04-REQ-20 — Begründung intern:** MyCredit muss die Begründung des Sachbearbeiters vor dem Kunden verbergen.
- **E04-REQ-21 — Keine zweite Überprüfung:** FALLS ein Sachbearbeiter abgelehnt hat, DANN muss MyCredit die Schaltfläche „Überprüfung beantragen“ ausblenden.
- **E04-REQ-22 — Alle Anträge:** MyCredit muss in der Sicht Sachbearbeiter unter der Arbeitsliste die Tabelle aller Anträge zeigen.
- **E04-REQ-23 — Verlauf ansehen:** WENN der Sachbearbeiter einen Antrag öffnet, muss MyCredit alle Einträge des Verlaufs in zeitlicher Reihenfolge zeigen.
- **E04-REQ-24 — Nur lesen:** FALLS ein geöffneter Antrag nicht den Status MANUELLE_PRUEFUNG hat, DANN muss MyCredit ihn ohne Entscheidungsaktionen zeigen.
- **E04-REQ-25 — Rückfrage stellen (optional):** WENN der Sachbearbeiter eine Rückfrage stellt, muss MyCredit den Antrag auf RUECKFRAGE setzen.
- **E04-REQ-26 — Leere Rückfrage (optional):** FALLS die Rückfrage leer ist, DANN muss MyCredit das Speichern der Rückfrage verweigern.
- **E04-REQ-27 — Rückfrage sehen (optional):** WENN ein Antrag den Status RUECKFRAGE hat, muss MyCredit dem Kunden die Rückfrage mit einem Antwortfeld zeigen.
- **E04-REQ-28 — Antwort (optional):** WENN der Kunde die Rückfrage beantwortet, muss MyCredit den Antrag auf MANUELLE_PRUEFUNG setzen.
- **E04-REQ-29 — Leere Antwort (optional):** FALLS die Antwort leer ist, DANN muss MyCredit das Speichern der Antwort verweigern.
- **E04-REQ-30 — Antwort zeigen (optional):** WENN eine Antwort vorliegt, muss die Detailansicht Rückfrage und Antwort zeigen.
- **E04-REQ-31 — Rückfrage im Verlauf (optional):** WENN eine Rückfrage oder Antwort gespeichert wird, muss MyCredit sie mit Zeitpunkt an den Verlauf anhängen.
- **E04-REQ-32 — Kennzeichnung bleibt (optional):** WENN eine Überprüfung nach einer Rückfrage in die Arbeitsliste zurückkehrt, muss MyCredit die Kennzeichnung „Überprüfung auf Kundenwunsch“ behalten.
- **E04-REQ-33 — Hinweis Freitext (optional):** MyCredit muss am Antwortfeld darum bitten, keine besonders sensiblen Daten wie Gesundheit oder Religion einzutragen.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Sachbearbeiter entscheidet Grenzfälle und Überprüfungen mit Begründung; Verlauf und Mitteilung | E04-REQ-01 … E04-REQ-24 | INV-1, INV-2, INV-3, INV-4, INV-5, INV-7, INV-10, INV-11 | – |
| **S2** | Optional: Rückfrage an den Kunden und seine Antwort | E04-REQ-25 … E04-REQ-33 | INV-7 | – |

## Done when

- Ein Grenzfall (MANUELLE_PRUEFUNG) und eine Überprüfung auf Kundenwunsch lassen sich mit Begründung entscheiden; der Verlauf zeigt die automatische und die manuelle Entscheidung mit Begründung, Sachbearbeiter und Zeitpunkt (INV-1, INV-2).
- Eine Entscheidung ohne Begründung wird nicht gespeichert; das Szenario ist grün (INV-3).
- Die Arbeitsliste kennzeichnet beantragte Überprüfungen als „Überprüfung auf Kundenwunsch“; das Szenario ist grün (INV-7).
- Optional für das Release am 08.12.2026: Rückfrage an den Kunden; fehlt sie, entfällt UJ-3 bis zum Nachziehen.

## Boundaries

- Non-goal: echte Anmeldung; die Rolle kommt aus dem Umschalter von E01.
- Non-goal: eigene Sicht für Revision und Aufsicht; sie nutzt den Verlauf je Antrag.
- Touch point: Entscheidung und Verlauf — lesen und anhängen; owner: epic-e02-regelbasierte-pruefung.
- Touch point: Überprüfungsantrag — kommt aus der Kundensicht; owner: epic-e03-mitteilung-und-kundenrechte (S3).
- Touch point: Mitteilung in der Sicht Antragsteller — S1 und S2 erweitern sie; owner: epic-e03-mitteilung-und-kundenrechte.
- Touch point: Konditionen bei manueller Zusage — nutzen; owner: epic-e03-mitteilung-und-kundenrechte (S2).

## References

- parent — MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md, section Capabilities
- prd — MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md, section Epic map (E04)
- spec — MyCredit/specs/features/05-sachbearbeiter.feature
- spec — MyCredit/specs/features/06-mitteilung.feature
- companion — MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md

## Notes

- Decision (2026-12-07): Die Rückfrage ist für das Release am 08.12.2026 optional.
- Decision (2026-12-07): Schnitt in zwei Stories; die optionale Rückfrage ist S2 und enthält auch die Kundenseite (annahmen.md A-04, A-21).
- Decision (2026-12-07): Kein prd-epic, UX- oder Architektur-Companion; offene Punkte sind als Annahmen in annahmen.md festgehalten (A-09).
- Assumption: INV-10 heißt für die manuelle Prüfung: keine Zusage bei KO-Regeln, HH-01, EN-05, EN-06 (annahmen.md A-22).
- Assumption: Die Tabelle aller Anträge aus E01-S3 bleibt unter der Arbeitsliste erhalten (annahmen.md A-25).
