---
id: 1
type: story
title: "KO-Fälle werden nach Regelwerk v1 mit Protokoll abgelehnt"
parent: epic-e02-regelbasierte-pruefung
covers: [E02-REQ-02, E02-REQ-03, E02-REQ-04, E02-REQ-05, E02-REQ-06, E02-REQ-07, E02-REQ-08, E02-REQ-09, E02-REQ-10, E02-REQ-11, E02-REQ-12, E02-REQ-13, E02-REQ-14, E02-REQ-21, E02-REQ-22, E02-REQ-23, E02-REQ-24, E02-REQ-25]
okrs: []
invariants: [INV-1, INV-5, INV-9, INV-10, INV-12]
context:
  - MyCredit/specs/features/02-ko-kriterien.feature
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
after: ["1.1"]
refined: true
hitl: false
risk: high
---

# KO-Fälle werden nach Regelwerk v1 mit Protokoll abgelehnt

## Description

Regelwerk v1 liegt als versionierte Datei im Repo, die simulierte Auskunftei liefert Score und Merkmale aus wählbaren Demo-Profilen über ein Demo-Bedienfeld, und die Prüfung lehnt Anträge mit KO-Kriterium mit allen Gründen und vollständigem Protokoll ab. Die Story legt Prüfablauf, Protokoll und Verlauf an, auf denen S2 aufbaut.

## Requirements

- **INV-9 — Szenario zuerst:** Vor dem Code muss `02-ko-kriterien.feature` ein Szenario enthalten, in dem Anträge mit gleichem Demo-Profil und anderem Alter, Namen und Anschrift denselben Score erhalten.
- **INV-1 — Szenario zuerst:** Vor dem Code muss das Szenario „Entscheidung speichert alle Eingangswerte“ in `04-entscheidung.feature` auch die ausgelösten Regeln prüfen.
- **INV-12 — Szenario zuerst:** Vor dem Code muss `04-entscheidung.feature` ein Szenario enthalten, in dem gleiche Eingaben mit gleicher Regelwerk-Version dieselbe Entscheidung ergeben.
- **E02-REQ-02 — Regelwerk laden:** MyCredit muss beim Start die aktuelle Regelwerk-Version aus der Regelwerk-Datei im Repo laden.
- **E02-REQ-03 — Regelwerk v1:** Regelwerk v1 muss Regel-IDs, Grundtexte, Schwellen und Parameter aus `02-ko-kriterien.feature` bis `04-entscheidung.feature` enthalten.
- **E02-REQ-04 — Demo-Profile:** Die simulierte Auskunftei muss mehrere wählbare Demo-Profile mit festem Score und Merkmalen anbieten.
- **E02-REQ-05 — Demo-Bedienfeld:** MyCredit muss Profilauswahl und Score-Änderung in einem als Demo gekennzeichneten Bedienfeld außerhalb des Antragsformulars anbieten.
- **E02-REQ-06 — Auskunft abfragen:** WENN der Kunde der Auskunftei-Abfrage zugestimmt hat, muss MyCredit Score und Merkmale des gewählten Demo-Profils abfragen.
- **E02-REQ-07 — Keine Abfrage ohne Einwilligung:** FALLS die Einwilligung zur Auskunftei-Abfrage fehlt, DANN muss MyCredit die Auskunftei nicht abfragen.
- **E02-REQ-08 — KO-01:** WENN der Antragsteller am Antragstag jünger als 18 Jahre ist, muss MyCredit die Regel KO-01 auslösen.
- **E02-REQ-09 — KO-02:** WENN der Wohnsitz nicht in Deutschland liegt, muss MyCredit die Regel KO-02 auslösen.
- **E02-REQ-10 — KO-03:** WENN die Auskunft ein hartes Negativmerkmal aus dem Regelwerk enthält, muss MyCredit die Regel KO-03 auslösen.
- **E02-REQ-11 — Weiche Merkmale:** FALLS die Auskunft nur weiche Merkmale enthält, DANN muss MyCredit die Regel KO-03 nicht auslösen.
- **E02-REQ-12 — KO-04:** WENN die Einwilligung zur Auskunftei-Abfrage fehlt, muss MyCredit die Regel KO-04 auslösen.
- **E02-REQ-13 — KO lehnt ab:** WENN mindestens ein KO-Kriterium ausgelöst ist, muss MyCredit den Antrag ablehnen.
- **E02-REQ-14 — KO beendet Prüfung:** WENN mindestens ein KO-Kriterium ausgelöst ist, muss MyCredit die Prüfung ohne Haushaltsrechnung beenden.
- **E02-REQ-21 — Alle Gründe:** WENN MyCredit einen Antrag ablehnt, muss MyCredit alle ausgelösten KO-Regeln in der Entscheidung speichern.
- **E02-REQ-22 — Status setzen:** WENN MyCredit wegen eines KO-Kriteriums entschieden hat, muss MyCredit den Antrag auf ABGELEHNT setzen.
- **E02-REQ-23 — Protokoll:** MyCredit muss zu jeder Entscheidung Regelwerk-Version, Eingangswerte, Kennzahlen, ausgelöste Regeln und Zeitpunkt speichern.
- **E02-REQ-24 — Verlauf:** WENN MyCredit eine Entscheidung speichert, muss MyCredit sie an den Verlauf anhängen, ohne frühere Einträge zu ändern.
- **E02-REQ-25 — Unveränderliche Version:** FALLS eine Regelwerk-Version bereits existiert, DANN muss MyCredit jede Änderung ihrer Werte verweigern.

