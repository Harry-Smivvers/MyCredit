---
title: 'Demo lässt sich zwischen Rollen umschalten und zurücksetzen'
type: feature
ticket: '3'
created: '2026-12-07'
status: built
baseline_revision: '93d1a74547b4a8148ad5fd09a8af38e2a291efd3'
route: 'full'
route_source: 'auto'
risk: 'low'
review: 'quick'
review_source: 'pinned'
lenses_ran: ['quick']
review_loop_iteration: 0
context:
  - MyCredit/specs/features/01-antrag-erfassen.feature
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-15, E01-REQ-16; E01-REQ-17 (Beispielanträge) entfällt durch Autor-Entscheidung vom 2026-12-07

**Problem:** Die App zeigt nur das Antragsformular; es gibt keine Sicht Sachbearbeiter und keinen Weg, die Demo auf den leeren Anfangsstand zu setzen.

**Approach:** Ein Rollen-Umschalter wechselt zwischen Antragsteller und Sachbearbeiter und merkt sich die Wahl; „Demo zurücksetzen“ löscht alle Daten. Szenarien kommen vor dem Code.

## Boundaries & Constraints

**Always:** Daten nur über `src/storage/speicher.ts`; Design „Klarform“; Antrag-Schema v1; Anträge nur alle zusammen löschbar (Antragsnummer ergibt sich aus der Anzahl).

Entscheidungen (Autor, 2026-12-07):
- Sachbearbeiter vor E04: Tabelle **aller** gespeicherten Anträge, eine Zeile je Antrag, ohne Begrenzung, nur lesen (Antragsnummer, Eingang, Name, Kreditbetrag, Laufzeit, Status), mit Hinweis, dass die Bearbeitung noch folgt.
- Keine Beispielanträge: Die Demo ist beim ersten Besuch und nach jedem Zurücksetzen leer.
- „Demo zurücksetzen“ fragt auf der Seite nach („Ja, zurücksetzen“ / „Abbrechen“). Danach bleibt die aktuelle Rolle; Antragsteller sieht ein leeres Formular.

**Never:** Beispielanträge oder andere vorbefüllte Daten; Speicher-Schnittstelle oder Schema ändern; Arbeitsliste, Detailansicht, Filter, Aktionen (E04); Prüfregeln oder Score (E02); echte Anmeldung; Push.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E01-REQ-15 | Erster Besuch | leerer Speicher | Sicht Antragsteller; kein Antrag gespeichert | – |
| E01-REQ-15 | Umschalten | „Sachbearbeiter“ | Tabelle sichtbar, Formular verborgen | – |
| E01-REQ-15 | Neu laden | Rolle Sachbearbeiter gespeichert | Sachbearbeiter bleibt | unbekannter Rollenwert → Antragsteller |
| E01-REQ-15 | Hin und zurück | halb ausgefülltes Formular | Eingaben bleiben erhalten | – |
| E01-REQ-15 | Neuer Antrag | nach Einreichen zum Sachbearbeiter | neue Zeile MC-<Jahr>-000001 | – |
| E01-REQ-16 | Zurücksetzen bestätigt | eigener Antrag vorhanden | kein Antrag mehr, Rolle bleibt, Meldung „Demo zurückgesetzt.“ | – |
| E01-REQ-16 | Abbrechen | Rückfrage offen | nichts geändert, Rückfrage zu | – |
| E01-REQ-15 | Leerer Bestand | Sicht Sachbearbeiter | „Noch keine Anträge“ | – |

</frozen-after-approval>

## Code Map

