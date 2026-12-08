---
topic: Konsumentenkredite in Deutschland
type: domain
decision: Prozess, Regeln und Pflichtinhalte von MyCredit V1 praxisnah gestalten
preset: standard (inline, keine Subagenten)
created: 2026-12-07T10:49
---

- (decision) Plan genehmigt: 5 Dimensionen (Antragsprozess, Kreditwürdigkeitsprüfung, Konditionen+Pflichtinfos, Regulatorik/automatisierte Entscheidungen, Glossar); breadth-first, inline sequenziell, 8 Quellen/Runde, max 2 Runden, validation normal.
- (source) Runde 1 inline: 13 Websuchen, 31 Quellen in Bericht (Gesetzestexte, BMJV, EBA, Kanzleien, Verbände, Vergleichsportale).
- (claim) ref=[1] status=verified class=regulatory pub=2026-05 — CCD II in DE umgesetzt, BGBl. 2026 I Nr. 139
- (claim) ref=[26] status=verified class=regulatory pub=2026-05 — anzuwenden ab 20.11.2026
- (claim) ref=[3] status=unverified class=regulatory pub=2026-05 — Maßstab Rückzahlung wahrscheinlich; Vergabeverbot bei negativem Ergebnis
- (claim) ref=[4] status=verified class=regulatory pub=2023-11 — Art. 18 Abs. 8 RL: Recht auf menschliches Eingreifen bei automatisierter Verarbeitung
- (claim) ref=[6] status=verified class=regulatory pub=2023-12 — EuGH C-634/21: Score-Ermittlung = automatisierte Einzelentscheidung Art. 22 DSGVO
- (claim) ref=[8] status=verified class=regulatory pub=2022-01 — Europäische Standardinformationen nach Art. 247 § 2 EGBGB
- (claim) ref=[9] status=verified class=regulatory pub=2022-01 — Widerrufsrecht 14 Tage § 495 BGB
- (claim) ref=[10] status=unverified class=regulatory pub=2026-06 — Höchstfrist Widerruf 12 Monate + 14 Tage für Verträge ab 20.11.2026
- (claim) ref=[11] status=verified class=regulatory pub=2022-05 — § 17 Abs. 4 PAngV Zwei-Drittel-Zins
- (claim) ref=[15] status=verified class=regulatory pub=2016-03 — § 505a BGB Pflicht zur Kreditwürdigkeitsprüfung
- (claim) ref=[16] status=unverified class=regulatory pub=2025-07 — Art.-9-Daten von der Kreditwürdigkeitsprüfung ausgeschlossen
- (claim) ref=[17] status=verified class=regulatory pub=2020-05 — EBA/GL/2020/06 enthält KWP für Verbraucher
- (claim) ref=[18] status=verified class=practice pub=2025-01 — Lebenshaltungspauschale 500-900 € erste Person, 200-300 € je weitere
- (claim) ref=[20] status=verified class=practice pub=2025-01 — Voraussetzungen 18 Jahre, Wohnsitz DE
- (claim) ref=[22] status=verified class=practice pub=2025-01 — Banken veröffentlichen Entscheidungskriterien nicht
- (claim) ref=[25] status=verified class=market pub=2026-06 — Marktvergleich Laufzeiten 12-120 Monate, 2/3-Zins
- (claim) ref=[12] status=verified class=practice pub=2025-01 — Kontoblick ersetzt Unterlagen
- (claim) ref=[14] status=verified class=practice pub=2025-01 — Sofortzusage ist nicht Sofortauszahlung
- (claim) ref=[27] status=unverified class=regulatory pub=2026-01 — Ablehnung unverzüglich, Hinweis Schuldnerberatung, Info bei Datenbankabfrage (DE-Wortlaut ungeprüft)
- (claim) ref=[29] status=verified class=regulatory pub=2025-11 — AI Act Anhang III 5b Kreditwürdigkeit = Hochrisiko
- (claim) ref=[30] status=disputed class=regulatory pub=2026-06 — Hochrisiko-Pflichten auf 02.12.2027 verschoben
- (event) Bericht fertig; Zitatprüfung mechanisch ok (31/31). Semantische Zitatprüfung per Subagent und bmad-review-Politur nicht ausgeführt (inline-Lauf ohne Subagenten). HTML-Briefing übersprungen (skill-invoked).
- (decision) Refresh auf Wunsch des Nutzers: Wortlaut §§ 505a/505b BGB n. F. und Stand AI Act prüfen.
- (source) Refresh: gesetze-im-internet.de §§ 505a-505e BGB, § 37a BDSG; buzer.de Art. 3 Umsetzungsgesetz (BDSG); 3 Sekundärquellen Digital Omnibus.
- (claim) ref=[3] status=verified class=regulatory pub=2026-05 — Maßstab Rückzahlung wahrscheinlich; Vergabeverbot (bestätigt durch § 505a BGB Wortlaut [15])
- (claim) ref=[16] status=verified class=regulatory pub=2026-05 — Art.-9-Daten ausgeschlossen (bestätigt durch § 505b Abs. 2 BGB [32])
- (claim) ref=[27] status=overturned class=regulatory pub=2026-01 — Quelle ersetzt: Ablehnungs-/Datenbankinfo steht in § 505a BGB und § 30 Abs. 7 BDSG n. F. [15][33]
- (claim) ref=[15] status=verified class=regulatory pub=2026-05 — § 505a Abs. 1 BGB n. F.: wahrscheinlich, unverzügliche Ablehnungsmitteilung, ggf. Schuldnerberatung
- (claim) ref=[32] status=verified class=regulatory pub=2026-05 — § 505b BGB n. F.: kein Art. 9, keine sozialen Netzwerke, Dokumentationspflicht
- (claim) ref=[33] status=verified class=regulatory pub=2026-05 — § 30 Abs. 6/7 BDSG n. F.: Eingreifen einer Person, Erläuterung, Standpunkt; Info bei Ablehnung wegen Auskunft
- (claim) ref=[35] status=verified class=regulatory pub=2026-05 — § 37a BDSG: Score ohne Art. 9, Alter, Geschlecht, Name, soziale Netzwerke, Kontoumsätze, Anschrift
- (claim) ref=[34] status=verified class=regulatory pub=2026-05 — § 505d BGB Verstoßfolgen; § 505e nur Verordnungsermächtigung
- (claim) ref=[30] status=verified class=regulatory pub=2026-07 — Digital Omnibus VO (EU) 2026/1744 in Kraft 27.07.2026, Anhang III ab 02.12.2027 (bestätigt [36][37])
- (claim) ref=[36] status=verified class=regulatory pub=2026-07 — Digital Omnibus in Kraft, Anhang III ab 02.12.2027 (Sekundärquellen übereinstimmend)
- (event) Refresh abgeschlossen: Bericht aktualisiert (Abschnitte Zusammenfassung, 2, 4, Querschnitt, E2-E4, E7, E11, E12 neu, offene Fragen, Quellen 32-37; Quellen 27/28 entfernt). Zitatprüfung mechanisch ok.
