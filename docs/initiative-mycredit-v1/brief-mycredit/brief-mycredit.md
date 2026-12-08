---
title: "Product Brief: MyCredit"
template: brief
version: 1.4.0
status: final
created: "2026-12-07"
updated: "2026-12-07"
sources:
  - ../research-konsumentenkredite-deutschland/research-konsumentenkredite-deutschland.md
  - ../../../specs/features/01-antrag-erfassen.feature
  - ../../../specs/features/02-ko-kriterien.feature
  - ../../../specs/features/03-haushaltsrechnung.feature
  - ../../../specs/features/04-entscheidung.feature
  - ../../../specs/features/05-sachbearbeiter.feature
  - ../../../specs/features/06-mitteilung.feature
---
# Product Brief: MyCredit

## Zusammenfassung

MyCredit ist der neue Online-Ratenkredit einer fiktiven Bank. Kunden beantragen 1.000 bis 50.000 € über 12 bis 84 Monate und erhalten direkt nach dem Absenden ein Ergebnis mit verständlicher Begründung. Grenzfälle und Überprüfungen auf Kundenwunsch landen bei einem Sachbearbeiter, der sieht, wie das System entschieden hat, und selbst mit Begründung entscheidet.

Auslöser ist das neue Verbraucherkreditrecht: Seit dem 20.11.2026 muss die Bank jede Kreditprüfung dokumentieren, darf nur bei wahrscheinlicher Rückzahlung vergeben und muss auf Verlangen eine Person eingreifen lassen. Die Bank baut ihren Prozess deshalb neu. Klare Fälle entscheidet das System automatisch, Grenzfälle der Mensch, und in beiden Fällen versteht der Kunde, warum.

Was MyCredit auszeichnet, ist Erklärbarkeit ab dem ersten Tag. Feste, versionierte Regeln statt Blackbox oder KI, jede Entscheidung mit Regelwerk-Version, Eingangswerten und Gründen gespeichert, die Rechte des Kunden fest im Ablauf. V1 reicht vom Antrag bis zum Angebot mit Sollzins, effektivem Jahreszins, Ratenplan und Hinweis auf das Widerrufsrecht. Vertrag, Legitimation und Auszahlung sind nur angedeutet; KI und Kontoblick sind bewertete Ausbaustufen für später.

