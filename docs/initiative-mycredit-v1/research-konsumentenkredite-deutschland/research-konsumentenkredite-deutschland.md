---
title: 'Domänen-Recherche: Konsumentenkredite in Deutschland'
type: 'domain'
topic: 'Konsumentenkredite (Ratenkredite) in Deutschland'
decision: 'Prozess, Regeln und Pflichtinhalte von MyCredit V1 praxisnah gestalten (fiktive Bank, ohne KI, mit Sachbearbeiter-Ansicht)'
source: 'run (inline, Websuche)'
status: complete
preset: 'standard (inline, keine Subagenten)'
validation: 'normal'
created: '2026-12-07'
updated: '2026-12-07'
refreshed: '2026-12-07 (Wortlaut §§ 505a/505b BGB n. F., BDSG n. F., Stand AI Act)'
claims_verified: 24
claims_unverified: 1
claims_disputed: 0
claims_overturned: 1
---

# Domänen-Recherche: Konsumentenkredite in Deutschland

**Entscheidung, die diese Recherche bedient:** Wie gestalten wir Prozess, Regeln und Pflichtinhalte von MyCredit V1 so, dass sie der Praxis deutscher Ratenkredite entsprechen?

> Fachliche Recherche für ein Referenzprojekt mit fiktiver Bank. Keine Rechtsberatung und keine Grundlage für eine echte Kreditvergabe. Die Aussagen zur Rechtslage sind nicht rechtlich geprüft.

## Zusammenfassung

**Empfehlung:** Den bisherigen Entwurf (Erfassen → Underwriting → manuelle Prüfung → Mitteilung) beibehalten, aber um die Schritte **Angebot mit Standardinformationen**, **Vertrag mit Widerrufsbelehrung** und **Legitimation** erweitern und das Underwriting am **neuen Recht ab 20.11.2026** ausrichten.

Die drei Befunde, die das tragen:

1. **Das neue Verbraucherkreditrecht gilt seit dem 20.11.2026** [1][2]. Laut Gesetzestext darf ein Kredit nur vergeben werden, wenn die Rückzahlung *wahrscheinlich* ist; eine Ablehnung ist unverzüglich mitzuteilen [15]. Verfahren und Angaben der Prüfung sind zu dokumentieren [32]. Damit ist eine regelbasierte, dokumentierte Prüfung der richtige Kern von MyCredit.
2. **Bei automatisierter Prüfung hat der Kunde ein Recht auf Eingreifen einer Person**: verständliche Erläuterung, eigener Standpunkt, Überprüfung der Entscheidung. Darüber ist er nach der automatisierten Verarbeitung zu informieren (§ 30 Abs. 6 BDSG n. F.) [33]. Die geplante **Sachbearbeiter-Ansicht mit „Überprüfung beantragen“** ist damit gesetzlich geboten, nicht nur ein Demo-Feature.
3. **Pflichtinformationen sind fest vorgegeben:** Europäische Standardinformationen vor Vertragsschluss [8], 14 Tage Widerrufsrecht [9] (für neue Verträge mit Höchstfrist 12 Monate + 14 Tage [10]), repräsentatives Beispiel mit Zwei-Drittel-Zins in der Werbung [11].

**Größter Vorbehalt:** Der Wortlaut der §§ 505a/505b BGB und des BDSG wurde auf gesetze-im-internet.de und buzer.de gelesen (Refresh 07.12.2026), nicht im Bundesgesetzblatt selbst; die Seiten zeigten keine Stand-Zeile. Der Inhalt entspricht aber eindeutig der neuen Fassung.

## 1. Online-Antragsprozess

