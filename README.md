# MyCredit

Demo einer fiktiven Bank: Kunden erfassen einen Kreditantrag, ein festes Regelwerk entscheidet, Grenzfälle prüft ein Mensch. Statische Web-App ohne Backend; alle Daten bleiben im Browser (localStorage). Alle Beispieldaten sind fiktiv.

Online: <https://harry-smivvers.github.io/MyCredit/>

- [Anleitung](anleitung.html): Die drei Sichten und die Kreditentscheidung
- [Spec-Driven Development](entstehung.html): Wie die App gebaut wurde
- [Product Brief](docs/initiative-mycredit-v1/brief-mycredit/brief-mycredit.md), [PRD](docs/initiative-mycredit-v1/prd-mycredit/prd-mycredit.md), [Specs](specs/)

Eigenes Demonstrationsprojekt, rechtlich nicht geprüft. **Alle Rechte vorbehalten: Kopieren nur mit Zustimmung des Rechteinhabers**, siehe [LICENSE](LICENSE); Lizenzen Dritter in [LIZENZEN.txt](LIZENZEN.txt). Die in Code und Specs genannten Kürzel „A-…“ verweisen auf eine Annahmen-Datei, die nicht veröffentlicht ist.

## Start

Voraussetzung: Node.js 24 oder neuer (wie im CI-Workflow).

```sh
npm ci
npm run dev       # Entwicklungsserver mit index-dev.html
npm run build     # erzeugt index.html, anleitung.html und entstehung.html
npm run preview   # den veröffentlichten Stand lokal ausliefern
npm run release   # alle Prüfungen und der Build, vor jedem Push
```

## Tests

```sh
npm test               # Vitest und Gherkin-Lauf
npm run test:unit      # nur Vitest (tests/)
npm run test:gherkin   # nur Gherkin-Lauf über specs/features/
npm run test:release   # Release-Test OKR-1 (Playwright, Chromium)
npm run portfolio      # Referenzportfolio: OKR-3 und OKR-4
npm run lesbarkeit     # Lesbarkeit der Grundtexte: OKR-2
```

Der Gherkin-Lauf (cucumber-js, Konfiguration in `cucumber.mjs`, Start über `scripts/gherkin-lauf.ts`) führt alle Szenarien unter `specs/features/` aus. Szenarien, deren Schritte noch nicht umgesetzt sind, erscheinen als „undefined“ und machen den Lauf nicht rot; rot wird er nur bei fehlgeschlagenen oder mehrdeutigen Schritten. Schritte liegen unter `specs/steps/`. Die Schritte zu `01-antrag-erfassen.feature` bedienen das echte Antragsformular in happy-dom, die zu `07-demo-rollen-und-zuruecksetzen.feature` sowie zum Absenden und zum Ändern des Regelwerks in `04-entscheidung.feature` die ganze App-Hülle aus `index.html`, die zu `02-ko-kriterien.feature` und den übrigen Szenarien in `04-entscheidung.feature` (ohne Sollzins und Konditionen) rufen den Prüfablauf direkt auf, die zu `03-haushaltsrechnung.feature` die Haushaltsrechnung (HH-01 ebenfalls den Prüfablauf), die zu `05-sachbearbeiter.feature` und `06-mitteilung.feature` wieder die ganze App-Hülle. Die Regeln zu Sollzins und Konditionen in `04-entscheidung.feature` rufen die Funktionen unter `src/konditionen/` direkt auf.

Der Release-Test (`tests/release/okr1.spec.ts`, Konfiguration `playwright.config.ts`) baut die Seiten, liefert die erzeugte `index.html` mit `vite preview` auf Port 4317 aus und reicht im Chromium 20 Anträge ein. Er gibt „OKR-1 P95: … ms“ aus, die P95-Zeit vom Klick auf „Antrag einreichen“ bis zur sichtbaren Antragsnummer, „OKR-1 P95 (gespeicherte Entscheidung): … ms“, die P95-Zeit bis Status und Protokoll im Browser gespeichert sind, und „OKR-1 P95 (Anzeige der Mitteilung): … ms“, die P95-Zeit bis zur sichtbaren Überschrift der Mitteilung. Er wird rot, wenn eine der drei über 3000 ms liegt. Einmalig vorher: `npx playwright install chromium`. `npm run release` führt ihn mit aus.

Der Portfolio-Lauf (`scripts/portfolio.ts`, Ausgabe `scripts/portfolio-lauf.ts`) reicht die 50 erfundenen Anträge aus `specs/referenzportfolio/referenzportfolio-v1.json` ein und prüft sie, jeden mit seiner eigenen Auskunft in einem flüchtigen Speicher. Er gibt je Fall erwartetes und erhaltenes Ergebnis mit Regeln aus, dazu die Verteilung, OKR-3 (Anteil ohne Sachbearbeiter entschieden, Ziel ≥ 90 %) und OKR-4 (Anteil erwarteter Entscheidungen, Ziel 100 %). Er wird rot, wenn ein Ziel verfehlt oder eine Regel nie ausgelöst wird. Die Erwartungen im Portfolio sind von Hand aus den Feature-Dateien 02 bis 04 und Regelwerk v1 hergeleitet und werden nie aus Ausgaben des Programms übernommen. Die Mischung ist gesetzt; OKR-3 ist deshalb keine Prognose (A-42).

