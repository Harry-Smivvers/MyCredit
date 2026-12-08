---
id: 2
type: story
title: "Vorläufige Zusage zeigt Konditionen, effektiven Jahreszins und Ratenplan"
parent: epic-e03-mitteilung-und-kundenrechte
covers: [E03-REQ-14, E03-REQ-15, E03-REQ-16, E03-REQ-17, E03-REQ-18, E03-REQ-19]
okrs: []
invariants: [INV-11]
context:
  - MyCredit/specs/features/06-mitteilung.feature
  - MyCredit/specs/features/04-entscheidung.feature
after: [1]
refined: true
hitl: false
risk: high
---

# Vorläufige Zusage zeigt Konditionen, effektiven Jahreszins und Ratenplan

## Description

Die Mitteilung zur vorläufigen Zusage zeigt Konditionen, effektiven Jahreszins und Ratenplan. Die Berechnung ist der Mindestumfang aus E05, den E03 selbst mitbaut (annahmen.md A-06).

## Requirements

- **FA-2 zuerst:** Vor dem Code muss `06-mitteilung.feature` ein Szenario zum effektiven Jahreszins in der Zusage-Mitteilung enthalten.
- **Szenarien zuerst:** Vor dem Code muss `06-mitteilung.feature` im Ratenplan-Szenario auch die angepasste letzte Rate prüfen.
- **E03-REQ-14 — Konditionen zeigen:** WENN ein Antrag zugesagt ist, muss die Mitteilung Kreditbetrag, Laufzeit, Sollzins, Monatsrate und Gesamtbetrag zeigen.
- **E03-REQ-15 — Sollzins:** MyCredit muss den Sollzins aus dem Score der Entscheidung und der Zinsstaffel des Regelwerks bestimmen.
- **E03-REQ-16 — Rate und Gesamtbetrag:** MyCredit muss die Monatsrate als Annuität auf Cent runden und den Gesamtbetrag als Rate mal Laufzeit berechnen.
- **E03-REQ-17 — Effektiver Jahreszins:** WENN ein Antrag zugesagt ist, muss die Mitteilung den effektiven Jahreszins ohne Gebühren auf zwei Nachkommastellen zeigen.
- **E03-REQ-18 — Ratenplan:** WENN der Kunde den Ratenplan öffnet, muss MyCredit je Rate Zinsanteil, Tilgungsanteil und Restschuld zeigen.
- **E03-REQ-19 — Letzte Rate:** MyCredit muss die letzte Rate im Ratenplan so anpassen, dass die Restschuld 0,00 € beträgt.

## Invariants & Boundaries

- Binding invariants: `INV-11` (Vorläufige Zusage)
- Must not change: Entscheidung, Protokoll und Verlauf aus E02; Prüfzins und Prüfrate bleiben unabhängig vom Angebotszins; Widerrufshinweis, repräsentatives Beispiel und Status nach der Zusage bleiben bei E05.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E03-REQ-14, -16 | 10.000 €, 36 Monate, Score 700 | Sollzins 7,9 %, Rate 312,90 €, Gesamtbetrag 11.264,40 € | Gherkin |
| E03-REQ-15 | Score 750 / 749 / 600 / 599 / 450 | 5,9 / 7,9 / 7,9 / 9,9 / 9,9 % p. a. | Gherkin aus 04 (Sollzins) |
| E03-REQ-16 | drei Zeilen „Rate und Gesamtbetrag“ aus 04 | Raten und Gesamtbeträge wie dort | Gherkin aus 04 |
| E03-REQ-17 | 10.000 €, 36 Monate bei 5,9 / 7,9 / 9,9 % | 6,06 / 8,19 / 10,36 % effektiv | neues Gherkin-Szenario (FA-2) |
| E03-REQ-18 | 10.000 €, 36 Monate, 7,9 %, Ratenplan öffnen | 36 Raten; erste: Zins 65,83 €, Tilgung 247,07 €, Restschuld 9.752,93 € | Gherkin, Unit-Test |
| E03-REQ-19 | derselbe Plan, letzte Rate | Rate 312,99 €, Restschuld 0,00 € | Gherkin, Unit-Test |
| INV-11 | Mitteilung mit Konditionen | weiter als „vorläufige Zusage“ bezeichnet | Gherkin |

Verify: Im lokalen Build zeigt eine vorläufige Zusage über 10.000 € mit 36 Monaten und Score 700 die Rate 312,90 €, 8,19 % effektiven Jahreszins und 36 Raten mit Restschuld 0,00 €; auch die beiden Konditionen-Regeln aus 04-entscheidung.feature sind grün.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e03-mitteilung-und-kundenrechte/epic-e03-mitteilung-und-kundenrechte.md, section Requirements
- spec — MyCredit/specs/features/06-mitteilung.feature
- spec — MyCredit/specs/features/04-entscheidung.feature

## Notes

- Decision (2026-12-07): Sollzins, Rate, Gesamtbetrag, effektiver Jahreszins ohne Gebühren und Ratenplan werden in E03 minimal mitgebaut (annahmen.md A-06).
- Assumption: Effektiver Jahreszins nach der Zinseszins-Gleichung der PAngV aus Kreditbetrag und gleichen Monatsraten, erste Rate nach einem Monat; Referenzwerte gelten bis zur Klärung von OQ-2 in E05 (annahmen.md A-16).
- Source conflict: `06-mitteilung.feature` verlangt Gesamtbetrag = Rate × Laufzeit (11.264,40 €) und Restschuld 0,00 €; mit angepasster letzter Rate summiert der Plan 11.264,49 €.
- Decision (2026-12-07): Beide Szenarien gelten vorläufig; der Plan weist die abweichende letzte Rate aus (annahmen.md A-17).
- Risk high: Falsche Konditionen sind eine falsche Zusage gegenüber dem Kunden. Zusätzliche Prüfung: effektiven Jahreszins für drei Fälle unabhängig vom Anwendungscode nachrechnen.
