---
type: epic
title: "E02: Regelbasierte Prüfung"
parent: initiative-mycredit-v1
covers: [CAP-2, CAP-3, E02]
okrs: [OKR-1, OKR-3, OKR-4]
invariants: [INV-1, INV-5, INV-9, INV-10, INV-12]
sources:
  - MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md
  - MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md
  - MyCredit/specs/features/02-ko-kriterien.feature
  - MyCredit/specs/features/03-haushaltsrechnung.feature
  - MyCredit/specs/features/04-entscheidung.feature
companions:
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
after: []
refined: true
risk: high
---

# E02: Regelbasierte Prüfung

## Description

MyCredit prüft jeden erfassten Antrag ohne Sachbearbeiter nach festen, versionierten Regeln: KO-Kriterien, simulierte Auskunftei mit Demo-Profilen, Haushaltsrechnung, Belastungsquote und Entscheidungstabelle. Jede Entscheidung wird mit Protokoll im Verlauf gespeichert. Startmaterial sind `02-ko-kriterien.feature`, `03-haushaltsrechnung.feature` und `04-entscheidung.feature`; deren Werte gelten als Regelwerk v1.

## Outcome

Jeder Antrag im Referenzportfolio erhält die fachlich erwartete Entscheidung mit vollständigem Protokoll (OKR-4 100 %), mindestens 90 % ohne Sachbearbeiter (OKR-3 Passable).

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Zeit vom Absenden bis zur Anzeige des Ergebnisses, P95 im Browser | keiner | ≤ 3 s | ≤ 1 s | ≤ 0,3 s | Automatisierter Test, je Release | S3 |
| OKR-3 | Anteil Anträge im Referenzportfolio, die ohne Sachbearbeiter entschieden werden | keiner | ≥ 90 % | ≥ 95 % | ≥ 99,9 % | Lauf über Referenzportfolio, je Release | S3 |
| OKR-4 | Anteil Anträge im Referenzportfolio mit fachlich erwarteter Entscheidung | keiner | 100 % | 100 % | 100 % plus erklärte Regel je Fall | Lauf über Referenzportfolio, je Release | S3 |

## Invariants

- **INV-1 — Entscheidungsprotokoll:** MyCredit muss zu jeder Entscheidung Regelwerk-Version, Eingangswerte, ausgelöste Regeln und Zeitpunkt speichern.
- **INV-5 — Alle Gründe:** WENN MyCredit einen Antrag ablehnt, muss MyCredit alle ausgelösten Ablehnungsgründe nennen.
- **INV-9 — Score-Kriterien:** Die simulierte Auskunftei muss den Score ohne Alter, Geschlecht, Name, Anschrift und Kontoumsätze bilden. Das Mindestalter bleibt ein reines KO-Kriterium.
- **INV-10 — Ablehnung ohne Ausnahme:** FALLS die Prüfung die Rückzahlung als nicht wahrscheinlich bewertet, DANN muss MyCredit den Antrag ablehnen.
- **INV-12 — Ohne KI:** MyCredit muss jede automatische Entscheidung nur nach festen, versionierten Regeln treffen.

## Requirements

