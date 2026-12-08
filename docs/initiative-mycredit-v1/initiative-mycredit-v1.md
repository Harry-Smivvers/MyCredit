---
type: initiative
title: "MyCredit V1"
okrs: [OKR-1, OKR-2, OKR-3, OKR-4, OKR-5]
sources:
  - MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md
  - MyCredit/docs/initiative-mycredit-v1/brief-mycredit/brief-mycredit.md
  - MyCredit/specs/features/01-antrag-erfassen.feature
  - MyCredit/specs/features/02-ko-kriterien.feature
  - MyCredit/specs/features/03-haushaltsrechnung.feature
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/specs/features/05-sachbearbeiter.feature
  - MyCredit/specs/features/06-mitteilung.feature
companions:
  - MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
risk: high
---

# MyCredit V1

## Description

MyCredit V1 ist der Online-Ratenkredit einer fiktiven Bank als statische Web-App: Antrag erfassen, regelbasiert prüfen, Ergebnis verständlich mitteilen, Grenzfälle und Überprüfungen durch einen Sachbearbeiter entscheiden, Angebot zeigen. Grundlage ist das finale [PRD](prd-mycredit/prd-mycredit.md) mit dem [Brief](brief-mycredit/brief-mycredit.md); die Feature-Dateien unter `MyCredit/specs/features/` sind Startmaterial je Epic.

## Outcome

Ein Kunde erhält direkt nach dem Absenden eine nachvollziehbare, protokollierte Entscheidung mit verständlichen Gründen, und ein Sachbearbeiter entscheidet Grenzfälle mit Begründung, live auf GitHub Pages ab dem 08.12.2026.

## OKRs

Baseline für alle: keiner, MyCredit ist neu. Gemessen ohne echte Nutzer über den automatisierten Testlauf und das Referenzportfolio; Beurteilung durch den Autor beim Release.

| ID | Measure | Baseline | Passable | Good | Excellent | How Measured | Owning Children |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Zeit vom Absenden bis zur Anzeige des Ergebnisses, P95 im Browser | keiner | ≤ 3 s | ≤ 1 s | ≤ 0,3 s | Automatisierter Test, je Release | E01, E02, E03 |
| OKR-2 | Lesbarkeit aller Grundtexte (Flesch-Index nach Amstad) | keiner | ≥ 50 | ≥ 60 | ≥ 70 | Skript über alle Grundtexte, je Release | E03 |
| OKR-3 | Anteil Anträge im Referenzportfolio, die ohne Sachbearbeiter entschieden werden | keiner | ≥ 90 % | ≥ 95 % | ≥ 99,9 % | Lauf über Referenzportfolio, je Release | E02 |
| OKR-4 | Anteil Anträge im Referenzportfolio mit fachlich erwarteter Entscheidung | keiner | 100 % | 100 % | 100 % plus erklärte Regel je Fall | Lauf über Referenzportfolio, je Release | E02 |
| OKR-5 | Abweichung des effektiven Jahreszinses von einer Referenzrechnung nach PAngV | keiner | ≤ 0,05 Prozentpunkte | ≤ 0,01 Prozentpunkte | exakt auf zwei Nachkommastellen | Testfälle gegen Referenzwerte, je Release | E05 |

Gegenmetriken: OKR-4 hält OKR-3 ehrlich (Dunkelverarbeitung zählt nur ohne Fehlentscheidung); INV-1 hält OKR-1 ehrlich (Schnelligkeit zählt nur mit vollständigem Protokoll).

## Capabilities

