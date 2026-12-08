---
id: 1
type: story
title: "Vorläufige Zusage zeigt ein vollständiges Angebot, die Startseite ein repräsentatives Beispiel"
parent: epic-e05-angebot
covers: [E05-REQ-01, E05-REQ-02, E05-REQ-03, E05-REQ-04, E05-REQ-05, E05-REQ-06, E05-REQ-07, E05-REQ-08]
okrs: [OKR-5]
invariants: [INV-11, INV-12]
context:
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/specs/features/06-mitteilung.feature
after: ["2.2", "3.2", "4.1"]
refined: true
hitl: false
risk: high
---

# Vorläufige Zusage zeigt ein vollständiges Angebot, die Startseite ein repräsentatives Beispiel

## Description

Aus den vorhandenen Konditionen wird ein Angebot mit Widerrufshinweis und Status nach der Zusage; die Startseite zeigt ein repräsentatives Beispiel. Konditionen, effektiver Jahreszins und Ratenplan bestehen seit E03-S2 und werden nicht neu gebaut.

## Requirements

- **Szenarien zuerst:** Vor dem Code müssen `04-entscheidung.feature` (effektiver Jahreszins mit Referenzwerten) und `06-mitteilung.feature` (Angebot) die neuen Szenarien enthalten.
- **E05-REQ-01 — Angebot:** WENN ein Antrag vorläufig zugesagt ist, muss die Mitteilung die Konditionen und den Ratenplan unter „Ihr Angebot“ zeigen.
- **E05-REQ-02 — Ohne Gebühren:** MyCredit muss im Angebot angeben, dass keine Gebühren anfallen.
- **E05-REQ-03 — Widerrufshinweis:** MyCredit muss im Angebot auf das 14-tägige Widerrufsrecht hinweisen.
- **E05-REQ-04 — Status nach Zusage:** WENN die Mitteilung ein Angebot zeigt, muss sie Vertrag, Legitimation und Auszahlung je als „noch offen“ zeigen.
- **E05-REQ-05 — Nur Anzeige:** MyCredit muss diese drei Status ohne Bedienelemente und ohne Speicherung darstellen.
- **E05-REQ-06 — Kein Angebot:** FALLS keine vorläufige Zusage mit Konditionen vorliegt, DANN muss MyCredit Angebot, Widerrufshinweis und Status weglassen.
- **E05-REQ-07 — Repräsentatives Beispiel:** MyCredit muss auf der Startseite das Beispiel mit den Werten aus der Verification zeigen.
- **E05-REQ-08 (OKR-5) — Effektivzins genau:** MyCredit muss den effektiven Jahreszins mit höchstens 0,01 Prozentpunkten Abweichung von der Referenzrechnung berechnen.

## Invariants & Boundaries

- Binding invariants: `INV-11` (Vorläufige Zusage), `INV-12` (Ohne KI)
- Must not change: Antrag-Schema v1, Entscheidung, Protokoll, Verlauf, Zinsstaffel und die Berechnung in `konditionen` (A-16, A-17).
- Out: vollständige Europäische Standardinformationen, Gebühren, Annehmen, Ablehnen, Verfall, Funktionen zu Vertrag, Legitimation und Auszahlung.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E05-REQ-01 bis -04 | 10.000 €, 36 Monate, Score 700, automatische Zusage | „Ihr Angebot“: 7,9 %, 8,19 % effektiv, 312,90 €, 11.264,40 €, 36 Raten, keine Gebühren, Widerrufshinweis, drei Status „noch offen“ | Gherkin |
| E05-REQ-01, -03, -04 | vorläufige Zusage durch einen Sachbearbeiter | dasselbe Angebot mit Widerrufshinweis und Status | Gherkin |
| E05-REQ-05 | Statusanzeige | keine Schaltfläche, kein Link, kein Eingabefeld; gespeicherter Antrag unverändert | Gherkin oder Unit-Test |
| E05-REQ-06 | Ablehnung, manuelle Prüfung, Rückfrage | kein Angebot, kein Widerrufshinweis, keine Status | Gherkin |
| E05-REQ-07 | Sicht Antragsteller beim Start | 10.000 €, 36 Monate, Sollzins 7,9 % p. a., effektiv 8,19 %, Rate 312,90 €, Gesamtbetrag 11.264,40 €, als Beispiel mit Zwei-Drittel-Zins bezeichnet | Gherkin |
| E05-REQ-08 | 10.000 €, 36 Monate bei 5,9 / 7,9 / 9,9 % | 6,06 / 8,19 / 10,36 % | Gherkin in 04 |
| E05-REQ-08 | 1.000 € / 12 / 5,9 %; 20.000 € / 48 / 7,9 %; 50.000 € / 84 / 9,9 % | 6,06 / 8,19 / 10,36 % | Gherkin in 04 |
| INV-11 | Angebot | weiter als „vorläufige Zusage“ bezeichnet | Gherkin |

Verify: Im lokalen Build zeigt eine vorläufige Zusage über 10.000 €, 36 Monate und Score 700 das Angebot mit 8,19 % effektivem Jahreszins, Widerrufshinweis und drei Status ohne Bedienelemente; die Startseite zeigt das Beispiel; eine Ablehnung zeigt kein Angebot.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e05-angebot/epic-e05-angebot.md, section Requirements
- spec — MyCredit/specs/features/04-entscheidung.feature
- spec — MyCredit/specs/features/06-mitteilung.feature

## Notes

- Assumption: Wortlaute, Ort und Beispielwerte stehen in annahmen.md A-88 bis A-92.
- Risk high: Ein falsches Angebot ist eine falsche Aussage gegenüber dem Kunden. Zusätzliche Prüfung: die sechs Referenzwerte sind beim Schneiden unabhängig vom Anwendungscode nachgerechnet; der Review prüft, dass die Szenarien genau diese Werte verlangen.
