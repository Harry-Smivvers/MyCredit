---
title: 'KO-Fälle werden nach Regelwerk v1 mit Protokoll abgelehnt'
type: feature
ticket: '1'
created: '2026-12-07'
status: built
baseline_revision: '59e5829c5ae754dee6e7ad044842b5da04f05757'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
followup_review_recommended: false
context:
  - MyCredit/specs/features/02-ko-kriterien.feature
  - MyCredit/specs/features/04-entscheidung.feature
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
  - MyCredit/docs/initiative-mycredit-v1/annahmen.md
warnings: [oversized]
deferred: []
---

<intent-contract>

## Intent

**Traces:** E02-REQ-02, E02-REQ-03, E02-REQ-04, E02-REQ-05, E02-REQ-06, E02-REQ-07, E02-REQ-08, E02-REQ-09, E02-REQ-10, E02-REQ-11, E02-REQ-12, E02-REQ-13, E02-REQ-14, E02-REQ-21, E02-REQ-22, E02-REQ-23, E02-REQ-24, E02-REQ-25, INV-1, INV-5, INV-9, INV-10, INV-12

**Problem:** MyCredit erfasst Anträge, prüft sie aber nicht. Es fehlen Regelwerk, Auskunftei, Prüfablauf, Protokoll und Verlauf, auf denen die weiteren Stories aufbauen.

**Approach:** Spec zuerst (Szenarien zu INV-1, INV-9, INV-12), dann Regelwerk v1 als versionierte Datei, simulierte Auskunftei mit Demo-Profilen und Demo-Bedienfeld, KO-Prüfung KO-01 bis KO-04 und Speichern der Ablehnung mit Protokoll im Verlauf. Die Prüfung wird in dieser Story nur direkt (Test) aufgerufen.

## Boundaries & Constraints

**Always:**
- INV-1: Jede Entscheidung speichert Regelwerk-Version, Eingangswerte, Kennzahlen, ausgelöste Regeln und Zeitpunkt.
- INV-5: Eine Ablehnung speichert alle ausgelösten KO-Regeln.
- INV-9: Der Score entsteht ohne Alter, Geschlecht, Name, Anschrift und Kontoumsätze; die Auskunftei-Abfrage bekommt keine Angaben aus dem Antrag.
- INV-10: Ein KO-Kriterium führt ohne Ausnahme zu ABGELEHNT.
- INV-12: Nur feste, versionierte Regeln; Schwellen, Merkmalsliste und Grundtexte kommen aus der Regelwerk-Datei, nicht aus dem Code.
- Antrag-Schema und Speicher-Schnittstelle bleiben unverändert; nur `speicher.ts` kennt localStorage.
- Annahmen A-01 bis A-26 sind bindend; A-13: Grundtexte folgen der Tabelle in `06-mitteilung.feature`, auch EN-01 bis EN-03 haben Grundtexte in Alltagssprache.
- Nur fiktive Namen, keine persönlichen Daten. Nur lokal committen.

**Never:**
- Haushaltsrechnung, Prüfrate, Belastungsquote, Entscheidungstabelle, `@E05`-Markierung (2.2).
- Prüfung beim Absenden, Referenzportfolio (2.3). Regelwerk zur Laufzeit ändern (2.4).
- Konditionen berechnen (E03/E05), Mitteilung (E03), Arbeitsliste und Detailansicht (E04), Beispielanträge.
- Score- oder Profilfeld im Antragsformular. Fachlichen Inhalt bestehender Szenarien ändern (nur die geforderten Ergänzungen).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E02-REQ-08 | Altersgrenze | Geburt 03.12.2008 / 02.12.2008, Antragstag 02.12.2026 | KO-01 ausgelöst / nicht | – |
| E02-REQ-08 | Schalttag | Geburt 29.02.2008, Antragstag 28.02.2026 / 01.03.2026 | KO-01 / nicht | – |
| E02-REQ-09 | Ausland | Wohnsitz AT | ABGELEHNT, KO-02 | – |
| E02-REQ-10 | hartes Merkmal | jedes der vier Merkmale | ABGELEHNT, KO-03 | – |
| E02-REQ-11 | weiches Merkmal | „Mehrere Kreditanfragen in den letzten 12 Monaten“ | kein KO-03 | – |
| E02-REQ-07, -12 | ohne Einwilligung | auskunftei = false | ABGELEHNT, KO-04, null Abfragen, Auskunft und Score im Protokoll leer | – |
| E02-REQ-21, INV-5 | mehrere KO | 17 Jahre, AT, hartes Merkmal | KO-01, KO-02, KO-03 gespeichert | – |
| E02-REQ-13, -14, -22 | KO beendet | 17 Jahre | Status ABGELEHNT, keine Haushaltsrechnung | – |
| E02-REQ-23, INV-1 | Protokoll | beliebige KO-Ablehnung | Version, Eingangswerte, Kennzahlen, Regeln, Zeitpunkt | – |
| E02-REQ-24 | Verlauf | zweite Entscheidung (anderer Antrag) | angehängt; erster Eintrag unverändert | – |
| – | kein KO | unauffälliger Antrag | keine Entscheidung, Status ERFASST, Verlauf unverändert | – |
| – | falscher Aufruf | unbekannte Antragsnummer oder Status nicht ERFASST | nichts gespeichert | Fehler wird geworfen |
| E02-REQ-25 | Änderung an v1 | Schreibzugriff auf Wert, Liste oder Grundtext | Wert bleibt | TypeError |
| E02-REQ-05 | Score ändern | Bedienfeld: Score 400, dann Prüfung | Protokoll nennt Score 400; Formular ohne neues Feld | – |
| E02-REQ-04, -05 | Profil wählen | anderes Profil | Score und Merkmale des Profils; bleibt nach Neuladen | – |
| E02-REQ-05 | ungültiger Score | leer, 1001, -1, 12.5 | nicht gespeichert, alter Score gilt | Hinweis am Feld |
| E02-REQ-05 | Zurücksetzen / kaputter Wert | „Demo zurücksetzen“ oder unbekanntes Profil im Speicher | Standardprofil | kein Absturz |

