# language: de
Funktionalität: Mitteilung des Ergebnisses an den Kunden
  Als Kunde
  möchte ich das Ergebnis meines Antrags verständlich mitgeteilt bekommen,
  damit ich weiß, wie es weitergeht und warum so entschieden wurde.

  # ANNAHME: Mitteilung in der App (kein E-Mail-Versand in Version 1).
  # ANNAHME: Regel-IDs werden dem Kunden nicht angezeigt, nur verständliche Grundtexte.
  # INV-11: Jede Zusage ist eine vorläufige Zusage.
  # Die Schritte bedienen die ganze App.

  Regel: E03-REQ-01 – Das Ergebnis erscheint direkt nach dem Absenden

    Szenario: Mitteilung direkt nach dem Absenden
      Angenommen die Demo wird zum ersten Mal geöffnet
      Wenn ich in der App einen Antrag mit Wohnsitz "Österreich" absende
      Dann sehe ich meine Antragsnummer
      Und ich sehe "Ihr Antrag wurde leider abgelehnt"
      Und ich sehe den Grund "Wir vergeben Kredite nur bei Wohnsitz in Deutschland."
      Und ich sehe den Rechte-Hinweis "Diese Entscheidung wurde automatisch getroffen. Sie haben das Recht, die Prüfung durch eine Person zu verlangen."
      Und ich sehe keine Regel-ID

  Regel: E03-REQ-02 – Die Mitteilung lässt sich wieder öffnen

    Szenario: Nach dem Neuladen zeigt die Antragsliste dieselbe Mitteilung
      Angenommen die Demo wird zum ersten Mal geöffnet
      Wenn ich in der App einen Antrag mit Wohnsitz "Österreich" absende
      Und der Nutzer die Seite neu lädt
      Und ich die Mitteilung öffne
      Dann sehe ich dieselbe Mitteilung wie direkt nach dem Absenden
      Und ich sehe keine Regel-ID

  Regel: Eine vorläufige Zusage heißt immer vorläufige Zusage

    Szenario: Mitteilung einer vorläufigen Zusage
      Angenommen mein Antrag wurde automatisch vorläufig zugesagt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Kredit wurde vorläufig zugesagt"
      Und ich sehe "vorläufige Zusage"
      Und ich sehe keine Gründe
      Und ich sehe keine Regel-ID

    Szenario: Automatische vorläufige Zusage weist auf die Prüfung durch eine Person hin
      Angenommen mein Antrag wurde automatisch vorläufig zugesagt
      Wenn ich die Mitteilung öffne
      Dann sehe ich den Rechte-Hinweis "Diese Entscheidung wurde automatisch getroffen. Sie haben das Recht, die Prüfung durch eine Person zu verlangen."
      Und ich sehe die Schaltfläche "Überprüfung beantragen" nicht

  Regel: E03-REQ-14 bis -16 – Eine vorläufige Zusage enthält alle Konditionen

    # Der Sollzins folgt aus dem Score (Zinsstaffel des Regelwerks, 04-entscheidung.feature).
    # ANNAHME: Der Gesamtbetrag ist Rate × Laufzeit (A-17).

    Szenario: Mitteilung einer vorläufigen Zusage mit Konditionen
      Angenommen mein Antrag über 10.000 € mit 36 Monaten Laufzeit wurde mit dem Score 700 vorläufig zugesagt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Kredit wurde vorläufig zugesagt"
      Und ich sehe "vorläufige Zusage"
      Und ich sehe den Kreditbetrag 10.000,00 €
      Und ich sehe die Laufzeit 36 Monate
      Und ich sehe den Sollzins 7,9 % p. a.
      Und ich sehe die Monatsrate 312,90 €
      Und ich sehe den Gesamtbetrag 11.264,40 €

    Szenario: Die Konditionen stehen direkt nach dem Absenden
      Angenommen die Demo wird zum ersten Mal geöffnet
      Wenn ich in der App einen Antrag mit Wohnsitz "Deutschland" absende
      Dann sehe ich "Ihr Kredit wurde vorläufig zugesagt"
      Und ich sehe die Monatsrate 312,90 €
      Und ich sehe den effektiven Jahreszins 8,19 %

    Szenario: Eine Ablehnung enthält keine Konditionen
      Angenommen mein Antrag wurde automatisch abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich keine Konditionen und keinen Ratenplan

    Szenario: Während der manuellen Prüfung gibt es keine Konditionen
      Angenommen mein Antrag hat den Status "MANUELLE_PRUEFUNG"
      Wenn ich den Status meines Antrags ansehe
      Dann sehe ich keine Konditionen und keinen Ratenplan

  Regel: E03-REQ-17 – Die vorläufige Zusage nennt den effektiven Jahreszins ohne Gebühren (FA-2)

    Szenariogrundriss: Effektiver Jahreszins zum Sollzins
      Angenommen mein Antrag über 10.000 € mit 36 Monaten Laufzeit wurde mit dem Score <Score> vorläufig zugesagt
      Wenn ich die Mitteilung öffne
      Dann sehe ich den Sollzins <Sollzins> % p. a.
      Und ich sehe den effektiven Jahreszins <Effektiv> %

      Beispiele:
        | Score | Sollzins | Effektiv |
        | 800   | 5,9      | 6,06     |
        | 700   | 7,9      | 8,19     |

    Szenario: Effektiver Jahreszins nach gesenkter Zusage-Schwelle
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und der Nutzer im Regelwerk-Bedienfeld "Zusage ab Score" auf "550" setzt und speichert
      Und der Nutzer in der App einen Antrag mit dem Score 560 einreicht
      Wenn ich die Mitteilung öffne
      Dann sehe ich den Sollzins 9,9 % p. a.
      Und ich sehe die Monatsrate 322,20 €
      Und ich sehe den effektiven Jahreszins 10,36 %

  Regel: E03-REQ-18 und -19 – Die vorläufige Zusage enthält einen Ratenplan

    Szenario: Vorläufige Zusage enthält einen Ratenplan
      Angenommen mein Antrag über 10.000 € mit 36 Monaten Laufzeit wurde mit dem Score 700 vorläufig zugesagt
      Wenn ich den Ratenplan öffne
      Dann sehe ich 36 Raten mit Zinsanteil, Tilgungsanteil und Restschuld
      Und die erste Rate hat den Zinsanteil 65,83 €, den Tilgungsanteil 247,07 € und die Restschuld 9.752,93 €
      Und die letzte Rate ist als 312,99 € statt 312,90 € ausgewiesen
      Und die Restschuld nach der letzten Rate beträgt 0,00 €

  Regel: E05-REQ-01 bis -05 – Die vorläufige Zusage zeigt ein vollständiges Angebot

    # ANNAHME: Wortlaute und Ort nach A-88 bis A-90.

    Szenario: Automatische vorläufige Zusage zeigt das Angebot
      Angenommen mein Antrag über 10.000 € mit 36 Monaten Laufzeit wurde mit dem Score 700 vorläufig zugesagt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Kredit wurde vorläufig zugesagt"
      Und ich sehe "vorläufige Zusage"
      Und ich sehe das Angebot unter der Überschrift "Ihr Angebot"
      Und ich sehe den Sollzins 7,9 % p. a.
      Und ich sehe den effektiven Jahreszins 8,19 %
      Und ich sehe die Monatsrate 312,90 €
      Und ich sehe den Gesamtbetrag 11.264,40 €
      Und das Angebot enthält den Ratenplan mit 36 Raten
      Und das Angebot sagt "Es fallen keine Gebühren an."
      Und das Angebot sagt "Widerrufsrecht: Sie können einen Kreditvertrag innerhalb von 14 Tagen ohne Angabe von Gründen widerrufen."
      Und das Angebot hat den Demo-Hinweis "In dieser Demo kommt kein Vertrag zustande."
      Und das Angebot zeigt Vertrag, Legitimation und Auszahlung als "Noch offen"

    Szenario: Vorläufige Zusage durch einen Sachbearbeiter zeigt dasselbe Angebot
      Angenommen mein Antrag wurde von einem Sachbearbeiter zugesagt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "vorläufige Zusage"
      Und ich sehe das Angebot unter der Überschrift "Ihr Angebot"
      Und ich sehe den Sollzins 9,9 % p. a.
      Und das Angebot enthält den Ratenplan mit 36 Raten
      Und das Angebot sagt "Es fallen keine Gebühren an."
      Und das Angebot sagt "Widerrufsrecht: Sie können einen Kreditvertrag innerhalb von 14 Tagen ohne Angabe von Gründen widerrufen."
      Und das Angebot hat den Demo-Hinweis "In dieser Demo kommt kein Vertrag zustande."
      Und das Angebot zeigt Vertrag, Legitimation und Auszahlung als "Noch offen"

    Szenario: Die Status nach der Zusage sind nur Anzeige
      Angenommen mein Antrag wurde automatisch vorläufig zugesagt
      Und ich mir die gespeicherten Daten merke
      Wenn ich die Mitteilung öffne
      Dann hat das Angebot keine Schaltfläche, keinen Link und kein Eingabefeld
      Und die gespeicherten Daten sind unverändert

  Regel: E05-REQ-06 – Ohne vorläufige Zusage mit Konditionen gibt es kein Angebot

    Szenario: Kein Angebot nach einer Ablehnung
      Angenommen mein Antrag wurde automatisch abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich kein Angebot, keinen Widerrufshinweis und keine Status

    Szenario: Kein Angebot während der manuellen Prüfung
      Angenommen mein Antrag hat den Status "MANUELLE_PRUEFUNG"
      Wenn ich den Status meines Antrags ansehe
      Dann sehe ich kein Angebot, keinen Widerrufshinweis und keine Status

    Szenario: Kein Angebot während einer Rückfrage
      Angenommen mein Antrag hat den Status "RUECKFRAGE"
      Wenn ich den Status meines Antrags ansehe
      Dann sehe ich kein Angebot, keinen Widerrufshinweis und keine Status

    Szenario: Kein Angebot zu einer Zusage ohne brauchbares Protokoll
      Angenommen mein Antrag wurde automatisch vorläufig zugesagt
      Und im gespeicherten Protokoll fehlt der Score
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Kredit wurde vorläufig zugesagt"
      Und sehe ich kein Angebot, keinen Widerrufshinweis und keine Status

  Regel: E05-REQ-07 – Beim Antragsformular steht ein repräsentatives Beispiel

    # ANNAHME: Werte und Wortlaute nach A-91 bis A-93; „Startseite“ ist die Sicht Antragsteller beim Formular.

    Szenario: Repräsentatives Beispiel über dem Antragsformular
      Angenommen die Demo wird zum ersten Mal geöffnet
      Dann steht über dem Antragsformular das repräsentative Beispiel mit
        | Kreditbetrag                          | 10.000,00 €   |
        | Laufzeit                              | 36 Monate     |
        | Sollzins                              | 7,9 % p. a.   |
        | Effektiver Jahreszins (ohne Gebühren) | 8,19 %        |
        | Monatsrate                            | 312,90 €      |
        | Gesamtbetrag                          | 11.264,40 €   |
      Und das Beispiel sagt "Beispiel mit Zwei-Drittel-Zins"
      Und das Beispiel sagt "Es fallen keine Gebühren an."
      Und der Demo-Hinweis unter der Überschrift sagt "Die Zinsen dieser Demo sind erfunden."

    Szenario: Das Beispiel bleibt nach einer Änderung des Regelwerks gleich
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und der Nutzer im Regelwerk-Bedienfeld "Zusage ab Score" auf "550" setzt und speichert
      Und der Nutzer zur Rolle "Antragsteller" wechselt
      Wenn der Nutzer die Seite neu lädt
      Dann steht über dem Antragsformular das repräsentative Beispiel mit
        | Sollzins                              | 7,9 % p. a. |
        | Effektiver Jahreszins (ohne Gebühren) | 8,19 %      |
        | Monatsrate                            | 312,90 €    |
        | Gesamtbetrag                          | 11.264,40 € |

    Szenario: In Mitteilung und Sicht Sachbearbeiter steht kein Beispiel
      Angenommen die Demo wird zum ersten Mal geöffnet
      Wenn ich in der App einen Antrag mit Wohnsitz "Deutschland" absende
      Dann ist kein repräsentatives Beispiel zu sehen
      Wenn ich die Mitteilung öffne
      Dann ist kein repräsentatives Beispiel zu sehen
      Wenn der Nutzer zur Rolle "Sachbearbeiter" wechselt
      Dann ist kein repräsentatives Beispiel zu sehen

  Regel: Eine Ablehnung nennt verständliche Gründe

    Szenariogrundriss: Grundtexte zu den ausgelösten Regeln
      Angenommen mein Antrag wurde wegen Regel "<Regel>" abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Antrag wurde leider abgelehnt"
      Und ich sehe den Grund "<Grundtext>"
      Und ich sehe die Regel-ID "<Regel>" nicht

      Beispiele:
        | Regel | Grundtext                                                                   |
        | KO-01 | Ein Kredit ist erst ab 18 Jahren möglich.                                   |
        | KO-02 | Wir vergeben Kredite nur bei Wohnsitz in Deutschland.                       |
        | KO-03 | Die Auskunft der Auskunftei lässt eine Kreditvergabe nicht zu.              |
        | KO-04 | Ohne Ihre Einwilligung zur Abfrage bei der Auskunftei können wir den Antrag nicht prüfen. |
        | HH-01 | Nach Abzug Ihrer Ausgaben bleibt kein Betrag für eine Kreditrate frei.      |
        | EN-04 | Die Rate wäre im Verhältnis zu Ihrem frei verfügbaren Einkommen zu hoch, und die Auskunft lässt kein höheres Risiko zu. |
        | EN-05 | Die Rate übersteigt den Betrag, der Ihnen monatlich frei zur Verfügung steht. |
        | EN-06 | Die Auskunft der Auskunftei lässt eine Kreditvergabe derzeit nicht zu.      |

    Szenario: Alle Gründe stehen in der Mitteilung
      Angenommen mein Antrag wurde mit 17 Jahren und Wohnsitz in Österreich abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Antrag wurde leider abgelehnt"
      Und ich sehe den Grund "Ein Kredit ist erst ab 18 Jahren möglich."
      Und ich sehe den Grund "Wir vergeben Kredite nur bei Wohnsitz in Deutschland."
      Und ich sehe keine Regel-ID

  Regel: E03-REQ-06 – Nach einer automatischen Ablehnung steht der Rechte-Hinweis

    Szenario: Automatische Ablehnung weist auf die Prüfung durch eine Person hin
      Angenommen mein Antrag wurde automatisch abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich den Rechte-Hinweis "Diese Entscheidung wurde automatisch getroffen. Sie haben das Recht, die Prüfung durch eine Person zu verlangen."

    Szenario: Automatische Ablehnung bietet die Überprüfung an
      Angenommen mein Antrag wurde automatisch abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich die Schaltfläche "Überprüfung beantragen"

    Szenario: Ablehnung durch einen Sachbearbeiter
      Angenommen mein Antrag wurde von einem Sachbearbeiter abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Antrag wurde nach persönlicher Prüfung leider abgelehnt"
      Und ich sehe die Schaltfläche "Überprüfung beantragen" nicht

    # ANNAHME: Grundtexte der automatisch ausgelösten Regeln; die Begründung bleibt intern (A-23).
    Szenario: Gründe nach persönlicher Prüfung ohne interne Begründung
      Angenommen mein Antrag wurde von einem Sachbearbeiter abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Antrag wurde nach persönlicher Prüfung leider abgelehnt"
      Und ich sehe den Grund "Die Rate wäre im Verhältnis zu Ihrem frei verfügbaren Einkommen zu hoch, und die Auskunft lässt kein höheres Risiko zu."
      Und ich sehe die Begründung des Sachbearbeiters nicht
      Und ich sehe keine Regel-ID
      Und ich sehe keinen Rechte-Hinweis

    Szenariogrundriss: Gründe nach der Ablehnung eines Grenzfalls
      Angenommen mein Grenzfall wegen Regel "<Regel>" wurde von einem Sachbearbeiter abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Antrag wurde nach persönlicher Prüfung leider abgelehnt"
      Und ich sehe den Grund "<Grundtext>"
      Und ich sehe keine Regel-ID

      Beispiele:
        | Regel | Grundtext |
        | EN-02 | Ihr Score bei der Auskunftei liegt im Grenzbereich. |
        | EN-03 | Die Rate liegt im Vergleich zu Ihrem freien Geld im Grenzbereich. |

    Szenario: Auskunftei ist nach der Ablehnung eines Grenzfalls wegen EN-02 genannt
      Angenommen mein Grenzfall wegen Regel "EN-02" wurde von einem Sachbearbeiter abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich, dass die simulierte Auskunftei mit Score und Negativmerkmalen berücksichtigt wurde

    Szenario: Vorläufige Zusage durch einen Sachbearbeiter
      Angenommen mein Antrag wurde von einem Sachbearbeiter zugesagt
      Wenn ich die Mitteilung öffne
      Dann sehe ich "Ihr Kredit wurde vorläufig zugesagt"
      Und ich sehe "vorläufige Zusage"
      Und ich sehe den Sollzins 9,9 % p. a.
      Und ich sehe die Begründung des Sachbearbeiters nicht
      Und ich sehe keine Gründe
      Und ich sehe keine Regel-ID
      Und ich sehe keinen Rechte-Hinweis

  Regel: E03-REQ-20 bis -25 – Der Kunde kann die Überprüfung durch eine Person beantragen

    # ANNAHME: Der Standpunkt ist freiwillig, höchstens 1.000 Zeichen, eine Überprüfung je Antrag (A-18, A-19).

    Szenario: Die Überprüfung wird direkt nach dem Absenden angeboten
      Angenommen die Demo wird zum ersten Mal geöffnet
      Wenn ich in der App einen Antrag mit Wohnsitz "Österreich" absende
      Dann sehe ich die Schaltfläche "Überprüfung beantragen"

    Szenario: Freiwilliges Textfeld für den Standpunkt
      Angenommen mein Antrag wurde automatisch abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich ein freiwilliges Textfeld für meinen Standpunkt mit höchstens 1000 Zeichen
      Und das Textfeld bittet darum, nichts über Gesundheit oder Religion zu schreiben

    Szenariogrundriss: Überprüfung beantragen mit und ohne Standpunkt
      Angenommen mein Antrag wurde automatisch abgelehnt
      Wenn ich die Mitteilung öffne
      Und ich als Standpunkt "<Eingabe>" eintrage
      Und ich die Überprüfung beantrage
      Dann sehe ich "Ihr Antrag wird von einer Mitarbeiterin oder einem Mitarbeiter geprüft"
      Und ich sehe den Hinweis, dass die Überprüfung beantragt ist
      Und ich sehe keine Gründe
      Und ich sehe die Schaltfläche "Überprüfung beantragen" nicht
      Und ich sehe keine Regel-ID
      Und mein gespeicherter Antrag hat den Status "MANUELLE_PRUEFUNG"
      Und der Verlauf hat den neuen Eintrag "Überprüfung auf Kundenwunsch" mit dem Standpunkt "<Gespeichert>" und dem Zeitpunkt
      Und die automatische Entscheidung im Verlauf ist unverändert

      Beispiele:
        | Eingabe                          | Gespeichert                    |
        | Mein Einkommen ist gestiegen. | Mein Einkommen ist gestiegen. |
        |                               |                               |

    Szenario: Die Überprüfung gibt es nur einmal, auch nach dem Neuladen
      Angenommen mein Antrag wurde automatisch abgelehnt
      Wenn ich die Mitteilung öffne
      Und ich die Überprüfung beantrage
      Und der Nutzer die Seite neu lädt
      Und ich die Mitteilung öffne
      Dann sehe ich "Ihr Antrag wird von einer Mitarbeiterin oder einem Mitarbeiter geprüft"
      Und ich sehe den Hinweis, dass die Überprüfung beantragt ist
      Und ich sehe die Schaltfläche "Überprüfung beantragen" nicht

    Szenario: Die Sicht Sachbearbeiter zeigt die manuelle Prüfung mit der bisherigen Regelwerk-Version
      Angenommen mein Antrag wurde automatisch abgelehnt
      Wenn ich die Mitteilung öffne
      Und ich die Überprüfung beantrage
      Dann zeigt die Sicht Sachbearbeiter für Antrag 1 den Status "In manueller Prüfung" und das Regelwerk "v1"

  Regel: E03-REQ-09 – Bei finanzieller Überlastung verweist die Ablehnung auf eine Schuldnerberatung

    Szenariogrundriss: Verweis auf eine Schuldnerberatung
      Angenommen mein Antrag wurde wegen Regel "<Regel>" abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich den Verweis auf eine Schuldnerberatung

      Beispiele:
        | Regel |
        | KO-03 |
        | HH-01 |
        | EN-04 |
        | EN-05 |

    Szenariogrundriss: Kein Verweis auf eine Schuldnerberatung
      Angenommen mein Antrag wurde wegen Regel "<Regel>" abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich keinen Verweis auf eine Schuldnerberatung

      Beispiele:
        | Regel |
        | KO-01 |
        | KO-02 |
        | KO-04 |
        | EN-06 |

  Regel: E03-REQ-10 – Zählt die Auskunft für die Ablehnung, wird sie benannt

    Szenariogrundriss: Auskunftei, Score und Negativmerkmale sind genannt
      Angenommen mein Antrag wurde wegen Regel "<Regel>" abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich, dass die simulierte Auskunftei mit Score und Negativmerkmalen berücksichtigt wurde

      Beispiele:
        | Regel |
        | KO-03 |
        | EN-04 |
        | EN-06 |

    Szenariogrundriss: Die Auskunft ist nicht genannt
      Angenommen mein Antrag wurde wegen Regel "<Regel>" abgelehnt
      Wenn ich die Mitteilung öffne
      Dann sehe ich keine Angabe zu Score und Negativmerkmalen

      Beispiele:
        | Regel |
        | KO-01 |
        | KO-02 |
        | KO-04 |
        | HH-01 |
        | EN-05 |

  Regel: Bei manueller Prüfung wird der Kunde informiert

    Szenario: Hinweis auf manuelle Prüfung
      Angenommen mein Antrag hat den Status "MANUELLE_PRUEFUNG"
      Wenn ich den Status meines Antrags ansehe
      Dann sehe ich "Ihr Antrag wird von einer Mitarbeiterin oder einem Mitarbeiter geprüft"
      Und ich sehe keine Gründe
      Und ich sehe keinen Rechte-Hinweis
      Und ich sehe keine Regel-ID

    Szenario: Hinweis auf Rückfrage
      Angenommen mein Antrag hat den Status "RUECKFRAGE"
      Wenn ich den Status meines Antrags ansehe
      Dann sehe ich die Rückfrage des Sachbearbeiters
      Und ich kann die Rückfrage beantworten

    Szenario: Am Antwortfeld steht der Freitext-Hinweis
      Angenommen mein Antrag hat den Status "RUECKFRAGE"
      Wenn ich den Status meines Antrags ansehe
      Dann bittet das Antwortfeld darum, nichts über Gesundheit oder Religion zu schreiben

    Szenario: Stand nach der Antwort
      Angenommen mein Antrag hat den Status "RUECKFRAGE"
      Wenn ich den Status meines Antrags ansehe
      Und ich die Rückfrage mit "Die Nachweise liegen vor." beantworte
      Dann sehe ich "Ihr Antrag wird von einer Mitarbeiterin oder einem Mitarbeiter geprüft"
      Und ich sehe "Wir haben Ihre Antwort bekommen."
      Und mein gespeicherter Antrag hat den Status "MANUELLE_PRUEFUNG"

  Regel: Demo-Zusatz – Die Mitteilung trägt den Demo-Hinweis (A-99)

    Szenariogrundriss: Demo-Hinweis unter der Überschrift der Mitteilung
      Angenommen <Ausgangslage>
      Wenn ich die Mitteilung öffne
      Dann der Demo-Hinweis unter der Überschrift sagt "Demo ohne echte Kreditvergabe. Alle Angaben bleiben in diesem Browser. Die Zinsen dieser Demo sind erfunden."

      Beispiele:
        | Ausgangslage                                    |
        | mein Antrag wurde automatisch vorläufig zugesagt |
        | mein Antrag wurde automatisch abgelehnt          |

  Regel: Demo-Zusatz – „Ihre Anträge“ zeigt den Status auch als Ampel (A-98)

    Szenariogrundriss: Kreis vor dem Status
      Angenommen <Ausgangslage>
      Wenn der Kunde die Liste seiner Anträge ansieht
      Dann steht in seiner Liste vor "<Status>" ein Kreis in "<Farbe>"

      Beispiele:
        | Ausgangslage                                    | Status                  | Farbe |
        | mein Antrag wurde automatisch vorläufig zugesagt | Vorläufige Zusage       | Grün  |
        | mein Antrag wurde automatisch abgelehnt          | Abgelehnt               | Rot   |
        | mein Antrag hat den Status "MANUELLE_PRUEFUNG"   | In manueller Prüfung    | Gelb  |
        | mein Antrag hat den Status "RUECKFRAGE"          | Rückfrage an den Kunden | Gelb  |

  Regel: Demo-Zusatz – Unter der Mitteilung steht die Erklärung der automatischen Entscheidung (A-101, INV-4)

    Szenario: Erklärung einer vorläufigen Zusage
      Angenommen mein Antrag wurde automatisch vorläufig zugesagt
      Wenn ich die Mitteilung öffne
      Dann ist die Erklärung der Entscheidung zugeklappt
      Und die Erklärung nennt bei "= Frei verfügbarer Betrag" den Wert "800,00 €"
      Und die Erklärung nennt bei "Rate ÷ frei verfügbarer Betrag" den Wert "40,28 %"
      Und die Erklärung nennt bei "Score der Auskunftei" den Wert "720"
      Und die Erklärung nennt als Regel "Ihr Einkommen und die Auskunft sprechen für den Kredit."
      Und die Erklärung enthält keine Regel-ID

    Szenario: Erklärung einer Ablehnung ohne freien Betrag
      Angenommen mein Antrag wurde wegen Regel "HH-01" abgelehnt
      Wenn ich die Mitteilung öffne
      Dann die Erklärung nennt bei "= Frei verfügbarer Betrag" den Wert "0,00 €"
      Und die Erklärung nennt bei "Rate ÷ frei verfügbarer Betrag" den Wert "Nicht berechnet, weil nichts frei ist"
      Und die Erklärung nennt als Regel "Nach Abzug Ihrer Ausgaben bleibt kein Betrag für eine Kreditrate frei."
      Und die Erklärung enthält keine Regel-ID

    Szenario: Nach der Entscheidung durch eine Person bleibt deren Begründung verborgen
      Angenommen mein Antrag wurde von einem Sachbearbeiter zugesagt
      Wenn ich die Mitteilung öffne
      Dann weist die Erklärung darauf hin, dass danach eine Person entschieden hat
      Und die Erklärung enthält die Begründung des Sachbearbeiters nicht

  Regel: Das Ergebnis erscheint am Anfang der Seite (A-103)

    # Auf dem Handy stehen die Knöpfe unten, die Überschrift der Mitteilung oben.

    Szenario: Nach dem Absenden des Antrags
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und ich auf der Seite nach unten gescrollt habe
      Wenn ich in der App einen Antrag mit Wohnsitz "Deutschland" absende
      Dann steht die Seite am Anfang

    Szenario: Beim Öffnen einer Mitteilung aus „Ihre Anträge“
      Angenommen mein Antrag wurde automatisch vorläufig zugesagt
      Und der Kunde die Liste seiner Anträge ansieht
      Und ich auf der Seite nach unten gescrollt habe
      Wenn der Nutzer in der Demo "Mitteilung öffnen" wählt
      Dann steht die Seite am Anfang

    Szenario: Nach dem Antrag auf Überprüfung
      Angenommen mein Antrag wurde automatisch abgelehnt
      Wenn ich die Mitteilung öffne
      Und ich auf der Seite nach unten gescrollt habe
      Und ich die Überprüfung beantrage
      Dann steht die Seite am Anfang

    Szenario: Nach der Antwort auf eine Rückfrage
      Angenommen mein Antrag hat den Status "RUECKFRAGE"
      Wenn ich den Status meines Antrags ansehe
      Und ich auf der Seite nach unten gescrollt habe
      Und ich die Rückfrage mit "Die Nachweise liegen vor." beantworte
      Dann steht die Seite am Anfang
