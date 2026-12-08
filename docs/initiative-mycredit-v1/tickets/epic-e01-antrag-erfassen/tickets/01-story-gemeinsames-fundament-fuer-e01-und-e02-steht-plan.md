---
title: 'Gemeinsames Fundament für E01 und E02'
type: feature
ticket: '1'
created: '2026-12-07'
status: built
baseline_revision: '2d95fd8d7e9c01bacec8ad77852f7b4ec528f9d2'
route: full
route_source: auto
risk: high
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - MyCredit/specs/features/01-antrag-erfassen.feature
  - MyCredit/docs/initiative-mycredit-v1/invarianten-szenarien.md
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Traces:** E01-REQ-13, E01-REQ-14, INV-8

**Problem:** Es gibt noch keinen Code. E01-S2, E01-S3 und E02 brauchen ein festes Antrag-Schema, eine Speicher-Schnittstelle, ein App-Gerüst, einen Gherkin-Lauf und ein Deployment, bevor sie parallel bauen können.

**Approach:** Spec zuerst: INV-8-Szenario in `01-antrag-erfassen.feature`, dann Antrag-Schema als JSON Schema unter `specs/`. Darauf ein Vite-/TypeScript-Gerüst ohne Framework, eine versionierte Speicher-Schnittstelle über localStorage, ein cucumber-js-Lauf über alle Feature-Dateien und ein GitHub-Actions-Workflow für GitHub Pages.

**Decisions (Autor, 2026-12-07):**
- Verwendungszwecke (Code – Klartext): `FAHRZEUG` Auto oder Motorrad, `MOEBEL` Möbel und Einrichtung, `MODERNISIERUNG` Modernisierung und Renovierung, `ELEKTRONIK` Elektronik und Haushaltsgeräte, `REISE` Urlaub und Reisen, `BILDUNG` Aus- und Weiterbildung, `UMSCHULDUNG` Umschuldung, `FREIE_VERWENDUNG` Freie Verwendung. Keine Zwecke zu Gesundheit oder Spenden (Art. 9).
- Beschäftigungsarten (Code – Klartext): `ANGESTELLT_UNBEFRISTET` Angestellt, unbefristet; `ANGESTELLT_BEFRISTET` Angestellt, befristet; `BEAMTET` Beamtet; `SELBSTSTAENDIG` Selbstständig oder freiberuflich; `RENTE` Rente oder Pension; `AUSBILDUNG` In Ausbildung oder Studium; `OHNE_BESCHAEFTIGUNG` Ohne Beschäftigung. Keine Regel wertet sie aus.
- Wohnsitzland (korrigiert 2026-12-07): alle Länder nach ISO 3166-1 alpha-2 als feste Liste (Code und deutscher Name) im Schema. Das Formular (E01-S2 `1.2`) zeigt sie als Drop-Down, alphabetisch nach deutschem Namen sortiert, Deutschland vorausgewählt und oben abgesetzt. KO-02 prüft auf `DE`; Österreich ist `AT`.
- Mobil und Desktop: Das App-Gerüst ist responsiv (Viewport-Meta-Tag, Mobile-first-CSS mit einem Breakpoint, flüssige Breiten, Bedienelemente mindestens 44 px hoch). Alle späteren Stories bauen auf diesem Grund-CSS auf.
- Alle vier Betragsfelder sind Monatsbeträge in Euro; das Schema sagt das in der Beschreibung.
- „Sonstige feste Ausgaben“ und „Bestehende Kreditraten“ sind Pflichtfelder (0 € ist gültig). Im Spec-Commit bekommt der Szenariogrundriss „Fehlende Pflichtangabe verhindert das Einreichen“ diese zwei Beispielzeilen. Das ist eine bewusste Ausnahme des Autors von „bestehende Szenarien nicht ändern“.

## Boundaries & Constraints

**Always:**
- INV-8: Das Antrag-Schema enthält keine Felder nach Art. 9 DSGVO und keine Daten aus sozialen Netzwerken; die Verwendungszweck-Liste enthält keine Art.-9-Kategorien.
- Jeder localStorage-Zugriff läuft über die Speicher-Schnittstelle; nur sie kennt `localStorage`.
- Statische App, kein Backend, keine Laufzeit-Requests an Dritte.
- Beispieldaten sind fiktiv (Mustermann-Namen); keine persönlichen Daten unter `MyCredit/`.
- Nur lokal committen, nicht pushen.

