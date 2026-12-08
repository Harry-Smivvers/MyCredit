---
title: 'Nachbesserung Antragsformular: Ausrichtung, Schrift, Betragseingabe'
type: feature
ticket: ''
created: '2026-12-07'
status: built
baseline_revision: 'e8e8bf5b03d479814f222c5504dfd7fcae0c7fd5'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 1
context:
  - MyCredit/specs/features/01-antrag-erfassen.feature
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Beim Desktop-Test des Formulars aus E01-S2 fielen dem Autor vier Dinge auf. Laufzeit und Verwendungszweck stehen nicht auf einer Linie. Die Schrift zeigt die 0 mit Querbalken. Beträge erscheinen ohne Tausenderpunkt. Und in die Zahlenfelder lassen sich beliebige Zeichen eintippen.

**Approach:** Felder einer Zeile bündig ausrichten, die Schrift wechseln und die Zahlenfelder bei der Eingabe filtern und formatieren. Die Prüflogik und alle Szenarien bleiben unverändert grün.

**Erfolgssignal:** Auf dem Desktop stehen Laufzeit und Verwendungszweck auf einer Linie. Die 0 erscheint ohne Querbalken. Wer „3200“ tippt, sieht „3.200“. Minus, Komma und Buchstaben lassen sich nicht eintippen.

**Decisions (Autor, 2026-12-07):**
- Schrift: Source Sans 3 (400, 600, 700), lokal über `@fontsource/source-sans-3`. Die Abhängigkeit `@fontsource/atkinson-hyperlegible-next` entfällt.
- Betragsfelder (Kreditbetrag, Nettoeinkommen, Wohnkosten, sonstige feste Ausgaben, bestehende Kreditraten) nehmen nur ganze Euro als Ziffern an. Beim Tippen setzt das Feld automatisch den Tausenderpunkt, und der Cursor bleibt an der richtigen Stelle.
- Minus, Komma und andere Zeichen lassen sich nicht eintippen. Beim Einfügen (korrigiert 2026-12-07): Stehen am Ende ein Punkt oder Komma mit 1 oder 2 Ziffern, gilt das als Cent-Teil und fällt weg; alle anderen Punkte und Kommas gelten als Tausendertrenner, Nicht-Ziffern fallen weg. „3.200,50“, „3200.50“ → „3.200“; „1,250.00“, „1.250“, „1 250 €“ → „1.250“; „12,5“ → „12“.
- Rücktaste direkt hinter einem Tausenderpunkt („3.|200“) löscht die Ziffer vor dem Punkt („200“); Entf direkt vor einem Punkt löscht entsprechend die Ziffer dahinter.
- Laufzeit und Personen im Haushalt nehmen ebenfalls nur Ziffern an, ohne Tausenderpunkt.
- Der Hinweis „Der Betrag darf nicht negativ sein“ bleibt als Sicherung in `pruefeEingaben`.

## Boundaries & Constraints

**Always:**
- Alle Szenarien aus `01-antrag-erfassen.feature` bleiben grün; die Feature-Datei wird nicht geändert.
- Keine Requests an Dritte; die Schrift kommt aus dem Build.
- Felder bleiben per Tastatur bedienbar; Entf, Rücktaste, Pfeiltasten und Tab funktionieren normal.
- Keine persönlichen Daten unter `MyCredit/`; nur lokal committen.