Der übliche Online-Ablauf: Formular mit Kreditwunsch und finanziellen Angaben → Bonitätsprüfung → Angebot → digitale Unterschrift → Legitimation → Auszahlung. Viele Anbieter bieten einen **digitalen Kontoblick** an: Der Kunde meldet sich einmalig im Online-Banking an, die Bank wertet die Umsätze aus, und Gehaltsnachweise oder Kontoauszüge entfallen [12]. Die **Identifizierung** läuft meist per Videoident, unterschrieben wird digital per TAN; ohne Legitimation gibt es keine Auszahlung [13]. **Sofortzusage ist nicht Sofortauszahlung**: Nach der positiven Prüfung kann die Überweisung mehrere Werktage dauern [14].

Vertrauen: mittel. Die Quellen sind Vergleichsportale; die Reihenfolge von Legitimation und Entscheidung unterscheidet sich je Anbieter.

## 2. Kreditwürdigkeitsprüfung (Underwriting)

- **Pflicht und Maßstab (§ 505a Abs. 1 BGB):** Der Darlehensgeber muss die Kreditwürdigkeit vor Vertragsschluss *eingehend* prüfen. Der Vertrag darf nur geschlossen werden, wenn es *wahrscheinlich* ist, dass der Darlehensnehmer seinen Verpflichtungen nachkommt (früher: „keine erheblichen Zweifel“ [3]). Eine Entscheidung gegen den Abschluss ist **unverzüglich mitzuteilen**; bei Allgemein-Verbraucherdarlehen kann die Bank **gegebenenfalls an Schuldnerberatungsdienste verweisen** [15].
- **Datengrundlage (§ 505b BGB):** Informationen zu Einkommen, Ausgaben und sonstigen finanziellen Umständen, soweit erforderlich und verhältnismäßig. Bei Allgemein-Verbraucherdarlehen **keine besonderen Kategorien nach Art. 9 DSGVO** (z. B. Gesundheit, Religion). Quellen: Angaben des Kunden und gegebenenfalls Datenbankabfragen; **soziale Netzwerke sind ausgeschlossen**. Die Angaben sind angemessen zu überprüfen, gegebenenfalls anhand nachprüfbarer Unterlagen [32]. Der vzbv weist darauf hin, dass sich Art.-9-Daten aus Kontoumsätzen ablesen lassen [16].
- **Dokumentation (§ 505b Abs. 4 BGB):** Verfahren und Angaben der Prüfung sind festzulegen, zu dokumentieren und aufzubewahren [32].
- **Folgen eines Verstoßes (§ 505d BGB):** Der Sollzins ermäßigt sich, und der Kunde kann fristlos ohne Vorfälligkeitsentschädigung kündigen [34].
- **Aufsicht:** Die EBA-Leitlinien zur Kreditvergabe und Überwachung (EBA/GL/2020/06, anwendbar seit 30.06.2021) enthalten einen eigenen Abschnitt zur Kreditwürdigkeitsprüfung bei Verbrauchern [17].
- **Haushaltsrechnung in der Praxis:** Einnahmen gegen Ausgaben; Banken setzen eine Lebenshaltungspauschale an. Ratgeber nennen **500–900 € für die erste Person** und **200–300 € je weitere Person**; die Werte sind institutsspezifisch [18][19]. Eine verbreitete Faustregel begrenzt die Rate auf etwa 35 % des Nettohaushaltseinkommens [18] (Vertrauen: niedrig, Ratgeberwert).
- **Typische Voraussetzungen (KO-Kriterien):** Volljährigkeit nach § 2 BGB [20], Wohnsitz in Deutschland [20][21]; manche Banken verlangen zusätzlich Arbeitsplatz und Gehaltskonto in Deutschland [22] oder ein unbefristetes Arbeitsverhältnis [20].
- **Transparenz:** Banken veröffentlichen ihre internen Entscheidungskriterien nicht [22], und die Stiftung Warentest bemängelt, dass die Kriterien oft nicht nachvollziehbar sind [23].

## 3. Konditionen und Pflichtinformationen

