// Antragsnummer und Antragstag (E01-REQ-02).
// Format der Antragsnummer: MC-<Jahr>-<6 Stellen>, fortlaufend aus der Zahl gespeicherter Anträge.

/** Nächste Antragsnummer, z. B. `MC-2026-000001` für den ersten Antrag. */
export function naechsteAntragsnummer(anzahlGespeichert: number, jahr: number): string {
  if (!Number.isInteger(anzahlGespeichert) || anzahlGespeichert < 0) {
    throw new Error(`Ungültige Anzahl gespeicherter Anträge: ${anzahlGespeichert}`);
  }
  const laufnummer = anzahlGespeichert + 1;
  if (laufnummer > 999_999) throw new Error('Antragsnummern erschöpft (mehr als 999.999 Anträge)');
  return `MC-${jahr}-${String(laufnummer).padStart(6, '0')}`;
}

const zweistellig = (n: number): string => String(n).padStart(2, '0');

/** Zeitstempel nach RFC 3339 in lokaler Zeit mit Zeitzone, z. B. `2026-12-07T10:15:00+01:00`. */
export function zeitstempel(datum: Date): string {
  const versatz = -datum.getTimezoneOffset();
  const vorzeichen = versatz >= 0 ? '+' : '-';
  const betrag = Math.abs(versatz);
  return (
    `${datum.getFullYear()}-${zweistellig(datum.getMonth() + 1)}-${zweistellig(datum.getDate())}` +
    `T${zweistellig(datum.getHours())}:${zweistellig(datum.getMinutes())}:${zweistellig(datum.getSeconds())}` +
    `${vorzeichen}${zweistellig(Math.floor(betrag / 60))}:${zweistellig(betrag % 60)}`
  );
}