Die Lesbarkeitsmessung (`scripts/lesbarkeit.ts`, Ausgabe `scripts/lesbarkeit-lauf.ts`) gibt je Grundtext des Regelwerks den Flesch-Index nach Amstad aus und wird rot, wenn ein Text unter 50 liegt oder kein Grundtext gefunden wird. `npm run lesbarkeit -- <Datei>` misst eine andere Regelwerk-Datei. Die Silbenzählung ist eine Näherung (A-57); die übrigen Texte der Mitteilung werden nicht gemessen.

## Demo

- Umschalter in der Kopfzeile: „Antragsteller“ (Antragsformular) oder „Sachbearbeiter“ (Arbeitsliste der Anträge in manueller Prüfung und darunter alle Anträge mit Status und Regelwerk-Version der Entscheidung; die Antragsnummer öffnet Angaben, Kennzahlen und Verlauf, in manueller Prüfung mit Entscheidung samt Pflichtbegründung und Rückfrage an den Kunden) oder „Fach-Admin“ (Hinweis zur Demo, Auskunftei, Regelwerk, Zurücksetzen). Die Wahl bleibt nach dem Neuladen erhalten. Es gibt keine Anmeldung.
- „Demo zurücksetzen“ in der Sicht „Fach-Admin“ löscht nach Rückfrage alle gespeicherten Daten; die gewählte Rolle bleibt.
- Es gibt keine Beispielanträge: Beim ersten Besuch und nach jedem Zurücksetzen ist die Demo leer.
- „Demo: Simulierte Auskunftei“ in der Sicht „Fach-Admin“: Demo-Profil wählen, Score ändern (ganze Zahl von 0 bis 1000); wirksam wird die Wahl erst mit „Speichern“, Negativmerkmale ansehen. Die Wahl gilt für alle folgenden Prüfungen und wird von „Demo zurücksetzen“ gelöscht.
- „Demo: Regelwerk“ in der Sicht „Fach-Admin“: zeigt die aktive Version; unter „Werte ändern“ lassen sich sieben Zahlen ändern (Score-Schwellen, Belastungsquoten, Prüfzins, Lebenshaltungspauschale). „Als neue Version speichern“ legt in diesem Browser eine neue, unveränderliche Version an (2, 3, …), nach der alle folgenden Prüfungen entscheiden; frühere Entscheidungen behalten ihre Version. Widersprüchliche oder ungültige Werte werden nicht gespeichert. „Demo zurücksetzen“ löscht die Versionen; dann gilt wieder Version 1 aus der Datei. Die Grundtexte passen sich geänderten Werten nicht an.
- Beim Einreichen läuft sofort die Prüfung (KO-Kriterien, Haushaltsrechnung, Entscheidungstabelle): Der Antrag wird zugesagt, abgelehnt oder geht in die manuelle Prüfung, mit Protokoll. Der Kunde sieht sofort die Mitteilung mit Antragsnummer und Ergebnis. Scheitert die Prüfung technisch, bleibt der Antrag „Erfasst“.
- Mitteilung: bei einer Ablehnung alle Gründe in Alltagssprache ohne Regel-IDs, je nach Grund mit Angabe zur Auskunft und Verweis auf eine Schuldnerberatung; nach automatischer Zusage („vorläufige Zusage“) oder Ablehnung der Hinweis auf das Recht auf Prüfung durch eine Person. Nach einer automatischen Ablehnung lässt sich diese Überprüfung beantragen, mit freiwilligem Standpunkt (höchstens 1.000 Zeichen) und einmal je Antrag; der Antrag geht dann in die manuelle Prüfung.
- „Ihr Angebot“: Die vorläufige Zusage nennt Kreditbetrag, Laufzeit, Sollzins (nach Score aus der Zinsstaffel), effektiven Jahreszins ohne Gebühren, Monatsrate und Gesamtbetrag, dazu einen aufklappbaren Ratenplan; weicht die letzte Rate um Cent ab, steht das dabei. Darunter stehen, dass keine Gebühren anfallen, ein Hinweis auf das 14-tägige Widerrufsrecht und Vertrag, Legitimation und Auszahlung als „Noch offen“ (nur Anzeige, ohne Funktion). Alles wird beim Anzeigen aus dem Entscheidungsprotokoll berechnet und nicht gespeichert. Beispielzinsen, rechtlich nicht geprüft; es kommt kein Vertrag zustande.
- Repräsentatives Beispiel (Sicht „Antragsteller“, über dem Antragsformular): 10.000 € über 36 Monate zum mittleren Sollzins der Zinsstaffel aus der Regelwerk-Datei, als Beispiel mit Zwei-Drittel-Zins bezeichnet und ohne Gebühren. Die Zinsen sind erfunden, das Beispiel ist rechtlich nicht geprüft.
- „Ihre Anträge“ (Sicht „Antragsteller“, unter dem Formular): alle in diesem Browser gespeicherten Anträge, neueste zuerst, jeder mit „Mitteilung öffnen“.

