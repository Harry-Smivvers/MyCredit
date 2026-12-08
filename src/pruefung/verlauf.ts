// Verlauf (E02-REQ-23, -24; INV-1): eigene Sammlung, in die nur angehängt wird. Es gibt bewusst
// keine Funktion zum Ändern oder Löschen einzelner Einträge. Spätere Stories ergänzen weitere Arten.
import type { Auskunft } from '../auskunftei/auskunftei';
import type { RegelId } from '../regelwerk/regelwerk';
import type { Antrag } from '../schema/antrag';
import type { Speicher } from '../storage/speicher';
import type { Entscheidung } from './entscheidung';
import type { Haushaltsrechnung } from './haushalt';

/** Protokoll einer automatischen Entscheidung. Enthält keinen Namen (A-36). */
export interface AutomatischeEntscheidung {
  art: 'AUTOMATISCHE_ENTSCHEIDUNG';
  antragsnummer: string;
  /** Zeitpunkt der Entscheidung nach RFC 3339 mit Zeitzone. */
  zeitpunkt: string;
  regelwerkVersion: number;
  entscheidung: Entscheidung;
  ausgeloesteRegeln: RegelId[];
  eingangswerte: {
    antragstag: string;
    geburtsdatum: string;
    wohnsitzland: string;
    einwilligungAuskunftei: boolean;
    haushalt: Antrag['haushalt'];
    kreditwunsch: Pick<Antrag['kreditwunsch'], 'kreditbetrag' | 'laufzeitMonate'>;
    auskunft: Auskunft | null;
  };
  kennzahlen: {
    alterJahre: number;
    score: number | null;
    /** null bei KO-Ablehnung: Dann wird nicht gerechnet. */
    haushaltsrechnung: Haushaltsrechnung | null;
  };
}

/** Höchstlänge des Standpunkts in Zeichen (A-18). */
export const STANDPUNKT_MAX = 1000;

/** Antrag des Kunden, eine Ablehnung von einer Person prüfen zu lassen (E03-REQ-22, -23; INV-7). */
export interface UeberpruefungBeantragt {
  art: 'UEBERPRUEFUNG_BEANTRAGT';
  antragsnummer: string;
  /** Zeitpunkt des Antrags auf Überprüfung nach RFC 3339 mit Zeitzone. */
  zeitpunkt: string;
  kennzeichnung: 'Überprüfung auf Kundenwunsch';
  /** Standpunkt des Kunden ohne Leerraum am Rand; leer, wenn er keinen angibt (A-18). */
  standpunkt: string;
}

/** Höchstlänge von Begründung, Rückfrage und Antwort in Zeichen. */
export const TEXT_MAX = 1000;

/**
 * Entscheidung eines Sachbearbeiters (E04-REQ-15; INV-2, INV-3). Sie trägt eine Kopie der Grundlagen
 * aus dem Protokoll der automatischen Prüfung, damit sie für sich allein prüfbar bleibt.
 */
export interface ManuelleEntscheidung
  extends Pick<AutomatischeEntscheidung, 'regelwerkVersion' | 'eingangswerte' | 'ausgeloesteRegeln' | 'kennzahlen'> {
  art: 'MANUELLE_ENTSCHEIDUNG';
  antragsnummer: string;
  /** Zeitpunkt der Entscheidung nach RFC 3339 mit Zeitzone. */
  zeitpunkt: string;
  entscheidung: Exclude<Entscheidung, 'MANUELLE_PRUEFUNG'>;
  /** Nur intern; der Kunde sieht sie nie (E04-REQ-20). */
  begruendung: string;
  sachbearbeiter: string;
}

/** Rückfrage des Sachbearbeiters an den Kunden (E04-REQ-31). */
export interface RueckfrageGestellt {
  art: 'RUECKFRAGE_GESTELLT';
  antragsnummer: string;
  zeitpunkt: string;
  frage: string;
}

/** Antwort des Kunden auf die Rückfrage (E04-REQ-31). */
export interface RueckfrageBeantwortet {
  art: 'RUECKFRAGE_BEANTWORTET';
  antragsnummer: string;
  zeitpunkt: string;
  antwort: string;
}

export type Verlaufseintrag =
  | AutomatischeEntscheidung
  | UeberpruefungBeantragt
  | ManuelleEntscheidung
  | RueckfrageGestellt
  | RueckfrageBeantwortet;

/** Name der Sammlung im Speicher. */
export const SAMMLUNG_VERLAUF = 'verlauf';

/** Alle Einträge in der Reihenfolge des Anhängens, auf Wunsch nur die eines Antrags. */
export function leseVerlauf(speicher: Speicher, antragsnummer?: string): Verlaufseintrag[] {
  const wert = speicher.lesen<unknown>(SAMMLUNG_VERLAUF);
  const eintraege = Array.isArray(wert) ? (wert as Verlaufseintrag[]) : [];
  return antragsnummer === undefined ? eintraege : eintraege.filter((e) => e?.antragsnummer === antragsnummer);
}

export function haengeAnVerlauf(speicher: Speicher, eintrag: Verlaufseintrag): void {
  speicher.schreiben<Verlaufseintrag[]>(SAMMLUNG_VERLAUF, [...leseVerlauf(speicher), eintrag]);
}
