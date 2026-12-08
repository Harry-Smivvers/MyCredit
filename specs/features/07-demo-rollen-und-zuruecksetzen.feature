# language: de
Funktionalität: Demo zwischen Rollen umschalten und zurücksetzen
  Als Betrachter der Demo
  möchte ich zwischen Antragsteller, Sachbearbeiter und Fach-Admin wechseln und die Demo zurücksetzen,
  damit ich alle Sichten ohne Anmeldung ausprobieren und wieder von vorn beginnen kann.

  # ANNAHME: Keine echte Anmeldung und keine Beispielanträge; die Demo beginnt leer.
  # Die Sicht Sachbearbeiter zeigt die Arbeitsliste und darunter alle Anträge (05-sachbearbeiter.feature).

  Regel: Der erste Besuch ist leer und zeigt die Sicht Antragsteller

    Szenario: Erster Besuch
      Angenommen die Demo wird zum ersten Mal geöffnet
      Dann zeigt die Demo die Sicht "Antragsteller"
      Und in der Demo ist kein Antrag gespeichert

  Regel: Ein Umschalter wechselt zwischen den Rollen

    Szenario: Umschalten zum Sachbearbeiter ohne Anträge
      Angenommen die Demo wird zum ersten Mal geöffnet
      Wenn der Nutzer zur Rolle "Sachbearbeiter" wechselt
      Dann zeigt die Demo die Sicht "Sachbearbeiter"
      Und der Arbeitsplatz meldet "Noch keine Anträge"

    Szenario: Eingaben bleiben beim Hin- und Herwechseln erhalten
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und im Demo-Formular steht beim Vornamen "Erika"
      Wenn der Nutzer zur Rolle "Sachbearbeiter" wechselt
      Und der Nutzer zur Rolle "Antragsteller" wechselt
      Dann zeigt die Demo die Sicht "Antragsteller"
      Und im Demo-Formular steht weiterhin beim Vornamen "Erika"

    Szenario: Eingereichter Antrag erscheint beim Sachbearbeiter
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und in der Demo wurde ein Antrag eingereicht
      Wenn der Nutzer zur Rolle "Sachbearbeiter" wechselt
      Dann zeigt der Arbeitsplatz eine Zeile mit der Antragsnummer "MC-2026-000001"

    Szenario: Demo-Bedienfelder stehen nur beim Fach-Admin
      Angenommen die Demo wird zum ersten Mal geöffnet
      Dann sind die Demo-Bedienfelder verborgen
      Wenn der Nutzer zur Rolle "Sachbearbeiter" wechselt
      Dann sind die Demo-Bedienfelder verborgen
      Wenn der Nutzer zur Rolle "Fach-Admin" wechselt
      Dann zeigt die Demo die Sicht "Fach-Admin"
      Und die Demo-Bedienfelder sind sichtbar

  Regel: Die gewählte Rolle bleibt nach dem Neuladen erhalten

    Szenario: Rolle Sachbearbeiter wird gemerkt
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und der Nutzer zur Rolle "Sachbearbeiter" wechselt
      Wenn der Nutzer die Seite neu lädt
      Dann zeigt die Demo die Sicht "Sachbearbeiter"

    Szenario: Unbekannter gespeicherter Rollenwert
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und in der Demo ist der Rollenwert "revision" gespeichert
      Wenn der Nutzer die Seite neu lädt
      Dann zeigt die Demo die Sicht "Antragsteller"

  Regel: Zurücksetzen löscht nach Rückfrage alle Daten

    Szenario: Zurücksetzen bestätigen
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und in der Demo wurde ein Antrag eingereicht
      Und der Nutzer zur Rolle "Fach-Admin" wechselt
      Wenn der Nutzer in der Demo "Demo zurücksetzen" wählt
      Und der Nutzer in der Demo "Ja, zurücksetzen" wählt
      Dann zeigt die Demo die Sicht "Fach-Admin"
      Und in der Demo ist kein Antrag gespeichert
      Und die Demo meldet "Demo zurückgesetzt."
      Wenn der Nutzer zur Rolle "Sachbearbeiter" wechselt
      Dann der Arbeitsplatz meldet "Noch keine Anträge"

    Szenario: Zurücksetzen leert das Formular des Antragstellers
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und in der Demo wurde ein Antrag eingereicht
      Und der Nutzer zur Rolle "Fach-Admin" wechselt
      Wenn der Nutzer in der Demo "Demo zurücksetzen" wählt
      Und der Nutzer in der Demo "Ja, zurücksetzen" wählt
      Und der Nutzer zur Rolle "Antragsteller" wechselt
      Dann zeigt die Demo die Sicht "Antragsteller"
      Und das Demo-Formular ist leer
      Und in der Demo ist kein Antrag gespeichert

    Szenario: Zurücksetzen abbrechen
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und in der Demo wurde ein Antrag eingereicht
      Und der Nutzer zur Rolle "Fach-Admin" wechselt
      Und der Nutzer in der Demo "Demo zurücksetzen" wählt
      Und die Rückfrage zum Zurücksetzen ist offen
      Wenn der Nutzer in der Demo "Abbrechen" wählt
      Dann ist die Rückfrage zum Zurücksetzen geschlossen
      Und in der Demo ist weiterhin 1 Antrag gespeichert

  Regel: Die Wahl bei der simulierten Auskunftei wirkt erst nach dem Speichern (A-96)

    Szenario: Geänderter Score gilt erst mit „Speichern“
      Angenommen die Demo wird zum ersten Mal geöffnet
      Und der Nutzer zur Rolle "Fach-Admin" wechselt
      Wenn der Nutzer bei der Auskunftei den Score 400 einträgt
      Dann meldet das Bedienfeld der Auskunftei "Noch nicht gespeichert."
      Und für die nächste Prüfung gilt der Score 720
      Wenn der Nutzer in der Demo "Speichern" wählt
      Dann meldet das Bedienfeld der Auskunftei "Gespeichert."
      Und für die nächste Prüfung gilt der Score 400