- **Bonitätsabhängiger Zins** ist üblich: Die Bonität fließt in den individuellen Zins ein [24].
- **Zwei-Drittel-Zins:** Wer mit Zinsen wirbt, muss ein repräsentatives Beispiel mit einem Effektivzins angeben, den mindestens zwei Drittel der Verträge erreichen (§ 17 Abs. 4 PAngV) [11].
- **Marktrahmen:** Die Stiftung Warentest vergleicht rund 40 Anbieter für 5.000, 10.000 und 20.000 € bei Laufzeiten von 12 bis 120 Monaten und zeigt Zinsspanne und Zwei-Drittel-Zins (Stand 03.06.2026) [25].
- **Vorvertragliche Information:** Vor Vertragsschluss ist die „Europäische Standardinformation für Verbraucherkredite“ nach gesetzlichem Muster zu übergeben (Art. 247 § 2 EGBGB) [8]. Die Anlagen-Nummerierung hat sich durch Reformen verschoben; vor Verwendung prüfen.
- **Widerrufsrecht:** 14 Tage nach § 495 i. V. m. § 355 BGB [9]. Für Verträge ab 20.11.2026 erlischt es spätestens 12 Monate und 14 Tage nach Vertragsschluss, wenn korrekt belehrt wurde [10].

## 4. Regulatorischer Wandel und automatisierte Entscheidungen

- **Neue Verbraucherkreditrichtlinie (EU 2023/2225):** In Deutschland beschlossen am 17.04.2026, verkündet in BGBl. 2026 I Nr. 139, anzuwenden ab 20.11.2026 [1][2][26]. Erfasst nun auch Kleinkredite und Buy-Now-Pay-Later [1].
- **Umsetzung im Datenschutzrecht:** Das Umsetzungsgesetz ändert auch das BDSG: § 30 Abs. 2–9 neu, § 31 gestrichen, neuer § 37a „Scoring“ [33]. Die Regeln zu automatisierter Prüfung stehen also im **BDSG**, nicht in den §§ 505a ff. BGB (§ 505e BGB ist nur eine Verordnungsermächtigung für Immobiliardarlehen [34]).
- **Eingreifen einer Person (§ 30 Abs. 6 BDSG n. F., setzt Art. 18 Abs. 8 RL um [4][5]):** Umfasst die Prüfung eine automatisierte Verarbeitung, kann der Kunde das Eingreifen einer Person verlangen. Dazu gehören eine verständliche Erläuterung der Prüfung (Logik, Risiken, Bedeutung für die Entscheidung), die Darlegung des eigenen Standpunkts und die Überprüfung von Prüfung und Entscheidung. **Nach Abschluss der automatisierten Verarbeitung** ist der Kunde über diese Rechte zu informieren [33].
- **Ablehnung wegen Datenbankauskunft (§ 30 Abs. 7 BDSG n. F.):** Unverzüglich informieren über das Ergebnis, die abgefragte Datenbank und die berücksichtigten Datenkategorien; bei automatisierter Ablehnung zusätzlich Hinweis auf die Prüfung durch eine Person und das Anfechtungsverfahren [33]. Keine Art.-9-Daten und keine Daten aus sozialen Netzwerken (§ 30 Abs. 5) [33].
- **Scoring (§ 37a BDSG n. F.):** Scorewerte dürfen nicht auf Art.-9-Daten, **Alter, Geschlecht, Name**, Daten aus sozialen Netzwerken, **Kontoumsätze** oder **Anschrift** beruhen; das Verfahren muss wissenschaftlich anerkannt sein. Auf Antrag sind Daten, Kriterien und deren Gewichtung verständlich offenzulegen; der Betroffene kann anfechten, seinen Standpunkt darlegen und eine Entscheidung durch eine natürliche Person verlangen [35].
- **SCHUFA-Urteil (EuGH C-634/21, 07.12.2023):** Schon die Score-Ermittlung ist eine automatisierte Einzelentscheidung nach Art. 22 DSGVO, wenn die Bank sich maßgeblich darauf stützt [6][7]. Der neue § 37a BDSG regelt das Scoring nun ausdrücklich [35].
- **EU AI Act:** KI zur Kreditwürdigkeitsprüfung oder zum Kreditscoring natürlicher Personen ist Hochrisiko (Anhang III Nr. 5 b), Betrugserkennung ausgenommen [29]. Die Verschiebung ist **in Kraft**: Der Digital Omnibus (VO (EU) 2026/1744) wurde am 24.07.2026 im Amtsblatt veröffentlicht und gilt seit dem 27.07.2026. Hochrisiko-Pflichten nach Anhang III gelten ab dem **02.12.2027**; Verbote, Pflichten für KI-Modelle mit allgemeinem Verwendungszweck und Transparenzpflichten nach Art. 50 sind nicht verschoben [36][37]. Vertrauen: mittel bis hoch, mehrere übereinstimmende Sekundärquellen, EUR-Lex nicht selbst gelesen. Die frühere Unsicherheit [30][31] ist damit aufgelöst.