**Never:**
- Änderungen an Antrag-Schema, Speicher-Schnittstelle oder an den Hinweistexten.
- Cent-Beträge oder neue Felder.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E01-REQ-09 | Tippen | „3“ „2“ „0“ „0“ im Nettoeinkommen | Anzeige „3.200“, gespeichert 3200 | – |
| E01-REQ-09 | Unzulässige Taste | „-“, „,“, „a“ in einem Betragsfeld | Zeichen erscheint nicht | – |
| E01-REQ-09 | Einfügen | „3.200,50“, „3200.50“, „1,250.00“, „1 250 €“, „12,5“ | „3.200“, „3.200“, „1.250“, „1.250“, „12“ | Einfügen ohne Ziffern ändert nichts |
| E01-REQ-09 | Löschen im Betrag | Rücktaste in „3.|200“ bzw. am Ende von „3.200|“ | „|200“ bzw. „320|“ | – |
| E01-REQ-09 | Sicherung | Wert „-1“ kommt trotzdem ins Feld (z. B. per Skript) | Hinweis „Der Betrag darf nicht negativ sein“ beim Einreichen | – |
| E01-REQ-08 | Laufzeit | „8“ „5“ bzw. „a“ | „85“ (Hinweis Rahmen beim Einreichen) bzw. nichts | – |

</frozen-after-approval>

## Code Map

- `src/main.ts` -- importiert heute `@fontsource/atkinson-hyperlegible-next/{400,500,700}.css`; auf Source Sans 3 umstellen
- `src/style.css` -- `--schrift` (Zeile ~27); `.felder` Raster (2 Spalten ab 48 rem); `.feld-hilfe`
- `src/antrag/formular.ts` -- `zahlfeld()` rendert Zahlenfelder (`type="text"`, `inputmode`); Listener `input`/`change` am Formular; Schnellwahl setzt `laufzeit.value` und löst `input` aus
- `src/antrag/pruefe-eingaben.ts` -- `leseZahl` liest „3.200“ bereits als 3200; bleibt unverändert
- `specs/steps/antrag-erfassen.steps.ts` -- `fuelleFormular` setzt `el.value` und löst `input` aus; der Wert „-1“ muss dabei erhalten bleiben
- `package.json` -- Schrift-Abhängigkeit tauschen
- Stash `nachbesserung-formular-pass1` -- erste Umsetzung (Schrift, Ausrichtung, `zahleneingabe.ts`, Tests); mit `git stash pop` als Ausgangspunkt übernehmen und an die korrigierten Decisions anpassen

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `src/main.ts`, `src/style.css` -- Source Sans 3 statt Atkinson Hyperlegible Next; Gewicht 500 im CSS auf 600 umstellen, wo es vorkommt -- Schrift
- [x] `src/style.css` -- Felder einer Zeile bündig ausrichten, z. B. Hilfezeile als feste Zeile im Raster, sodass Eingaben auf einer Linie liegen -- Ausrichtung
- [x] `src/antrag/zahleneingabe.ts` -- reine Funktionen für die Einfüge-Bereinigung (Cent erkennen) und das Formatieren (Nicht-Ziffern und führende Nullen weg, Tausenderpunkte) und Cursor-Berechnung; Verdrahtung `verdrahteZahlenfeld(el, { tausender })` über `beforeinput` (Zeichen blockieren) und `input` (formatieren, Cursor setzen) -- Eingabe
- [x] `src/antrag/formular.ts` -- Zahlenfelder verdrahten: Beträge mit Tausenderpunkt, Laufzeit und Personen ohne -- Eingabe
- [x] `tests/zahleneingabe.test.ts` -- Matrix-Zeilen auf Funktionsebene und im Formular (happy-dom)

**Acceptance Criteria:**
- WHEN `npm test` läuft, the Gherkin-Lauf shall weiterhin alle 29 Szenarien aus 01 als passed melden.
- WHEN `npm run build` läuft, `dist/assets/` shall Source-Sans-3-Dateien und keine Atkinson-Dateien enthalten.

## Implementation Notes

