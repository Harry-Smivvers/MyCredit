---
id: 1
type: story
title: "Kunde sieht Ergebnis, Gründe und seine Rechte"
parent: epic-e03-mitteilung-und-kundenrechte
covers: [E03-REQ-01, E03-REQ-02, E03-REQ-03, E03-REQ-04, E03-REQ-05, E03-REQ-06, E03-REQ-07, E03-REQ-08, E03-REQ-09, E03-REQ-10, E03-REQ-11, E03-REQ-12, E03-REQ-13]
okrs: [OKR-1, OKR-2]
invariants: [INV-4, INV-5, INV-6, INV-11]
context:
  - MyCredit/specs/features/06-mitteilung.feature
  - MyCredit/specs/features/02-ko-kriterien.feature
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
after: ["2.3", "1.3"]
refined: true
hitl: false
risk: high
---

# Kunde sieht Ergebnis, Gründe und seine Rechte

## Description

Direkt nach dem Absenden sieht der Kunde die Mitteilung mit Ergebnis, Gründen in Alltagssprache und Hinweis auf seine Rechte und kann sie später wieder öffnen.

## Requirements

- **Szenarien zuerst:** Vor dem Code muss `06-mitteilung.feature` jede Zusage als „vorläufige Zusage“ bezeichnen (INV-11).
- **FA-1 zuerst:** Vor dem Code muss `06-mitteilung.feature` ein Szenario zum Rechte-Hinweis nach automatischer Zusage enthalten (INV-6).
- **Gründe zuerst:** Vor dem Code muss `06-mitteilung.feature` Szenarien zu allen Gründen, Schuldnerberatung, Auskunft und Wiederöffnen enthalten.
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

## Invariants & Boundaries

- Binding invariants: `INV-4` (Keine Regel-IDs für Kunden), `INV-5` (Alle Gründe), `INV-6` (Rechte-Hinweis), `INV-11` (Vorläufige Zusage)
- Must not change: Prüflogik, Protokoll und Verlauf aus E02; Antrag-Schema v1; die Antragsnummer bleibt nach dem Absenden sichtbar.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E03-REQ-01, -02 | Antrag absenden, Seite neu laden, Antrag öffnen | Antragsnummer und Mitteilung, danach dieselbe Mitteilung | Gherkin Ende-zu-Ende |
| E03-REQ-03, -04, -05 | Ablehnung je Regel aus 06; 17 Jahre und Wohnsitz Österreich | Grundtext je Regel, beide Gründe, keine Regel-ID | Gherkin-Szenariogrundriss |
| E03-REQ-06 (INV-6) | automatische Zusage und automatische Ablehnung | Hinweis auf Prüfung durch eine Person | Gherkin (FA-1) |
| E03-REQ-07 (INV-11) | Status ZUGESAGT | „Ihr Kredit wurde vorläufig zugesagt“ | angepasstes Gherkin-Szenario |
| E03-REQ-08 | Status MANUELLE_PRUEFUNG | Hinweis auf Prüfung durch Mitarbeitende | Gherkin |
| E03-REQ-09 | Ablehnung mit HH-01 / nur KO-02 | Verweis auf Schuldnerberatung / kein Verweis | neues Gherkin-Szenario |
| E03-REQ-10 | Ablehnung mit EN-06 / nur KO-01 | Auskunftei und Datenkategorien genannt / nicht genannt | neues Gherkin-Szenario |
| E03-REQ-11 (OKR-1) | Release-Test | P95 ≤ 3 s vom Absenden bis zur Mitteilung | Playwright |
| E03-REQ-12, -13 (OKR-2) | alle Grundtexte; Testtext unter 50 | Index je Text, alle ≥ 50; Skript schlägt fehl | Skript, Negativtest |

Verify: Im lokalen Build (npm run preview) zeigt ein abgesendeter Antrag mit Wohnsitz Österreich sofort „Ihr Antrag wurde leider abgelehnt“ mit Grundtext ohne Regel-ID und Rechte-Hinweis; Gherkin-Lauf, Lesbarkeits-Skript und Release-Test sind grün.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e03-mitteilung-und-kundenrechte/epic-e03-mitteilung-und-kundenrechte.md, section Requirements
- spec — MyCredit/specs/features/06-mitteilung.feature
- spec — MyCredit/specs/features/02-ko-kriterien.feature
- spec — MyCredit/specs/features/04-entscheidung.feature
- companion — MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md

## Notes

- Assumption: Die Sicht Antragsteller bietet alle in diesem Browser gespeicherten Anträge zum Öffnen an; es gibt keine Anmeldung (annahmen.md A-10).
- Assumption: Schuldnerberatung und Auskunft-Hinweis nach den Regeln in annahmen.md A-11 und A-12.
- Assumption: Die Grundtexte der Regelwerk-Datei v1 entsprechen der Tabelle in `06-mitteilung.feature`; auch EN-01 bis EN-03 haben Grundtexte in Alltagssprache (annahmen.md A-13).
- Assumption: OKR-2 gilt je Grundtext, nicht als Durchschnitt (annahmen.md A-14).
- Risk high: Eine fehlende Begründung oder sichtbare Regel-ID trifft jeden Kunden. Zusätzliche Prüfung: eine Ablehnung mit mehreren Gründen von Hand in der Oberfläche ansehen.
