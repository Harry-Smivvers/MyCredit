# language: de
Funktionalität: Manuelle Prüfung durch den Sachbearbeiter
  Als Sachbearbeiter
  möchte ich Grenzfälle mit allen Kennzahlen und Gründen des Systems sehen und selbst entscheiden,
  damit kein Kunde allein durch eine automatische Entscheidung abgelehnt wird, wenn ein Mensch prüfen soll.

  # Human-in-the-Loop: Prüfung durch einen Menschen bei Grenzfällen und auf Wunsch des Kunden (DSGVO Art. 22).
  # ANNAHME: Keine echte Anmeldung; Rollenwechsel per Umschalter (Demo).

  Grundlage:
    Angenommen ich bin als Sachbearbeiter angemeldet

  Regel: Die Arbeitsliste zeigt nur Anträge, die eine Prüfung brauchen

    Szenario: Grenzfall erscheint in der Arbeitsliste
      Angenommen ein Antrag hat den Status "MANUELLE_PRUEFUNG"
      Wenn ich die Arbeitsliste öffne
      Dann sehe ich den Antrag in der Arbeitsliste

    Szenariogrundriss: Andere Anträge erscheinen nicht in der Arbeitsliste
      Angenommen ein Antrag hat den Status "<Status>"
      Wenn ich die Arbeitsliste öffne
      Dann sehe ich den Antrag nicht in der Arbeitsliste

      Beispiele:
        | Status     |
        | ERFASST    |
        | ZUGESAGT   |
        | ABGELEHNT  |
        | RUECKFRAGE |

    Szenario: Älteste Anträge stehen oben
      Angenommen zwei Anträge mit Status "MANUELLE_PRUEFUNG" vom 01.12.2026 und vom 02.12.2026
      Wenn ich die Arbeitsliste öffne
      Dann steht der Antrag vom 01.12.2026 oben

  Regel: Der Sachbearbeiter sieht alle Grundlagen der Systementscheidung

    Szenario: Detailansicht eines Grenzfalls
      Angenommen ein Antrag mit Status "MANUELLE_PRUEFUNG" wegen Regel "EN-03"
      Wenn ich den Antrag öffne
      Dann sehe ich die Angaben des Kunden
      Und ich sehe den frei verfügbaren Betrag, die Monatsrate, die Belastungsquote und den Score
      Und ich sehe die ausgelöste Regel "EN-03" mit ihrem Grundtext

    Szenario: Nicht berechnete Kennzahlen sind benannt
      Angenommen der Kunde hat für eine Ablehnung wegen Regel "KO-04" eine Überprüfung beantragt
      Wenn ich den Antrag öffne
      Dann stehen alle vier Kennzahlen als "nicht berechnet" da

    Szenario: Überprüfung mit Standpunkt
      Angenommen der Kunde hat eine Überprüfung mit dem Standpunkt "Mein Einkommen ist gestiegen." beantragt
      Wenn ich den Antrag öffne
      Dann ist der Antrag als "Überprüfung auf Kundenwunsch" gekennzeichnet
      Und ich sehe den Standpunkt "Mein Einkommen ist gestiegen."

  Regel: Jede manuelle Entscheidung braucht eine Begründung

    Szenariogrundriss: Manuelle Entscheidung mit Begründung
      Angenommen ich habe einen Antrag mit Status "MANUELLE_PRUEFUNG" geöffnet
      Wenn ich "<Entscheidung>" mit der Begründung "<Begründung>" wähle
      Dann hat der Antrag den Status "<Status>"
      Und dem Kunden wird eine Mitteilung erstellt

      Beispiele:
        | Entscheidung | Begründung                                           | Status    |
        | Zusage       | Unbefristete Anstellung seit 10 Jahren, Rücklagen    | ZUGESAGT  |
        | Ablehnung    | Einkommen schwankt stark, Rate dauerhaft nicht tragbar | ABGELEHNT |

    Szenario: Entscheidung ohne Begründung ist nicht möglich
      Angenommen ich habe einen Antrag mit Status "MANUELLE_PRUEFUNG" geöffnet
      Wenn ich "Zusage" ohne Begründung wähle
      Dann wird die Entscheidung nicht gespeichert
      Und ich sehe den Hinweis "Bitte begründen Sie Ihre Entscheidung"

    Szenario: Eine Begründung nur aus Leerzeichen reicht nicht
      Angenommen ich habe einen Antrag mit Status "MANUELLE_PRUEFUNG" geöffnet
      Wenn ich "Ablehnung" mit der Begründung "   " wähle
      Dann wird die Entscheidung nicht gespeichert
      Und ich sehe den Hinweis "Bitte begründen Sie Ihre Entscheidung"

  Regel: E04-REQ-13 und -14 – Eine ausgeschlossene Zusage ist nicht möglich

    # ANNAHME: Gesperrt bei KO-Regeln, HH-01, EN-05 und EN-06; möglich bei EN-02 bis EN-04 (A-22).

    Szenariogrundriss: Zusage gesperrt
      Angenommen der Kunde hat für eine Ablehnung wegen Regel "<Regel>" eine Überprüfung beantragt
      Wenn ich den Antrag öffne
      Dann ist die Zusage gesperrt mit der Regel "<Regel>"
      Und eine Ablehnung ist möglich

      Beispiele:
        | Regel |
        | KO-01 |
        | KO-02 |
        | KO-03 |
        | KO-04 |
        | HH-01 |
        | EN-05 |
        | EN-06 |

    Szenario: Zusage nach Überprüfung mit EN-04
      Angenommen der Kunde hat für eine Ablehnung wegen Regel "EN-04" eine Überprüfung beantragt
      Und ich den Antrag öffne
      Wenn ich "Zusage" mit der Begründung "Rücklagen vorhanden" wähle
      Dann hat der Antrag den Status "ZUGESAGT"
      Und der Kunde sieht die vorläufige Zusage mit dem Sollzins 9,9 % p. a.

  Regel: Der Sachbearbeiter kann beim Kunden nachfragen

    Szenario: Rückfrage an den Kunden
      Angenommen ich habe einen Antrag mit Status "MANUELLE_PRUEFUNG" geöffnet
      Wenn ich die Rückfrage "Bitte reichen Sie die letzten drei Gehaltsnachweise ein" stelle
      Dann hat der Antrag den Status "RUECKFRAGE"
      Und der Kunde sieht die Rückfrage
      Und ich sehe den Antrag nicht in der Arbeitsliste

    Szenario: Eine leere Rückfrage wird nicht gespeichert
      Angenommen ich habe einen Antrag mit Status "MANUELLE_PRUEFUNG" geöffnet
      Wenn ich die Rückfrage "   " stelle
      Dann wird die Rückfrage nicht gespeichert
      Und ich sehe den Hinweis "Bitte schreiben Sie Ihre Rückfrage"

    Szenario: Antwort des Kunden führt zurück in die Arbeitsliste
      Angenommen ein Antrag hat den Status "RUECKFRAGE"
      Wenn der Kunde die Rückfrage beantwortet
      Dann hat der Antrag den Status "MANUELLE_PRUEFUNG"
      Und ich sehe den Antrag in der Arbeitsliste
      Und ich sehe die Antwort des Kunden

    Szenario: Eine leere Antwort wird nicht gespeichert
      Angenommen ein Antrag hat den Status "RUECKFRAGE"
      Wenn der Kunde eine leere Antwort absendet
      Dann wird die Antwort nicht gespeichert
      Und der Kunde sieht am Antwortfeld den Hinweis "Bitte schreiben Sie eine Antwort"

    Szenario: Rückfrage und Antwort stehen im Verlauf
      Angenommen ein Antrag hat den Status "RUECKFRAGE"
      Und der Kunde die Rückfrage beantwortet
      Wenn jemand den Verlauf des Antrags ansieht
      Dann enthält der Verlauf die Rückfrage und die Antwort mit Zeitpunkt
      Und die früheren Einträge sind unverändert

    Szenario: Die Kennzeichnung bleibt nach einer Rückfrage
      Angenommen der Kunde hat für eine Ablehnung wegen Regel "EN-04" eine Überprüfung beantragt
      Und ich den Antrag öffne
      Und ich die Rückfrage "Haben Sie weitere Einnahmen?" stelle
      Wenn der Kunde die Rückfrage beantwortet
      Dann ist der Antrag in der Arbeitsliste als "Überprüfung auf Kundenwunsch" gekennzeichnet

  Regel: Der Kunde kann eine automatische Ablehnung von einem Menschen prüfen lassen

    Szenario: Überprüfung einer automatischen Ablehnung
      Angenommen ein Antrag wurde automatisch abgelehnt
      Wenn der Kunde eine Überprüfung durch einen Mitarbeiter beantragt
      Dann hat der Antrag den Status "MANUELLE_PRUEFUNG"
      Und der Antrag ist in der Arbeitsliste als "Überprüfung auf Kundenwunsch" gekennzeichnet

  Regel: Alle Schritte werden protokolliert

    Szenario: Audit-Trail einer manuellen Entscheidung
      Angenommen ich habe einen Antrag mit der Begründung "Rücklagen vorhanden" zugesagt
      Wenn jemand den Verlauf des Antrags ansieht
      Dann enthält der Verlauf die automatische Entscheidung mit Regel und Zeitpunkt
      Und der Verlauf enthält meine Entscheidung mit Begründung, Sachbearbeiter und Zeitpunkt

  Regel: E04-REQ-22 bis -24 – Entschiedene Anträge lassen sich nur lesen

    Szenario: Verlauf eines automatisch zugesagten Antrags
      Angenommen ein Antrag wurde automatisch zugesagt
      Wenn ich den Antrag aus der Tabelle aller Anträge öffne
      Dann zeigt der Verlauf das Regelwerk "v1", die Regel "EN-01" und den Zeitpunkt
      Und ich sehe keine Entscheidungsaktionen

  Regel: Die Tabelle aller Anträge zeigt den Status auch als Ampel (A-98)

    Szenariogrundriss: Kreis vor dem Status
      Angenommen ein Antrag hat den Status "<Status>"
      Wenn ich die Arbeitsliste öffne
      Dann steht in der Tabelle aller Anträge vor "<Anzeige>" ein Kreis in "<Farbe>"

      Beispiele:
        | Status            | Anzeige                 | Farbe |
        | ZUGESAGT          | Vorläufige Zusage       | Grün  |
        | ABGELEHNT         | Abgelehnt               | Rot   |
        | MANUELLE_PRUEFUNG | In manueller Prüfung    | Gelb  |
        | RUECKFRAGE        | Rückfrage an den Kunden | Gelb  |
        | ERFASST           | Erfasst                 | Gelb  |

  Regel: Demo-Zusatz – Der geöffnete Antrag erklärt die automatische Entscheidung (A-101)

    Szenario: Erklärung im geöffneten Grenzfall
      Angenommen ein Antrag mit Status "MANUELLE_PRUEFUNG" wegen Regel "EN-03"
      Wenn ich den Antrag öffne
      Dann ist die Erklärung der Entscheidung zugeklappt
      Und die Erklärung nennt bei "= Frei verfügbarer Betrag" den Wert "500,00 €"
      Und die Erklärung nennt als Regel "Die Rate liegt im Vergleich zu Ihrem freien Geld im Grenzbereich."
