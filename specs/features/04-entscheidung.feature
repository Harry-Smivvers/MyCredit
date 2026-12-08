# language: de
Funktionalität: Automatische Kreditentscheidung und Konditionen
  Als Bank
  möchte ich Anträge nach festen, nachvollziehbaren Regeln entscheiden,
  damit eindeutige Fälle schnell entschieden werden und Grenzfälle ein Mensch prüft.

  # Entscheidungstabelle (Grenzen eindeutig):
  #   Belastungsquote      | Score      | Entscheidung
  #   ≤ 60 %               | ≥ 600      | ZUGESAGT
  #   ≤ 60 %               | 450 – 599  | MANUELLE_PRUEFUNG
  #   > 60 % und ≤ 80 %    | ≥ 600      | MANUELLE_PRUEFUNG
  #   > 60 % und ≤ 80 %    | 450 – 599  | ABGELEHNT        (ANNAHME: schließt eine Lücke der Tabelle, fachlich bestätigen)
  #   > 80 %               | beliebig   | ABGELEHNT
  #   beliebig             | < 450      | ABGELEHNT
  #
  # Regel-IDs: EN-01 Zusage, EN-02 Grenzfall Score, EN-03 Grenzfall Belastung,
  #            EN-04 Belastung und Score kritisch, EN-05 Belastung zu hoch, EN-06 Score zu niedrig
  # Der Score kommt aus der (simulierten) Auskunftei.

  Grundlage:
    Angenommen ein Antrag ohne ausgelöste KO-Kriterien
    Und der frei verfügbare Betrag ist größer als 0 €

  Regel: Die Entscheidung folgt der Entscheidungstabelle

    Szenariogrundriss: Entscheidung nach Belastungsquote und Score
      Angenommen die Belastungsquote beträgt <Quote> %
      Und die Auskunftei meldet den Score <Score>
      Wenn das Underwriting durchgeführt wird
      Dann lautet die Entscheidung "<Entscheidung>"
      Und die Begründung enthält die Regel "<Regel>"

      Beispiele: Eindeutige Fälle
        | Quote | Score | Entscheidung      | Regel |
        | 40    | 700   | ZUGESAGT          | EN-01 |
        | 40    | 500   | MANUELLE_PRUEFUNG | EN-02 |
        | 70    | 700   | MANUELLE_PRUEFUNG | EN-03 |
        | 70    | 500   | ABGELEHNT         | EN-04 |
        | 90    | 800   | ABGELEHNT         | EN-05 |
        | 40    | 400   | ABGELEHNT         | EN-06 |

      Beispiele: Grenzen der Belastungsquote
        | Quote | Score | Entscheidung      | Regel |
        | 60,0  | 700   | ZUGESAGT          | EN-01 |
        | 60,1  | 700   | MANUELLE_PRUEFUNG | EN-03 |
        | 80,0  | 700   | MANUELLE_PRUEFUNG | EN-03 |
        | 80,1  | 700   | ABGELEHNT         | EN-05 |

      Beispiele: Grenzen des Scores
        | Quote | Score | Entscheidung      | Regel |
        | 40    | 600   | ZUGESAGT          | EN-01 |
        | 40    | 599   | MANUELLE_PRUEFUNG | EN-02 |
        | 40    | 450   | MANUELLE_PRUEFUNG | EN-02 |
        | 40    | 449   | ABGELEHNT         | EN-06 |

  Regel: Eine Ablehnung nennt alle zutreffenden Gründe

    Szenario: Belastung zu hoch und Score zu niedrig
      Angenommen die Belastungsquote beträgt 90 %
      Und die Auskunftei meldet den Score 400
      Wenn das Underwriting durchgeführt wird
      Dann lautet die Entscheidung "ABGELEHNT"
      Und die Begründung enthält die Regeln "EN-05" und "EN-06"

  Regel: Der Sollzins richtet sich nach dem Score

    # ANNAHME: Beispielzinsen, keine realen Konditionen.
    # „Der Antrag wird zugesagt“ ist eine Vorgabe: Unter 600 führt erst ein anderes Regelwerk oder
    # ein Mensch zur Zusage; geprüft wird hier nur der Sollzins zum Score.
    Szenariogrundriss: Sollzins bei Zusage
      Angenommen die Auskunftei meldet den Score <Score>
      Und der Antrag wird zugesagt
      Wenn die Konditionen ermittelt werden
      Dann beträgt der Sollzins <Zins> % p. a.

      Beispiele:
        | Score | Zins |
        | 800   | 5,9  |
        | 750   | 5,9  |
        | 749   | 7,9  |
        | 600   | 7,9  |
        | 599   | 9,9  |
        | 450   | 9,9  |

  Regel: Die Konditionen enthalten Rate und Gesamtbetrag zum Angebotszins

    # ANNAHME: Gesamtbetrag vereinfacht als Rate × Laufzeit (ohne Ausgleich der letzten Rate).
    Szenariogrundriss: Rate und Gesamtbetrag zum Angebotszins
      Angenommen ein Kreditwunsch von <Betrag> € über <Monate> Monate
      Und der Sollzins beträgt <Zins> % p. a.
      Wenn die Konditionen ermittelt werden
      Dann beträgt die Monatsrate <Rate> €
      Und der Gesamtbetrag beträgt <Gesamt> €

      Beispiele:
        | Betrag | Monate | Zins | Rate   | Gesamt   |
        | 10000  | 36     | 5,9  | 303,77 | 10935,72 |
        | 10000  | 36     | 7,9  | 312,90 | 11264,40 |
        | 20000  | 48     | 7,9  | 487,32 | 23391,36 |

  Regel: E05-REQ-08 – Der effektive Jahreszins weicht höchstens 0,01 Prozentpunkte ab (OKR-5)

    # Referenzwerte: Zinseszins-Gleichung der PAngV ohne Gebühren (A-16), unabhängig vom Code nachgerechnet.
    Szenariogrundriss: Effektiver Jahreszins gegen Referenzwerte
      Angenommen ein Kreditwunsch von <Betrag> € über <Monate> Monate
      Und der Sollzins beträgt <Zins> % p. a.
      Wenn die Konditionen ermittelt werden
      Dann weicht der effektive Jahreszins höchstens 0,01 Prozentpunkte von <Effektiv> % ab

      Beispiele:
        | Betrag | Monate | Zins | Effektiv |
        | 10000  | 36     | 5,9  | 6,06     |
        | 10000  | 36     | 7,9  | 8,19     |
        | 10000  | 36     | 9,9  | 10,36    |
        | 1000   | 12     | 5,9  | 6,06     |
        | 20000  | 48     | 7,9  | 8,19     |
        | 50000  | 84     | 9,9  | 10,36    |

  Regel: Jede Entscheidung ist nachvollziehbar

    Szenario: Entscheidung speichert alle Eingangswerte
      Angenommen die Belastungsquote beträgt 40 %
      Und die Auskunftei meldet den Score 700
      Wenn das Underwriting durchgeführt wird
      Dann enthält die Entscheidung den frei verfügbaren Betrag, die Monatsrate, die Belastungsquote und den Score
      Und die Entscheidung enthält die Version des Regelwerks
      Und die Entscheidung enthält die ausgelösten Regeln
      Und die Entscheidung enthält den Zeitpunkt

  Regel: INV-12 – Entschieden wird nur nach festen, versionierten Regeln

    Szenario: Gleiche Eingaben mit gleicher Regelwerk-Version ergeben dieselbe Entscheidung
      Angenommen zwei gleiche Anträge eines 17-jährigen Antragstellers
      Wenn das Underwriting für beide Anträge durchgeführt wird
      Dann erhalten beide Anträge nach derselben Regelwerk-Version dieselbe Entscheidung mit denselben Regeln
      Und die Version des Regelwerks aus der Entscheidung existiert als Regelwerk-Datei

  Regel: E02-REQ-01 – Das Absenden löst die Prüfung aus

    # Der Antrag wird hier in der App eingereicht; er ersetzt den Antrag der Grundlage.

    Szenario: Absenden mit Einwilligung führt ohne Sachbearbeiter zur Zusage
      Angenommen in der App ist das Antragsformular mit gültigen Angaben ausgefüllt
      Und in der App ist die Einwilligung zur Auskunftei-Abfrage erteilt
      Wenn der Kunde den Antrag in der App absendet
      Dann ist der abgesendete Antrag mit dem Status "ZUGESAGT" gespeichert
      Und zum abgesendeten Antrag gibt es genau einen Verlaufseintrag
      Und dieser Verlaufseintrag enthält die Version des Regelwerks, die Eingangswerte, die Kennzahlen und den Zeitpunkt
      Und dieser Verlaufseintrag nennt als ausgelöste Regel "EN-01"
      Und die Bestätigung zeigt die Antragsnummer ohne Status

    Szenario: Absenden ohne Einwilligung führt zur Ablehnung
      Angenommen in der App ist das Antragsformular mit gültigen Angaben ausgefüllt
      Und in der App ist die Einwilligung zur Auskunftei-Abfrage nicht erteilt
      Wenn der Kunde den Antrag in der App absendet
      Dann ist der abgesendete Antrag mit dem Status "ABGELEHNT" gespeichert
      Und zum abgesendeten Antrag gibt es genau einen Verlaufseintrag
      Und dieser Verlaufseintrag enthält die Version des Regelwerks, die Eingangswerte, die Kennzahlen und den Zeitpunkt
      Und dieser Verlaufseintrag nennt als ausgelöste Regel "KO-04"
      Und die Bestätigung zeigt die Antragsnummer ohne Status

  Regel: E02-REQ-29 bis -32 – Das Regelwerk lässt sich zur Laufzeit ändern

    # Gearbeitet wird in der App; ihre Anträge ersetzen den Antrag der Grundlage.
    # Mit den Angaben der App sind 800 € frei verfügbar, die Belastungsquote liegt bei rund 40 %.

    Szenario: Eine neue Version gilt für neue Anträge, ältere Anträge behalten ihre Version
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und der Nutzer in der App einen Antrag mit dem Score 560 einreicht
      Wenn der Nutzer im Regelwerk-Bedienfeld "Zusage ab Score" auf "550" setzt und speichert
      Und der Nutzer in der App einen Antrag mit dem Score 560 einreicht
      Und der Nutzer zur Rolle "Fach-Admin" wechselt
      Dann zeigt das Regelwerk-Bedienfeld als aktiv "Version 2"
      Und zeigt die Sicht Sachbearbeiter für Antrag 1 den Status "In manueller Prüfung" und das Regelwerk "v1"
      Und zeigt die Sicht Sachbearbeiter für Antrag 2 den Status "Vorläufige Zusage" und das Regelwerk "v2"
      Und der Verlaufseintrag zu Antrag 2 nennt die Regelwerk-Version 2 und die Regel "EN-01"

    Szenariogrundriss: Widersprüchliche Werte werden nicht gespeichert
      Angenommen die Demo wird zum ersten Mal geöffnet
      Wenn der Nutzer im Regelwerk-Bedienfeld "<untere Schwelle>" auf "<unten>" und "<obere Schwelle>" auf "<oben>" setzt und speichert
      Dann zeigt das Regelwerk-Bedienfeld als aktiv "Version 1"
      Und das Regelwerk-Bedienfeld weist auf "<untere Schwelle>" und "<obere Schwelle>" hin
      Und in der Demo ist keine neue Regelwerk-Version gespeichert

      Beispiele: Quoten
        | untere Schwelle                 | unten | obere Schwelle                           | oben |
        | Zusage bis Belastungsquote (%)  | 85    | Manuelle Prüfung bis Belastungsquote (%) | 80   |
        | Zusage bis Belastungsquote (%)  | 80    | Manuelle Prüfung bis Belastungsquote (%) | 80   |

      Beispiele: Scores
        | untere Schwelle           | unten | obere Schwelle  | oben |
        | Manuelle Prüfung ab Score | 600   | Zusage ab Score | 600  |
        | Manuelle Prüfung ab Score | 650   | Zusage ab Score | 600  |

    Szenario: „Demo zurücksetzen“ aktiviert wieder die Version aus der Datei
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und der Nutzer im Regelwerk-Bedienfeld "Zusage ab Score" auf "550" setzt und speichert
      Wenn der Nutzer in der Demo "Demo zurücksetzen" wählt
      Und der Nutzer in der Demo "Ja, zurücksetzen" wählt
      Dann zeigt das Regelwerk-Bedienfeld als aktiv "Version 1"
      Und im Regelwerk-Bedienfeld steht bei "Zusage ab Score" der Wert "600"
      Wenn der Nutzer in der App einen Antrag mit dem Score 560 einreicht
      Dann zeigt die Sicht Sachbearbeiter für Antrag 1 den Status "In manueller Prüfung" und das Regelwerk "v1"