Zugleich dient MyCredit als öffentliches Referenzprojekt für spec-getriebenes Arbeiten mit einem KI-Agenten (siehe [Rahmen als Referenzprojekt](#rahmen-als-referenzprojekt)).

## Problem

**Auslöser: das neue Verbraucherkreditrecht.** Seit dem 20.11.2026 darf eine Bank einen Ratenkredit nur vergeben, wenn die Rückzahlung *wahrscheinlich* ist. Verfahren und Angaben jeder Prüfung muss sie dokumentieren und aufbewahren (§§ 505a, 505b BGB n. F.). Prüft sie automatisiert, kann der Kunde verlangen, dass eine Person eingreift: mit verständlicher Erläuterung, eigenem Standpunkt und Überprüfung der Entscheidung (§ 30 Abs. 6 BDSG n. F.). Verstöße senken den Sollzins und erlauben dem Kunden die fristlose Kündigung (§ 505d BGB). Quelle: [Recherche, Abschnitte 2 und 4](../research-konsumentenkredite-deutschland/research-konsumentenkredite-deutschland.md#2-kreditwürdigkeitsprüfung-underwriting).

**Die Bank nimmt das zum Anlass, ihren Kreditprozess neu zu bauen.** Der bisherige Prozess kann diese Nachweise nicht liefern.

**Was der Neubau zusätzlich lösen soll:**
- **Effizienz:** Klare Fälle entscheidet das System automatisch. Nur Grenzfälle landen beim Sachbearbeiter.
- **Vertrauen:** Kunden verstehen, warum entschieden wurde. Die Stiftung Warentest bemängelt, dass die Kriterien der Banken oft nicht nachvollziehbar sind.

## Lösung

MyCredit ist eine Web-App für den Online-Ratenkredit der fiktiven Bank, mit drei Sichten:

- **Kunde:** erfasst den Kreditwunsch und seine finanziellen Verhältnisse, erhält direkt nach dem Absenden ein Ergebnis mit verständlicher Begründung und, bei Zusage, ein Angebot mit Zins, Rate, Ratenplan und Hinweis auf das Widerrufsrecht.
- **Sachbearbeiter:** sieht in einer Arbeitsliste die Grenzfälle und die Anträge, deren Überprüfung ein Kunde verlangt hat. Er sieht alle Kennzahlen und Regeln, die das System angewendet hat, und entscheidet mit Pflichtbegründung oder stellt eine Rückfrage.
- **Fach-Admin (nur für die Vorführung):** stellt die erfundene Auskunftei und das Regelwerk ein und setzt die Demo zurück. Diese Sicht gehört nicht zum Kreditprozess der Bank.

```mermaid
flowchart LR
  A[Antrag erfassen] --> B{Regelbasierte Prüfung}
  B -->|klar positiv| Z[Vorläufige Zusage]
  B -->|klar negativ| X[Ablehnung mit Gründen]
  B -->|Grenzfall| S[Sachbearbeiter]
  X -->|Überprüfung beantragt| S
  S --> Z
  S --> X
  S -->|Rückfrage| R[Kunde antwortet]
  R --> S
  Z --> O[Angebot mit Pflichtangaben]
  O -.-> V[Vertrag · Legitimation · Auszahlung<br/>nur als Status]
```

Die Prüfung folgt festen, versionierten Regeln: KO-Kriterien, Auskunft einer simulierten Auskunftei, Haushaltsrechnung, Belastungsquote und Entscheidungstabelle. Jede Entscheidung speichert Regelwerk-Version, Eingangswerte, ausgelöste Regeln und Zeitpunkt.

## Abgrenzung

| Alternative | Warum nicht |
|---|---|
| Bisherigen Prozess weiterführen | Liefert die seit 20.11.2026 geforderten Nachweise nicht |
| Scoring als Blackbox (eingekaufte Software, intern nicht erklärbar) | Erläuterungspflicht und menschliches Eingreifen lassen sich nur mühsam nachrüsten |
| KI-Scoring | Gilt ab 02.12.2027 als Hochrisiko-KI nach AI Act (Anhang III Nr. 5 b) und bringt entsprechende Pflichten |

**Der Vorsprung von MyCredit: erklärbar ab dem ersten Tag.** Jede Regel hat eine ID und einen verständlichen Grundtext. Die Rechte des Kunden (Erläuterung, Standpunkt, Prüfung durch eine Person) sind Teil des Ablaufs und keine nachträgliche Ausnahme. Eine regelbasierte Prüfung ohne KI hält V1 aus dem Hochrisiko-Regime heraus.

## Zielgruppen

**Kunde (Antragsteller).** Volljährig, Wohnsitz in Deutschland, braucht zwischen 1.000 und 50.000 € für einen konkreten Zweck, etwa ein Auto oder eine Küche. Will online in wenigen Minuten wissen, ob es klappt, was es kostet und, bei einer Ablehnung, warum. Gut ist es für ihn, wenn er nie raten muss, wie es weitergeht.

**Sachbearbeiter Kreditprüfung.** Bearbeitet Grenzfälle und Überprüfungen auf Kundenwunsch. Will auf einen Blick sehen, warum das System den Fall nicht selbst entschieden hat, und seine Entscheidung sauber begründen. Gut ist es für ihn, wenn er keine eindeutigen Fälle mehr sieht und jede Entscheidung später belegen kann.

**Sekundär: Revision und Aufsicht.** Prüft im Nachhinein, ob jede Entscheidung dem damals gültigen Regelwerk entsprach. In V1 ohne eigene Sicht, nur über den Verlauf je Antrag.

## Erfolgskriterien

Erfolgskriterien der Bank für V1:

- **EK-1 — Lückenlose Dokumentation:** Jede Entscheidung, automatisch oder manuell, enthält Regelwerk-Version, Eingangswerte, ausgelöste Regeln und Zeitpunkt. Eine manuelle Entscheidung enthält zusätzlich Begründung und Bearbeiter.
- **EK-2 — Verständliche Gründe:** Jede Ablehnung nennt alle zutreffenden Gründe in Alltagssprache, ohne Regel-IDs.
- **EK-3 — Mensch auf Verlangen:** Nach jeder automatischen Entscheidung erfährt der Kunde von seinem Recht auf Prüfung durch eine Person. Eine beantragte Überprüfung erscheint in der Arbeitsliste des Sachbearbeiters.
- **EK-4 — Klare Fälle ohne Sachbearbeiter:** Anträge, die eindeutig in die Entscheidungstabelle fallen, entscheidet das System ohne manuellen Schritt. Eine Zielquote ist bewusst nicht gesetzt, da die Bank fiktiv ist.
- **EK-5 — Keine unzulässigen Daten:** Das Datenmodell enthält keine besonderen Kategorien nach Art. 9 DSGVO und keine Daten aus sozialen Netzwerken. Der Score der simulierten Auskunftei ist ein vorgegebener Wert; seine erklärten Kriterien schließen Alter, Geschlecht, Name, Anschrift und Kontoumsätze aus.

## Umfang

**In V1:**
- **Antrag:** manuelle Eingabe von Person, Beschäftigung, Einkommen, Ausgaben, bestehenden Krediten und Kreditwunsch. Produktrahmen 1.000–50.000 € und 12–84 Monate. Verwendungszweck als feste Liste ohne sensible Kategorien. Einwilligungen zur Datenverarbeitung und zur Auskunftei-Abfrage.
- **Prüfung:** KO-Kriterien, simulierte Auskunftei mit vorgegebenem Score und Merkmalen, Haushaltsrechnung mit Lebenshaltungspauschale als Parameter, Belastungsquote, Entscheidungstabelle nach dem Maßstab „Rückzahlung wahrscheinlich“.
- **Sachbearbeiter-Ansicht:** Arbeitsliste, Detailansicht mit allen Kennzahlen und Regeln, Entscheidung mit Pflichtbegründung, Rückfrage an den Kunden, Kennzeichnung „Überprüfung auf Kundenwunsch“, Verlauf je Antrag.
- **Mitteilung:** „vorläufige Zusage“ oder Ablehnung mit verständlichen Gründen, bei Bedarf mit Verweis auf eine Schuldnerberatung. Hinweis auf die Rechte nach jeder automatischen Entscheidung. Der Kunde kann seinen Standpunkt angeben.
- **Angebot:** Sollzins nach Score, effektiver Jahreszins, Monatsrate, Gesamtbetrag, Ratenplan, Hinweis auf das 14-tägige Widerrufsrecht. V1 berechnet keine Gebühren. Auf der Startseite ein repräsentatives Beispiel mit Zwei-Drittel-Zins.
- **Vertrag, Legitimation, Auszahlung:** nur als Status angedeutet, ohne eigene Funktion.

**Nicht in V1:**
- KI-Komponenten jeder Art, etwa KI-Scoring oder das Auslesen von Gehaltsnachweisen.
- Kontoblick (digitaler Einblick ins Girokonto).
- Echte Auskunftei, eigenes Backend, echte Anmeldung, Zahlungsverkehr, echte Unterschrift und Videoident.
- Vollständige Europäische Standardinformationen nach gesetzlichem Muster.
- Weitere Produkte.

## Vision

Wenn V1 trägt, hat die Bank drei bewertete Ausbaustufen:

1. **Kontoblick mit Datenfilter:** spart dem Kunden die Eingabe, verlangt aber das Herausfiltern von Art.-9-Daten aus den Kontoumsätzen.
2. **KI-Komponente:** zum Beispiel Gehaltsnachweise auslesen. Ab 02.12.2027 ist vorher zu klären, ob sie unter Hochrisiko-KI fällt.
3. **Zweites Produkt:** gleicher Prozess, anderes Regelwerk, zum Beispiel eine Risikolebensversicherung mit Gesundheitsfragen statt Haushaltsrechnung.

## Offene Fragen

Alle sind geklärt (Stand 08.12.2026).

| Nr. | Frage | Entscheidung |
|---|---|---|
| OF-1 | Feldliste der Europäischen Standardinformationen nach aktueller Fassung (Art. 247 EGBGB) | Keine vollständigen Europäischen Standardinformationen; das Angebot zeigt die Konditionen und den Widerrufshinweis. |
| OF-3 | Effektiver Jahreszins: genaue Berechnungsmethode nach PAngV (V1 ohne Gebühren) | Zinseszins-Gleichung der PAngV aus Kreditbetrag und gleichen Monatsraten, erste Rate nach einem Monat, zwei Nachkommastellen. |
| OF-4 | Score-Schwellen, Probezeit, Liste harter und weicher Negativmerkmale: keine öffentlichen Quellen, für die fiktive Bank festlegen | Die Werte aus den Feature-Dateien 02 bis 04 gelten als Regelwerk Version 1, ohne Probezeit-Regel. |

**Folgeaufgaben für die Feature-Dateien** (alle erledigt):
- **FA-1 — Rechte-Hinweis auch bei Zusage:** `06-mitteilung.feature` zeigt den Hinweis auf die Prüfung durch eine Person nach *jeder* automatischen Entscheidung, nicht nur bei Ablehnung (Recherche E3).
- **FA-2 — Effektiver Jahreszins im Angebot:** `04-entscheidung.feature` und `06-mitteilung.feature` enthalten den effektiven Jahreszins.

---

## Rahmen als Referenzprojekt

> Alles oberhalb dieser Linie beschreibt das Produkt einer **fiktiven Bank**. Dieser Abschnitt beschreibt, wozu das Projekt tatsächlich dient.

**Zweck:** Ein öffentlich einsehbares Referenzprojekt (GitHub-Repository und lauffähige App auf GitHub Pages). Es zeigt die durchgängige Kette eines Business Analysten im KI-nativen Arbeiten: Problem → Prozess → Anforderungen → Specs → Agent baut → Tests prüfen gegen Specs → laufende App.

**Wahrheitsregel:**
- Eigenes Demonstrationsprojekt, mit Claude Code gebaut; kein Kundenprojekt.
- Bank, Produkte und Auskunftei sind fiktiv. Es gibt keine echten Marken und keine echten Kundendaten.
- Zinsen, Score und Schwellwerte sind Beispielwerte. Sie sind keine Empfehlung für eine reale Kreditvergabe und keine Rechtsberatung.

**Ziele:**
- **RZ-1 — Specs sind führend:** Fachliche Logik entsteht nur aus einer Spec. Ändert sich eine Anforderung, wird zuerst die Spec geändert.
- **RZ-2 — Spec-as-Code:** Prozess und Status (Diagramme in Brief und PRD), Datenmodell (JSON Schema), Regeln und Schwellen (Regelwerk als JSON) und Akzeptanzkriterien (Gherkin) liegen als Dateien vor.
- **RZ-3 — Agent gesteuert:** Ein KI-Agent baut App und Tests aus den Specs; die Anforderungen und die Prüfung des Ergebnisses bleiben beim Menschen.
- **RZ-4 — Fachliche Tiefe:** Regeln und Pflichtinhalte orientieren sich an der deutschen Praxis, mit Quellen in der verlinkten Recherche. Rechtlich geprüft sind sie nicht.

**Erfolgskriterien:**
- Alle Gherkin-Szenarien laufen bei der Entwicklung automatisiert und sind grün.
- Jede Regel im Code lässt sich auf eine Spec und jede Spec auf eine Quelle oder Annahme zurückführen.
- Die App läuft öffentlich im Browser, ohne Installation.

**Umfang der Veröffentlichung:** Quellcode, Tests, Specs und die Arbeitsunterlagen (Epics, Stories, Pläne) liegen im öffentlichen Repository. Die Annahmen-Datei und die Arbeitsnotizen sind nicht enthalten. Alle Rechte sind vorbehalten: Ohne Zustimmung des Rechteinhabers darf das Projekt nicht kopiert werden.
