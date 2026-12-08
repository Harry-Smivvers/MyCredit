# language: de
Funktionalität: KO-Kriterien im Underwriting
  Als Bank
  möchte ich Anträge, die Ausschlusskriterien erfüllen, sofort ablehnen,
  damit keine unzulässigen Kredite vergeben werden und der Kunde schnell Bescheid erhält.

  # ANNAHME: Trifft mehr als ein KO-Kriterium zu, werden alle ausgelösten Regeln genannt.

  Grundlage:
    Angenommen ein vollständiger Antrag eines 35-jährigen Antragstellers
    Und der Wohnsitz liegt in Deutschland
    Und der Antragsteller hat der Auskunftei-Abfrage zugestimmt
    Und die Auskunftei meldet keine Negativmerkmale

  Regel: KO-01 – Der Antragsteller muss mindestens 18 Jahre alt sein

    Szenario: Ablehnung bei Antragsteller unter 18 Jahren
      Angenommen der Antragsteller ist am Antragstag 17 Jahre alt
      Wenn das Underwriting durchgeführt wird
      Dann lautet die Entscheidung "ABGELEHNT"
      Und die Begründung enthält die Regel "KO-01"

    Szenariogrundriss: Altersgrenze am Antragstag
      Angenommen der Antragsteller ist am <Datum> geboren
      Und der Antragstag ist der 02.12.2026
      Wenn das Underwriting durchgeführt wird
      Dann wird die Regel "KO-01" <Ergebnis>

      Beispiele:
        | Datum      | Ergebnis        |
        | 03.12.2008 | ausgelöst       |
        | 02.12.2008 | nicht ausgelöst |
        | 01.12.2008 | nicht ausgelöst |

  Regel: KO-02 – Der Wohnsitz muss in Deutschland liegen

    Szenario: Ablehnung bei Wohnsitz im Ausland
      Angenommen der Wohnsitz liegt in Österreich
      Wenn das Underwriting durchgeführt wird
      Dann lautet die Entscheidung "ABGELEHNT"
      Und die Begründung enthält die Regel "KO-02"

  Regel: KO-03 – Die Auskunft darf keine harten Negativmerkmale enthalten

    # ANNAHME: Liste harter und weicher Merkmale fachlich prüfen.
    Szenariogrundriss: Harte Negativmerkmale führen zur Ablehnung
      Angenommen die Auskunftei meldet das Negativmerkmal "<Merkmal>"
      Wenn das Underwriting durchgeführt wird
      Dann lautet die Entscheidung "ABGELEHNT"
      Und die Begründung enthält die Regel "KO-03"

      Beispiele:
        | Merkmal                      |
        | Privatinsolvenz              |
        | Eidesstattliche Versicherung |
        | Haftbefehl zur Vermögensauskunft |
        | Gekündigter Kredit           |

    Szenario: Weiche Merkmale lösen kein KO-Kriterium aus
      Angenommen die Auskunftei meldet das Merkmal "Mehrere Kreditanfragen in den letzten 12 Monaten"
      Wenn das Underwriting durchgeführt wird
      Dann wird die Regel "KO-03" nicht ausgelöst

  Regel: KO-04 – Die Einwilligung zur Auskunftei-Abfrage muss vorliegen

    Szenario: Ablehnung ohne Einwilligung zur Auskunftei-Abfrage
      Angenommen der Antragsteller hat der Auskunftei-Abfrage nicht zugestimmt
      Wenn das Underwriting durchgeführt wird
      Dann lautet die Entscheidung "ABGELEHNT"
      Und die Begründung enthält die Regel "KO-04"
      Und es wurde keine Abfrage an die Auskunftei gestellt

  Regel: Mehrere KO-Kriterien werden vollständig genannt

    Szenario: Alle ausgelösten KO-Kriterien stehen in der Begründung
      Angenommen der Antragsteller ist am Antragstag 17 Jahre alt
      Und der Wohnsitz liegt in Österreich
      Wenn das Underwriting durchgeführt wird
      Dann lautet die Entscheidung "ABGELEHNT"
      Und die Begründung enthält die Regeln "KO-01" und "KO-02"

  Regel: Bei einem KO-Kriterium endet die Prüfung

    Szenario: Nach einem KO-Kriterium wird keine Haushaltsrechnung durchgeführt
      Angenommen der Antragsteller ist am Antragstag 17 Jahre alt
      Wenn das Underwriting durchgeführt wird
      Dann wird keine Haushaltsrechnung durchgeführt
      Und der Antrag erscheint nicht in der Arbeitsliste des Sachbearbeiters

  Regel: INV-9 – Der Score entsteht ohne Alter, Name und Anschrift

    Szenario: Gleiches Auskunfts-Profil ergibt denselben Score
      Angenommen für die Auskunftei ist das Demo-Profil "mittel" gewählt
      Und ein Antrag von "Erika Beispiel", 17 Jahre alt, mit Wohnsitz in Deutschland
      Und ein Antrag von "Max Mustermann", 40 Jahre alt, mit Wohnsitz in Österreich
      Wenn das Underwriting für beide Anträge durchgeführt wird
      Dann erhalten beide Anträge denselben Score

  Regel: INV-1 – Jede Ablehnung wird mit ihren Grundlagen protokolliert

    Szenario: Ablehnung wegen eines KO-Kriteriums speichert das Protokoll
      Angenommen der Antragsteller ist am Antragstag 17 Jahre alt
      Wenn das Underwriting durchgeführt wird
      Dann lautet die Entscheidung "ABGELEHNT"
      Und die Entscheidung enthält die Version des Regelwerks
      Und die Entscheidung enthält die Eingangswerte
      Und die Entscheidung enthält die ausgelösten Regeln
      Und die Entscheidung enthält den Zeitpunkt