**Never:**
- Fachlichen Inhalt bestehender Szenarien ändern; ergänzt werden nur das INV-8-Szenario und die zwei Pflichtfeld-Zeilen aus den Decisions.
- Antragsformular und Prüflogik (E01-S2 `1.2`), Rollen-Umschalter, „Demo zurücksetzen“ und Beispielanträge (E01-S3 `1.3`), Regelwerk, Auskunftei und Entscheidung (E02).
- UI-Framework (React, Vue) oder Backend.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| INV-8 | Schema sauber | `antrag.schema.json` mit Verwendungszwecken | Szenario grün, kein Treffer der Prüfliste | – |
| INV-8 | Prüfung greift | Test-Schema mit Feld `religion` bzw. `instagramProfil` | Prüfung meldet den Treffer | Test erwartet Fehlschlag der Prüfung |
| E01-REQ-13 | Speichern und laden | Beispielantrag speichern, Schnittstelle neu erzeugen | gleicher Antrag; Schema-Version gespeichert | – |
| E01-REQ-13 | Version weicht ab | gespeicherte Version ≠ App-Version | alle MyCredit-Daten verworfen, neue Version gesetzt | kein Absturz |
| E01-REQ-13 | Daten kaputt | gespeicherter Wert ist kein gültiges JSON | Daten verworfen | kein Absturz |
| E01-REQ-13 | Schema-Prüfung | Beispielantrag | besteht die Schema-Prüfung | – |
| E01-REQ-14 | Gherkin-Lauf | alle Dateien unter `specs/features/` | alle Szenarien laufen; noch nicht umgesetzte zählen als „undefined“, nicht als Fehler | Fehlschlag nur bei roten Schritten |

</frozen-after-approval>

## Code Map

- `specs/features/01-antrag-erfassen.feature` -- neue Regel mit INV-8-Szenario am Ende anhängen; Grundlage „ein Kunde hat einen neuen Antrag begonnen“ gilt auch dafür
- `specs/features/02-…06-*.feature` -- nur lesen; Eingangswerte für das Schema (Geburtsdatum für KO-01, Wohnsitzland für KO-02, Beträge und Personen für die Haushaltsrechnung)
- Repo-Wurzel ist `MyCredit/` (eigenes Git, Branch `main`, kein Remote)

## Tasks & Acceptance

**Execution:**
- [x] `specs/features/01-antrag-erfassen.feature` -- INV-8-Szenario ergänzen und die Beispielzeilen „Sonstige feste Ausgaben“ und „Bestehende Kreditraten“ im Pflichtfeld-Grundriss, eigener Commit vor jedem Code -- Spec zuerst
- [x] `specs/schema/antrag.schema.json` -- JSON Schema (Draft 2020-12), Version 1 -- maschinenlesbare Spec
- [x] `specs/schema/laender.json` -- alle ISO-3166-1-Codes mit deutschem Namen, einmalig per Skript erzeugt (z. B. aus `i18n-iso-countries`, nur als devDependency) und eingecheckt; `antrag.schema.json` verweist per `$ref` darauf -- Länderliste für das Drop-Down
- [x] `specs/schema/unzulaessige-datenkategorien.json` -- Suchbegriffe je Art.-9-Kategorie und für soziale Netzwerke -- Prüfliste als Spec
- [x] `specs/beispiele/antrag-beispiel.json` -- fiktiver Beispielantrag -- Schema-Prüfung
- [x] `package.json`, `tsconfig.json`, `vite.config.ts`, `cucumber.mjs`, `.gitignore` -- Vite, TypeScript, Vitest, @cucumber/cucumber, tsx, ajv; `base: './'` -- Gerüst und Testlauf
- [x] `index.html`, `src/main.ts`, `src/style.css` -- leere App-Hülle „MyCredit – Demo einer fiktiven Bank“ mit `<main id="app">`; initialisiert beim Start die Speicher-Schnittstelle -- Gerüst
- [x] `src/schema/antrag.ts` -- Typ `Antrag`, `validateAntrag()` über ajv auf `antrag.schema.json`, `SCHEMA_VERSION` -- gemeinsame Typen
- [x] `src/schema/pruefe-unzulaessige-daten.ts` -- durchsucht Feldnamen, Titel, Beschreibungen und Enum-Werte rekursiv -- INV-8
- [x] `src/storage/speicher.ts` -- `createSpeicher(backend: Storage)` mit `lesen`, `schreiben`, `loeschenAlles`; Präfix `mycredit.` -- E01-REQ-13
- [x] `tests/speicher.test.ts`, `tests/schema.test.ts` -- Matrix-Zeilen E01-REQ-13 und INV-8 „Prüfung greift“ mit In-Memory-Storage
- [x] `specs/steps/*.steps.ts` -- Schritte für Grundlage und INV-8-Szenario
- [x] `.github/workflows/pages.yml` -- bei Push auf `main`: `npm ci`, `npm test`, `npm run build`, Deploy auf GitHub Pages -- E01-REQ-14
- [x] `README.md` -- Start, Tests, Deployment kurz

