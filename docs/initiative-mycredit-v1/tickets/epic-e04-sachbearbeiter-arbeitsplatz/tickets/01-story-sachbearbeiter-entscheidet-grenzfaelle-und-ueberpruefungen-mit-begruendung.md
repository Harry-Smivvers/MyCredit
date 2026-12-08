---
id: 1
type: story
title: "Sachbearbeiter entscheidet Grenzfälle und Überprüfungen mit Begründung"
parent: epic-e04-sachbearbeiter-arbeitsplatz
covers: [E04-REQ-01, E04-REQ-02, E04-REQ-03, E04-REQ-04, E04-REQ-05, E04-REQ-06, E04-REQ-07, E04-REQ-08, E04-REQ-09, E04-REQ-10, E04-REQ-11, E04-REQ-12, E04-REQ-13, E04-REQ-14, E04-REQ-15, E04-REQ-16, E04-REQ-17, E04-REQ-18, E04-REQ-19, E04-REQ-20, E04-REQ-21, E04-REQ-22, E04-REQ-23, E04-REQ-24]
okrs: []
invariants: [INV-1, INV-2, INV-3, INV-4, INV-5, INV-7, INV-10, INV-11]
context:
  - MyCredit/specs/features/05-sachbearbeiter.feature
  - MyCredit/specs/features/06-mitteilung.feature
  - MyCredit/specs/features/07-demo-rollen-und-zuruecksetzen.feature
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
after: ["2.3", "3.2", "3.3"]
refined: true
hitl: false
risk: high
---

# Sachbearbeiter entscheidet Grenzfälle und Überprüfungen mit Begründung

## Description

Der Sachbearbeiter öffnet aus der Arbeitsliste einen Grenzfall oder eine Überprüfung, sieht die Grundlagen der Systementscheidung und entscheidet mit Begründung; der Kunde erhält die Mitteilung, und der Verlauf belegt beide Entscheidungen.

## Requirements

- **Szenarien zuerst:** Vor dem Code muss `05-sachbearbeiter.feature` Szenarien zur ausgeschlossenen Zusage und zum Verlauf entschiedener Anträge enthalten.
- **Mitteilung zuerst:** Vor dem Code muss `06-mitteilung.feature` Szenarien zu Gründen und verborgener Begründung nach manueller Ablehnung enthalten.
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

## Invariants & Boundaries

- Binding invariants: `INV-1` (Entscheidungsprotokoll), `INV-2` (Protokoll manuell), `INV-3` (Pflichtbegründung), `INV-4` (Keine Regel-IDs für Kunden), `INV-5` (Alle Gründe), `INV-7` (Überprüfung in der Arbeitsliste), `INV-10` (Ablehnung ohne Ausnahme), `INV-11` (Vorläufige Zusage)
- Must not change: Automatische Entscheidungen und frühere Verlaufseinträge; Szenarien aus `07-demo-rollen-und-zuruecksetzen.feature` (Tabelle aller Anträge, „Noch keine Anträge“, Zurücksetzen) bleiben grün; Prüflogik aus E02.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E04-REQ-01, -02 | je ein Antrag je Status | nur MANUELLE_PRUEFUNG in der Arbeitsliste | Gherkin |
| E04-REQ-03 | Anträge vom 01.12. und 02.12.2026 | 01.12. steht oben | Gherkin |
| E04-REQ-04, -09 (INV-7) | Überprüfung mit Standpunkt | „Überprüfung auf Kundenwunsch“; Standpunkt sichtbar | Gherkin |
| E04-REQ-05, -06, -08 | Grenzfall wegen EN-03 öffnen | Angaben, vier Kennzahlen, EN-03 mit Grundtext | Gherkin |
| E04-REQ-07 | Überprüfung einer KO-Ablehnung öffnen | Kennzahlen „nicht berechnet“ | neues Gherkin-Szenario |
| E04-REQ-10, -15, -16 (INV-1, INV-2) | Zusage und Ablehnung mit Begründung | neuer Status; Verlauf mit beiden Entscheidungen samt Pflichtangaben | Gherkin |
| E04-REQ-11, -12 (INV-3) | Zusage ohne Begründung oder nur Leerzeichen | nichts gespeichert, Hinweis | Gherkin, Negativtest |
| E04-REQ-13, -14 (INV-10) | Überprüfung mit KO-01, HH-01, EN-05 oder EN-06 / mit EN-04 | Zusage gesperrt mit Regel / Zusage möglich | neuer Gherkin-Szenariogrundriss |
| E04-REQ-17 | Zusage nach Überprüfung mit EN-04, Score 500 | vorläufige Zusage mit Sollzins 9,9 % | Gherkin |
| E04-REQ-18 bis -21 | manuelle Ablehnung, Kunde öffnet Mitteilung | Titel nach persönlicher Prüfung, Grundtexte; keine Begründung, Regel-ID oder Schaltfläche | Gherkin |
| E04-REQ-22 bis -24 | automatisch zugesagten Antrag aus der Tabelle aller Anträge öffnen | Verlauf mit Version, Regel, Zeitpunkt; keine Aktionen | neues Gherkin-Szenario |

Verify: Im lokalen Build entscheidet der Sachbearbeiter einen Grenzfall und eine Überprüfung mit Begründung; eine Entscheidung ohne Begründung wird abgewiesen, der Verlauf zeigt automatische und manuelle Entscheidung, und der Kunde sieht die neue Mitteilung. 05-sachbearbeiter.feature ist außer den Rückfrage-Szenarien grün.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e04-sachbearbeiter-arbeitsplatz/epic-e04-sachbearbeiter-arbeitsplatz.md, section Requirements
- spec — MyCredit/specs/features/05-sachbearbeiter.feature
- spec — MyCredit/specs/features/06-mitteilung.feature
- spec — MyCredit/specs/features/07-demo-rollen-und-zuruecksetzen.feature
- companion — MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md

## Notes

- Assumption: Zusage ist bei KO-Regeln, HH-01, EN-05 und EN-06 ausgeschlossen und bei EN-02, EN-03, EN-04 möglich (annahmen.md A-22).
- Assumption: Nach manueller Ablehnung sieht der Kunde die Grundtexte der automatisch ausgelösten Regeln, nicht die Begründung (annahmen.md A-23).
- Assumption: Als Sachbearbeiter wird die feste Kennung „Demo-Sachbearbeiter“ gespeichert (annahmen.md A-24).
- Assumption: Die Tabelle aller Anträge bleibt unter der Arbeitsliste und öffnet den Verlauf nur zum Lesen (annahmen.md A-25).
- Risk high: Eine unbelegte oder unzulässige Zusage ist der teuerste Fehler. Zusätzliche Prüfung: Verlauf eines manuell entschiedenen Antrags Feld für Feld gegen INV-1 und INV-2 abgleichen.
