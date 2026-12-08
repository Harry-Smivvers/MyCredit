---
type: epic
title: "E03: Mitteilung und Kundenrechte"
parent: initiative-mycredit-v1
covers: [CAP-4, E03]
okrs: [OKR-1, OKR-2]
invariants: [INV-4, INV-5, INV-6, INV-7, INV-11]
sources:
  - MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md
  - MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md
  - MyCredit/specs/features/06-mitteilung.feature
companions:
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
after: []
refined: true
risk: high
---

# E03: Mitteilung und Kundenrechte

## Description

Der Kunde sieht das Ergebnis seines Antrags mit verständlichen Gründen, bei einer vorläufigen Zusage die Konditionen mit effektivem Jahreszins und Ratenplan, den Hinweis auf sein Recht auf Prüfung durch eine Person und kann mit seinem Standpunkt eine Überprüfung beantragen. Die Antwort auf Rückfragen liefert E04-S2. Startmaterial ist `06-mitteilung.feature`.

## Outcome

Nach jeder automatischen Entscheidung sieht der Kunde Ergebnis, Gründe ohne Regel-IDs und seine Rechte, mit gut lesbaren Grundtexten (OKR-2 ≥ 60).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Zeit vom Absenden bis zur Anzeige des Ergebnisses, P95 im Browser | keiner | ≤ 3 s | ≤ 1 s | ≤ 0,3 s | Automatisierter Test, je Release | S1 |
| OKR-2 | Lesbarkeit aller Grundtexte (Flesch-Index nach Amstad) | keiner | ≥ 50 | ≥ 60 | ≥ 70 | Skript über alle Grundtexte, je Release | S1 |

## Invariants

- **INV-4 — Keine Regel-IDs für Kunden:** MyCredit muss dem Kunden jeden Grund nur als Grundtext in Alltagssprache zeigen.
- **INV-5 — Alle Gründe:** WENN MyCredit einen Antrag ablehnt, muss MyCredit alle ausgelösten Ablehnungsgründe nennen.
- **INV-6 — Rechte-Hinweis:** WENN MyCredit automatisch entschieden hat, muss MyCredit den Kunden über sein Recht auf Prüfung durch eine Person informieren.
- **INV-7 — Überprüfung in der Arbeitsliste:** WENN ein Kunde eine Überprüfung beantragt, muss MyCredit den Antrag als „Überprüfung auf Kundenwunsch“ in die Arbeitsliste stellen.
- **INV-11 — Vorläufige Zusage:** MyCredit muss jede Zusage als „vorläufige Zusage“ bezeichnen.

## Requirements

