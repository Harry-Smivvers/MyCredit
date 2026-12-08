# language: de
Funktionalität: Haushaltsrechnung und Belastungsquote
  Als Bank
  möchte ich ermitteln, welcher Betrag dem Antragsteller monatlich frei zur Verfügung steht,
  damit nur Kredite vergeben werden, deren Rate der Kunde dauerhaft tragen kann.

  # Formel:
  #   frei verfügbar = Nettoeinkommen − Wohnkosten − sonstige feste Ausgaben
  #                    − bestehende Kreditraten − Lebenshaltungspauschale
  #   Lebenshaltungspauschale = 900 € + 300 € je weiterer Person im Haushalt
  #   Belastungsquote = Monatsrate (zum Prüfzins) / frei verfügbar
  #
  # ANNAHME: Die Belastungsquote wird mit einem Prüfzins von 9,9 % p. a. berechnet
  #          (vorsichtige Rechnung, unabhängig vom späteren Angebotszins).
  # ANNAHME: Rate als Annuität, auf Cent gerundet.

  Regel: Die Lebenshaltungspauschale richtet sich nach der Haushaltsgröße

    Szenariogrundriss: Pauschale je Haushaltsgröße
      Angenommen im Haushalt leben <Personen> Personen
      Wenn die Haushaltsrechnung durchgeführt wird
      Dann beträgt die Lebenshaltungspauschale <Pauschale> €

      Beispiele:
        | Personen | Pauschale |
        | 1        | 900       |
        | 2        | 1200      |
        | 4        | 1800      |

  Regel: Der frei verfügbare Betrag ergibt sich aus Einnahmen abzüglich aller Ausgaben

    Szenariogrundriss: Berechnung des frei verfügbaren Betrags
      Angenommen ein Antragsteller mit Nettoeinkommen <Netto> €
      Und Wohnkosten von <Wohnen> €
      Und sonstigen festen Ausgaben von <Sonstige> €
      Und bestehenden Kreditraten von <Raten> €
      Und <Personen> Personen im Haushalt
      Wenn die Haushaltsrechnung durchgeführt wird
      Dann beträgt der frei verfügbare Betrag <Frei> €

      Beispiele:
        | Netto | Wohnen | Sonstige | Raten | Personen | Frei |
        | 3000  | 900    | 200      | 0     | 1        | 1000 |
        | 4000  | 1200   | 300      | 200   | 3        | 800  |
        | 1800  | 800    | 100      | 0     | 1        | 0    |
        | 1800  | 800    | 300      | 0     | 1        | -200 |

  Regel: HH-01 – Ist nichts frei verfügbar, wird der Antrag abgelehnt

    # ANNAHME: neue Regel HH-01, fachlich bestätigen.
    Szenariogrundriss: Ablehnung ohne frei verfügbaren Betrag
      Angenommen der frei verfügbare Betrag beträgt <Frei> €
      Wenn das Underwriting durchgeführt wird
      Dann lautet die Entscheidung "ABGELEHNT"
      Und die Begründung enthält die Regel "HH-01"

      Beispiele:
        | Frei |
        | 0    |
        | -200 |

  Regel: Die Monatsrate wird als Annuität zum Prüfzins berechnet

    Szenariogrundriss: Monatsrate zum Prüfzins von 9,9 %
      Angenommen ein Kreditwunsch von <Betrag> € über <Monate> Monate
      Wenn die Monatsrate zum Prüfzins berechnet wird
      Dann beträgt die Monatsrate <Rate> €

      Beispiele:
        | Betrag | Monate | Rate   |
        | 5000   | 24     | 230,49 |
        | 10000  | 36     | 322,20 |
        | 20000  | 48     | 506,29 |

  Regel: Die Belastungsquote setzt Rate und frei verfügbaren Betrag ins Verhältnis

    Szenariogrundriss: Berechnung der Belastungsquote
      Angenommen der frei verfügbare Betrag beträgt <Frei> €
      Und die Monatsrate zum Prüfzins beträgt <Rate> €
      Wenn die Belastungsquote berechnet wird
      Dann beträgt die Belastungsquote <Quote> %

      Beispiele:
        | Frei | Rate   | Quote |
        | 1000 | 322,20 | 32,2  |
        | 800  | 506,29 | 63,3  |
        | 300  | 506,29 | 168,8 |