**Acceptance Criteria:**
- E01-REQ-14: WHEN `npm run build` läuft, the system shall ein statisches `dist/` erzeugen, das mit `npm run preview` ohne Backend lädt.
- E01-REQ-14: WHEN auf `main` gepusht wird, the workflow shall erst testen und dann auf GitHub Pages veröffentlichen.
- E01-REQ-14: The App-Hülle shall bei 360 px und bei 1280 px Breite ohne horizontales Scrollen lesbar sein.
- E01-REQ-13: The Speicher-Schnittstelle shall der einzige Code mit Zugriff auf `localStorage` sein.

## Implementation Notes

- Schema-Version steht im Schema selbst (`"x-schemaVersion": 1`, in ajv als Schlüsselwort registriert); `src/schema/version.ts` liest sie ohne ajv, damit die App-Hülle ajv nicht lädt.
- `$id` der Schemas unter `https://mycredit.invalid/…` (reservierte Domain); `antrag.schema.json` verweist per `$ref: "laender.json"`. ajv lädt nichts nach.
- `laender.json` enthält 249 Codes; `XK` (Kosovo) aus `i18n-iso-countries` ist ausgefiltert, weil kein ISO-3166-1-Code.
- Antrag-Struktur: `antragsnummer`, `eingereichtAm` (Antragstag), `status`, `antragsteller`, `haushalt`, `kreditwunsch`, `einwilligungen`; `additionalProperties: false` auf allen Ebenen. Feld-Titel entsprechen den Feldnamen der Feature-Datei.
- `createBrowserSpeicher()` in `speicher.ts` greift auf localStorage zu und fällt auf `MemoryStorage` zurück, wenn localStorage gesperrt ist; ein Vitest prüft, dass nur `speicher.ts` `localStorage` erwähnt.

- Vom Autor bestätigt (2026-12-07): Grenzen 1.000–50.000 € und 12–84 Monate fest im Schema; 1–20 Personen im Haushalt; Kosovo (`XK`) nicht in der Länderliste; Schema geschlossen, neue Felder nur über neue Schema-Version. Status v1 bleibt ERFASST bis ABGELEHNT, Status nach der Zusage bringt E05 (Notiz im E05-Epic). `ZUGESAGT` wird als „Vorläufige Zusage“ angezeigt (INV-11), der Code bleibt.

## Plan Change Log

- 2026-12-07 Gherkin-Lauf: cucumber-js wertet `undefined` auch mit `strict: false` als Fehlschlag (`strict` betrifft nur `pending`). Darum startet `npm run test:gherkin` das Skript `scripts/gherkin-lauf.ts`, das cucumber-js über die API mit `cucumber.mjs` ausführt und nur bei `FAILED`/`AMBIGUOUS` rot wird. Intent (Matrix-Zeile E01-REQ-14) unverändert.

## Review Triage Log

Pass 1 (quick), 2026-12-07 — high 0, medium 4, low 4, false 0, maybe-false 0.

