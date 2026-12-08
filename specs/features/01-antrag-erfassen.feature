# language: de
Funktionalität: Kreditantrag erfassen
  Als Kunde
  möchte ich meinen Kreditwunsch und meine finanziellen Verhältnisse online erfassen,
  damit die Bank meinen Antrag prüfen kann.

  # ANNAHME: Betrag 1.000 – 50.000 €, Laufzeit 12 – 84 Monate (Beispielwerte, fachlich festlegen)

  Grundlage:
    Angenommen ein Kunde hat einen neuen Antrag begonnen

  Regel: Ein Antrag kann nur mit allen Pflichtangaben eingereicht werden

    Szenario: Vollständiger Antrag wird angenommen
      Angenommen der Kunde hat alle Pflichtfelder gültig ausgefüllt
      Und der Kunde hat der Datenverarbeitung zugestimmt
      Wenn der Kunde den Antrag einreicht
      Dann hat der Antrag den Status "ERFASST"
      Und der Kunde erhält eine Antragsnummer

    Szenariogrundriss: Fehlende Pflichtangabe verhindert das Einreichen
      Angenommen der Kunde hat alle Pflichtfelder außer "<Feld>" gültig ausgefüllt
      Wenn der Kunde den Antrag einreicht
      Dann wird der Antrag nicht angenommen
      Und der Kunde sieht beim Feld "<Feld>" den Hinweis "Bitte ausfüllen"

      Beispiele:
        | Feld                    |
        | Vorname                 |
        | Nachname                |
        | Geburtsdatum            |
        | Wohnsitzland            |
        | Beschäftigungsart       |
        | Nettoeinkommen          |
        | Wohnkosten              |
        | Sonstige feste Ausgaben |
        | Bestehende Kreditraten  |
        | Personen im Haushalt    |
        | Kreditbetrag            |
        | Laufzeit                |
        | Verwendungszweck        |

    Szenario: Ohne Zustimmung zur Datenverarbeitung kein Einreichen
      Angenommen der Kunde hat alle Pflichtfelder gültig ausgefüllt
      Aber der Kunde hat der Datenverarbeitung nicht zugestimmt
      Wenn der Kunde den Antrag einreicht
      Dann wird der Antrag nicht angenommen
      Und der Kunde sieht den Hinweis "Ohne Zustimmung zur Datenverarbeitung können wir Ihren Antrag nicht bearbeiten"

  Regel: Kreditbetrag und Laufzeit müssen im Produktrahmen liegen

    Szenariogrundriss: Grenzen des Kreditbetrags
      Angenommen der Kunde gibt einen Kreditbetrag von <Betrag> € ein
      Wenn der Kunde den Antrag einreicht
      Dann ist der Kreditbetrag <Ergebnis>

      Beispiele:
        | Betrag | Ergebnis |
        | 999    | ungültig |
        | 1000   | gültig   |
        | 50000  | gültig   |
        | 50001  | ungültig |

    Szenariogrundriss: Grenzen der Laufzeit
      Angenommen der Kunde gibt eine Laufzeit von <Monate> Monaten ein
      Wenn der Kunde den Antrag einreicht
      Dann ist die Laufzeit <Ergebnis>

      Beispiele:
        | Monate | Ergebnis |
        | 11     | ungültig |
        | 12     | gültig   |
        | 84     | gültig   |
        | 85     | ungültig |

  Regel: Beträge dürfen nicht negativ sein

    Szenariogrundriss: Negative Beträge werden abgewiesen
      Angenommen der Kunde gibt beim Feld "<Feld>" den Wert -1 ein
      Wenn der Kunde den Antrag einreicht
      Dann wird der Antrag nicht angenommen
      Und der Kunde sieht beim Feld "<Feld>" den Hinweis "Der Betrag darf nicht negativ sein"

      Beispiele:
        | Feld                       |
        | Nettoeinkommen             |
        | Wohnkosten                 |
        | Sonstige feste Ausgaben    |
        | Bestehende Kreditraten     |

  Regel: Die Einwilligung zur Auskunftei-Abfrage ist freiwillig, aber Voraussetzung für eine Zusage

    # Siehe KO-04 in 02-ko-kriterien.feature
    Szenario: Kunde wird auf die Folge einer fehlenden Auskunftei-Einwilligung hingewiesen
      Angenommen der Kunde hat der Auskunftei-Abfrage nicht zugestimmt
      Wenn der Kunde den Antrag einreichen möchte
      Dann sieht der Kunde den Hinweis "Ohne Auskunftei-Abfrage können wir Ihren Antrag nicht positiv entscheiden"
      Und der Kunde kann den Antrag trotzdem einreichen

  Regel: INV-8 – Der Antrag enthält keine unzulässigen Daten

    Szenario: Antrag-Schema und Verwendungszwecke enthalten keine Art.-9- oder Social-Media-Daten
      Wenn das Antrag-Schema auf unzulässige Datenkategorien geprüft wird
      Dann enthält das Antrag-Schema keine Daten nach Art. 9 DSGVO
      Und das Antrag-Schema enthält keine Daten aus sozialen Netzwerken
      Und die Liste der Verwendungszwecke enthält keine Kategorie nach Art. 9 DSGVO