- **E02-REQ-01 — Prüfung starten:** WENN MyCredit einen Antrag mit Status ERFASST speichert, muss MyCredit die Prüfung ohne Sachbearbeiter durchführen.
- **E02-REQ-02 — Regelwerk laden:** MyCredit muss beim Start die aktuelle Regelwerk-Version aus der Regelwerk-Datei im Repo laden.
- **E02-REQ-03 — Regelwerk v1:** Regelwerk v1 muss Regel-IDs, Grundtexte, Schwellen und Parameter aus `02-ko-kriterien.feature` bis `04-entscheidung.feature` enthalten.
- **E02-REQ-04 — Demo-Profile:** Die simulierte Auskunftei muss mehrere wählbare Demo-Profile mit festem Score und Merkmalen anbieten.
- **E02-REQ-05 — Demo-Bedienfeld:** MyCredit muss Profilauswahl und Score-Änderung in einem Demo-Bedienfeld außerhalb des Antragsformulars anbieten.
- **E02-REQ-06 — Auskunft abfragen:** WENN der Kunde der Auskunftei-Abfrage zugestimmt hat, muss MyCredit Score und Merkmale des gewählten Demo-Profils abfragen.
- **E02-REQ-07 — Keine Abfrage ohne Einwilligung:** FALLS die Einwilligung zur Auskunftei-Abfrage fehlt, DANN muss MyCredit die Auskunftei nicht abfragen.
- **E02-REQ-08 — KO-01:** WENN der Antragsteller am Antragstag jünger als 18 Jahre ist, muss MyCredit die Regel KO-01 auslösen.
- **E02-REQ-09 — KO-02:** WENN der Wohnsitz nicht in Deutschland liegt, muss MyCredit die Regel KO-02 auslösen.
- **E02-REQ-10 — KO-03:** WENN die Auskunft ein hartes Negativmerkmal aus dem Regelwerk enthält, muss MyCredit die Regel KO-03 auslösen.
- **E02-REQ-11 — Weiche Merkmale:** FALLS die Auskunft nur weiche Merkmale enthält, DANN muss MyCredit die Regel KO-03 nicht auslösen.
- **E02-REQ-12 — KO-04:** WENN die Einwilligung zur Auskunftei-Abfrage fehlt, muss MyCredit die Regel KO-04 auslösen.
- **E02-REQ-13 — KO lehnt ab:** WENN mindestens ein KO-Kriterium ausgelöst ist, muss MyCredit den Antrag ablehnen.
- **E02-REQ-14 — KO beendet Prüfung:** WENN mindestens ein KO-Kriterium ausgelöst ist, muss MyCredit die Prüfung ohne Haushaltsrechnung beenden.
- **E02-REQ-15 — Lebenshaltungspauschale:** MyCredit muss die Lebenshaltungspauschale aus Grundbetrag und Betrag je weiterer Person im Haushalt laut Regelwerk berechnen.
- **E02-REQ-16 — Frei verfügbar:** MyCredit muss den frei verfügbaren Betrag als Nettoeinkommen abzüglich aller Ausgaben, Kreditraten und Lebenshaltungspauschale berechnen.
- **E02-REQ-17 — HH-01:** WENN der frei verfügbare Betrag 0 € oder weniger beträgt, muss MyCredit die Regel HH-01 auslösen und den Antrag ablehnen.
- **E02-REQ-18 — Prüfrate:** MyCredit muss die Monatsrate als Annuität zum Prüfzins des Regelwerks auf Cent gerundet berechnen.
- **E02-REQ-19 — Belastungsquote:** MyCredit muss die Belastungsquote als Prüfrate geteilt durch den frei verfügbaren Betrag berechnen.
- **E02-REQ-20 — Entscheidungstabelle:** MyCredit muss aus Belastungsquote und Score die Entscheidung nach den Regeln EN-01 bis EN-06 des Regelwerks treffen.
- **E02-REQ-21 — Alle Gründe:** WENN MyCredit einen Antrag ablehnt, muss MyCredit alle ausgelösten KO-, HH- und EN-Regeln in der Entscheidung speichern.
- **E02-REQ-22 — Status setzen:** WENN MyCredit entschieden hat, muss MyCredit den Antrag auf ZUGESAGT, ABGELEHNT oder MANUELLE_PRUEFUNG setzen.
- **E02-REQ-23 — Protokoll:** MyCredit muss zu jeder Entscheidung Regelwerk-Version, Eingangswerte, Kennzahlen, ausgelöste Regeln und Zeitpunkt speichern.
- **E02-REQ-24 — Verlauf:** WENN MyCredit eine Entscheidung speichert, muss MyCredit sie an den Verlauf anhängen, ohne frühere Einträge zu ändern.
- **E02-REQ-25 — Unveränderliche Version:** FALLS eine Regelwerk-Version bereits existiert, DANN muss MyCredit jede Änderung ihrer Werte verweigern.
- **E02-REQ-26 (OKR-3) — Dunkelverarbeitung messen:** WENN der Lauf über das Referenzportfolio endet, muss er den Anteil ohne Sachbearbeiter entschiedener Anträge ausgeben.
- **E02-REQ-27 (OKR-4) — Treffergenauigkeit messen:** WENN der Lauf über das Referenzportfolio endet, muss er den Anteil fachlich erwarteter Entscheidungen mit der ausgelösten Regel je Fall ausgeben.
- **E02-REQ-28 (OKR-1) — Zeit bis Entscheidung:** WENN der automatisierte Release-Test läuft, muss er die P95-Zeit vom Absenden bis zur gespeicherten Entscheidung ausgeben.
- **E02-REQ-29 — Regelwerk bearbeiten (optional):** WENN der Nutzer im Demo-Bedienfeld geänderte Regelwerk-Werte speichert, muss MyCredit eine neue Regelwerk-Version anlegen.
- **E02-REQ-30 — Neue Version gilt (optional):** WENN MyCredit eine neue Regelwerk-Version angelegt hat, muss MyCredit neue Prüfungen nach dieser Version durchführen.
- **E02-REQ-31 — Widersprüchliche Werte (optional):** FALLS eine untere Schwelle die zugehörige obere Schwelle erreicht oder übersteigt, DANN muss MyCredit das Speichern der Regelwerk-Werte verweigern.
- **E02-REQ-32 — Zurück zur Datei (optional):** WENN der Nutzer „Demo zurücksetzen“ wählt, muss MyCredit die Regelwerk-Version aus der Datei wieder aktivieren.