## 5. Glossar

| Begriff | Bedeutung |
|---|---|
| Allgemein-Verbraucherdarlehen | Verbraucherkredit ohne Immobilienbezug, z. B. Ratenkredit |
| Kreditwürdigkeitsprüfung | Gesetzlich vorgeschriebene Prüfung, ob der Kunde den Kredit wahrscheinlich zurückzahlen kann (§ 505a BGB) |
| Haushaltsrechnung | Gegenüberstellung von Einnahmen und Ausgaben inkl. Pauschalen, ergibt den frei verfügbaren Betrag |
| Lebenshaltungspauschale | Pauschaler Betrag für Lebenshaltungskosten je Person, von der Bank festgelegt |
| Kontoblick | Digitaler, vom Kunden freigegebener Einblick in sein Girokonto zur Prüfung der Umsätze |
| Legitimation / Videoident | Identitätsprüfung des Kunden, Voraussetzung für Vertrag und Auszahlung |
| Sofortzusage | Vorläufige Zusage direkt nach der automatischen Prüfung, nicht gleich Auszahlung |
| Sollzins | Vertraglicher Zinssatz ohne Nebenkosten |
| Effektiver Jahreszins | Gesamtkosten des Kredits pro Jahr in Prozent, Vergleichsgröße |
| Zwei-Drittel-Zins | Effektivzins, den mindestens zwei Drittel der Kunden erhalten (repräsentatives Beispiel) |
| Bonitätsabhängiger Zins | Individueller Zins je nach Kreditwürdigkeit |
| Europäische Standardinformationen | Gesetzliches Muster für die vorvertragliche Information |
| Widerrufsrecht | 14 Tage, um ohne Begründung vom Kreditvertrag zurückzutreten |
| Auskunftei | Stelle, die Zahlungsverhalten sammelt und Scores liefert (z. B. SCHUFA) |
| Menschliches Eingreifen | Recht, eine automatisierte Prüfung durch eine Person überprüfen zu lassen |

## Dimensionsübergreifende Erkenntnisse

1. **Recht und Produkt zeigen in dieselbe Richtung:** Das neue Recht (menschliches Eingreifen, Erklärung, Ablehnungsmitteilung) [3][4] und die von der Stiftung Warentest bemängelte Intransparenz [23] machen **Nachvollziehbarkeit** zum stärksten Merkmal von MyCredit. Regel-IDs, verständliche Gründe und Audit-Trail sind deshalb Kern, nicht Beiwerk.
2. **Der Kontoblick ist zugleich Komfort und Risiko:** Er spart Unterlagen [12], liefert aber Art.-9-Daten mit, die nicht genutzt werden dürfen [16][32]. Kontoumsätze dürfen zudem nicht in Scorewerte einfließen [35]; für die Haushaltsrechnung selbst ist das nach § 505b BGB nicht ausgeschlossen (eigene Auslegung, nicht geprüft). Für V1 spricht das für manuelle Eingabe und den Kontoblick erst später mit klarer Datenfilterung.
4. **Haushaltsrechnung und Score sind rechtlich zwei Dinge:** Die Haushaltsrechnung prüft die Tragfähigkeit mit Angaben zu Einkommen und Ausgaben [32]; ein Score ist ein Wahrscheinlichkeitswert mit eigenen Verboten (u. a. kein Alter, keine Anschrift) [35]. MyCredit sollte beides getrennt modellieren: Das Mindestalter bleibt ein KO-Kriterium der Vertragsfähigkeit, darf aber nicht in den Score einfließen.
3. **„Ohne KI“ ist in V1 ein Vorteil, kein Mangel:** KI-Scoring fiele unter Hochrisiko nach AI Act [29]. Eine regelbasierte, erklärbare Entscheidung vermeidet das und lässt sich später als bewertete Ausbaustufe begründen.

