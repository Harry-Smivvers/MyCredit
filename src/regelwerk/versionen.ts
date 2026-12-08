// Regelwerk-Versionen zur Laufzeit (E02-REQ-25, -29, -30, -31; INV-1, INV-12; A-50 bis A-52).
// Gespeichert werden je Version nur die Nummer und die sieben änderbaren Zahlen; das vollständige
// Regelwerk entsteht aus der Datei plus diesen Werten. Es gibt bewusst keine Funktion zum Ändern,
// Löschen oder Auswählen einer Version: Aktiv ist immer die höchste gültige.
import { SCORE_RAHMEN } from '../auskunftei/auskunftei';
import type { Speicher } from '../storage/speicher';
import { DATEI_REGELWERK, friereTiefEin, type Regelwerk } from './regelwerk';

/** Die änderbaren Werte (A-50). */
export interface Regelwerte {
  scoreZusageAb: number;
  scorePruefungAb: number;
  quoteZusageBisProzent: number;
  quotePruefungBisProzent: number;
  pruefzinsProzent: number;
  pauschaleGrundbetrag: number;
  pauschaleJeWeiterePerson: number;
}

export type Wertname = keyof Regelwerte;

export interface Wertfeld {
  readonly name: Wertname;
  readonly titel: string;
  readonly min: number;
  readonly max: number;
  /** Höchstzahl der Nachkommastellen. */
  readonly nachkommastellen: 0 | 2;
}

// Unter der untersten Stufe der Zinsstaffel hätte eine Zusage keinen Sollzins (A-51).
const SCORE_UNTERSTE_ZINSSTUFE = Math.min(...DATEI_REGELWERK.sollzins.map((s) => s.scoreAb));

const score = (name: Wertname, titel: string, min: number): Wertfeld => ({
  name,
  titel,
  min,
  max: SCORE_RAHMEN.max,
  nachkommastellen: 0,
});
// Nur ganze Prozent, damit der Quotenvergleich in ganzen Cent exakt bleibt (A-40, A-51).
const quote = (name: Wertname, titel: string): Wertfeld => ({ name, titel, min: 1, max: 100, nachkommastellen: 0 });
const betrag = (name: Wertname, titel: string, max: number): Wertfeld => ({
  name,
  titel,
  min: 0,
  max,
  nachkommastellen: 2,
});

/** Rahmen je Wert (A-51), in der Reihenfolge des Bedienfelds. */
export const WERTFELDER: readonly Wertfeld[] = friereTiefEin<Wertfeld[]>([
  score('scoreZusageAb', 'Zusage ab Score', SCORE_RAHMEN.min),
  score('scorePruefungAb', 'Manuelle Prüfung ab Score', SCORE_UNTERSTE_ZINSSTUFE),
  quote('quoteZusageBisProzent', 'Zusage bis Belastungsquote (%)'),
  quote('quotePruefungBisProzent', 'Manuelle Prüfung bis Belastungsquote (%)'),
  betrag('pruefzinsProzent', 'Prüfzins (% p. a.)', 100),
  betrag('pauschaleGrundbetrag', 'Pauschale Grundbetrag (€)', 100_000),
  betrag('pauschaleJeWeiterePerson', 'Pauschale je weitere Person (€)', 100_000),
]);

/** Paare [untere, obere] Schwelle; die untere muss kleiner sein (E02-REQ-31). */
const SCHWELLENPAARE: readonly (readonly [Wertname, Wertname])[] = [
  ['scorePruefungAb', 'scoreZusageAb'],
  ['quoteZusageBisProzent', 'quotePruefungBisProzent'],
];

/** Hinweistext je beanstandetem Wert; leer heißt: alle Werte sind gültig. */
export type Beanstandungen = Partial<Record<Wertname, string>>;

const alsZahl = (wert: number): string => wert.toLocaleString('de-DE');

function imRahmen(wert: unknown, { min, max, nachkommastellen }: Wertfeld): boolean {
  if (typeof wert !== 'number' || !(wert >= min && wert <= max)) return false;
  const faktor = 10 ** nachkommastellen;
  return Math.round(wert * faktor) / faktor === wert;
}

/** Prüft Eingaben und gespeicherte Einträge gleich: Rahmen je Wert (A-51), dann die Paare. */
export function pruefeWerte(werte: Partial<Record<Wertname, unknown>>): Beanstandungen {
  const beanstandungen: Beanstandungen = {};
  for (const feld of WERTFELDER) {
    if (imRahmen(werte[feld.name], feld)) continue;
    const rahmen = `von ${alsZahl(feld.min)} bis ${alsZahl(feld.max)}`;
    beanstandungen[feld.name] =
      feld.nachkommastellen === 0
        ? `Bitte eine ganze Zahl ${rahmen} eingeben.`
        : `Bitte eine Zahl ${rahmen} mit höchstens zwei Nachkommastellen eingeben.`;
  }
  const titel = (name: Wertname): string => WERTFELDER.find((f) => f.name === name)!.titel;
  for (const [unten, oben] of SCHWELLENPAARE) {
    if (beanstandungen[unten] || beanstandungen[oben]) continue;
    if ((werte[unten] as number) < (werte[oben] as number)) continue;
    const text = `„${titel(unten)}“ muss kleiner sein als „${titel(oben)}“.`;
    beanstandungen[unten] = text;
    beanstandungen[oben] = text;
  }
  return beanstandungen;
}

