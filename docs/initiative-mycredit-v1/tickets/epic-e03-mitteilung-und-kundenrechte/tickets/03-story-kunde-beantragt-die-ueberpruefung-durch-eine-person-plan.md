---
title: 'Kunde beantragt die Überprüfung durch eine Person'
type: feature
ticket: '3'
created: '2026-12-08'
status: built
baseline_revision: '476d3ca0ac1b8c5809528b033971b3ea16f64898'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - MyCredit/specs/features/06-mitteilung.feature
  - MyCredit/specs/features/05-sachbearbeiter.feature
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E03-REQ-20, E03-REQ-21, E03-REQ-22, E03-REQ-23, E03-REQ-24, E03-REQ-25, INV-7

**Problem:** Die Mitteilung nennt das Recht auf Prüfung durch eine Person, aber es gibt keinen Weg, sie zu verlangen (A-62).

**Approach:** Nach automatischer Ablehnung bietet die Mitteilung ein freiwilliges Textfeld und „Überprüfung beantragen“. Der Antrag geht auf MANUELLE_PRUEFUNG, der Verlauf erhält einen neuen Eintrag.

## Boundaries & Constraints

**Always:** INV-7. Verlauf nur anhängen (INV-1); die automatische Entscheidung bleibt unverändert. Standpunkt freiwillig, höchstens 1.000 Zeichen, eine Überprüfung je Antrag (A-18, A-19). Gespeicherte Daten gelten als ungeprüft. Kundensicht ohne Regel-ID (INV-4).

**Never:** Antrag-Schema oder Schema-Version ändern (A-20). Arbeitsliste, Kennzeichnung in der Sachbearbeiter-Tabelle, manuelle Entscheidung, Rückfrage (E04, Stories 4.1 und 4.2). Schaltfläche nach Zusage.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E03-REQ-20 | Angebot | automatisch abgelehnt | Schaltfläche, direkt nach Absenden und nach Wiederöffnen | Zusage, manuelle Prüfung, Eingang: keine |
| E03-REQ-21, -25 | Textfeld | vor dem Beantragen | beschriftetes, freiwilliges Feld, maxlength 1000, Bitte ohne Gesundheit, Religion u. ä. | leer ist gültig |
| E03-REQ-22, -23 | Beantragen | mit oder ohne Standpunkt | Status MANUELLE_PRUEFUNG; Eintrag mit „Überprüfung auf Kundenwunsch“, Standpunkt (getrimmt), Zeitpunkt | Speichern scheitert: sichtbare Fehlermeldung, kein Erfolg behauptet, Text bleibt |
| E03-REQ-24 | Erneut öffnen, auch nach Neuladen | Überprüfung beantragt | Titel der manuellen Prüfung und Hinweis, dass die Überprüfung beantragt ist; keine Schaltfläche in irgendeiner Mitteilung des Antrags | zweiter Aufruf der Funktion wirft und schreibt nichts |
| E03-REQ-22 | Unzulässig | Status nicht ABGELEHNT, letzter Eintrag keine automatische Ablehnung, oder > 1000 Zeichen | wirft, schreibt nichts | |

</frozen-after-approval>

## Code Map

Pfade relativ zu `MyCredit/`.