</intent-contract>

## Code Map

- `src/schema/antrag.ts` -- Typ `Antrag`, `AntragStatus`; nur nutzen
- `src/antrag/formular.ts` -- `leseAntraege`, `SAMMLUNG_ANTRAEGE`, `esc`; Formular nicht ändern
- `src/antrag/antragsnummer.ts` -- `zeitstempel(date)` für den Zeitpunkt wiederverwenden
- `src/storage/speicher.ts` -- `Speicher.lesen/schreiben/loeschenAlles`; nicht ändern
- `src/demo/app.ts` -- `starteApp`; Bedienfeld hier einhängen und nach dem Zurücksetzen neu rendern
- `index.html` -- Fuß mit `#demo`; Schritte und `tests/demo.test.ts` lesen den Body aus dieser Datei
- `src/style.css` -- Klarform-Variablen und Klassen (`.flaeche`, `.feld`, `.feld-hilfe`, `.feld-fehler`); mobile first, Breakpoint 48rem
- `specs/steps/welt.ts`, `antrag-erfassen.steps.ts` -- Welt und After-Hook; Schritttexte dürfen nicht doppelt definiert werden
- `scripts/gherkin-lauf.ts` -- rot bei failed, ambiguous oder unbenutzter Schritt-Definition

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/02-ko-kriterien.feature` -- zwei Regeln anhängen: INV-9 (gleiches Demo-Profil, anderes Alter, Name, Wohnsitz → gleicher Score) und INV-1 (KO-Ablehnung speichert Version, Eingangswerte, ausgelöste Regeln, Zeitpunkt) -- Spec zuerst
- [x] `specs/features/04-entscheidung.feature` -- in „Entscheidung speichert alle Eingangswerte“ die Zeile „Und die Entscheidung enthält die ausgelösten Regeln“ ergänzen; neue Regel INV-12 mit Szenario: zwei gleiche Anträge eines 17-Jährigen (ersetzen den Antrag der Grundlage), gleiche Regelwerk-Version → gleiche Entscheidung und Regeln; die Version existiert als Regelwerk-Datei. Beide Feature-Dateien als eigener lokaler Commit vor jedem Code (Meldung endet mit der Zeile `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`); danach nichts weiter committen und nie pushen -- Spec zuerst
- [x] `specs/regelwerk/regelwerk-v1.json` -- Inhalt wie in Design Notes -- E02-REQ-03
- [x] `specs/auskunftei/demo-profile.json` -- Profile, Standardprofil und Score-Rahmen wie in Design Notes -- E02-REQ-04
- [x] `src/regelwerk/regelwerk.ts` -- Typ `Regelwerk`, `AKTUELLES_REGELWERK` aus der Datei, beim Laden tief eingefroren -- E02-REQ-02, -25
- [x] `src/auskunftei/auskunftei.ts` -- Interface `Auskunftei { abfragen(): Auskunft }` ohne Parameter; `createAuskunftei(speicher)` liest die aktuelle Wahl bei jeder Abfrage; Lesen und Speichern der Wahl (Sammlung `auskunftei`) -- E02-REQ-04, -06, INV-9
- [x] `src/pruefung/ko.ts` -- reine KO-Prüfung: Alter am Antragstag, Wohnsitz, Einwilligung, harte Merkmale; Abfrage nur bei Einwilligung -- E02-REQ-06 bis -12
- [x] `src/pruefung/verlauf.ts` -- Sammlung `verlauf`: lesen (gesamt oder je Antragsnummer) und anhängen; keine Funktion zum Ändern oder Löschen -- E02-REQ-24
- [x] `src/pruefung/underwriting.ts` -- `fuehreUnderwritingDurch(antragsnummer, { speicher, auskunftei, regelwerk?, jetzt? })`: Protokoll anhängen, Status setzen -- E02-REQ-13, -14, -21 bis -23
- [x] `src/demo/auskunftei-feld.ts`, `src/demo/app.ts`, `index.html`, `src/style.css` -- Bedienfeld „Demo: simulierte Auskunftei“ im Fuß außerhalb des Formulars: Profilauswahl, Score-Feld, Merkmale, aktive Regelwerk-Version -- E02-REQ-05
- [x] `specs/steps/pruefung.steps.ts`, `specs/steps/welt.ts` -- Schritte für alle Szenarien aus 02, die INV-12-Regel und die Grundlage von 04; die übrigen 04-Szenarien bleiben „undefined“
- [x] `tests/pruefung.test.ts`, `tests/regelwerk.test.ts`, `tests/auskunftei-feld.test.ts` -- alle Matrix-Zeilen; Regelwerk Wert für Wert, Grundtexte gegen die Tabelle in `06-mitteilung.feature` gelesen
- [x] `README.md`, `docs/initiative-mycredit-v1/invarianten-szenarien.md` -- Aufbau, Demo-Bedienfeld; Stand der Zeilen INV-1, INV-9, INV-12
- [x] `docs/initiative-mycredit-v1/annahmen.md` -- Zeilen A-27 ff. liegen vor (vom Planer); bei neuen Entscheidungen ergänzen

**Acceptance Criteria:**
- E02-REQ-02: WHEN die App startet, the system shall im Demo-Bedienfeld die Version aus der Regelwerk-Datei zeigen.
- E02-REQ-22, INV-1: WHEN die Prüfung einen 17-Jährigen ablehnt, the system shall den Status ABGELEHNT und im Verlauf KO-01, Regelwerk-Version 1 und Zeitpunkt speichern.
- E02-REQ-05: The Demo-Bedienfeld shall als Demo gekennzeichnet und bei 360 px ohne horizontales Scrollen bedienbar sein.

## Implementation Notes

- Spec-Commit `d1c397e` (Feature-Dateien 02 und 04) liegt vor jedem Code.
- Auskunftei-Abfrage ohne Parameter (INV-9); Verlauf als eigene Sammlung `verlauf`, nur anhängen. Das Antrag-Schema und die Speicher-Schnittstelle sind unverändert.
- Die Altersprüfung wirft bei unlesbarem Datum, statt den Antrag bestehen zu lassen.
- Neue Annahmen A-27 bis A-39 in `annahmen.md`.
- Notizen an spätere Tickets über `tickets.py note`: 2.2 (Zweig ohne KO, Typen im Verlauf, 04-Szenario zu INV-1) und 2.4 (vergebene Versionsnummer abweisen, festes `AKTUELLES_REGELWERK`).

## Plan Change Log

## Review Triage Log

### 2026-12-07 — Review pass
- verdicts: 1 findings — high 0, medium 0, low 1, false 0, maybe-false 0
- findings:
  - `[low]` `[patch]` Ungültiger Score im Demo-Bedienfeld ohne rote Unterkante — bestätigt: die spätere Grundregel für Eingaben hat gleiche Spezifität und gewinnt. Regel entfernt, Selektor `.auskunftei .feld input[aria-invalid='true']` an die spätere Fehlerregel angehängt; berechnete Farbe in Chromium in Ruhe, Hover und Fokus rot.

## Design Notes

**Regelwerk v1:**

```json
{ "version": 1,
  "ko": { "mindestalter": 18, "wohnsitzland": "DE", "harteMerkmale": ["Privatinsolvenz", "Eidesstattliche Versicherung", "Haftbefehl zur Vermögensauskunft", "Gekündigter Kredit"] },
  "haushalt": { "pauschaleGrundbetrag": 900, "pauschaleJeWeiterePerson": 300 },
  "pruefzinsProzent": 9.9,
  "entscheidung": { "quoteZusageBisProzent": 60, "quotePruefungBisProzent": 80, "scoreZusageAb": 600, "scorePruefungAb": 450 },
  "sollzins": [ { "scoreAb": 750, "zinsProzent": 5.9 }, { "scoreAb": 600, "zinsProzent": 7.9 }, { "scoreAb": 450, "zinsProzent": 9.9 } ],
  "regeln": { "KO-01": { "grundtext": "Ein Kredit ist erst ab 18 Jahren möglich." } } }