- Schrift: `@fontsource/source-sans-3` 400/600/700 über die Gesamt-CSS je Schnitt (mit `unicode-range`); die Einzel-Subset-Dateien (`latin-400.css` …) haben kein `unicode-range` und würden sich gegenseitig überschreiben. Folge: `dist/assets` enthält auch cyrillic/greek/vietnamese-Dateien, der Browser lädt nur latin/latin-ext. Fünf Stellen `font-weight: 500` → 600.
- Ausrichtung: ab 48 rem ist jedes `.feld` in `.felder` ein `subgrid` über fünf Zeilen (Label, Hilfe, Eingabe, Hinweis, Schnellwahl). Gemessen in Chromium bei 1280 px: Laufzeit und Verwendungszweck auf einer Linie (Abweichung 0,25 px), ebenso Haushalt-Felder mit unterschiedlich langen Hilfezeilen.
- Eingabe: `src/antrag/zahleneingabe.ts` (`bereinigeZiffern`, `formatiereBetrag`, `formatiereFeld`, `verdrahteZahlenfeld`). Rücktaste direkt hinter bzw. Entf direkt vor einem Tausenderpunkt löscht die Ziffer daneben, sonst wäre die Taste wirkungslos. Während IME-Komposition wird nicht formatiert. Alle Zahlenfelder haben jetzt `inputmode="numeric"` (vorher `decimal` bei Beträgen); der Parameter `art` von `zahlfeld()` entfällt.
- Der `input`-Formatierer schneidet nicht am Komma ab (Loopback 1, #2); er entfernt Nicht-Ziffern und führende Nullen (Minus bleibt). Ein Skript-Wert wie „12.5“ wird so zu „125“ statt zum Hinweis „Bitte eine Zahl eingeben“ – über die Tastatur nicht erreichbar. Einfügen: `bereinigeZiffern` erkennt den Cent-Teil per `/[.,]\d{1,2}[^\d.,]*$/` (auch „12,50 €“); Einfügen ohne Ziffern blockiert nur.
- happy-dom setzt bei `setRangeText(…, 'end')` den Cursor ans Feldende; die Umsetzung setzt den Cursor deshalb ausdrücklich mit `setSelectionRange`.

## Plan Change Log

- 2026-12-07 Loopback 1 (intent_gap): Review fand, dass die Einfüge-Regel „Teil vor dem Komma“ englische Beträge still verfälscht („3200.50“ → 320.050) und die Matrix-Zeile „Löschen im Betrag“ widersprüchlich war. Der Autor hat die Einfüge-Regel (Cent erkennen) und das Verhalten der Rücktaste entschieden; Decisions und Matrix angepasst. Zusätzlich aus derselben Review umzusetzen: Formatierer schneidet nicht am Komma ab (#2), Einfügen ohne Ziffern ändert nichts (#4), führende Nullen entfernen (#7), Typ `kreditbetrag` im Test (#9). KEEP: Schriftwechsel, Subgrid-Ausrichtung, Aufbau von `zahleneingabe.ts`, Cursor-Logik, 39 Tests als Grundlage.

## Review Triage Log

Pass 1 (quick), 2026-12-07 — high 0, medium 3, low 6, false 0, maybe-false 0. Loopback wegen intent_gap; Code per `git stash` („nachbesserung-formular-pass1“) zurückgenommen.

| # | Fundstelle | Verdict | Route | Evidenz / Aktion |
|---|---|---|---|---|
| 1 | `zahleneingabe.ts` Einfügen „3200.50“ → „320.050“, „1,250.00“ → „1“ | medium | intent_gap | Folgt wörtlich der Autor-Entscheidung „Teil vor einem Komma, Nicht-Ziffern fallen weg“; ergibt still ×100 bzw. ÷1000. Mehr als eine Lesart möglich → Autor fragen. |
| 2 | `formatiereFeld` schneidet beim Tippen ab dem Komma ab, wenn `beforeinput` nicht abbrechbar ist (Android-IME, Autofill) | medium | patch (nach Loopback) | „3|200“ + „,“ → „3“. Fix: beim Formatieren nur Nicht-Ziffern entfernen (führendes Minus bleibt), Abschneiden am Komma nur beim Einfügen. |
| 3 | Drop/Ersetzen fügt an der alten Cursorstelle ein | low | reject | Ziehen von Text in ein Betragsfeld ist selten; Fix (`getTargetRanges`) wäre mehr als eine direkte Korrektur. |
| 4 | Einfügen von „abc“ löscht markierten Inhalt | low | patch (nach Loopback) | Direkte Korrektur: bei leerem Ergebnis nur blockieren. |
| 5 | Matrix-Zeile „Löschen im Betrag“ widersprüchlich („3.200“ → „320“ vs. Umsetzung „200“) | medium | intent_gap | Zeile im eingefrorenen Teil mehrdeutig → Autor fragen. |
| 6 | `HINWEIS_ZAHL` praktisch unerreichbar; Design Notes widersprechen Implementation Notes | low | reject | Über die Tastatur nicht erreichbar, kein Nutzerschaden; Design Notes werden im Loopback korrigiert. |
| 7 | Führende Nullen „0.001.000“ | low | patch (nach Loopback) | Direkte Korrektur: führende Nullen entfernen (einzelne 0 bleibt). |
| 8 | Rückgängig (Strg+Z) im Betragsfeld wirkungslos | low | reject | Fix bräuchte eigene Undo-Logik; Tastaturregel nennt Strg+Z nicht. |
| 9 | `tests/zahleneingabe.test.ts` falscher Typ `kreditwunsch.betrag` | low | patch (nach Loopback) | Direkte Korrektur auf `kreditbetrag`. |

Pass 2 (quick, Sonnet), 2026-12-07 — high 0, medium 0, low 3, false 1, maybe-false 0.

| # | Fundstelle | Verdict | Route | Evidenz / Aktion |
|---|---|---|---|---|
| 1 | `zahleneingabe.ts` `compositionend` formatiert, meldet aber kein `input` | low | patch | Bestätigt: `formatiere` setzt nur `el.value`; Neuprüfung am Feld und `aria-pressed` der Schnellwahl hinken nach. Direkte Korrektur: nach dem Formatieren ein `input` melden. |
| 2 | `beforeinput` verwirft Vorschlagsleisten-Text wie „3.200“ ganz | low | reject | Mehrstelliger `insertText` mit Trennzeichen ist auf Zifferntastaturen selten; Fix wäre ein neuer Zweig, keine direkte Korrektur. |
| 3 | Rücktaste in per Skript gesetztem „-1.000“ | low | reject | Nur über Skript erreichbar; kein Nutzerweg. |
| 4 | Subgrid ohne Fallback | false | reject | Subgrid wird von allen aktuellen Browsern unterstützt; Abschnitt E01-REQ-14 verlangt keine Altbrowser. |

## Design Notes

Gefiltert wird bei der Eingabe des Nutzers: `beforeinput` blockiert unzulässige Tasten; Einfügen läuft über die Bereinigungsregel aus den Decisions (Einfügen ohne Ziffern ändert nichts, auch keine Auswahl). Der `input`-Formatierer entfernt nur Nicht-Ziffern und führende Nullen (eine einzelne 0 bleibt), setzt Tausenderpunkte und behält ein vorhandenes führendes Minus; er schneidet nicht am Komma ab. So bleibt die Sicherung „Der Betrag darf nicht negativ sein“ erreichbar, wenn ein Wert per Skript gesetzt wird, und Tastaturen ohne abbrechbares `beforeinput` verlieren keine Ziffern. Cursor: Zähle die Ziffern links vom Cursor vor dem Formatieren und setze ihn danach hinter dieselbe Ziffernzahl.

## Verification

**Commands:**
- `npm test` -- expected: Vitest grün, Gherkin: 29 Szenarien aus 01 passed
- `npm run build` -- expected: Erfolg; `ls dist/assets` zeigt `source-sans-3-*.woff2`, keine `atkinson-*`
- `npm run test:release` -- expected: P95 ≤ 3000 ms

**Manual checks (if no CLI):**
- Screenshot bei 1280 px: Laufzeit und Verwendungszweck auf einer Linie, 0 ohne Querbalken.