| ID | Capability / Workstream | Owning Children | OKRs Moved |
| --- | --- | --- | --- |
| CAP-1 | Antragserfassung mit Prüfung der Eingaben | E01 | OKR-1 |
| CAP-2 | Regelbasierte Kreditentscheidung | E02 | OKR-1, OKR-3, OKR-4 |
| CAP-3 | Entscheidungsprotokoll und Verlauf | E02, E04 | – (INV-1, INV-2) |
| CAP-4 | Kundenmitteilung und Kundenrechte | E03 | OKR-1, OKR-2 |
| CAP-5 | Manuelle Prüfung | E04 | – (INV-2, INV-3, INV-7) |
| CAP-6 | Konditionen und Angebot | E05 | OKR-5 |
| E01 | Antrag erfassen: Kunde erfasst Kreditwunsch, Verhältnisse und Einwilligungen und erhält eine Antragsnummer | epic-e01-antrag-erfassen | OKR-1 |
| E02 | Regelbasierte Prüfung: KO-Kriterien, simulierte Auskunftei, Haushaltsrechnung, Belastungsquote, Entscheidungstabelle, Protokoll | epic-e02-regelbasierte-pruefung | OKR-1, OKR-3, OKR-4 |
| E03 | Mitteilung und Kundenrechte: Ergebnis mit verständlichen Gründen, Rechte-Hinweis, Standpunkt, Überprüfung beantragen, Antwort auf Rückfragen | epic-e03-mitteilung-und-kundenrechte | OKR-1, OKR-2 |
| E04 | Sachbearbeiter-Arbeitsplatz: Arbeitsliste, Detailansicht, Entscheidung mit Pflichtbegründung, Rückfrage, Verlauf | epic-e04-sachbearbeiter-arbeitsplatz | – |
| E05 | Angebot: Sollzins nach Score, effektiver Jahreszins, Rate, Gesamtbetrag, Ratenplan, Widerrufshinweis, repräsentatives Beispiel | epic-e05-angebot | OKR-5 |

## Invariants

- **INV-1 — Entscheidungsprotokoll:** MyCredit muss zu jeder Entscheidung Regelwerk-Version, Eingangswerte, ausgelöste Regeln und Zeitpunkt speichern.
- **INV-2 — Protokoll manuell:** MyCredit muss zu jeder manuellen Entscheidung zusätzlich Begründung und Sachbearbeiter speichern.
- **INV-3 — Pflichtbegründung:** FALLS ein Sachbearbeiter ohne Begründung entscheidet, DANN muss MyCredit das Speichern der Entscheidung verweigern.
- **INV-4 — Keine Regel-IDs für Kunden:** MyCredit muss dem Kunden jeden Grund nur als Grundtext in Alltagssprache zeigen.
- **INV-5 — Alle Gründe:** WENN MyCredit einen Antrag ablehnt, muss MyCredit alle ausgelösten Ablehnungsgründe nennen.
- **INV-6 — Rechte-Hinweis:** WENN MyCredit automatisch entschieden hat, muss MyCredit den Kunden über sein Recht auf Prüfung durch eine Person informieren.
- **INV-7 — Überprüfung in der Arbeitsliste:** WENN ein Kunde eine Überprüfung beantragt, muss MyCredit den Antrag als „Überprüfung auf Kundenwunsch“ in die Arbeitsliste stellen.
- **INV-8 — Keine unzulässigen Daten:** Das Datenmodell von MyCredit muss frei von Daten nach Art. 9 DSGVO und von Daten aus sozialen Netzwerken sein.
- **INV-9 — Score-Kriterien:** Die simulierte Auskunftei muss den Score ohne Alter, Geschlecht, Name, Anschrift und Kontoumsätze bilden. Das Mindestalter bleibt ein reines KO-Kriterium.
- **INV-10 — Ablehnung ohne Ausnahme:** FALLS die Prüfung die Rückzahlung als nicht wahrscheinlich bewertet, DANN muss MyCredit den Antrag ablehnen.
- **INV-11 — Vorläufige Zusage:** MyCredit muss jede Zusage als „vorläufige Zusage“ bezeichnen.
- **INV-12 — Ohne KI:** MyCredit muss jede automatische Entscheidung nur nach festen, versionierten Regeln treffen.

## Done when

- MyCredit läuft am 08.12.2026 öffentlich auf GitHub Pages im Browser, ohne Installation und ohne Backend.
- UJ-1 (klarer Fall) und UJ-2 (Ablehnung mit Überprüfung) laufen im automatisierten Gherkin-Lauf durchgängig grün; UJ-3 (Rückfrage) nur, wenn die optionale Rückfrage geliefert ist.
- Jede Invariant INV-1 bis INV-12 hat mindestens ein prüfendes Gherkin-Szenario, und alle diese Szenarien sind grün (Zuordnung in [invarianten-szenarien.md](invarianten-szenarien.md)).
- Der Release-Lauf weist OKR-1 bis OKR-5 mindestens im Band Passable nach, OKR-4 mit 100 %.
- Jede Spec-Änderung (FA-1, FA-2, neue Invariant-Szenarien) steht in der Feature-Datei, bevor der zugehörige Code entsteht.