| # | Fundstelle | Verdict | Route | Evidenz / Aktion |
|---|---|---|---|---|
| 1 | `scripts/gherkin-lauf.ts` – Parse-Fehler ergibt grünen Lauf | medium | patch | `run_cucumber.js` ~Z. 93 gibt bei Parse-Fehler früh zurück, ohne Step-Envelopes; Skript meldet „keine Schritte … grün“. Fix: rot, wenn `runCucumber` keine Testfälle ausführt oder ein `testRunHookFinished` FAILED ist. |
| 2 | `scripts/gherkin-lauf.ts` – INV-8-Szenario kann unbemerkt „undefined“ werden | medium | patch | Schritttext und Definition driften → undefined → grün. Fix: rot, wenn eine Schritt-Definition aus `specs/steps/` in keinem Testfall verwendet wird. |
| 3 | `pruefe-unzulaessige-daten.ts` – Teilwort-Treffer („Straße“ → `rasse`) | low | reject | Bestätigt (`strasse` enthält `rasse`), aber heute kein Adressfeld; schlägt laut fehl statt still durchzulassen. Wortgrenzen-Logik wäre mehr als eine direkte Korrektur. Dem Autor als Hinweis für spätere Schema-Versionen gemeldet. |
| 4 | `src/style.css` – Checkboxen/Radios werden 100 % bzw. 20 rem breit | medium | patch | Selektor `input` trifft alle Typen; Einwilligungen in E01-S2 sind Checkboxen. Fix: `[type=checkbox]`/`[type=radio]` ausnehmen. |
| 5 | `antrag.schema.json` – unmögliche Daten (`1990-02-31`, `eingereichtAm` nur vorne verankert) | medium | patch | Regex prüft nur Form. Fix: `format: date` bzw. `date-time` mit `ajv-formats`. |
| 6 | `laender.json` – `UM` englisch, `BQ` gekürzt | low | patch | Bestätigt (Z. 130, 946). Fix: deutsche Namen im Erzeuger-Skript überschreiben, Datei neu erzeugen. |
| 7 | `tests/speicher.test.ts` – localStorage-Wächter nur über `src/` und `index.html` | low | reject | Nur App-Code läuft im Browser; Steps und Skripte laufen in Node ohne localStorage. Indirekter Zugriff wäre Absicht, kein Alltagsfehler. |
| 8 | `README.md` vs. `pages.yml` – Node 22.12 vs. 24 | low | patch | Direkte Korrektur: README nennt Node 24 wie die CI, `engines` in `package.json`. |

## Design Notes

**Speicher-Hülle:** Unter `mycredit.schemaVersion` steht die Version, jede Sammlung unter `mycredit.<name>` (z. B. `antraege`). Beim Erzeugen gilt: Version fehlt oder weicht ab → alle `mycredit.*`-Schlüssel löschen, Version setzen. Beispielanträge danach lädt E01-S3.

**Aufzählungen:** Codes mit Klartext, damit Prüfung und Formular dieselbe Liste nutzen:

```json
"verwendungszweck": { "oneOf": [
  { "const": "FAHRZEUG", "title": "Auto oder Motorrad" },
  { "const": "UMSCHULDUNG", "title": "Umschuldung" } ] }
```

**Gherkin-Lauf:** cucumber-js mit `language: de`, `strict: false`, damit Szenarien späterer Stories als „undefined“ erscheinen und den Lauf nicht rot machen. Jede Story macht ihre Szenarien grün.

## Verification

**Commands:**
- `npm test` -- expected: Vitest grün; cucumber-js: INV-8-Szenario passed, keine failed
- `npm run build` -- expected: `dist/index.html` mit relativen Pfaden
- Diff vor dem Commit auf persönliche Daten durchsehen (Namen, E-Mail, Pfade mit Benutzername) -- expected: nur fiktive Beispieldaten

**Manual checks (if no CLI):**
- `npm run preview` im Browser mit Gerätesimulation (360 px) und als Desktop (1280 px) öffnen: kein horizontales Scrollen, Text lesbar.
- Nach dem ersten Push (durch den Autor): Pages-Quelle „GitHub Actions“ aktivieren, App unter der Pages-URL erreichbar.
