---
id: 1
type: story
title: "Gemeinsames Fundament für E01 und E02 steht"
parent: epic-e01-antrag-erfassen
covers: [E01-REQ-13, E01-REQ-14]
okrs: []
invariants: [INV-8]
context:
  - MyCredit/specs/features/01-antrag-erfassen.feature
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
after: []
refined: true
hitl: true
risk: high
---

# Gemeinsames Fundament für E01 und E02 steht

## Description

Antrag-Schema, Speicher-Schnittstelle, App-Gerüst, automatischer Gherkin-Lauf und Deployment auf GitHub Pages stehen, sodass E01-S2, E01-S3 und E02 parallel bauen können. **Person:** Der Autor legt Tech-Stack und Antrag-Schema fest und gibt den Plan frei, bevor gebaut wird.

## Requirements

- **INV-8 — Szenario zuerst:** Vor dem Code muss `01-antrag-erfassen.feature` ein Szenario enthalten, das Antrag-Schema und Verwendungszweck-Liste auf Daten nach Art. 9 DSGVO und Social-Media-Daten prüft.
- **INV-8 — Schema:** Das Antrag-Schema muss als maschinenlesbare Spec-Datei unter `MyCredit/specs/` liegen.
- **INV-8 — Keine unzulässigen Felder:** Das Antrag-Schema muss frei von Feldern nach Art. 9 DSGVO und von Daten aus sozialen Netzwerken sein.
- **E01-REQ-13 — Speicher-Schnittstelle:** MyCredit muss jeden Zugriff auf den localStorage über eine Speicher-Schnittstelle führen.
- **E01-REQ-13 — Schema-Version:** Die Speicher-Schnittstelle muss mit den gespeicherten Daten eine Schema-Version speichern.
- **E01-REQ-13 — Abweichende Version:** FALLS die gespeicherte Schema-Version nicht zur App passt, DANN muss MyCredit die gespeicherten Daten verwerfen.
- **E01-REQ-14 — Statische App:** MyCredit muss als statische Web-App ohne Backend auf GitHub Pages erreichbar sein.
- **E01-REQ-14 — Gherkin-Lauf:** Der automatisierte Testlauf muss alle Szenarien aus `MyCredit/specs/features/` ausführen.

## Invariants & Boundaries

- Binding invariants: `INV-8` (Keine unzulässigen Daten)
- Must not change: Fachlicher Inhalt der bestehenden Szenarien; Formular und Prüflogik bauen E01-S2 und E02.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| INV-8 | Antrag-Schema und Verwendungszweck-Liste | keine Felder nach Art. 9 DSGVO oder aus sozialen Netzwerken; Szenario grün | Gherkin-Lauf |
| E01-REQ-13 | Beispielantrag speichern und neu laden | gleicher Antrag, Schema-Version gespeichert | Automatisierter Test |
| E01-REQ-13 | gespeicherte Schema-Version weicht ab | alte Daten verworfen | Negativtest |
| E01-REQ-14 | Push auf den Hauptzweig | App auf GitHub Pages erreichbar; Gherkin-Lauf läuft | Deployment und Testlauf |

Verify: Die App ist auf GitHub Pages erreichbar, der Gherkin-Lauf zeigt das INV-8-Szenario grün, und ein Beispielantrag besteht die Schema-Prüfung.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e01-antrag-erfassen/epic-e01-antrag-erfassen.md, section Requirements
- spec — MyCredit/specs/features/01-antrag-erfassen.feature
- companion — MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md

## Notes

- Decision (2026-12-07): Statt eines Architektur-Spines legt diese Story die gemeinsamen Entscheidungen fest; E01-S2, E01-S3 und E02-S1 warten nur auf sie.
- Risk high: Fehler im Schema treffen alle Epics. Zusätzliche Prüfung: Der Autor gleicht das Schema vor dem Bau mit den Pflichtfeldern aus `01-antrag-erfassen.feature` und den Eingangswerten aus 02 bis 04 ab.