## Story Coverage Matrix

| Story | Chunky Vertical Slice | Requirements Covered | Binding Invariants | OKRs Moved |
| --- | --- | --- | --- | --- |
| **S1** | Regelwerk v1, Auskunftei mit Demo-Profilen und KO-Kriterien: KO-Fälle werden mit Protokoll abgelehnt | E02-REQ-02 … E02-REQ-14, E02-REQ-21 … E02-REQ-25 | INV-1, INV-5, INV-9, INV-10, INV-12 | – |
| **S2** | Haushaltsrechnung und Entscheidungstabelle entscheiden alle übrigen Anträge | E02-REQ-15 … E02-REQ-22 | INV-1, INV-5, INV-10 | – |
| **S3** | Absenden führt direkt zur Entscheidung; Referenzportfolio misst Dunkelverarbeitung und Treffergenauigkeit | E02-REQ-01, E02-REQ-26, E02-REQ-27, E02-REQ-28 | INV-1 | OKR-1, OKR-3, OKR-4 |
| **S4** | Optional: Regelwerk im Demo-Bedienfeld zur Laufzeit ändern | E02-REQ-29 … E02-REQ-32 | INV-1, INV-12 | – |

## Done when

- Jeder Fall aus `02-ko-kriterien.feature`, `03-haushaltsrechnung.feature` und der Entscheidungstabelle in `04-entscheidung.feature` ist im Gherkin-Lauf grün.
- Die Szenarien zu INV-1, INV-9 und INV-12 stehen vor dem Code in den Feature-Dateien und sind grün; INV-5 und INV-10 sind durch vorhandene Szenarien grün belegt.
- Ein auf GitHub Pages abgesendeter Antrag hat danach den Status ZUGESAGT, ABGELEHNT oder MANUELLE_PRUEFUNG mit vollständigem Protokoll im Verlauf.
- Der Lauf über das Referenzportfolio weist OKR-4 = 100 % und OKR-3 ≥ 90 % nach; der Release-Test weist OKR-1 ≤ 3 s bis zur gespeicherten Entscheidung nach.

## Boundaries

- Non-goal: Sollzins nach Score, Angebotsrate, Gesamtbetrag und effektiver Jahreszins — owner epic-e05-angebot, auch wenn die Regeln dazu in `04-entscheidung.feature` stehen.
- Non-goal: Anzeige des Ergebnisses für den Kunden — owner epic-e03-mitteilung-und-kundenrechte.
- Non-goal: Probezeit-Regel; Regelwerk v1 enthält keine.
- Touch point: Antrag-Schema, Speicher-Schnittstelle und App-Gerüst — nutzen; owner: epic-e01-antrag-erfassen (S1).
- Touch point: Absenden des Antrags — löst die Prüfung aus; owner: epic-e01-antrag-erfassen (S2).

## References

- parent — MyCredit/docs/initiative-mycredit-v1/initiative-mycredit-v1.md, section Capabilities
- prd — MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md, section Epic map (E02)
- spec — MyCredit/specs/features/02-ko-kriterien.feature
- spec — MyCredit/specs/features/03-haushaltsrechnung.feature
- spec — MyCredit/specs/features/04-entscheidung.feature
- companion — MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md

## Notes

- Decision (2026-12-07): OQ-3 geklärt — die Werte aus 02/03/04-*.feature gelten als Regelwerk v1 (Score 450/600, Belastungsquote 60/80 %, Prüfzins 9,9 %, Pauschale 900 € + 300 € je weitere Person, vier harte Merkmale, EN-04), ohne Probezeit-Regel.
- Decision (2026-12-07): Die Auskunftei hat wählbare Demo-Profile mit festem Score und Merkmalen; der Score ist im Demo-Bedienfeld außerhalb des Antragsformulars änderbar.
- Decision (2026-12-07): FA-2 liegt vollständig in E05; E02 ergänzt `04-entscheidung.feature` nicht um den effektiven Jahreszins.
- Decision (2026-12-07): S4 (Regelwerk zur Laufzeit ändern) ist für das Release am 08.12.2026 optional.
- Decision (2026-12-07): S1 und S2 bauen parallel zu E01-S2 und warten nur auf E01-S1; S3 verbindet das Absenden mit der Prüfung und wartet daher auf E01-S2.
- Open question: OQ-4 — Zusammensetzung des Referenzportfolios; der Autor legt sie in S3 fest, vor dem ersten Messlauf.
- Assumption: Die Szenarien der Regeln „Sollzins nach Score“ und „Rate und Gesamtbetrag zum Angebotszins“ in `04-entscheidung.feature` werden mit `@E05` markiert und gehören erst mit E05 zum grünen Lauf.