## Invariants & Boundaries

- Binding invariants: `INV-1` (Entscheidungsprotokoll), `INV-5` (Alle Gründe), `INV-9` (Score-Kriterien), `INV-10` (Ablehnung ohne Ausnahme), `INV-12` (Ohne KI)
- Must not change: Antrag-Schema und Speicher-Schnittstelle aus E01-S1; das Antragsformular bekommt kein Score- oder Profilfeld.

## Verification

| Case / ID | Input / Condition | Expected Observable Output | Check Method |
| --- | --- | --- | --- |
| E02-REQ-08 | Geburt 03.12.2008 / 02.12.2008, Antragstag 02.12.2026 | KO-01 ausgelöst / nicht ausgelöst | Gherkin-Grenzwerte |
| E02-REQ-09 | Wohnsitz Österreich | ABGELEHNT, KO-02 | Gherkin |
| E02-REQ-10 | Profil mit einem der vier harten Merkmale | ABGELEHNT, KO-03 | Gherkin-Szenariogrundriss |
| E02-REQ-11 | Profil mit „Mehrere Kreditanfragen in den letzten 12 Monaten“ | KO-03 nicht ausgelöst | Gherkin |
| E02-REQ-07, -12 | keine Einwilligung | ABGELEHNT, KO-04, keine Abfrage | Gherkin |
| E02-REQ-21 | 17 Jahre und Wohnsitz Österreich | KO-01 und KO-02 gespeichert | Gherkin |
| E02-REQ-14 | 17 Jahre | keine Haushaltsrechnung, nicht in der Arbeitsliste | Gherkin |
| INV-9 | gleiches Profil, anderes Alter, Name, Anschrift | gleicher Score | neues Gherkin-Szenario |
| INV-1, E02-REQ-23 | beliebige Entscheidung | Version, Eingangswerte, Regeln, Zeitpunkt im Protokoll | angepasstes Gherkin-Szenario |
| INV-12, E02-REQ-25 | gleiche Eingaben zweimal, gleiche Version | gleiche Entscheidung; Änderung an v1 abgewiesen | neues Gherkin-Szenario, Negativtest |
| E02-REQ-05 | Score im Demo-Bedienfeld ändern | nächste Prüfung nutzt neuen Score; Formular unverändert | Automatisierter Test |

Verify: Alle Szenarien aus `02-ko-kriterien.feature` und die neuen Szenarien zu INV-1, INV-9 und INV-12 sind grün; ein Antrag eines 17-Jährigen hat danach Status ABGELEHNT mit KO-01, Regelwerk-Version und Zeitpunkt im Verlauf.

## References

- parent — MyCredit/docs/initiative-mycredit-v1/tickets/epic-e02-regelbasierte-pruefung/epic-e02-regelbasierte-pruefung.md, section Requirements
- spec — MyCredit/specs/features/02-ko-kriterien.feature
- spec — MyCredit/specs/features/04-entscheidung.feature
- companion — MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md

## Notes

- Decision (2026-12-07): Regelwerk v1 = Werte aus den Feature-Dateien, ohne Probezeit-Regel; Demo-Profile mit festem Score, Score im Demo-Bedienfeld änderbar.
- Assumption: Bis E02-S3 das Absenden anbindet, wird die Prüfung im Test direkt mit einem Antrag aufgerufen.
- Risk high: Fehler hier betreffen jede Entscheidung. Zusätzliche Prüfung: Der Autor gleicht Regelwerk v1 Wert für Wert mit den Feature-Dateien ab.
