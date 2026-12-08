// Prüfung der Formulareingaben (E01-REQ-04 … -09, -11). Reine Funktion ohne DOM:
// Formularwerte (Strings, Haken) → Hinweis je Feld oder Antrag-Daten.
// Die Hinweistexte stehen wörtlich in specs/features/01-antrag-erfassen.feature.
import {
  BESCHAEFTIGUNGSARTEN,
  LAENDER,
  VERWENDUNGSZWECKE,
  type Antrag,
  type Beschaeftigungsart,
  type Verwendungszweck,
} from '../schema/antrag';

export const HINWEIS_PFLICHT = 'Bitte ausfüllen';
export const HINWEIS_NEGATIV = 'Der Betrag darf nicht negativ sein';
export const HINWEIS_DATENVERARBEITUNG =
  'Ohne Zustimmung zur Datenverarbeitung können wir Ihren Antrag nicht bearbeiten';
export const HINWEIS_AUSKUNFTEI = 'Ohne Auskunftei-Abfrage können wir Ihren Antrag nicht positiv entscheiden';
export const HINWEIS_KREDITBETRAG = 'Bitte einen Betrag zwischen 1.000 € und 50.000 € eingeben';
export const HINWEIS_LAUFZEIT = 'Bitte eine Laufzeit zwischen 12 und 84 Monaten eingeben';
export const HINWEIS_PERSONEN = 'Bitte eine ganze Zahl zwischen 1 und 20 eingeben';
export const HINWEIS_ZAHL = 'Bitte eine Zahl eingeben, z. B. 1.250,50';
export const HINWEIS_DATUM = 'Bitte ein gültiges Datum eingeben';
export const HINWEIS_AUSWAHL = 'Bitte einen Eintrag aus der Liste wählen';
export const HINWEIS_LAENGE = 'Bitte höchstens 100 Zeichen eingeben';

/** Produktrahmen laut Antrag-Schema v1 (ANNAHME in der Feature-Datei). */
export const KREDITBETRAG = { min: 1000, max: 50000 } as const;
export const LAUFZEIT = { min: 12, max: 84 } as const;
export const PERSONEN = { min: 1, max: 20 } as const;

/** Rohwerte des Formulars, genau wie sie in den Eingaben stehen. */
export interface Formularwerte {
  vorname: string;
  nachname: string;
  geburtsdatum: string;
  wohnsitzland: string;
  beschaeftigungsart: string;
  nettoeinkommen: string;
  wohnkosten: string;
  sonstigeAusgaben: string;
  kreditraten: string;
  personenImHaushalt: string;
  kreditbetrag: string;
  laufzeitMonate: string;
  verwendungszweck: string;
  datenverarbeitung: boolean;
  auskunftei: boolean;
}

export type Feld = keyof Formularwerte;
export type Textfeld = Exclude<Feld, 'datenverarbeitung' | 'auskunftei'>;

/** Antrag ohne die Angaben, die erst beim Speichern entstehen. */
export type AntragDaten = Omit<Antrag, 'antragsnummer' | 'eingereichtAm' | 'status'>;

export type Pruefergebnis = { fehler: Partial<Record<Feld, string>> } | { daten: AntragDaten };

/** Beschriftung je Feld; gleich den Feldnamen in der Feature-Datei. */
export const FELD_TITEL: Record<Feld, string> = {
  kreditbetrag: 'Kreditbetrag',
  laufzeitMonate: 'Laufzeit',
  verwendungszweck: 'Verwendungszweck',
  vorname: 'Vorname',
  nachname: 'Nachname',
  geburtsdatum: 'Geburtsdatum',
  wohnsitzland: 'Wohnsitzland',
  beschaeftigungsart: 'Beschäftigungsart',
  nettoeinkommen: 'Nettoeinkommen',
  wohnkosten: 'Wohnkosten',
  sonstigeAusgaben: 'Sonstige feste Ausgaben',
  kreditraten: 'Bestehende Kreditraten',
  personenImHaushalt: 'Personen im Haushalt',
  datenverarbeitung: 'Zustimmung zur Datenverarbeitung',
  auskunftei: 'Einwilligung zur Auskunftei-Abfrage',
};

/** Leere Formularwerte (Wohnsitzland Deutschland vorausgewählt). */
export function leereWerte(): Formularwerte {
  return {
    vorname: '',
    nachname: '',
    geburtsdatum: '',
    wohnsitzland: 'DE',
    beschaeftigungsart: '',
    nettoeinkommen: '',
    wohnkosten: '',
    sonstigeAusgaben: '',
    kreditraten: '',
    personenImHaushalt: '',
    kreditbetrag: '',
    laufzeitMonate: '',
    verwendungszweck: '',
    datenverarbeitung: false,
    auskunftei: false,
  };
}

/**
 * Liest eine Zahl in deutscher Schreibweise: „1.250,50“, „1250,5“, „1250“, „-1“, „10.000 €“.
 * Punkte gelten nur als Tausendertrenner in Dreiergruppen, das Komma als Dezimaltrenner.
 * „12.5“ oder „3.20“ (Tippfehler für 3.200?) ergeben `undefined`, ebenso alles, was keine Zahl ist.
 */