```

`regeln` enthält KO-01 bis KO-04, HH-01, EN-01 bis EN-06. KO-, HH-01, EN-04 bis EN-06: wörtlich aus 06. EN-01: „Ihr Einkommen und die Auskunft sprechen für den Kredit.“ EN-02: „Die Auskunft ist nicht eindeutig. Deshalb prüft ein Mensch Ihren Antrag.“ EN-03: „Die Rate wäre im Vergleich zu Ihrem freien Geld hoch. Deshalb prüft ein Mensch Ihren Antrag.“ `sollzins` ist hier nur Daten (A-16).

**Demo-Profile** (`standard: "unauffaellig"`, `score: {min 0, max 1000}`): unauffaellig 720; sehr-gut 800; mittel 520; niedrig 400; viele-anfragen 640 (weiches Merkmal); privatinsolvenz 250; eidesstattliche-versicherung 260; haftbefehl 220; gekuendigter-kredit 300 (je das harte Merkmal). Titel ohne Personennamen. Gespeicherte Wahl `{ profil, score }`; Profilwechsel setzt den Score des Profils.

**Verlaufseintrag:**

```ts
{ art: 'AUTOMATISCHE_ENTSCHEIDUNG', antragsnummer, zeitpunkt, regelwerkVersion, entscheidung: 'ABGELEHNT', ausgeloesteRegeln: ['KO-01'],
  eingangswerte: { antragstag, geburtsdatum, wohnsitzland, einwilligungAuskunftei, haushalt, kreditwunsch: { kreditbetrag, laufzeitMonate }, auskunft /* oder null */ },
  kennzahlen: { alterJahre, score /* oder null */, haushaltsrechnung: null } }
