// Gemeinsame Typen und Schema-Prüfung für Kreditanträge.
// Quelle der Wahrheit ist specs/schema/antrag.schema.json; dieser Typ bildet es nach.
import Ajv2020, { type ErrorObject } from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import antragSchema from '../../specs/schema/antrag.schema.json' with { type: 'json' };
import laenderSchema from '../../specs/schema/laender.json' with { type: 'json' };

export { SCHEMA_VERSION } from './version';

export type AntragStatus = 'ERFASST' | 'MANUELLE_PRUEFUNG' | 'RUECKFRAGE' | 'ZUGESAGT' | 'ABGELEHNT';

export type Beschaeftigungsart =
  | 'ANGESTELLT_UNBEFRISTET'
  | 'ANGESTELLT_BEFRISTET'
  | 'BEAMTET'
  | 'SELBSTSTAENDIG'
  | 'RENTE'
  | 'AUSBILDUNG'
  | 'OHNE_BESCHAEFTIGUNG';

export type Verwendungszweck =
  | 'FAHRZEUG'
  | 'MOEBEL'
  | 'MODERNISIERUNG'
  | 'ELEKTRONIK'
  | 'REISE'
  | 'BILDUNG'
  | 'UMSCHULDUNG'
  | 'FREIE_VERWENDUNG';

/** Ländercode nach ISO 3166-1 alpha-2, z. B. "DE" oder "AT". */
export type Laendercode = string;

export interface Antrag {
  antragsnummer: string;
  /** Zeitstempel des Einreichens nach RFC 3339 mit Zeitzone (Antragstag). */
  eingereichtAm: string;
  status: AntragStatus;
  antragsteller: {
    vorname: string;
    nachname: string;
    /** Kalenderdatum JJJJ-MM-TT. */
    geburtsdatum: string;
    wohnsitzland: Laendercode;
    beschaeftigungsart: Beschaeftigungsart;
  };
  /** Alle Beträge sind Monatsbeträge in Euro. */
  haushalt: {
    nettoeinkommen: number;
    wohnkosten: number;
    sonstigeAusgaben: number;
    kreditraten: number;
    personenImHaushalt: number;
  };
  kreditwunsch: {
    kreditbetrag: number;
    laufzeitMonate: number;
    verwendungszweck: Verwendungszweck;
  };
  einwilligungen: {
    datenverarbeitung: true;
    auskunftei: boolean;
  };
}

/** Code mit Klartext, z. B. für Drop-Downs. */
export interface Auswahl<C extends string = string> {
  code: C;
  titel: string;
}

interface ConstEintrag {
  const: string;
  title: string;
}

function auswahlListe<C extends string>(eintraege: readonly ConstEintrag[]): Auswahl<C>[] {
  return eintraege.map((e) => ({ code: e.const as C, titel: e.title }));
}

const props = antragSchema.properties;

export const VERWENDUNGSZWECKE = auswahlListe<Verwendungszweck>(
  props.kreditwunsch.properties.verwendungszweck.oneOf,
);
export const BESCHAEFTIGUNGSARTEN = auswahlListe<Beschaeftigungsart>(
  props.antragsteller.properties.beschaeftigungsart.oneOf,
);
export const ANTRAG_STATUS = auswahlListe<AntragStatus>(props.status.oneOf);
/** Alle Länder, alphabetisch nach deutschem Namen sortiert. */
export const LAENDER = auswahlListe<Laendercode>(laenderSchema.oneOf);

const ajv = new Ajv2020({ allErrors: true, strict: true });
ajv.addKeyword('x-schemaVersion');
addFormats(ajv, ['date', 'date-time']);
ajv.addSchema(laenderSchema);
const validate = ajv.compile<Antrag>(antragSchema);

export type AntragPruefung =
  | { gueltig: true; antrag: Antrag }
  | { gueltig: false; fehler: ErrorObject[] };

/** Prüft beliebige Daten gegen specs/schema/antrag.schema.json. */
export function validateAntrag(daten: unknown): AntragPruefung {
  if (validate(daten)) {
    return { gueltig: true, antrag: daten };
  }
  return { gueltig: false, fehler: [...(validate.errors ?? [])] };
}