- **E03-REQ-01 — Ergebnis direkt:** WENN MyCredit einen abgesendeten Antrag entschieden hat, muss MyCredit dem Kunden direkt die Mitteilung zu diesem Antrag zeigen.
- **E03-REQ-02 — Mitteilung wieder öffnen:** MyCredit muss in der Sicht Antragsteller zu jedem gespeicherten Antrag die aktuelle Mitteilung zum Öffnen anbieten.
- **E03-REQ-03 — Ablehnung:** WENN MyCredit einen Antrag automatisch abgelehnt hat, muss die Mitteilung „Ihr Antrag wurde leider abgelehnt“ zeigen.
- **E03-REQ-04 — Alle Gründe:** WENN MyCredit einen Antrag abgelehnt hat, muss die Mitteilung zu jeder ausgelösten Ablehnungsregel den Grundtext zeigen.
- **E03-REQ-05 — Keine Regel-IDs:** MyCredit muss in der Mitteilung und in der Antragsliste des Kunden jede Regel-ID verbergen.
- **E03-REQ-06 — Rechte-Hinweis:** WENN MyCredit automatisch entschieden hat, muss die Mitteilung auf das Recht auf Prüfung durch eine Person hinweisen.
- **E03-REQ-07 — Vorläufige Zusage:** WENN ein Antrag den Status ZUGESAGT hat, muss MyCredit die Zusage als „vorläufige Zusage“ bezeichnen.
- **E03-REQ-08 — Manuelle Prüfung:** WENN ein Antrag den Status MANUELLE_PRUEFUNG hat, muss MyCredit „Ihr Antrag wird von einer Mitarbeiterin oder einem Mitarbeiter geprüft“ zeigen.
- **E03-REQ-09 — Schuldnerberatung:** WENN eine Ablehnung HH-01, EN-04, EN-05 oder KO-03 enthält, muss die Mitteilung auf eine Schuldnerberatung verweisen.
- **E03-REQ-10 — Auskunft benennen:** WENN eine Ablehnung KO-03, EN-04 oder EN-06 enthält, muss die Mitteilung Auskunftei, Score und Negativmerkmale als berücksichtigt nennen.
- **E03-REQ-11 (OKR-1) — Zeit bis Anzeige:** WENN der automatisierte Release-Test läuft, muss er die P95-Zeit vom Absenden bis zur Anzeige der Mitteilung ausgeben.
- **E03-REQ-12 (OKR-2) — Lesbarkeit messen:** WENN das Lesbarkeits-Skript läuft, muss es je Grundtext des Regelwerks den Flesch-Index nach Amstad ausgeben.
- **E03-REQ-13 (OKR-2) — Lesbarkeit zu niedrig:** FALLS ein Grundtext einen Flesch-Index unter 50 hat, DANN muss das Lesbarkeits-Skript fehlschlagen.
- **E03-REQ-14 — Konditionen zeigen:** WENN ein Antrag zugesagt ist, muss die Mitteilung Kreditbetrag, Laufzeit, Sollzins, Monatsrate und Gesamtbetrag zeigen.
- **E03-REQ-15 — Sollzins:** MyCredit muss den Sollzins aus dem Score der Entscheidung und der Zinsstaffel des Regelwerks bestimmen.
- **E03-REQ-16 — Rate und Gesamtbetrag:** MyCredit muss die Monatsrate als Annuität auf Cent runden und den Gesamtbetrag als Rate mal Laufzeit berechnen.
- **E03-REQ-17 — Effektiver Jahreszins:** WENN ein Antrag zugesagt ist, muss die Mitteilung den effektiven Jahreszins ohne Gebühren auf zwei Nachkommastellen zeigen.
- **E03-REQ-18 — Ratenplan:** WENN der Kunde den Ratenplan öffnet, muss MyCredit je Rate Zinsanteil, Tilgungsanteil und Restschuld zeigen.
- **E03-REQ-19 — Letzte Rate:** MyCredit muss die letzte Rate im Ratenplan so anpassen, dass die Restschuld 0,00 € beträgt.
- **E03-REQ-20 — Überprüfung anbieten:** WENN MyCredit einen Antrag automatisch abgelehnt hat, muss die Mitteilung die Schaltfläche „Überprüfung beantragen“ zeigen.
- **E03-REQ-21 — Standpunkt:** MyCredit muss vor dem Beantragen der Überprüfung ein freiwilliges Textfeld für den Standpunkt des Kunden anbieten.
- **E03-REQ-22 — Überprüfung beantragen:** WENN der Kunde eine Überprüfung beantragt, muss MyCredit den Antrag auf MANUELLE_PRUEFUNG setzen.
- **E03-REQ-23 — Überprüfung festhalten:** WENN der Kunde eine Überprüfung beantragt, muss MyCredit „Überprüfung auf Kundenwunsch“, Standpunkt und Zeitpunkt an den Verlauf anhängen.
- **E03-REQ-24 — Nur einmal:** FALLS für einen Antrag bereits eine Überprüfung beantragt wurde, DANN muss MyCredit keine weitere Überprüfung anbieten.
- **E03-REQ-25 — Hinweis Freitext:** MyCredit muss am Textfeld für den Standpunkt darum bitten, keine besonders sensiblen Daten wie Gesundheit oder Religion einzutragen.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Kunde sieht Ergebnis, Gründe und seine Rechte | E03-REQ-01 … E03-REQ-13 | INV-4, INV-5, INV-6, INV-11 | OKR-1, OKR-2 |
| **S2** | Vorläufige Zusage zeigt Konditionen, effektiven Jahreszins und Ratenplan | E03-REQ-14 … E03-REQ-19 | INV-11 | – |
| **S3** | Kunde beantragt die Überprüfung durch eine Person | E03-REQ-20 … E03-REQ-25 | INV-7 | – |

