// Überprüfung durch eine Person auf Wunsch des Kunden (E03-REQ-22 bis -24; INV-7). Der Verlauf
// erhält einen neuen Eintrag; die automatische Entscheidung bleibt unverändert (INV-1).
import { zeitstempel } from '../antrag/antragsnummer';
import { leseAntraege } from '../antrag/formular';
import { automatischeEntscheidung } from '../mitteilung/mitteilung';
import type { Speicher } from '../storage/speicher';
import { wechsleStatus } from './statuswechsel';
import { STANDPUNKT_MAX, leseVerlauf } from './verlauf';

export interface UeberpruefungOptionen {
  speicher: Speicher;
  /** Uhr für den Zeitpunkt; in Tests austauschbar. */
  jetzt?: () => Date;
}

/**
 * Setzt den Status auf MANUELLE_PRUEFUNG und hängt den Antrag auf Überprüfung an den Verlauf an.
 * Scheitert das Anhängen, gilt wieder der vorige Status, damit sich der Antrag wiederholen lässt.
 * Wirft und schreibt nichts, wenn es den Antrag nicht gibt, er nicht ABGELEHNT ist, der letzte
 * Verlaufseintrag keine automatische Ablehnung ist (also höchstens eine Überprüfung je Antrag, A-19)
 * oder der Standpunkt zu lang ist.
 */
export function beantrageUeberpruefung(
  antragsnummer: string,
  standpunkt: string,
  { speicher, jetzt = () => new Date() }: UeberpruefungOptionen,
): void {
  const antraege = leseAntraege(speicher);
  const antrag = antraege.find((a) => a?.antragsnummer === antragsnummer);
  if (!antrag) throw new Error(`Unbekannte Antragsnummer "${antragsnummer}"`);
  if (antrag.status !== 'ABGELEHNT' || !automatischeEntscheidung(antrag, leseVerlauf(speicher))) {
    throw new Error(`Antrag ${antragsnummer}: Überprüfung nur nach automatischer Ablehnung`);
  }
  const text = standpunkt.trim();
  if (text.length > STANDPUNKT_MAX) {
    throw new Error(`Antrag ${antragsnummer}: Standpunkt länger als ${STANDPUNKT_MAX} Zeichen`);
  }

  wechsleStatus(speicher, antraege, antrag, 'MANUELLE_PRUEFUNG', {
    art: 'UEBERPRUEFUNG_BEANTRAGT',
    antragsnummer,
    zeitpunkt: zeitstempel(jetzt()),
    kennzeichnung: 'Überprüfung auf Kundenwunsch',
    standpunkt: text,
  });
}