- `src/pruefung/verlauf.ts` -- `Verlaufseintrag` ist bisher nur `AutomatischeEntscheidung`; neue Art ergänzen. `haengeAnVerlauf` wiederverwenden.
- `src/pruefung/underwriting.ts` -- Muster für „Eintrag anhängen, dann Status schreiben“; `zeitstempel` aus `src/antrag/antragsnummer.ts`, `leseAntraege`/`SAMMLUNG_ANTRAEGE` aus `src/antrag/formular.ts`.
- `src/mitteilung/mitteilung.ts` -- `automatischeEntscheidung()` nimmt den letzten Eintrag; nach dem Antrag auf Überprüfung ergäbe das Art EINGANG. Ableitung erweitern.
- `src/mitteilung/ansicht.ts` -- `mitteilungHtml`; keine `id`-Attribute (Mitteilung kann doppelt im DOM stehen). `RECHTE_HINWEIS`-Block.
- `src/demo/meine-antraege.ts` -- Sicht Antragsteller; enthält Bestätigung (`antragPlatz`) und wieder geöffnete Mitteilung. Die Sicht bleibt beim Demo-Zurücksetzen bestehen.
- `src/demo/app.ts` -- ruft `richteMeineAntraegeEin`; `opt.jetzt` dorthin durchreichen.
- `src/demo/arbeitsplatz.ts` -- `zeigeArbeitsplatz` baut `versionen` aus ALLEN Verlaufseinträgen: der neue Eintrag würde die Regelwerk-Version überschreiben. Nur automatische Entscheidungen verwenden.
- `src/style.css` -- vorhandene Klassen (`hinweis`, `knopf-zweit`, Feldstile) nutzen.
- `specs/features/06-mitteilung.feature` -- Szenario mit `@E03-S3`; Kopfkommentar nennt die Marke. `@E04` unverändert.
- `specs/features/05-sachbearbeiter.feature` -- nicht ändern; Arbeitslisten-Schritte bleiben undefined bis E04.
- `specs/steps/mitteilung.steps.ts` -- `entschiedenerAntrag`, `oeffneMitteilung`, Given „mein Antrag wurde automatisch abgelehnt“ wiederverwenden. „Neu laden“-Schritt existiert bereits.
- `tests/mitteilung.test.ts` -- Zeile um 48 prüft, dass „Überprüfung beantragen“ fehlt; Fälle ggf. anpassen.

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/06-mitteilung.feature` -- zuerst Szenarien zu Textfeld/Hinweis, Beantragen mit und ohne Standpunkt (Status, Verlauf, erste Entscheidung unverändert), nur einmal (auch nach Neuladen); Marke `@E03-S3` entfernen
- [x] `src/pruefung/verlauf.ts` -- Art `UEBERPRUEFUNG_BEANTRAGT` (`antragsnummer`, `zeitpunkt`, `kennzeichnung`, `standpunkt`; kein Name)
- [x] `src/pruefung/ueberpruefung.ts` (neu) -- `beantrageUeberpruefung` mit allen Prüfungen der Matrix
- [x] `src/mitteilung/mitteilung.ts`, `ansicht.ts` -- Felder für Angebot und beantragte Überprüfung; Formular und Hinweis darstellen
- [x] `src/demo/meine-antraege.ts`, `app.ts`, `style.css` -- ein delegierter Submit-Handler an der Sicht; danach alle Mitteilungen dieses Antrags neu darstellen, Liste aktualisieren, Fokus auf die Überschrift der sichtbaren Mitteilung
- [x] `src/demo/arbeitsplatz.ts` -- Versionen nur aus automatischen Entscheidungen
- [x] `specs/steps/mitteilung.steps.ts`, `tests/` -- Schritte; Unit-Tests für Matrix und Regelwerk-Spalte

**Acceptance Criteria:**
- E03-REQ-22: WHEN die Überprüfung beantragt ist, the system shall in der Sicht Sachbearbeiter „In manueller Prüfung“ und die bisherige Regelwerk-Version zeigen.

## Implementation Notes

- `STANDPUNKT_MAX` steht in `verlauf.ts`, damit die Ansicht keinen Importkreis bekommt. Ohne Standpunkt ist `standpunkt` leer.
- Durch die zweite Art von Verlaufseintrag brauchten bestehende Tests, Schritte und `scripts/portfolio.ts` eine Typangabe; ihr Verhalten ist unverändert.
- Nach dem Review abweichend von den Design Notes: erst der Status, dann der Eintrag; scheitert das Anhängen, wird die vorige Antragsliste zurückgeschrieben.

## Plan Change Log

## Review Triage Log

Durchlauf 1 (quick): 3 Befunde; medium 3, false 0.

| Befund | Verdict | Route | Evidenz und Aktion |
|---|---|---|---|
| README nennt Überprüfung noch als fehlend | medium | patch | Drei Stellen widersprachen dem Code; korrigiert. |
| Gescheitertes Speichern des Status lässt Überprüfung hängen | medium | patch | Unit-Test belegte den Zustand; Reihenfolge Status, dann Verlauf, mit Zurückschreiben; zwei Tests. |
| Veraltetes Formular (zweiter Tab) meldet falschen Fehler | medium | patch | Handler stellt die Mitteilung neu dar; ein Test. |

## Design Notes

Eintrag zuerst, Status danach, wie im Prüfablauf; das getrennte Speichern ist bereits zurückgestellt (Plan zu 2.3). Die Mitteilung leitet „Überprüfung läuft“ ab, wenn der letzte Eintrag des Antrags `UEBERPRUEFUNG_BEANTRAGT` ist und der Status MANUELLE_PRUEFUNG; sie zeigt dann weder alte Gründe noch Konditionen. Texte kurz und einfach halten (`npm run lesbarkeit`).

## Verification

Während der Arbeit nur betroffene Tests laufen lassen, alles genau einmal am Ende. Von Ausgaben nur Ergebniszeilen. Nicht committen, nicht pushen. `annahmen.md` nicht lesen oder ändern; neue Annahmen im Bericht nennen.

**Commands:**
- `npm run typecheck`, `npm test`, `npm run portfolio`, `npm run lesbarkeit`, `npm run test:release` -- alles grün

**Manual checks:**
- Ablehnung, mit Standpunkt beantragen, neu laden: keine Schaltfläche; Sachbearbeiter-Sicht zeigt „In manueller Prüfung“. Darstellung bei 1280 und 360 px.
