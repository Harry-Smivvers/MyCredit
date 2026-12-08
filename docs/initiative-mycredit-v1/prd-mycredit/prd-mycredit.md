---
title: "PRD: MyCredit V1"
template: prd
version: 1.5.0
status: final
created: "2026-12-07"
updated: "2026-12-07"
sources:
  - ../brief-mycredit/brief-mycredit.md
  - ../research-konsumentenkredite-deutschland/research-konsumentenkredite-deutschland.md
  - ../../../specs/features/01-antrag-erfassen.feature
  - ../../../specs/features/02-ko-kriterien.feature
  - ../../../specs/features/03-haushaltsrechnung.feature
  - ../../../specs/features/04-entscheidung.feature
  - ../../../specs/features/05-sachbearbeiter.feature
  - ../../../specs/features/06-mitteilung.feature
---

# PRD: MyCredit V1

## Table of Contents

- [Problem and users](#problem-and-users) – Anlass, Kunde, Sachbearbeiter, Revision
- [OKRs](#okrs) – Zeit bis Ergebnis, verständliche Gründe, Dunkelverarbeitung, Effektivzins
- [Scope and non-goals](#scope-and-non-goals) – in V1, später, nie
- [Invariants](#invariants) – INV-1 bis INV-12, feste Regeln für alle Epics
- [Shared nouns and seams](#shared-nouns-and-seams) – Antrag, Entscheidung, Regelwerk, Statusmodell, localStorage
- [Journeys](#journeys) – UJ-1 bis UJ-4
- [Capabilities Matrix](#capabilities-matrix) – CAP-1 bis CAP-6
- [Epic map](#epic-map) – E01 bis E05, erstes Epic
- [Deferred decisions and risks](#deferred-decisions-and-risks) – geklärte Fragen, Risiken, Release-Gate

## Problem and users

**Leser und Grundlage.** Dieses PRD ist der Vertrag, unter dem die Epics von MyCredit V1 gebaut werden. Es richtet sich an Fachseite, Architektur und den bauenden KI-Agenten. Es baut auf dem finalen [Product Brief](../brief-mycredit/brief-mycredit.md) und der [Domänen-Recherche](../research-konsumentenkredite-deutschland/research-konsumentenkredite-deutschland.md) auf. Die [Feature-Dateien](https://github.com/Harry-Smivvers/MyCredit/tree/main/specs/features) beschreiben das Verhalten als Gherkin-Szenarien; sie waren das Ausgangsmaterial der Epics und wurden beim Bau ergänzt.

**Problem.** Seit dem 20.11.2026 darf eine Bank einen Ratenkredit nur vergeben, wenn die Rückzahlung wahrscheinlich ist. Sie muss jede Prüfung dokumentieren (§§ 505a, 505b BGB n. F.). Bei automatisierter Prüfung kann der Kunde das Eingreifen einer Person verlangen (§ 30 Abs. 6 BDSG n. F.). Der bisherige Prozess der fiktiven Bank liefert diese Nachweise nicht. Die Bank baut ihren Online-Ratenkredit deshalb neu: klare Fälle entscheidet das System, Grenzfälle ein Mensch, und der Kunde versteht in beiden Fällen, warum.

**Nutzer.**

- **Kunde (Antragsteller):** volljährig, Wohnsitz in Deutschland, braucht 1.000–50.000 € für einen konkreten Zweck. Will online in wenigen Minuten wissen, ob es klappt, was es kostet und warum.
- **Sachbearbeiter Kreditprüfung:** bearbeitet Grenzfälle und Überprüfungen auf Kundenwunsch. Will sehen, warum das System nicht selbst entschieden hat, und seine Entscheidung belegen können.
- **Sekundär – Revision und Aufsicht:** prüft im Nachhinein gegen das damals gültige Regelwerk. In V1 ohne eigene Sicht, nur über den Verlauf je Antrag.

**Rahmen.** Bank, Auskunftei und Konditionen sind fiktiv. Ziele und Erfolgskriterien von MyCredit als Referenzprojekt stehen nur im Brief (Abschnitt „Rahmen als Referenzprojekt“) und sind nicht Teil dieses PRD.

## OKRs

Die Zahlen sind Startwerte. Der Autor schärft sie nach dem ersten Lauf über das Referenzportfolio. OKR-3 setzt bewusst eine Zielquote und ersetzt damit die Aussage „keine Zielquote“ aus EK-4 des Briefs.

Gemessen wird ohne echte Nutzer: über den automatisierten Testlauf zum Release und über ein **Referenzportfolio**, eine feste Menge synthetischer Anträge mit fachlich erwarteter Entscheidung. Beurteilt wird durch den Autor beim Release. Ausgangswert: keiner, MyCredit ist neu.

**O1 — Der Kunde versteht sofort, wie es steht.**

| ID | Messgröße | Passable | Good | Excellent | Messung | Epics |
| --- | --- | --- | --- | --- | --- | --- |
| **OKR-1 — Zeit bis Ergebnis** | Zeit vom Absenden bis zur Anzeige des Ergebnisses, P95 im Browser | ≤ 3 s | ≤ 1 s | ≤ 0,3 s | Automatisierter Test, je Release | E01, E02, E03 |
| **OKR-2 — Verständliche Gründe** | Lesbarkeit aller Grundtexte (Flesch-Index nach Amstad) | ≥ 50 | ≥ 60 | ≥ 70 | Skript über alle Grundtexte, je Release | E03 |

**O2 — Das System entscheidet klare Fälle allein und richtig.**

| ID | Messgröße | Passable | Good | Excellent | Messung | Epics |
| --- | --- | --- | --- | --- | --- | --- |
| **OKR-3 — Dunkelverarbeitung** | Anteil Anträge im Referenzportfolio, die ohne Sachbearbeiter entschieden werden | ≥ 90 % | ≥ 95 % | ≥ 99,9 % | Lauf über Referenzportfolio, je Release | E02 |
| **OKR-4 — Treffergenauigkeit** | Anteil Anträge im Referenzportfolio, deren Ergebnis der fachlich erwarteten Entscheidung entspricht | 100 % | 100 % | 100 % plus erklärte Regel je Fall | Lauf über Referenzportfolio, je Release | E02 |

**O3 — Das Angebot rechnet korrekt.**

| ID | Messgröße | Passable | Good | Excellent | Messung | Epics |
| --- | --- | --- | --- | --- | --- | --- |
| **OKR-5 — Effektivzins genau** | Abweichung des effektiven Jahreszinses von einer Referenzrechnung nach PAngV | ≤ 0,05 Prozentpunkte | ≤ 0,01 Prozentpunkte | exakt auf zwei Nachkommastellen | Testfälle gegen Referenzwerte, je Release | E05 |

**Gegenmetriken:**

- OKR-4 hält OKR-3 ehrlich: Eine höhere Dunkelverarbeitung zählt nur ohne Fehlentscheidung.
- Das Entscheidungsprotokoll (INV-1) hält OKR-1 ehrlich: Schnelligkeit zählt nur mit vollständigem Protokoll.

## Scope and non-goals

**In V1** (aus dem Brief):

- **Antrag:** manuelle Eingabe von Person, Beschäftigung, Einkommen, Ausgaben, bestehenden Krediten und Kreditwunsch; 1.000–50.000 €, 12–84 Monate; Verwendungszweck als feste Liste ohne sensible Kategorien; Einwilligungen zu Datenverarbeitung und Auskunftei-Abfrage.
- **Prüfung:** KO-Kriterien, simulierte Auskunftei mit vorgegebenem Score, Haushaltsrechnung mit Lebenshaltungspauschale als Parameter, Belastungsquote, Entscheidungstabelle nach dem Maßstab „Rückzahlung wahrscheinlich“.
- **Sachbearbeiter-Ansicht:** Arbeitsliste, Detailansicht, Entscheidung mit Pflichtbegründung, Rückfrage, Kennzeichnung „Überprüfung auf Kundenwunsch“, Verlauf je Antrag.
- **Mitteilung:** vorläufige Zusage oder Ablehnung mit verständlichen Gründen, bei Bedarf Verweis auf Schuldnerberatung; Hinweis auf die Rechte nach jeder automatischen Entscheidung; eigener Standpunkt des Kunden.
- **Angebot:** Sollzins nach Score, effektiver Jahreszins, Monatsrate, Gesamtbetrag, Ratenplan, Hinweis auf das 14-tägige Widerrufsrecht, ohne Gebühren; repräsentatives Beispiel mit Zwei-Drittel-Zins auf der Startseite.
- **Vertrag, Legitimation, Auszahlung:** nur als Status, ohne eigene Funktion.

**Später** (Ausbaustufen aus der Vision des Briefs, jeweils mit Auslöser):

- **Kontoblick mit Datenfilter:** wenn V1 trägt und ein Filter für Art.-9-Daten aus Kontoumsätzen spezifiziert ist.
- **KI-Komponente** (z. B. Gehaltsnachweise auslesen): erst nach Klärung, ob sie ab 02.12.2027 als Hochrisiko-KI gilt.
- **Zweites Produkt** mit eigenem Regelwerk: wenn der Prozess von V1 produktneutral trägt.

**Nicht in V1:**

- KI-Komponenten jeder Art.
- Echte Auskunftei, eigenes Backend, echte Anmeldung, Zahlungsverkehr, echte Unterschrift, Videoident.
- Vollständige Europäische Standardinformationen nach gesetzlichem Muster.

**Nie:**

- Scoring als Blackbox ohne erklärbare Regeln.
- Besondere Kategorien nach Art. 9 DSGVO oder Daten aus sozialen Netzwerken im Datenmodell.

**Nicht in diesem PRD:** der Rahmen als Referenzprojekt (Spec-as-Code, Agent, Veröffentlichung). Er bleibt im Brief.

## Invariants

Jedes Epic erbt diese Regeln. Jede Regel ist ein Ja/Nein-Test.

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

## Shared nouns and seams

| Begriff | Was es ist | Wichtige Zustände | Epics | Datenhaltung |
|---|---|---|---|---|
| **Antrag** | Kreditwunsch mit Angaben des Kunden und Einwilligungen | siehe Zustandsdiagramm | E01–E05 | localStorage |
| **Kreditwunsch** | Betrag, Laufzeit, Verwendungszweck | – | E01, E02, E05 | im Antrag |
| **Auskunft** | Score und Merkmale der simulierten Auskunftei | angefragt, nicht angefragt (ohne Einwilligung) | E02, E04, E05 | simulierte Auskunftei |
| **Haushaltsrechnung** | frei verfügbarer Betrag und Belastungsquote | – | E02, E04 | in der Entscheidung |
| **Regelwerk** | versionierte Regeln mit ID, Grundtext und Parametern (Pauschalen, Schwellen, Zinsstaffel) | je Version unveränderlich | E02, E03, E04, E05 | Spec-Dateien im Repo |
| **Regel** | ein Prüfschritt mit ID und Grundtext für den Kunden | ausgelöst, nicht ausgelöst | E02, E03, E04 | im Regelwerk |
| **Entscheidung** | Ergebnis einer Prüfung, automatisch oder manuell, mit Protokoll nach INV-1 und INV-2 | ZUGESAGT, MANUELLE_PRUEFUNG, ABGELEHNT | E02, E03, E04 | localStorage |
| **Mitteilung** | Ergebnis für den Kunden mit Gründen und Rechte-Hinweis | – | E03, E04 | beim Anzeigen berechnet |
| **Überprüfungsantrag** | Verlangen des Kunden nach Prüfung durch eine Person, mit seinem Standpunkt | – | E03, E04 | im Verlauf |
| **Rückfrage** | Frage des Sachbearbeiters und Antwort des Kunden | offen, beantwortet | E03, E04 | im Verlauf |
| **Angebot** | Sollzins, effektiver Jahreszins, Rate, Gesamtbetrag, Ratenplan, Widerrufshinweis | – | E03, E05 | beim Anzeigen berechnet |
| **Verlauf** | alle Schritte und Entscheidungen eines Antrags mit Zeitpunkt | nur anhängen | E02, E04 | localStorage |
| **Rolle** | Kunde, Sachbearbeiter oder Fach-Admin (nur Demo-Einstellungen), per Umschalter ohne echte Anmeldung | – | E03, E04 | localStorage |

```mermaid
stateDiagram-v2
  [*] --> ERFASST: E01
  ERFASST --> ZUGESAGT: E02 klar positiv
  ERFASST --> ABGELEHNT: E02 klar negativ
  ERFASST --> MANUELLE_PRUEFUNG: E02 Grenzfall
  ABGELEHNT --> MANUELLE_PRUEFUNG: E03 Überprüfung beantragt
  MANUELLE_PRUEFUNG --> RUECKFRAGE: E04
  RUECKFRAGE --> MANUELLE_PRUEFUNG: E03 Kunde antwortet
  MANUELLE_PRUEFUNG --> ZUGESAGT: E04
  MANUELLE_PRUEFUNG --> ABGELEHNT: E04
```

Vertrag, Legitimation und Auszahlung sind keine gespeicherten Status; das Angebot zeigt sie nur als „Noch offen“.

**Datenhaltung:** Alle Daten liegen im localStorage des Browsers. Es gibt kein Backend.

**Schnittstellen nach außen:**

| System | Was übergeben wird | Eigentümer der Gegenseite |
|---|---|---|
| Simulierte Auskunftei | Abfrage mit Einwilligung → Score und Merkmale | E02 (fiktiv, Teil der App) |
| Regelwerk-Dateien (Spec-as-Code) | Regeln, Parameter, Grundtexte → Prüfung und Mitteilung | Autor |
| Hosting (GitHub Pages) | statische App | Autor |

## Journeys

- **UJ-1 — Klarer Fall:** Ein Kunde erfasst seinen Antrag (E01). Das System prüft automatisch und sagt vorläufig zu (E02). Der Kunde sieht das Ergebnis und den Hinweis auf seine Rechte (E03) und erhält das Angebot (E05).
- **UJ-2 — Ablehnung mit Überprüfung:** Ein Kunde erfasst seinen Antrag (E01). Das System lehnt ab (E02). Der Kunde sieht die Gründe und seine Rechte, gibt seinen Standpunkt an und beantragt die Überprüfung (E03). Ein Sachbearbeiter entscheidet mit Begründung (E04). Der Kunde erhält Ablehnung oder Angebot (E03, E05).
- **UJ-3 — Grenzfall mit Rückfrage:** Das System stuft einen Antrag als Grenzfall ein (E02). Der Sachbearbeiter stellt eine Rückfrage (E04). Der Kunde antwortet (E03). Der Sachbearbeiter entscheidet mit Begründung (E04). Der Kunde erhält Ablehnung oder Angebot (E03, E05).
- **UJ-4 — Nachprüfung:** Die Revision öffnet den Verlauf eines Antrags und prüft jede Entscheidung gegen die damals gültige Regelwerk-Version (E02, E04).

```mermaid
flowchart LR
  A[Antrag erfassen<br/>E01] --> B{Prüfung<br/>E02}
  B -->|klar positiv| Z[Vorläufige Zusage<br/>E03]
  B -->|klar negativ| X[Ablehnung mit Gründen<br/>E03]
  B -->|Grenzfall| S[Sachbearbeiter<br/>E04]
  X -->|Überprüfung beantragt| S
  S -->|Rückfrage| R[Kunde antwortet<br/>E03]
  R --> S
  S --> Z
  S --> X
  Z --> O[Angebot<br/>E05]
```

## Capabilities Matrix

| ID | Capability | Owning Epics | OKRs Moved |
|---|---|---|---|
| **CAP-1** | Antragserfassung mit Prüfung der Eingaben | E01 | OKR-1 |
| **CAP-2** | Regelbasierte Kreditentscheidung | E02 | OKR-1, OKR-3, OKR-4 |
| **CAP-3** | Entscheidungsprotokoll und Verlauf | E02, E04 | – (INV-1, INV-2) |
| **CAP-4** | Kundenmitteilung und Kundenrechte | E03 | OKR-1, OKR-2 |
| **CAP-5** | Manuelle Prüfung | E04 | – (INV-2, INV-3, INV-7) |
| **CAP-6** | Konditionen und Angebot | E05 | OKR-5 |

## Epic map

### E01: Antrag erfassen
- **Capabilities:** CAP-1.
- **Liefert:** Der Kunde erfasst Kreditwunsch, Verhältnisse und Einwilligungen und erhält eine Antragsnummer.
- **Prüfbar fertig:** Ein vollständiger Antrag hat den Status ERFASST; ein unvollständiger wird mit Hinweis am Feld abgewiesen.
- **OKRs:** OKR-1. **Braucht:** nichts.

Saved for this epic:
- Startmaterial: `01-antrag-erfassen.feature`.
- Datenhaltung: Anträge, Entscheidungen und Protokolle liegen im localStorage des Browsers; der Nutzer wechselt per Umschalter zwischen den Rollen Antragsteller und Sachbearbeiter.
- Zugriff auf localStorage hinter einer Speicher-Schnittstelle kapseln und den gespeicherten Daten eine Schema-Version geben.
- Schaltfläche „Demo zurücksetzen“, die nach Rückfrage alle Daten löscht. Es gibt keine Beispielanträge; die Demo beginnt leer.
- Vor E04 zeigt die Sicht Sachbearbeiter alle Anträge als Tabelle nur zum Lesen.

### E02: Regelbasierte Prüfung
- **Capabilities:** CAP-2, CAP-3.
- **Liefert:** KO-Kriterien, simulierte Auskunftei, Haushaltsrechnung, Belastungsquote, Entscheidungstabelle und Protokoll je Entscheidung.
- **Prüfbar fertig:** Jeder Antrag im Referenzportfolio erhält die fachlich erwartete Entscheidung mit vollständigem Protokoll.
- **OKRs:** OKR-1, OKR-3, OKR-4. **Braucht:** Antrag aus E01; kann parallel zu E01 gebaut werden.

Saved for this epic:
- Startmaterial: `02-ko-kriterien.feature`, `03-haushaltsrechnung.feature`, `04-entscheidung.feature`.
- FA-2: `04-entscheidung.feature` um den effektiven Jahreszins ergänzen (gemeinsam mit E05).

### E03: Mitteilung und Kundenrechte
- **Capabilities:** CAP-4.
- **Liefert:** Ergebnis mit verständlichen Gründen, Rechte-Hinweis, Standpunkt des Kunden, „Überprüfung beantragen“, Antwort auf Rückfragen.
- **Prüfbar fertig:** Nach jeder automatischen Entscheidung sieht der Kunde Ergebnis, Gründe ohne Regel-IDs und seine Rechte.
- **OKRs:** OKR-1, OKR-2. **Braucht:** Entscheidung aus E02.

Saved for this epic:
- Startmaterial: `06-mitteilung.feature`.
- FA-1: Rechte-Hinweis nach jeder automatischen Entscheidung, auch bei Zusage.
- FA-2: effektiven Jahreszins in der Zusage-Mitteilung zeigen.
- Bei Ablehnung: bei Bedarf Verweis auf Schuldnerberatung.
- Bei Ablehnung wegen der Auskunft: Auskunftei und berücksichtigte Datenkategorien nennen (§ 30 Abs. 7 BDSG n. F., Recherche E4).

### E04: Sachbearbeiter-Arbeitsplatz
- **Capabilities:** CAP-3, CAP-5.
- **Liefert:** Arbeitsliste, Detailansicht mit Kennzahlen und Regeln, Entscheidung mit Pflichtbegründung, Rückfrage, Verlauf je Antrag.
- **Prüfbar fertig:** Ein Grenzfall und eine Überprüfung auf Kundenwunsch lassen sich mit Begründung entscheiden, und der Verlauf zeigt beide Entscheidungen.
- **OKRs:** keines direkt; trägt INV-2, INV-3 und INV-7. **Braucht:** Entscheidung aus E02, Überprüfungsantrag aus E03.

Saved for this epic:
- Startmaterial: `05-sachbearbeiter.feature`.
- Die Rückfrage war für das Release am 08.12.2026 optional und ist gebaut.

### E05: Angebot
- **Capabilities:** CAP-6.
- **Liefert:** Sollzins nach Score, effektiver Jahreszins, Monatsrate, Gesamtbetrag, Ratenplan, Widerrufshinweis, repräsentatives Beispiel auf der Startseite; Vertrag, Legitimation und Auszahlung als Status.
- **Prüfbar fertig:** Eine vorläufige Zusage zeigt ein vollständiges Angebot, dessen Werte zur Referenzrechnung passen.
- **OKRs:** OKR-5. **Braucht:** Zusage und Score aus E02.

Saved for this epic:
- FA-2: effektiver Jahreszins im Angebot.
- Der Ratenplan war für das Release am 08.12.2026 optional und ist gebaut.

**Erstes Epic:** E01 und E02 gleichzeitig, weil alle anderen Epics auf Antrag und Entscheidung aufbauen.

## Deferred decisions and risks

OQ-1 bis OQ-4 sind geklärt (Stand 08.12.2026).

| ID | Frage | Epic | Ergebnis |
|---|---|---|---|
| **OQ-1 — Feldliste ESI** | Feldliste der Europäischen Standardinformationen nach aktueller Fassung (Art. 247 EGBGB) | E05 | **Geklärt:** Keine vollständigen Europäischen Standardinformationen; das Angebot zeigt die Konditionen und den Widerrufshinweis. |
| **OQ-2 — Effektivzins-Methode** | Genaue Berechnung des effektiven Jahreszinses nach PAngV, ohne Gebühren | E05 | **Geklärt:** Zinseszins-Gleichung der PAngV aus Kreditbetrag und gleichen Monatsraten, erste Rate nach einem Monat, zwei Nachkommastellen. |
| **OQ-3 — Schwellen und Merkmale** | Score-Schwellen, Probezeit, Liste harter und weicher Negativmerkmale für die fiktive Bank | E02 | **Geklärt:** Die Werte aus den Feature-Dateien 02 bis 04 gelten als Regelwerk Version 1, ohne Probezeit-Regel. |
| **OQ-4 — Referenzportfolio** | Zusammensetzung des Referenzportfolios; sie bestimmt, ob OKR-3 erreichbar ist | E02 | **Geklärt:** 50 erfundene Anträge: 26 Zusagen, 20 Ablehnungen, 4 in manueller Prüfung; jede Regel mindestens einmal. Die Mischung ist gesetzt, OKR-3 ist deshalb keine Prognose. |

**Risiken:**
- **Termin (erledigt):** Alle fünf Epics sind gebaut, auch die optionale Rückfrage und der Ratenplan.
- **Rechtsstand:** Der Wortlaut der neuen §§ 505a/505b BGB und des BDSG wurde nicht im Bundesgesetzblatt selbst gelesen. Gegenmaßnahme: Bank ist fiktiv; vor jeder Nutzung erneut prüfen (Recherche, Abschnitt „Aktualität“).
- **Auslegung § 30 Abs. 6 BDSG:** Annahme, dass die regelbasierte Prüfung als automatisierte Verarbeitung gilt. Gegenmaßnahme: INV-6 behandelt jede automatische Entscheidung so.

**Gate:**

| Gate | Verantwortlich | Bis |
|---|---|---|
| Release auf GitHub | Autor | 08.12.2026 |