## Empfehlungen für MyCredit V1

Jeweils mit Ziel-Artefakt (Brief, PRD, Specs) und Vertrauensbasis.

| Nr. | Empfehlung | Für | Vertrauen |
|---|---|---|---|
| E1 | Prozess erweitern: Antrag → Prüfung → **Angebot mit Standardinformationen** → **Vertrag mit Widerrufsbelehrung** → **Legitimation (simuliert)** → Auszahlung (simuliert) | Brief (Umfang), Specs | hoch [8][9][13] |
| E2 | Entscheidungsmaßstab „Rückzahlung wahrscheinlich“; negatives Ergebnis = Ablehnung ohne Ausnahme; Prüfverfahren und Angaben je Antrag dokumentieren (Regelwerk-Version, Eingangswerte, Ergebnis) | Brief, Regelwerk, `04-entscheidung.feature` | hoch [15][32] |
| E3 | Sachbearbeiter-Ansicht und „Überprüfung beantragen“ behalten; zusätzlich: Kunde kann **seinen Standpunkt** angeben, erhält eine **verständliche Erläuterung** (Logik, ausschlaggebende Regeln) und wird **nach jeder automatischen Entscheidung**, nicht nur bei Ablehnung, über diese Rechte informiert | Brief (Ziele), `05-sachbearbeiter.feature`, `06-mitteilung.feature` | hoch [33] |
| E4 | Ablehnungsmitteilung: unverzüglich, verständlicher Grund, ggf. Verweis auf Schuldnerberatung; bei Ablehnung wegen Auskunftei: Ergebnis, Auskunftei und Datenkategorien nennen, Hinweis auf Prüfung durch eine Person und Anfechtung | `06-mitteilung.feature` | hoch [15][33] |
| E5 | Lebenshaltungspauschale 900 € + 300 € je weitere Person liegt im Marktkorridor, beibehalten und als Parameter pflegen | Regelwerk | mittel [18][19] |
| E6 | KO-Kriterien: 18 Jahre, Wohnsitz DE, Auskunft ohne harte Negativmerkmale; optional Gehaltskonto/Arbeitsplatz in DE | `02-ko-kriterien.feature` | mittel [20][21][22] |
| E7 | Datenmodell ohne Art.-9-Daten und ohne Daten aus sozialen Netzwerken; Verwendungszweck als feste Liste ohne sensible Kategorien | Datenmodell, Brief (Abgrenzung) | hoch [32][33] |
| E8 | Konditionen: bonitätsabhängiger Sollzins + effektiver Jahreszins; auf der Startseite ein repräsentatives Beispiel mit Zwei-Drittel-Zins | `04-entscheidung.feature`, UI | hoch [11][24] |
| E9 | Produktrahmen: Laufzeit 12–84 Monate passt in den Markt (12–120 [25]); Betrag 1.000–50.000 € beibehalten | Brief | mittel [25] |
| E10 | Zusage im UI als „vorläufige Zusage“ bezeichnen, Auszahlung erst nach Vertrag und Legitimation | Mitteilung, Statusmodell | mittel [14] |
| E11 | Kontoblick und KI-Scoring als bewertete, zurückgestellte Ausbaustufen in den Brief; KI-Scoring wäre ab 02.12.2027 Hochrisiko-KI | Brief (Nicht-Ziele) | hoch [12][29][36] |
| E12 | Der simulierte Auskunftei-Score darf fachlich nicht auf Alter, Geschlecht, Name, Anschrift, Kontoumsätzen oder Art.-9-Daten beruhen; in V1 als gegebener Wert der fiktiven Auskunftei modellieren und die Score-Kriterien auf Nachfrage erklärbar halten | Regelwerk, Datenmodell, Glossar | hoch [35] |

