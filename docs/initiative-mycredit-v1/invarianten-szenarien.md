# Invarianten und prüfende Gherkin-Szenarien

Companion zu [initiative-mycredit-v1.md](initiative-mycredit-v1.md). Regel: Jede Invariant hat mindestens ein prüfendes Gherkin-Szenario. „Neu“ heißt, das Szenario wird in der Feature-Datei ergänzt, bevor der Code entsteht.

| Invariant | Owner | Feature-Datei | Szenario | Stand 2026-12-07 |
|---|---|---|---|---|
| INV-1 Entscheidungsprotokoll | E02 (Story 1, 3) | 02-ko-kriterien.feature, 04-entscheidung.feature | „Ablehnung wegen eines KO-Kriteriums speichert das Protokoll“; „Entscheidung speichert alle Eingangswerte“, ergänzt um die ausgelösten Regeln; „Absenden mit Einwilligung …“ und „Absenden ohne Einwilligung …“ (Protokoll beim Absenden in der App); „Eine neue Version gilt für neue Anträge, ältere Anträge behalten ihre Version“ | vorhanden, grün (02 und 04) |
| INV-2 Protokoll manuell | E04 (Story 1) | 05-sachbearbeiter.feature | „Audit-Trail einer manuellen Entscheidung“ | vorhanden, grün (E04) |
| INV-3 Pflichtbegründung | E04 (Story 1) | 05-sachbearbeiter.feature | „Entscheidung ohne Begründung ist nicht möglich“ | vorhanden, grün (E04) |
| INV-4 Keine Regel-IDs für Kunden | E03 (Story 1), E04 (Story 1) | 06-mitteilung.feature | „Grundtexte zu den ausgelösten Regeln“ (Regel-ID nicht sichtbar); „Mitteilung direkt nach dem Absenden“, „Nach dem Neuladen zeigt die Antragsliste dieselbe Mitteilung“ | vorhanden, grün (E03-S1, E04) |
| INV-5 Alle Gründe | E02 (Story 1, 2), E03 (Story 1), E04 (Story 1) | 02-ko-kriterien.feature, 04-entscheidung.feature, 06-mitteilung.feature | „Alle ausgelösten KO-Kriterien …“, „Belastung zu hoch und Score zu niedrig“; „Alle Gründe stehen in der Mitteilung“ | vorhanden, grün (E02, E03-S1, E04) |
| INV-6 Rechte-Hinweis | E03 (Story 1) | 06-mitteilung.feature | „Automatische Ablehnung weist auf die Prüfung durch eine Person hin“; FA-1: „Automatische vorläufige Zusage weist auf die Prüfung durch eine Person hin“ | vorhanden, grün |
| INV-7 Überprüfung in der Arbeitsliste | E03 (Story 3), E04 (Story 1, 2) | 05-sachbearbeiter.feature | „Überprüfung einer automatischen Ablehnung“ | vorhanden; Antrag auf Überprüfung grün in 06-mitteilung.feature (E03-S3), Arbeitsliste grün (E04) |
| INV-8 Keine unzulässigen Daten | E01 (Story 1) | 01-antrag-erfassen.feature | Antrag-Schema und Verwendungszwecke enthalten keine Art.-9- oder Social-Media-Daten | neu |
| INV-9 Score-Kriterien | E02 (Story 1) | 02-ko-kriterien.feature | „Gleiches Auskunfts-Profil ergibt denselben Score“ (anderes Alter, Name und Wohnsitzland, A-37) | vorhanden, grün |
| INV-10 Ablehnung ohne Ausnahme | E02 (Story 1, 2), E04 (Story 1) | 02-ko-kriterien.feature, 03-haushaltsrechnung.feature, 04-entscheidung.feature, 05-sachbearbeiter.feature | KO-01 bis KO-04, HH-01, EN-04 bis EN-06 führen zu ABGELEHNT; keine manuelle Zusage bei KO, HH-01, EN-05, EN-06 | vorhanden, grün (E02, E04) |
| INV-11 Vorläufige Zusage | E03 (Story 1, 2), E04 (Story 1) | 06-mitteilung.feature | „Mitteilung einer vorläufigen Zusage“; mit Konditionen: „Mitteilung einer vorläufigen Zusage mit Konditionen“ | vorhanden, grün (E03-S1, -S2, E04) |
| INV-12 Ohne KI | E02 (Story 1) | 04-entscheidung.feature | „Gleiche Eingaben mit gleicher Regelwerk-Version ergeben dieselbe Entscheidung“; die Version existiert als Regelwerk-Datei. Zur Laufzeit angelegte, versionierte Regeln (A-52): „Eine neue Version gilt …“, „Widersprüchliche Werte werden nicht gespeichert“, „‚Demo zurücksetzen‘ aktiviert wieder die Version aus der Datei“ | vorhanden, grün |
