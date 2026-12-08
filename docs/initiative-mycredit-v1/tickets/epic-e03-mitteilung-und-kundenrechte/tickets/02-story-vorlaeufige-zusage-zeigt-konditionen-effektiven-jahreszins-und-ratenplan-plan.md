---
title: 'Vorläufige Zusage zeigt Konditionen, effektiven Jahreszins und Ratenplan'
type: feature
ticket: '2'
created: '2026-12-07'
status: built
baseline_revision: '24cdd9b7234d46c1f7088ce7368eee18a6335172'
route: full
route_source: auto
risk: high
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
followup_review_recommended: false
context:
  - MyCredit/specs/features/06-mitteilung.feature
  - MyCredit/specs/features/04-entscheidung.feature
warnings: [oversized]
deferred: []
---

<intent-contract>

## Intent

**Traces:** E03-REQ-14, E03-REQ-15, E03-REQ-16, E03-REQ-17, E03-REQ-18, E03-REQ-19, INV-11

**Problem:** Die vorläufige Zusage nennt weder Konditionen noch effektiven Jahreszins oder Ratenplan.

**Approach:** Die Mitteilung leitet beim Anzeigen aus dem Protokoll der Entscheidung (Score, Kreditbetrag, Laufzeit) und der Zinsstaffel der Regelwerk-Datei v1 die Konditionen ab und zeigt sie mit aufklappbarem Ratenplan (Mindestumfang aus E05, A-06).

## Boundaries & Constraints

**Always:**
- INV-11: Die Zusage heißt auch mit Konditionen „vorläufige Zusage“.
- E03-REQ-15: Sollzins aus `kennzahlen.score` des Protokolls und `DATEI_REGELWERK.sollzins` (höchste Stufe mit `scoreAb` ≤ Score); keine Zinswerte im Code.
- E03-REQ-16, A-17: Monatsrate = Annuität (Monatszins = Sollzins/12) auf Cent; Gesamtbetrag = Rate × Laufzeit; die abweichende letzte Rate wird ausgewiesen.
- E03-REQ-17, A-16: Effektiver Jahreszins ohne Gebühren aus `Betrag = Summe k=1..n Rate × (1+i)^(−k/12)` mit der gleichbleibenden Rate; zwei Nachkommastellen.
- E03-REQ-18, -19: Je Monat Zinsanteil = Restschuld × Sollzins/12, kaufmännisch auf Cent; Tilgung = Rate − Zins; letzte Rate = Restschuld + Zins, danach 0,00 €. Gerechnet in ganzen Cent.
- `annahmen.md` (A-01 bis A-67) ist bindend; neue Annahmen ab A-68, auf Deutsch. Nur fiktive Daten. Nur lokal committen. Ein Server auf Port 4173 gehört dem Nutzer: nicht beenden.

**Never:**
- `src/pruefung/*` (Entscheidung, Protokoll, Verlauf, Prüfzins, Prüfrate), Antrag-Schema v1, Werte der Regelwerk-Datei und Ticket-Dateien ändern.
- Widerrufshinweis, repräsentatives Beispiel, Status nach der Zusage, OKR-5-Messung, Gebühren, ESI (E05); Überprüfung beantragen und Standpunkt (3.3); Konditionen nach manueller Entscheidung, Anzeige für den Sachbearbeiter (E04).
- Konditionen speichern; neue Abhängigkeiten.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E03-REQ-14, -16 | Zusage | 10.000 €, 36 Monate, Score 700 | 10.000,00 €; 36 Monate; 7,9 % p. a.; 312,90 €; 11.264,40 € | – |
| E03-REQ-15 | Zinsstaffel | Score 800 / 750 / 749 / 600 / 599 / 450 / 449 | 5,9 / 5,9 / 7,9 / 7,9 / 9,9 / 9,9 / kein Sollzins | – |
| E03-REQ-16 | Beispiele aus 04 | 10.000/36/5,9; 10.000/36/7,9; 20.000/48/7,9 | 303,77 und 10.935,72; 312,90 und 11.264,40; 487,32 und 23.391,36 | – |
| E03-REQ-17 | effektiv | 10.000 €, 36 Monate, 5,9 / 7,9 / 9,9 % | 6,06 / 8,19 / 10,36 % | – |
| E03-REQ-18 | Ratenplan öffnen | 10.000/36/7,9 | 36 Raten; erste: 65,83 Zins, 247,07 Tilgung, 9.752,93 Rest | zugeklappt bis zum Öffnen |
| E03-REQ-19 | letzte Rate | derselbe Plan | 312,99 € statt 312,90 €, Rest 0,00 €, Plansumme 11.264,49 € | ohne Abweichung kein Hinweis |
| E03-REQ-19 | Produktrahmen | 1.000 und 50.000 €, 12 bis 84 Monate, alle Zinsstufen | Rest 0,00; Summe Tilgung = Betrag; keine Rate und Tilgung ≤ 0 | – |
| E03-REQ-14 | kein Zusage-Fall | Ablehnung, manuelle Prüfung, Eingang | keine Konditionen, kein Ratenplan | – |
| E03-REQ-14 | gespeicherte Daten kaputt | Zusage-Protokoll ohne/mit unbrauchbarem Score (auch unter 450), Betrag oder Laufzeit (auch außerhalb des Antrag-Schemas) | Mitteilung ohne Konditionen | kein Absturz, keine Endlosschleife, kein „NaN“ |
| E03-REQ-15 | Laufzeit-Regelwerk | „Zusage ab Score“ 550, Score 560 | 9,9 % p. a., 322,20 €, 10,36 % | – |
| INV-11 | Zusage mit Konditionen | ZUGESAGT | „vorläufige Zusage“ bleibt | – |