## Offene Fragen

1. ~~Wortlaut der §§ 505a/505b BGB n. F.~~ **Erledigt (Refresh 07.12.2026):** gelesen, siehe Abschnitt 2 und 4. Offen bleibt nur die förmliche Stand-Zeile im Bundesgesetzblatt.
2. **Aktuelle Anlage der Europäischen Standardinformationen** nach der Reform (Feldliste). Klärung: Art. 247 EGBGB und Anlage in aktueller Fassung.
3. ~~Stand der AI-Act-Verschiebung~~ **Erledigt (Refresh 07.12.2026):** in Kraft seit 27.07.2026, Anhang III ab 02.12.2027. Optional noch auf EUR-Lex gegenlesen.
4. **Probezeit und Score-Schwellen:** keine öffentlichen Quellen; für die fiktive Bank selbst festlegen.
5. **Gilt § 30 Abs. 6 BDSG auch, wenn die Entscheidung regelbasiert, aber vollautomatisch ist?** Der Wortlaut spricht von „automatisierter Verarbeitung“, was regelbasierte Systeme einschließt. Für MyCredit wird das so angenommen.

## Quellen

| Nr. | Aussage | Herausgeber | Datum | Abgerufen | Vertrauen |
|---|---|---|---|---|---|
| [1] | Umsetzungsgesetz RL 2023/2225, Inhalt | [BMJV](https://www.bmjv.de/SharedDocs/Gesetzgebungsverfahren/DE/2025_VerbraucherkreditRL.html) | 2026 | 2026-12-07 | hoch |
| [2] | Beschluss 17.04.2026 | [Noerr](https://www.noerr.com/de/insights/gesetz-zur-umsetzung-der-verbraucherkreditrichtlinie-2023-beschlossen) | 2026 | 2026-12-07 | hoch |
| [3] | Neuer Maßstab „wahrscheinlich“, Vergabeverbot | [IWW](https://www.iww.de/fmp/forderungsrecht/verbraucherkredit-neue-verbraucherkreditrichtline-innationales-recht-umgesetzt-f174594) | 2026 | 2026-12-07 | mittel |
| [4] | Art. 18 RL 2023/2225 (Text) | [gesetze.legal](https://gesetze.legal/eu/rl_2023_2225_eu/18) | 2023 | 2026-12-07 | hoch |
| [5] | Verbraucherkreditrichtlinie 2.0 | [PwC Legal](https://blogs.pwc.de/de/steuern-und-recht/article/241303/verbraucherkreditrichtlinie-2.0-mehr-verbraucherschutz-und-hoeherer-regulierungsaufwand) | 2024 | 2026-12-07 | mittel |
| [6] | EuGH C-634/21 SCHUFA | [CMS](https://cms.law/de/deu/legal-updates/das-schufa-urteil-des-eugh-und-dessen-auswirkungen) | 2023-12 | 2026-12-07 | hoch |
| [7] | EuGH C-634/21 SCHUFA | [Taylor Wessing](https://www.taylorwessing.com/de/insights-and-events/insights/2023/12/schufa) | 2023-12 | 2026-12-07 | hoch |
| [8] | Europäische Standardinformationen, Art. 247 EGBGB | [buzer.de](https://www.buzer.de/247_EGBGB.htm) | konsolidiert | 2026-12-07 | mittel |
| [9] | § 495 BGB Widerrufsrecht | [gesetze-im-internet.de](https://www.gesetze-im-internet.de/bgb/__495.html) | konsolidiert | 2026-12-07 | hoch |
| [10] | Höchstfrist Widerruf ab 20.11.2026 | [Verbraucherzentrale](https://www.verbraucherzentrale.de/wissen/geld-versicherungen/kredit-schulden-insolvenz/kredit-widerrufen-fristen-folgen-und-das-neue-recht-ab-20-november-2026-46743) | 2026 | 2026-12-07 | mittel |
| [11] | § 17 Abs. 4 PAngV Zwei-Drittel-Zins | [gesetze-im-internet.de](https://www.gesetze-im-internet.de/pangv_2022/__17.html) | 2022 | 2026-12-07 | hoch |
| [12] | Kontoblick | [Verivox](https://www.verivox.de/kredit/kontoblick/) | o. D. | 2026-12-07 | mittel |
| [13] | Videoident, digitale Unterschrift | [Verivox](https://www.verivox.de/kredit/ratgeber/kredit-abschliessen-von-zu-hause-aus-so-funktionierts-1000825/) | o. D. | 2026-12-07 | mittel |
| [14] | Sofortzusage ≠ Auszahlung | [netzwelt](https://www.netzwelt.de/news/261178-finde-aktuell-kredit-sofortiger-zusage.html) | o. D. | 2026-12-07 | mittel |
| [15] | § 505a BGB n. F.: Prüfpflicht, Maßstab „wahrscheinlich“, Ablehnungsmitteilung, Schuldnerberatung | [gesetze-im-internet.de](https://www.gesetze-im-internet.de/bgb/__505a.html) | 2026 (Fassung nach BGBl. 2026 I Nr. 139) | 2026-12-07 | hoch |
| [16] | Art.-9-Daten, § 505b BGB-neu | [vzbv](https://www.vzbv.de/sites/default/files/2025-07/FIN-25-07-18_vzbv-Stellungnahme_Referentenentwurf%20zur%20Umsetzung%20der%20Verbraucherkreditrichtlinie.pdf) | 2025-07 | 2026-12-07 | mittel |
| [17] | EBA/GL/2020/06 | [EBA](https://www.eba.europa.eu/regulation-and-policy/credit-risk/guidelines-on-loan-origination-and-monitoring) | 2020-05 | 2026-12-07 | hoch |
| [18] | Haushaltsrechnung, Pauschalen, 35 %-Regel | [Dr. Klein](https://www.drklein.de/haushaltsrechnung.html) | o. D. | 2026-12-07 | mittel |
| [19] | Lebenshaltungspauschale je Person | [Verivox](https://www.verivox.de/kredit/themen/lebenshaltungskosten/) | o. D. | 2026-12-07 | mittel |
| [20] | Voraussetzungen: 18 Jahre, Wohnsitz, Beschäftigung | [Finanztip](https://www.finanztip.de/kredit/kredit-voraussetzung/) | o. D. | 2026-12-07 | mittel |
| [21] | Wohnsitz in Deutschland | [ADAC](https://assets.adac.de/image/upload/v1739532916/ADAC-SE/Finanzdienste/Privatkredit/PDF/ADAC-Finanzdienste-Ratgeber-Grundlagen-zur-Kreditaufnahme_phhxnw.pdf) | 2025 | 2026-12-07 | mittel |
| [22] | Arbeitsplatz/Gehaltskonto DE; Kriterien nicht öffentlich | [ING](https://www.ing.de/hilfe/produkte/ratenkredit/) | o. D. | 2026-12-07 | hoch |
| [23] | Kriterien oft nicht nachvollziehbar | [Stiftung Warentest](https://www.test.de/presse/pressemitteilungen/Ratenkredite-Kriterien-fuer-die-Kreditvergabe-oft-nicht-nachvollziehbar-5747383-0/) | o. D. | 2026-12-07 | mittel |
| [24] | Bonitätsabhängiger Zins | [Verivox](https://www.verivox.de/kredit/bonitaetsabhaengiger-zinssatz/) | o. D. | 2026-12-07 | mittel |
| [25] | Marktvergleich, Laufzeiten 12–120 | [Stiftung Warentest](https://www.test.de/Kredite-Die-besten-Darlehen-fuer-Sie-1131971-tabelle/) | 2026-06 | 2026-12-07 | hoch |
| [26] | Anwendung ab 20.11.2026 | [IHK Osnabrück](https://www.ihk.de/osnabrueck/recht-und-fair-play/aktuelles/verbraucherkreditrichtlinie-7035356) | 2026 | 2026-12-07 | hoch |
| [29] | AI Act Anhang III Nr. 5 b | [EBA](https://www.eba.europa.eu/sites/default/files/2025-11/2019d1b5-59f8-4149-ad3b-23cfcd4388a1/EBA%20Chair%20letter%20to%20Mr%20Berrigan%20and%20Mr%20Viola%20on%20outcome%20of%20EBA%E2%80%99s%20AI%20Act%20mapping%20exercise.pdf) | 2025-11 | 2026-12-07 | hoch |
| [30] | Verschiebung auf 02.12.2027 angenommen | [Leaseurope](https://www.leaseurope.org/new-application-dates-high-risk-ai-system-rules) | 2026 | 2026-12-07 | mittel |
| [31] | Verschiebung noch nicht formell (Stand 05/2026, inzwischen überholt durch [36][37]) | [Lewis Silkin](https://www.lewissilkin.com/insights/2026/05/29/eu-ai-act-guidance-on-classifying-high-risk-ai-systems-102mx9l) | 2026-05 | 2026-12-07 | niedrig |
| [32] | § 505b BGB n. F.: Datengrundlage, kein Art. 9, keine sozialen Netzwerke, Dokumentation | [gesetze-im-internet.de](https://www.gesetze-im-internet.de/bgb/__505b.html) | 2026 | 2026-12-07 | hoch |
| [33] | Art. 3 Umsetzungsgesetz: § 30 Abs. 5–7 BDSG n. F. (Eingreifen einer Person, Ablehnung wegen Auskunft), § 31 gestrichen, § 37a neu | [buzer.de](https://www.buzer.de/gesetz/17529/a339220.htm) | 2026-05 (geändert 2026-10) | 2026-12-07 | hoch |
| [34] | § 505d BGB Verstoßfolgen; § 505e BGB nur Verordnungsermächtigung | [gesetze-im-internet.de](https://www.gesetze-im-internet.de/bgb/__505d.html) | konsolidiert | 2026-12-07 | hoch |
| [35] | § 37a BDSG Scoring | [gesetze-im-internet.de](https://www.gesetze-im-internet.de/bdsg_2018/__37a.html) | 2026 | 2026-12-07 | hoch |
| [36] | Digital Omnibus VO (EU) 2026/1744, in Kraft 27.07.2026, Anhang III ab 02.12.2027 | [datascale](https://datascale.de/blog/eu-ai-act-digital-omnibus-verschiebung/) | 2026 | 2026-12-07 | mittel |
| [37] | Digital Omnibus final, Art. 50 nicht verschoben | [r.at](https://r.at/blog/digital-omnibus-final-eu-ai-act-2-august-2026) | 2026 | 2026-12-07 | mittel |

## Aktualität (wann neu prüfen)

Regulatorische Aussagen bei jeder Nutzung prüfen (Domänen-Pack: Regulatorik immer aktuell verifizieren). Marktdaten (Laufzeiten, Zinsspannen) spätestens nach 18 Monaten, also bis **06/2028**.

Refresh vom 07.12.2026: Wortlaut §§ 505a/505b BGB n. F. und BDSG n. F. gelesen, Stand AI Act geklärt. Als Nächstes prüfen: **Feldliste der Europäischen Standardinformationen** (offene Frage 2) und vor dem **02.12.2027** erneut den AI Act, falls eine KI-Komponente geplant wird.