```

Kein Name im Protokoll. Antragstag = Datumsteil von `eingereichtAm`. Ohne KO liefert die Prüfung `{ entscheidung: null, ausgeloesteRegeln: [] }`; 2.2 ersetzt diesen Zweig.

## Verification

**Commands:**
- `npm test` -- expected: Vitest grün; Gherkin: alle Szenarien aus 02 und das INV-12-Szenario passed, 0 failed/ambiguous
- `npm run build` -- expected: ohne Typfehler
- `npm run test:release` -- expected: OKR-1-Test weiter grün
- Diff vor dem Commit auf persönliche Daten durchsehen -- expected: nur fiktive Daten

**Manual checks:**
- Bedienfeld im Browser bei 360 px und 1280 px: lesbar, kein horizontales Scrollen.

## Auto Run Result

Status: built

**Umgesetzt:** Regelwerk v1 als eingefrorene Datei, simulierte Auskunftei mit neun Demo-Profilen und Demo-Bedienfeld im Fuß, KO-Prüfung KO-01 bis KO-04, Ablehnung mit Protokoll im Verlauf. Die Prüfung wird bis 2.3 nur von Tests aufgerufen.

**Geänderte Dateien:**
- `specs/features/02-ko-kriterien.feature`, `04-entscheidung.feature` – Szenarien zu INV-1, INV-9, INV-12
- `specs/regelwerk/regelwerk-v1.json`, `specs/auskunftei/demo-profile.json` – Regelwerk und Profile
- `src/regelwerk/`, `src/auskunftei/` – Laden und Einfrieren, simulierte Auskunftei
- `src/pruefung/` – KO-Prüfung, Prüfablauf, Verlauf
- `src/demo/auskunftei-feld.ts`, `src/demo/app.ts`, `index.html`, `src/style.css` – Bedienfeld
- `specs/steps/`, `tests/` – Gherkin-Schritte und Vitest
- `README.md`, `invarianten-szenarien.md`, `annahmen.md`, Tickets 02 und 04 (je eine Notiz)

**Review (quick):** 1 Fund, 1 Patch (low), nichts zurückgestellt, nichts verworfen. Folge-Review empfohlen: nein.

**Prüfungen (nach dem Patch):**
- `npm test` – Vitest 239/239; Gherkin 122 Szenarien, 54 passed, 68 undefined, 0 failed/ambiguous
- `npm run build` – ohne Typfehler
- `npm run test:release` – bestanden, OKR-1 P95 58 ms
- Bedienfeld in Chromium bei 360 und 1280 px (vor dem Farb-Patch, durch den Implementierer): kein horizontales Scrollen
- Suche im Diff nach persönlichen Daten und lokalen Pfaden: keine Treffer

**Restrisiken:**
- Verlaufseintrag und Statuswechsel sind zwei Schreibvorgänge; scheitert der zweite, bleibt der Antrag ERFASST und eine Wiederholung hängt einen zweiten Eintrag an.
- Ist `verlauf` gültiges JSON, aber keine Liste, gilt er als leer und wird beim nächsten Anhängen überschrieben (wie bei den Anträgen).
- A-30 fachlich prüfen: Auskunft wird auch bei Minderjährigen abgefragt.
- Offen laut Ticket (Risk high): Der Autor gleicht Regelwerk v1 Wert für Wert mit den Feature-Dateien ab.