## Anleitung

Quellen sind `index-dev.html`, `anleitung-dev.html` und `entstehung-dev.html`. Die gleichnamigen Dateien ohne `-dev` erzeugt `npm run build`; sie werden nicht von Hand geändert, aber mit committet.

`anleitung.html` erklärt die drei Sichten und die Kreditentscheidung; die App verlinkt sie in der Kopfzeile („Anleitung“, neuer Tab). Die Werte darin sind die von Regelwerk v1; `tests/anleitung.test.ts` prüft, dass sie zu den Dateien passen.

`entstehung.html` erklärt, wie die App gebaut wurde.

## Aufbau

- `specs/features/` – fachliche Spezifikation (Gherkin, deutsch)
- `specs/schema/antrag.schema.json` – Antrag-Schema (JSON Schema 2020-12, Version in `x-schemaVersion`)
- `specs/schema/laender.json` – Länder nach ISO 3166-1, erzeugt mit `npm run laender:erzeugen`
- `specs/schema/unzulaessige-datenkategorien.json` – Prüfliste für INV-8 (Art. 9 DSGVO, soziale Netzwerke)
- `specs/beispiele/` – fiktive Beispieldaten
- `specs/regelwerk/regelwerk-v1.json` – Regelwerk Version 1: Schwellen, Merkmalsliste, Zinsstaffel, Grundtexte, Regellisten für die Zusätze der Mitteilung; eine veröffentlichte Version wird nicht geändert
- `specs/auskunftei/demo-profile.json` – Profile der simulierten Auskunftei, Standardprofil, Score-Rahmen
- `specs/referenzportfolio/referenzportfolio-v1.json` – 50 fiktive Anträge mit Auskunft, erwarteter Entscheidung, erwarteten Regeln und Herleitung
- `scripts/` – Gherkin-Lauf, Portfolio-Lauf, Lesbarkeitsmessung, Erzeugung der Länderliste
- `src/schema/` – Typ `Antrag`, `validateAntrag()`, INV-8-Prüfung
- `src/antrag/` – Antragsformular, Prüfung der Eingaben, Antragsnummer (`MC-<Jahr>-<6 Stellen>`)
- `src/mitteilung/` – leitet die Mitteilung aus Antrag, Verlauf und Regelwerk ab (`mitteilung.ts`) und stellt sie dar (`ansicht.ts`)
- `src/konditionen/` – reine Funktionen: Sollzins zum Score, Monatsrate, Gesamtbetrag, effektiver Jahreszins, Ratenplan
- `src/demo/` – App-Hülle mit Rollen-Umschalter und „Demo zurücksetzen“, Antragsliste des Kunden, Sicht Sachbearbeiter, Bedienfelder der Auskunftei und des Regelwerks
- `src/regelwerk/` – lädt das Regelwerk aus der Datei und friert es ein; prüft, speichert und liest die zur Laufzeit angelegten Versionen (`versionen.ts`)
- `src/auskunftei/` – simulierte Auskunftei; die Abfrage bekommt keine Angaben aus dem Antrag
- `src/pruefung/` – KO-Prüfung (KO-01 bis KO-04), Haushaltsrechnung mit Prüfrate und Belastungsquote, Entscheidungstabelle (HH-01, EN-01 bis EN-06), Prüfablauf, Antrag auf Überprüfung durch eine Person (`ueberpruefung.ts`), Entscheidung durch eine Person, Rückfrage und Antwort (`bearbeitung.ts`), gemeinsames Schreiben von Status und Verlaufseintrag (`statuswechsel.ts`), Verlauf mit Entscheidungsprotokoll (nur anhängen)
- `src/storage/speicher.ts` – Speicher-Schnittstelle; einziger Code mit Zugriff auf localStorage

## Veröffentlichung

GitHub Pages liefert den Branch `main` direkt aus (Settings → Pages → „Deploy from a branch“, `main`, `/ (root)`). Auf GitHub wird nichts gebaut oder getestet. Das übernimmt der Hook `.githooks/pre-push`: Er führt bei jedem Push `npm run release` aus und bricht ab, wenn eine Prüfung rot ist oder etwas nicht committet ist. Einmal je Klon aktivieren: `git config core.hooksPath .githooks`. Im Notfall überspringen: `git push --no-verify`.

Ablauf:

```sh
npm run release            # Prüfungen und Build
git add -A && git commit   # auch die erzeugten Seiten
git push
```
