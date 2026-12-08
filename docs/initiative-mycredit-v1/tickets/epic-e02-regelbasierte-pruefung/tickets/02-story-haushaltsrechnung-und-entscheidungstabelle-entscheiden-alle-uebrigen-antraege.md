---
id: 2
type: story
title: "Haushaltsrechnung und Entscheidungstabelle entscheiden alle übrigen Anträge"
parent: epic-e02-regelbasierte-pruefung
covers: [E02-REQ-15, E02-REQ-16, E02-REQ-17, E02-REQ-18, E02-REQ-19, E02-REQ-20, E02-REQ-21, E02-REQ-22]
okrs: []
invariants: [INV-1, INV-5, INV-10]
context:
  - MyCredit/specs/features/03-haushaltsrechnung.feature
  - MyCredit/specs/features/04-entscheidung.feature
after: [1]
refined: true
hitl: false
risk: high
---

# Haushaltsrechnung und Entscheidungstabelle entscheiden alle übrigen Anträge

## Description

Anträge ohne KO-Kriterium durchlaufen Haushaltsrechnung, Prüfrate, Belastungsquote und Entscheidungstabelle EN-01 bis EN-06 nach Regelwerk v1 und erhalten die Entscheidung mit allen Gründen im Protokoll aus S1.

## Requirements

- **Markierung zuerst:** Vor dem Code muss `04-entscheidung.feature` die Szenarien der Regeln „Sollzins nach Score“ und „Rate und Gesamtbetrag zum Angebotszins“ als E05-Szenarien markieren.
- **E02-REQ-15 — Lebenshaltungspauschale:** MyCredit muss die Lebenshaltungspauschale aus Grundbetrag und Betrag je weiterer Person im Haushalt laut Regelwerk berechnen.
- **E02-REQ-16 — Frei verfügbar:** MyCredit muss den frei verfügbaren Betrag als Nettoeinkommen abzüglich aller Ausgaben, Kreditraten und Lebenshaltungspauschale berechnen.
- **E02-REQ-17 — HH-01:** WENN der frei verfügbare Betrag 0 € oder weniger beträgt, muss MyCredit die Regel HH-01 auslösen und den Antrag ablehnen.
- **E02-REQ-18 — Prüfrate:** MyCredit muss die Monatsrate als Annuität zum Prüfzins des Regelwerks auf Cent gerundet berechnen.
- **E02-REQ-19 — Belastungsquote:** MyCredit muss die Belastungsquote als Prüfrate geteilt durch den frei verfügbaren Betrag berechnen.
- **E02-REQ-20 — Entscheidungstabelle:** MyCredit muss aus Belastungsquote und Score die Entscheidung nach den Regeln EN-01 bis EN-06 des Regelwerks treffen.
- **E02-REQ-21 — Alle Gründe:** WENN MyCredit einen Antrag ablehnt, muss MyCredit alle ausgelösten HH- und EN-Regeln in der Entscheidung speichern.
- **E02-REQ-22 — Status setzen:** WENN MyCredit entschieden hat, muss MyCredit den Antrag auf ZUGESAGT, ABGELEHNT oder MANUELLE_PRUEFUNG setzen.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Entscheidungsprotokoll), `INV-5` (Alle Gründe), `INV-10` (Ablehnung ohne Ausnahme)
- Must not change: KO-Prüfung, Protokoll und Verlauf aus S1; Sollzins, Angebotsrate und Gesamtbetrag gehören zu E05.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-15 | 1 / 2 / 4 Personen | 900 / 1.200 / 1.800 € | Gherkin |
| E02-REQ-16 | vier Beispielzeilen aus 03 | 1.000 / 800 / 0 / −200 € | Gherkin |
| E02-REQ-17 | frei 0 € und −200 € | ABGELEHNT, HH-01 | Gherkin |
| E02-REQ-18 | 5.000 €/24, 10.000 €/36, 20.000 €/48 Monate | 230,49 / 322,20 / 506,29 € | Gherkin |
| E02-REQ-19 | frei 1.000 €, Rate 322,20 € | 32,2 % | Gherkin |
| E02-REQ-20 | alle Tabellenfälle und Grenzen aus 04 | erwartete Entscheidung und EN-Regel | Gherkin |
| E02-REQ-21 | Quote 90 %, Score 400 | ABGELEHNT mit EN-05 und EN-06 | Gherkin |
| E02-REQ-22 | Quote 40 %, Score 700 | Status ZUGESAGT, Protokoll mit Kennzahlen | Gherkin |

Verify: Alle Szenarien aus `03-haushaltsrechnung.feature` und die Entscheidungstabelle aus `04-entscheidung.feature` sind grün; Quote 90 % mit Score 400 nennt EN-05 und EN-06.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e02-regelbasierte-pruefung/epic-e02-regelbasierte-pruefung.md, section Requirements
- spec — MyCredit/specs/features/03-haushaltsrechnung.feature
- spec — MyCredit/specs/features/04-entscheidung.feature

## Notes

- Assumption: Die E05-Szenarien in `04-entscheidung.feature` werden mit `@E05` markiert und laufen erst mit E05 grün.
- Risk high: Rundungsfehler verschieben Grenzfälle. Zusätzliche Prüfung: Die Grenzwerte 60,0/60,1 % und 80,0/80,1 % laufen auch mit krummen Beträgen.
- Aus 2.1: Zweig ohne KO in src/pruefung/underwriting.ts (liefert entscheidung null) ersetzen, Typen in verlauf.ts (entscheidung, haushaltsrechnung) erweitern, 04-Szenario 'Entscheidung speichert alle Eingangswerte' grün machen (A-27, A-29).