</intent-contract>

## Code Map

- `specs/features/06-mitteilung.feature` -- zuerst anpassen; zwei `@E03-S2`-Szenarien, FA-2 fehlt noch
- `specs/features/04-entscheidung.feature` -- zwei `@E05`-Regeln (Sollzins, Rate und Gesamtbetrag), noch ohne Schritte
- `src/mitteilung/mitteilung.ts` -- reine Ableitung `erstelleMitteilung`; `automatischeEntscheidung` liefert das passende Protokoll (`eingangswerte.kreditwunsch`, `kennzahlen.score`); gespeicherte Daten gelten als ungeprüft
- `src/mitteilung/ansicht.ts` -- `mitteilungHtml`; ohne `id`-Attribute (zweimal im DOM möglich); wird von Bestätigung (`src/antrag/formular.ts`) und `src/demo/meine-antraege.ts` genutzt
- `src/pruefung/haushalt.ts` -- `monatsrate(betrag, monate, zinsProzent)` und `zuCent` wiederverwenden, Datei nicht ändern
- `src/pruefung/verlauf.ts` -- Typ `AutomatischeEntscheidung` (nur lesen)
- `src/regelwerk/regelwerk.ts` -- `DATEI_REGELWERK.sollzins` (Staffel steht schon in v1; Laufzeit-Versionen teilen sie, A-50)
- `specs/schema/antrag.schema.json` -- Grenzen für `kreditbetrag` und `laufzeitMonate` (`kreditwunsch.properties`)
- `src/html.ts` -- `esc`; `src/style.css` -- `.flaeche`, `.tabelle-rahmen`, `.tabelle`, `.zahl`
- `specs/steps/mitteilung.steps.ts` -- `entschiedenerAntrag`, `mitteilung`, `text`, `oeffneMitteilung`; Score über `Fall.profil`/`score`
- `specs/steps/pruefung.steps.ts` -- „ein Kreditwunsch von … über … Monate“ (Z. 259) und `beträgt die Monatsrate` (Z. 306, `welt.monatsrate`) wiederverwenden, keine doppelten Muster; „die Auskunftei meldet den Score“ existiert
- `specs/steps/demo.steps.ts` -- ganze App, `ANGABEN` (10.000 €, 36 Monate; Standard-Score 720); Schritt zum Regelwerk-Bedienfeld
- `scripts/gherkin-lauf.ts` -- rot bei unbenutzter Schritt-Definition
- `tests/mitteilung.test.ts` -- erwartet noch, dass die Zusage keine Konditionen zeigt
- `README.md` (Z. 27, 43), `docs/initiative-mycredit-v1/invarianten-szenarien.md` (INV-11), `docs/initiative-mycredit-v1/annahmen.md`

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/06-mitteilung.feature`, `specs/features/04-entscheidung.feature` -- Spec zuerst, eigener Commit: `@E03-S2` und `@E05` entfernen und Kopfkommentare nachziehen; Konditionen-Szenario über „mit dem Score 700 vorläufig zugesagt“ statt „der Sollzins beträgt“ (der Schritttext gehört in 04 zu einer Vorgabe), mit „vorläufige Zusage“; FA-2-Szenarien zum effektiven Jahreszins (6,06 / 8,19 über den Score; 10,36 über „Zusage ab Score“ 550 und Score 560); Ratenplan-Szenario prüft erste Rate, letzte Rate 312,99 € statt 312,90 € und Restschuld 0,00 €; Konditionen direkt nach dem Absenden; keine Konditionen bei Ablehnung und manueller Prüfung
- [x] `src/konditionen/konditionen.ts` (neu) -- reine Funktionen: Sollzins zum Score, Rate und Gesamtbetrag, Ratenplan, effektiver Jahreszins
- [x] `src/mitteilung/mitteilung.ts` -- Feld `konditionen` (null außer bei vorläufiger Zusage mit brauchbaren Werten)
- [x] `src/mitteilung/ansicht.ts`, `src/style.css` -- Konditionen als Begriff/Wert-Liste, Hinweis zur letzten Rate, Ratenplan als `<details>` mit Tabelle (Nr., Rate, Zinsanteil, Tilgungsanteil, Restschuld); bei 360 px bedienbar, die Seite scrollt nicht quer
- [x] `specs/steps/` -- Schritte zu allen neuen und bisher offenen Szenarien beider Dateien
- [x] `tests/konditionen.test.ts` (neu), `tests/mitteilung.test.ts` -- Zeilen der Matrix
- [x] `README.md`, `invarianten-szenarien.md`, `annahmen.md` (ab A-68) -- Stand nachziehen

**Acceptance Criteria:**
- E03-REQ-14, -17, -18: WHEN im Build ein Antrag über 10.000 € mit 36 Monaten und Score 700 abgesendet wird, the system shall sofort 312,90 € Monatsrate, 8,19 % effektiven Jahreszins und nach dem Öffnen 36 Raten mit letzter Restschuld 0,00 € zeigen.
- WHEN `npm test` läuft, the system shall alle Szenarien zu 3.2 in 06 und die Sollzins- und Konditionen-Regeln in 04 grün melden; offen bleiben nur Szenarien zu 3.3 und E04 sowie solche, die vor 3.2 schon offen waren.
- WHEN `npm run typecheck`, `npm run portfolio`, `npm run lesbarkeit` und `npm run test:release` laufen, the system shall jeweils mit Exit 0 enden.

## Implementation Notes

- Commits: Der Implementierer macht genau einen lokalen Commit, nur mit den beiden Feature-Dateien (`spec(e03-s2): …`), vor dem Code. Alles andere bleibt uncommittet; den Story-Commit macht die Hauptsitzung nach dem Review. Nie pushen. Kein eigener Prozess bleibt laufen. Attribution je Commit: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Das Repository ist der Ordner `MyCredit`.
- Etwaige Unter-Agenten nur mit model `sonnet`.

## Plan Change Log

## Review Triage Log

### Durchlauf 1 (quick) — high 0, medium 0, low 2, false 0

| # | Befund | Verdict | Route | Beleg / Maßnahme |
|---|--------|---------|-------|------------------|
| 1 | A-69 beschreibt eine Zusage unter Score 450 durch eine Laufzeit-Version, die es nicht geben kann | low | patch | `scorePruefungAb` hat das Minimum 450 (`versionen.ts`), Widerspruch zu A-51; A-69 berichtigt. |
| 2 | README: „übrige Szenarien in 04“ schließt Sollzins/Konditionen fälschlich ein | low | patch | Satz eingeschränkt. |

Verifikation (Hauptsitzung): typecheck, test (499 Vitest, Gherkin grün), portfolio, lesbarkeit, test:release mit Exit 0; effektiver Jahreszins und letzte Rate unabhängig nachgerechnet. Die Sichtprüfung bei 1280 und 360 px stammt vom Implementierer.

## Design Notes

- `konditionen.ts` kennt weder DOM noch Speicher: Eingabe Betrag, Laufzeit, Score, Staffel; Ausgabe Zahlen. E04/E05 können es wiederverwenden.
- Anzeige: Beträge mit zwei Nachkommastellen („10.000,00 €“), Sollzins „7,9 % p. a.“, „Effektiver Jahreszins (ohne Gebühren)“ „8,19 %“.
- Hinweis zur letzten Rate sichtbar bei den Konditionen, nicht nur im Plan, z. B.: „Die letzte Rate ist 312,99 € statt 312,90 €. So ist der Kredit ganz zurückgezahlt. Mit ihr zahlen Sie insgesamt 11.264,49 €.“
- Ein Ratenplan ohne Kalenderdaten; Raten nummeriert.
- Annahmen mindestens zu: Ableitung ohne Speichern und mit Staffel aus v1; keine Konditionen bei unbrauchbarem Protokoll; Rundung im Ratenplan; Ort und Wortlaut des Hinweises zur letzten Rate; geänderte Szenarien und entfernte `@E05`-Marken.

## Verification

**Commands:**
- `npm run typecheck` -- expected: Exit 0
- `npm test` -- expected: Vitest grün, Gherkin grün
- `npm run portfolio` -- expected: OKR-3 und OKR-4 unverändert
- `npm run lesbarkeit` -- expected: Exit 0
- `npm run test:release` -- expected: P95-Werte ≤ 3000 ms (eigener Port 4317)

**Manual checks:**
- Effektiven Jahreszins der drei Fälle und den Ratenplan 10.000/36/7,9 unabhängig vom Anwendungscode nachrechnen (Risk high).
- Zusage mit geöffnetem Ratenplan im gebauten Stand ansehen, Desktop und 360 px.