## Boundaries

- Non-goal: KI-Komponenten jeder Art, Kontoblick, echte Auskunftei, eigenes Backend, echte Anmeldung, Zahlungsverkehr, echte Unterschrift, Videoident.
- Non-goal: vollständige Europäische Standardinformationen nach gesetzlichem Muster; Vertrag, Legitimation und Auszahlung nur als Status.
- Non-goal: Daten nach Art. 9 DSGVO oder aus sozialen Netzwerken; Scoring als Blackbox.
- Non-goal: der Rahmen als Referenzprojekt (Spec-as-Code, Agent, Veröffentlichung) bleibt im Brief.
- Touch point: Hosting GitHub Pages — statische App ausliefern; owner: E01 (erste Story richtet das Deployment ein).
- Touch point: Regelwerk-Dateien im Repo — Regeln, Parameter, Grundtexte; owner: E02, gelesen von E03, E04, E05.

## References

- prd — MyCredit/docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md, section Epic map
- brief — MyCredit/docs/initiative-mycredit-v1/brief-mycredit/brief-mycredit.md, section Offene Fragen
- companion — MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
- spec — MyCredit/specs/features/

## Notes

- Decision (2026-12-07): Epic-Schnitt E01–E05 verbatim aus der Epic Map des PRD; E01 und E02 werden parallel gebaut.
- Decision (2026-12-07): Optional für das Release am 08.12.2026 sind nur die Rückfrage (E04), der Ratenplan (E05) und die Regelwerk-Bearbeitung zur Laufzeit (E02).
- Decision (2026-12-07): Datenhaltung nur im localStorage, kein Backend; Umschalter zwischen den Rollen Antragsteller und Sachbearbeiter.
- Decision (2026-12-07): Jede Invariant braucht mindestens ein prüfendes Gherkin-Szenario; Feature-Dateien werden vor dem Code angepasst.
- Decision (2026-12-07): Kein Architektur-Spine vor dem Release; das gemeinsame Fundament (Antrag-Schema, Speicher-Schnittstelle, Stack, Gherkin-Lauf, Deployment) ist die hitl-Story 1 in E01, auf die E01 und E02 warten.
- Decision (2026-12-07): OQ-3 geklärt — die Werte aus 02/03/04-*.feature gelten als Regelwerk v1, ohne Probezeit-Regel.
- Decision (2026-12-07): Die simulierte Auskunftei bietet wählbare Demo-Profile mit festem Score und Merkmalen; der Score ist in einem Demo-Bedienfeld außerhalb des Antragsformulars änderbar.
- Decision (2026-12-07): FA-2 (effektiver Jahreszins) liegt vollständig in E05, abweichend von der PRD-Notiz zu E02.
- Decision (2026-12-07): Das Regelwerk ist eine versionierte Datei im Repo und wird beim Start geladen; eine Änderung zur Laufzeit legt eine neue Version an (optionale Story in E02).
- Decision (2026-12-08): OQ-1 geklärt — keine vollständigen Europäischen Standardinformationen; vorhandene Konditionen plus Widerrufshinweis.
- Decision (2026-12-08): OQ-2 geklärt — die vorhandene Methode für den effektiven Jahreszins gilt (annahmen.md A-16).
- Open question: OQ-4 — Zusammensetzung des Referenzportfolios; owner E02, vor dem ersten Messlauf.
- Assumption: Ohne eigenen UX-Entwurf legt der Builder Layout und Zustände fest; Texte kommen aus den Feature-Dateien.
- Decision (2026-12-07): E03 wartet nicht auf E05; die nötigen Konditionen samt effektivem Jahreszins und Ratenplan baut E03-S2 minimal mit (annahmen.md A-06).
- Decision (2026-12-07): Es gibt keine Beispielanträge; E01-REQ-17 entfällt. Vor E04 zeigt die Sicht Sachbearbeiter alle Anträge als Tabelle nur zum Lesen.
- Decision (2026-12-07): Die Rückfrage samt Antwort des Kunden liegt vollständig in E04-S2 (annahmen.md A-21).
