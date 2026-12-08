---
type: epic
title: "E05: Angebot"
parent: initiative-mycredit-v1
covers: [CAP-6, E05]
okrs: [OKR-5]
invariants: [INV-11, INV-12]
sources:
  - MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md
  - MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/specs/features/06-mitteilung.feature
after: []
refined: true
risk: high
---

# E05: Angebot

## Description

Zu einer vorläufigen Zusage zeigt MyCredit ein Angebot: Sollzins nach Score, effektiver Jahreszins, Monatsrate, Gesamtbetrag, Ratenplan und Hinweis auf das 14-tägige Widerrufsrecht, ohne Gebühren. Die Startseite zeigt ein repräsentatives Beispiel mit Zwei-Drittel-Zins; Vertrag, Legitimation und Auszahlung erscheinen nur als Status.

## Outcome

Der Kunde sieht zu seiner vorläufigen Zusage ein vollständiges Angebot, dessen effektiver Jahreszins höchstens 0,01 Prozentpunkte von der Referenzrechnung nach PAngV abweicht (OKR-5 Good).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-5 | Abweichung des effektiven Jahreszinses von einer Referenzrechnung nach PAngV | keiner | ≤ 0,05 Prozentpunkte | ≤ 0,01 Prozentpunkte | exakt auf zwei Nachkommastellen | Testfälle gegen Referenzwerte, je Release | offen |

## Invariants

- **INV-11 — Vorläufige Zusage:** MyCredit muss jede Zusage als „vorläufige Zusage“ bezeichnen.
- **INV-12 — Ohne KI:** MyCredit muss jede automatische Entscheidung nur nach festen, versionierten Regeln treffen.

## Requirements

- **E05-REQ-01 — Angebot:** WENN ein Antrag vorläufig zugesagt ist, muss die Mitteilung ein Angebot mit den vorhandenen Konditionen und Ratenplan zeigen.
- **E05-REQ-02 — Ohne Gebühren:** MyCredit muss im Angebot angeben, dass keine Gebühren anfallen.
- **E05-REQ-03 — Widerrufshinweis:** MyCredit muss im Angebot auf das 14-tägige Widerrufsrecht hinweisen.
- **E05-REQ-04 — Status nach Zusage:** WENN die Mitteilung ein Angebot zeigt, muss sie Vertrag, Legitimation und Auszahlung als Status zeigen.
- **E05-REQ-05 — Nur Anzeige:** MyCredit muss diese drei Status ohne Bedienelemente und ohne Speicherung darstellen.
- **E05-REQ-06 — Kein Angebot:** FALLS keine vorläufige Zusage mit Konditionen vorliegt, DANN muss MyCredit Angebot, Widerrufshinweis und Status weglassen.
- **E05-REQ-07 — Repräsentatives Beispiel:** MyCredit muss auf der Startseite ein repräsentatives Beispiel mit Zwei-Drittel-Zins zeigen.
- **E05-REQ-08 (OKR-5) — Effektivzins genau:** MyCredit muss den effektiven Jahreszins mit höchstens 0,01 Prozentpunkten Abweichung von der Referenzrechnung berechnen.

## Done when

- FA-2: `04-entscheidung.feature` enthält vor dem Code Szenarien zum effektiven Jahreszins mit Referenzwerten nach der in OQ-2 festgelegten Methode; die Szenarien sind grün (OKR-5 mindestens Passable).
- FA-2: Das Angebot zeigt den effektiven Jahreszins neben Sollzins, Monatsrate und Gesamtbetrag; das Szenario ist grün.
- Die Regeln „Sollzins nach Score“ und „Rate und Gesamtbetrag zum Angebotszins“ aus `04-entscheidung.feature` sind grün.
- Das Angebot zeigt den Hinweis auf das 14-tägige Widerrufsrecht; die Startseite zeigt das repräsentative Beispiel mit Zwei-Drittel-Zins.
- Nach einer Zusage zeigt der Antrag die Status Vertrag, Legitimation und Auszahlung ohne eigene Funktion.
- Optional für das Release am 08.12.2026: Ratenplan mit Zins- und Tilgungsanteil und Restschuld 0,00 € nach der letzten Rate.

## Boundaries

- Non-goal: Gebühren; vollständige Europäische Standardinformationen nach gesetzlichem Muster.
- Non-goal: Vertrag, Legitimation und Auszahlung als eigene Funktion.
- Touch point: Zusage und Score — lesen; owner: epic-e02-regelbasierte-pruefung.
- Touch point: Zinsstaffel im Regelwerk — lesen; owner: epic-e02-regelbasierte-pruefung.
- Touch point: Anzeige von Konditionen und effektivem Jahreszins in der Zusage-Mitteilung; owner: epic-e03-mitteilung-und-kundenrechte.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md, section Capabilities
- prd — MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md, section Epic map (E05)
- spec — MyCredit/specs/features/04-entscheidung.feature
- spec — MyCredit/specs/features/06-mitteilung.feature

## Notes

- Decision (2026-12-07): FA-2 (effektiver Jahreszins) liegt vollständig in E05, auch die Ergänzung von `04-entscheidung.feature`; das weicht von der PRD-Notiz zu E02 ab.
- Decision (2026-12-07): Der Ratenplan ist für das Release am 08.12.2026 optional.
- Decision (2026-12-07): E03-S2 baut Sollzins nach Score, Rate, Gesamtbetrag, effektiven Jahreszins ohne Gebühren und Ratenplan minimal mit (annahmen.md A-06, A-16, A-17). Beim Verfeinern von E05 darauf aufbauen; OQ-2 bestätigt oder ersetzt die vorläufige Methode.
- Decision (2026-12-08): OQ-1 geklärt — keine vollständigen Europäischen Standardinformationen; das Angebot zeigt die vorhandenen Konditionen plus Widerrufshinweis.
- Decision (2026-12-08): OQ-2 geklärt — die vorhandene Methode für den effektiven Jahreszins gilt (annahmen.md A-16).
- Decision (2026-12-08): Vertrag, Legitimation und Auszahlung sind nur Anzeige ohne Funktion; kein Annehmen, Ablehnen oder Verfall; das Antrag-Schema v1 bleibt.
- Decision (2026-12-08): E05 ist eine Story und baut auf dem Code aus E03-S2 auf.
- Decision (2026-12-08): Kein prd-epic, UX- oder Architektur-Companion; der Auftraggeber hat die offenen Punkte selbst entschieden.