const istGueltig = (werte: Partial<Record<Wertname, unknown>>): boolean => Object.keys(pruefeWerte(werte)).length === 0;

/** Die änderbaren Werte eines Regelwerks. */
export function werteVon({ entscheidung, haushalt, pruefzinsProzent }: Regelwerk): Regelwerte {
  return {
    scoreZusageAb: entscheidung.scoreZusageAb,
    scorePruefungAb: entscheidung.scorePruefungAb,
    quoteZusageBisProzent: entscheidung.quoteZusageBisProzent,
    quotePruefungBisProzent: entscheidung.quotePruefungBisProzent,
    pruefzinsProzent,
    pauschaleGrundbetrag: haushalt.pauschaleGrundbetrag,
    pauschaleJeWeiterePerson: haushalt.pauschaleJeWeiterePerson,
  };
}

/** Datei plus Werte; alles Übrige (Listen, Zinsstaffel, Grundtexte) folgt der Datei. */
function baueRegelwerk(version: number, w: Regelwerte): Regelwerk {
  return friereTiefEin<Regelwerk>({
    ...structuredClone(DATEI_REGELWERK),
    version,
    haushalt: {
      pauschaleGrundbetrag: w.pauschaleGrundbetrag,
      pauschaleJeWeiterePerson: w.pauschaleJeWeiterePerson,
    },
    pruefzinsProzent: w.pruefzinsProzent,
    entscheidung: {
      quoteZusageBisProzent: w.quoteZusageBisProzent,
      quotePruefungBisProzent: w.quotePruefungBisProzent,
      scoreZusageAb: w.scoreZusageAb,
      scorePruefungAb: w.scorePruefungAb,
    },
  });
}

/** Name der Sammlung im Speicher. */
export const SAMMLUNG_REGELWERK = 'regelwerk';

/** Ein gespeicherter Eintrag. */
export interface GespeicherteVersion {
  version: number;
  werte: Regelwerte;
}

/** Alle gespeicherten Einträge, ungeprüft; ist die Sammlung keine Liste, gibt es keine. */
function leseEintraege(speicher: Speicher): unknown[] {
  const wert = speicher.lesen<unknown>(SAMMLUNG_REGELWERK);
  return Array.isArray(wert) ? wert : [];
}

function nummerVon(eintrag: unknown): number | undefined {
  const version = (eintrag as Partial<GespeicherteVersion> | null | undefined)?.version;
  return Number.isSafeInteger(version) ? version : undefined;
}

function istGueltigerEintrag(eintrag: unknown): eintrag is GespeicherteVersion {
  const version = nummerVon(eintrag);
  if (version === undefined || version <= DATEI_REGELWERK.version) return false;
  const { werte } = eintrag as { werte?: unknown };
  return typeof werte === 'object' && werte !== null && istGueltig(werte);
}

/** Das Regelwerk mit dieser Nummer; null, wenn es sie nicht (mehr) gibt. */
export function regelwerkZurVersion(speicher: Speicher, version: number): Regelwerk | null {
  if (version === DATEI_REGELWERK.version) return DATEI_REGELWERK;
  const eintrag = leseEintraege(speicher).filter(istGueltigerEintrag).find((e) => e.version === version);
  return eintrag ? baueRegelwerk(eintrag.version, eintrag.werte) : null;
}

/** Das Regelwerk, nach dem neue Prüfungen entscheiden: die höchste gültige Version, sonst die Datei. */
export function aktivesRegelwerk(speicher: Speicher): Regelwerk {
  let aktiv: GespeicherteVersion | undefined;
  for (const eintrag of leseEintraege(speicher)) {
    if (istGueltigerEintrag(eintrag) && (!aktiv || eintrag.version > aktiv.version)) aktiv = eintrag;
  }
  return aktiv ? baueRegelwerk(aktiv.version, aktiv.werte) : DATEI_REGELWERK;
}

/**
 * Legt eine neue Version an und gibt sie zurück; ohne geänderten Wert entsteht keine (`null`, A-52).
 * Ohne `version` gilt die nächste freie Nummer, auch hinter ungültigen Einträgen.
 * Wirft bei ungültigen Werten und bei einer Nummer, die nicht über allen vergebenen liegt (E02-REQ-25);
 * der Speicher bleibt dann gleich.
 */
export function legeVersionAn(speicher: Speicher, werte: Regelwerte, version?: number): Regelwerk | null {
  const eintraege = leseEintraege(speicher);
  const vergeben = [DATEI_REGELWERK.version, ...eintraege.map(nummerVon).filter((n) => n !== undefined)];
  const nummer = version ?? Math.max(...vergeben) + 1;
  if (!Number.isSafeInteger(nummer) || nummer <= Math.max(...vergeben)) {
    throw new Error(`Regelwerk-Version ${nummer} ist vergeben oder ungültig`);
  }
  if (!istGueltig(werte)) throw new Error('Ungültige Regelwerk-Werte');

  const bisher = werteVon(aktivesRegelwerk(speicher));
  if (WERTFELDER.every(({ name }) => bisher[name] === werte[name])) return null;

  const neu = baueRegelwerk(nummer, werte);
  // Vorhandene Einträge bleiben unverändert stehen; es wird nur angehängt.
  speicher.schreiben<unknown[]>(SAMMLUNG_REGELWERK, [...eintraege, { version: nummer, werte: werteVon(neu) }]);
  return neu;
}