export function leseZahl(roh: string): number | undefined {
  let text = roh.replace(/[\s €]/g, '').replace(/^−/, '-');
  if (text === '') return undefined;
  if (!/^-?(\d+|\d{1,3}(\.\d{3})+)(,\d+)?$/.test(text)) return undefined;
  text = text.replace(/\./g, '').replace(',', '.');
  const zahl = Number(text);
  return Number.isFinite(zahl) ? zahl : undefined;
}

function istKalenderdatum(text: string): boolean {
  const treffer = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!treffer) return false;
  const [jahr, monat, tag] = [Number(treffer[1]), Number(treffer[2]), Number(treffer[3])];
  const datum = new Date(Date.UTC(jahr, monat - 1, tag));
  return datum.getUTCFullYear() === jahr && datum.getUTCMonth() === monat - 1 && datum.getUTCDate() === tag;
}

const LAENDERCODES = new Set(LAENDER.map((l) => l.code));
const BESCHAEFTIGUNGSCODES = new Set<string>(BESCHAEFTIGUNGSARTEN.map((b) => b.code));
const ZWECKCODES = new Set<string>(VERWENDUNGSZWECKE.map((v) => v.code));

/** Prüft die Formularwerte. Ohne Fehler entstehen die Antrag-Daten für Schema v1. */
export function pruefeEingaben(werte: Formularwerte): Pruefergebnis {
  const fehler: Partial<Record<Feld, string>> = {};

  const text = (feld: 'vorname' | 'nachname'): string => {
    const wert = werte[feld].trim();
    if (wert === '') fehler[feld] = HINWEIS_PFLICHT;
    else if (wert.length > 100) fehler[feld] = HINWEIS_LAENGE;
    return wert;
  };

  const auswahl = (feld: 'wohnsitzland' | 'beschaeftigungsart' | 'verwendungszweck', codes: Set<string>): string => {
    const wert = werte[feld].trim();
    if (wert === '') fehler[feld] = HINWEIS_PFLICHT;
    else if (!codes.has(wert)) fehler[feld] = HINWEIS_AUSWAHL;
    return wert;
  };

  const betrag = (feld: 'nettoeinkommen' | 'wohnkosten' | 'sonstigeAusgaben' | 'kreditraten'): number => {
    if (werte[feld].trim() === '') {
      fehler[feld] = HINWEIS_PFLICHT;
      return 0;
    }
    const zahl = leseZahl(werte[feld]);
    if (zahl === undefined) fehler[feld] = HINWEIS_ZAHL;
    else if (zahl < 0) fehler[feld] = HINWEIS_NEGATIV;
    return zahl ?? 0;
  };

  const imRahmen = (
    feld: 'kreditbetrag' | 'laufzeitMonate' | 'personenImHaushalt',
    rahmen: { min: number; max: number },
    hinweis: string,
    ganzzahl: boolean,
  ): number => {
    if (werte[feld].trim() === '') {
      fehler[feld] = HINWEIS_PFLICHT;
      return 0;
    }
    const zahl = leseZahl(werte[feld]);
    if (zahl === undefined || zahl < rahmen.min || zahl > rahmen.max || (ganzzahl && !Number.isInteger(zahl))) {
      fehler[feld] = hinweis;
    }
    return zahl ?? 0;
  };

  const kreditbetrag = imRahmen('kreditbetrag', KREDITBETRAG, HINWEIS_KREDITBETRAG, false);
  const laufzeitMonate = imRahmen('laufzeitMonate', LAUFZEIT, HINWEIS_LAUFZEIT, true);
  const verwendungszweck = auswahl('verwendungszweck', ZWECKCODES);
  const vorname = text('vorname');
  const nachname = text('nachname');
  const geburtsdatum = werte.geburtsdatum.trim();
  if (geburtsdatum === '') fehler.geburtsdatum = HINWEIS_PFLICHT;
  else if (!istKalenderdatum(geburtsdatum)) fehler.geburtsdatum = HINWEIS_DATUM;
  const wohnsitzland = auswahl('wohnsitzland', LAENDERCODES);
  const beschaeftigungsart = auswahl('beschaeftigungsart', BESCHAEFTIGUNGSCODES);
  const nettoeinkommen = betrag('nettoeinkommen');
  const wohnkosten = betrag('wohnkosten');
  const sonstigeAusgaben = betrag('sonstigeAusgaben');
  const kreditraten = betrag('kreditraten');
  const personenImHaushalt = imRahmen('personenImHaushalt', PERSONEN, HINWEIS_PERSONEN, true);
  if (!werte.datenverarbeitung) fehler.datenverarbeitung = HINWEIS_DATENVERARBEITUNG;

  if (Object.keys(fehler).length > 0) return { fehler };

  return {
    daten: {
      antragsteller: {
        vorname,
        nachname,
        geburtsdatum,
        wohnsitzland,
        beschaeftigungsart: beschaeftigungsart as Beschaeftigungsart,
      },
      haushalt: { nettoeinkommen, wohnkosten, sonstigeAusgaben, kreditraten, personenImHaushalt },
      kreditwunsch: {
        kreditbetrag,
        laufzeitMonate,
        verwendungszweck: verwendungszweck as Verwendungszweck,
      },
      einwilligungen: { datenverarbeitung: true, auskunftei: werte.auskunftei },
    },
  };
}