- `src/main.ts` -- Einstieg; rendert heute nur `zeigeAntragsformular(app, speicher)`.
- `index.html` -- `.kopf .rahmen` (Bildmarke, Name), `main#app.rahmen`, `.fuss .rahmen`.
- `src/antrag/formular.ts` -- `SAMMLUNG_ANTRAEGE`, `leseAntraege()`, `zeigeAntragsformular(ziel, speicher, {jetzt})`; `esc()` noch nicht exportiert.
- `src/storage/speicher.ts` -- `lesen/schreiben/loeschenAlles`; nicht ändern. Bei Versionswechsel schon beim Erzeugen geleert.
- `src/schema/antrag.ts` -- `Antrag`, `ANTRAG_STATUS`, `validateAntrag()`.
- `src/style.css` -- `.flaeche`, `.hinweis`, `.knopf-zweit`; globale `button`-Regeln (mobil volle Breite).
- `specs/steps/antrag-erfassen.steps.ts`, `welt.ts` -- Muster: happy-dom, `After` schließt `welt.fenster` global. Diese Schritte nutzen das Formular ohne App-Hülle und bleiben unberührt.
- `scripts/gherkin-lauf.ts` -- rot bei unbenutzter Schritt-Definition.

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/07-demo-rollen-und-zuruecksetzen.feature` -- Szenarien (deutsch) zur Matrix: Umschalten, Rolle merken, Zurücksetzen, Abbrechen, leerer erster Besuch -- vor dem Code
- [x] `src/demo/arbeitsplatz.ts` -- Tabelle der Sicht Sachbearbeiter; leerer Bestand → „Noch keine Anträge“; Texte escapen
- [x] `src/demo/app.ts` -- `starteApp(dokument, speicher, opt)`: Umschalter, Rolle in Sammlung `rolle`, Zurücksetzen mit Rückfrage, Fokusführung
- [x] `src/antrag/formular.ts` -- `esc` exportieren
- [x] `src/main.ts`, `index.html` -- `starteApp` aufrufen; Platz für Umschalter (`#rollen`, Kopfzeile) und Zurücksetzen (`#demo`, Fußzeile)
- [x] `src/style.css` -- Umschalter auf Graphit, Tabelle (mobil horizontal scrollbar), Rückfrage; Tokens wiederverwenden
- [x] `specs/steps/demo.steps.ts`, `welt.ts` -- Schritte gegen `starteApp` mit dem Body aus `index.html`; „neu laden“ = neu starten über demselben Storage
- [x] `tests/demo.test.ts` -- Matrix-Fälle
- [x] `README.md` -- Aufbau um `src/demo/` und Demo-Funktionen ergänzen

**Acceptance Criteria:**
- E01-REQ-15: WENN der Nutzer den Umschalter betätigt, muss MyCredit die andere Sicht zeigen und die gewählte Rolle per `aria-pressed` kennzeichnen.
- E01-REQ-16: WENN der Nutzer „Demo zurücksetzen“ wählt und bestätigt, muss MyCredit alle gespeicherten Daten löschen.
- Bei 360 px Breite muss die Seite ohne horizontales Scrollen der Gesamtseite bedienbar sein.

## Implementation Notes

- Meldung „Demo zurückgesetzt.“ steht in der Fußzeile beim Knopf (`role="status"`); sie verschwindet beim nächsten Rollenwechsel oder bei erneutem Zurücksetzen.
- Fokus: Rückfrage offen → „Abbrechen“; nach Abbrechen oder Bestätigen → „Demo zurücksetzen“.
- Nach dem Löschen wird die aktuelle Rolle wieder geschrieben, damit sie auch das Neuladen übersteht.
- Aus der Sichtprüfung: Namensspalte bricht um (Status bleibt am Desktop sichtbar); Umschalter ohne Farbübergang (Beschriftung war kurz unlesbar).

## Plan Change Log

## Review Triage Log

### Durchlauf 1 (2026-12-07, quick) — high 0, medium 1, low 3, false 0, maybe-false 0

| # | Befund | Verdict | Route | Beleg / Maßnahme |
|---|--------|---------|-------|------------------|
| 1 | Spaltenköpfe „Kreditbetrag“/„Laufzeit“ links, Werte rechts | low | patch | `class="zahl"` stand nur an den `td`; jetzt auch an den beiden `th`. |
| 2 | Ticket, Epic, tickets.toml und PRD verlangen noch E01-REQ-17 (und das Ticket den leeren Platzhalter) | medium | defer | Planungsdokumente außerhalb des Codes; der Build ändert keine Ticketdateien. Eintrag in deferred-work.md. |
| 3 | Status-Zelle nur mit `expect.any(String)` geprüft | low | patch | Test erwartet jetzt „Erfasst“. |
| 4 | „Dann in der Demo ist …“ ungrammatisch | low | patch | Schrittreihenfolge im Szenario getauscht. |

## Design Notes

Das Formular bleibt beim Rollenwechsel im DOM und wird nur verborgen; die Tabelle wird bei jedem Wechsel neu gelesen. Zurücksetzen rendert das Formular neu.

## Verification

**Commands:**
- `npm test` -- expected: Vitest grün, Gherkin grün inkl. neuer Szenarien
- `npm run build` -- expected: ohne Typfehler
- `npm run test:release` -- expected: grün, P95 ≤ 3000 ms

**Manual checks:**
- `npm run preview` (http://localhost:4173/): Umschalten, Neuladen, Antrag einreichen, Zurücksetzen mit Abbrechen und Bestätigen; Desktop und 360 px.