## Done when

- FA-1: `06-mitteilung.feature` enthält vor dem Code ein Szenario, in dem der Kunde nach einer automatischen **Zusage** den Hinweis auf die Prüfung durch eine Person sieht; das Szenario ist grün (INV-6).
- FA-2: `06-mitteilung.feature` enthält vor dem Code ein Szenario, in dem die Zusage-Mitteilung den effektiven Jahreszins zeigt; das Szenario ist grün.
- `06-mitteilung.feature` bezeichnet jede Zusage als „vorläufige Zusage“; das Szenario ist grün (INV-11).
- Eine Ablehnung zeigt alle Gründe nur als Grundtext; kein Szenario findet eine Regel-ID in der Kundensicht (INV-4, INV-5).
- Eine beantragte Überprüfung mit Standpunkt des Kunden setzt den Antrag auf MANUELLE_PRUEFUNG mit der Kennzeichnung „Überprüfung auf Kundenwunsch“ (INV-7).
- Der Release-Lauf weist OKR-1 ≤ 3 s und OKR-2 ≥ 50 über alle Grundtexte nach.

## Boundaries

- Non-goal: E-Mail-Versand; die Mitteilung erscheint nur in der App.
- Non-goal: Widerrufshinweis, repräsentatives Beispiel, Status nach der Zusage und die OKR-5-Messung — owner epic-e05-angebot.
- Non-goal: Rückfrage und Antwort des Kunden — owner epic-e04-sachbearbeiter-arbeitsplatz (S2).
- Non-goal: Mitteilung nach einer manuellen Entscheidung — owner epic-e04-sachbearbeiter-arbeitsplatz (S1).
- Touch point: Entscheidung, Regeln und Grundtexte aus dem Regelwerk — lesen; owner: epic-e02-regelbasierte-pruefung.
- Touch point: Zinsstaffel — S2 ergänzt sie in der Regelwerk-Datei v1; owner der Datei: epic-e02-regelbasierte-pruefung.
- Touch point: Arbeitsliste — der Überprüfungsantrag erscheint dort; owner: epic-e04-sachbearbeiter-arbeitsplatz.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md, section Capabilities
- prd — MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md, section Epic map (E03)
- spec — MyCredit/specs/features/06-mitteilung.feature

## Notes

- Decision (2026-12-07): E03 wartet nicht auf epic-e05-angebot; Sollzins nach Score, Rate, Gesamtbetrag, effektiven Jahreszins ohne Gebühren und Ratenplan baut S2 minimal mit (annahmen.md A-06).
- Decision (2026-12-07): Schnitt in drei Stories; S1 zuerst, S2 und S3 bauen darauf auf.
- Decision (2026-12-07): Die Antwort auf Rückfragen liegt vollständig in E04-S2, abweichend von der PRD-Epic-Map; so entsteht kein Kreis zwischen E03 und E04 (annahmen.md A-21).
- Decision (2026-12-07): Kein prd-epic, UX- oder Architektur-Companion; offene Punkte sind als Annahmen in annahmen.md festgehalten (A-09).
- Assumption: Schuldnerberatung bei HH-01, EN-04, EN-05, KO-03; Auskunft-Hinweis bei KO-03, EN-04, EN-06 (annahmen.md A-11, A-12).
- Assumption: Überprüfung nur nach automatischer Ablehnung; nach automatischer Zusage nur der Hinweis (annahmen.md A-18).
