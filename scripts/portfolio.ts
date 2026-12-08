// Lauf über das Referenzportfolio (E02-REQ-26, -27; OKR-3, OKR-4). Jeder Fall wird in einem eigenen
// flüchtigen Speicher eingereicht und geprüft, Uhr = Stichtag, Auskunft = die des Falls (A-43).
// Die Erwartungen stehen in specs/referenzportfolio/ und sind von Hand aus 02 bis 04 hergeleitet;
// sie werden nie aus Ausgaben dieses Laufs übernommen.
import { zeitstempel } from '../src/antrag/antragsnummer';
import { einreichen, leseAntraege } from '../src/antrag/formular';
import type { AntragDaten } from '../src/antrag/pruefe-eingaben';
import type { Auskunft } from '../src/auskunftei/auskunftei';
import type { Entscheidung } from '../src/pruefung/entscheidung';
import { fuehreUnderwritingDurch } from '../src/pruefung/underwriting';
import { leseVerlauf, type AutomatischeEntscheidung } from '../src/pruefung/verlauf';
import { DATEI_REGELWERK, type RegelId } from '../src/regelwerk/regelwerk';
import { MemoryStorage, createSpeicher } from '../src/storage/speicher';

/** Zielwerte; darunter ist der Lauf rot (A-47). */
export const ZIEL_OKR3_PROZENT = 90;
export const ZIEL_OKR4_PROZENT = 100;

export interface Referenzfall {
  id: string;
  gruppe: string;
  beschreibung: string;
  daten: AntragDaten;
  auskunft: Auskunft;
  erwartet: { entscheidung: Entscheidung; regeln: RegelId[] };
  herleitung: string;
}

export interface Referenzportfolio {
  version: number;
  stichtag: string;
  faelle: Referenzfall[];
}

export interface Fallergebnis {
  fall: Referenzfall;
  /** null, wenn der Fall abgewiesen wurde oder nicht genau ein Protokoll entstand. */
  entscheidung: Entscheidung | null;
  regeln: RegelId[];
  /** Leer, wenn der Fall für OKR-4 zählt. */
  abweichungen: string[];
}

export interface Bericht {
  faelle: Fallergebnis[];
  /** Ohne Sachbearbeiter entschieden: ZUGESAGT oder ABGELEHNT. */
  automatisch: number;
  getroffen: number;
  okr3Prozent: number;
  okr4Prozent: number;
  nachEntscheidung: Record<Entscheidung, number>;
  nachRegel: Record<RegelId, number>;
  fehlendeRegeln: RegelId[];
  /** Gründe für einen roten Lauf; leer heißt grün. */
  fehler: string[];
}

export interface Laufoptionen {
  /** Prüfablauf; nur in Tests ausgetauscht. */
  pruefe?: typeof fuehreUnderwritingDurch;
}

const gleich = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const alsMenge = (regeln: readonly string[]): string[] => [...regeln].sort();
const liste = (regeln: readonly string[]): string => `[${regeln.join(', ')}]`;

export const prozent = (wert: number): string => `${wert.toFixed(1).replace('.', ',')} %`;

/** Angaben nach INV-1, die im Protokoll fehlen oder nicht zum eingereichten Fall passen. */
function protokollMaengel(eintrag: AutomatischeEntscheidung, fall: Referenzfall, stichtag: string): string[] {
  const { antragsteller, haushalt, kreditwunsch, einwilligungen } = fall.daten;
  const { eingangswerte: e, kennzahlen: k } = eintrag;
  const auskunft = einwilligungen.auskunftei ? fall.auskunft : null;
  const ko = eintrag.ausgeloesteRegeln?.some((r) => r.startsWith('KO-'));
  const maengel: string[] = [];
  if (eintrag.regelwerkVersion !== DATEI_REGELWERK.version) maengel.push('Regelwerk-Version');
  if (
    !e ||
    // Datum des Stichtags in derselben Zeitzonen-Rechnung wie beim Einreichen.
    e.antragstag !== zeitstempel(new Date(stichtag)).slice(0, 10) ||
    e.geburtsdatum !== antragsteller.geburtsdatum ||
    e.wohnsitzland !== antragsteller.wohnsitzland ||
    e.einwilligungAuskunftei !== einwilligungen.auskunftei ||
    !gleich(e.haushalt, haushalt) ||
    !gleich(e.kreditwunsch, { kreditbetrag: kreditwunsch.kreditbetrag, laufzeitMonate: kreditwunsch.laufzeitMonate }) ||
    !gleich(e.auskunft, auskunft)
  ) {
    maengel.push('Eingangswerte');
  }
  if (
    !k ||
    !Number.isInteger(k.alterJahre) ||
    k.score !== (auskunft?.score ?? null) ||
    // Gerechnet wird genau dann, wenn kein KO-Kriterium greift.
    (ko ? k.haushaltsrechnung !== null : !k.haushaltsrechnung)
  ) {
    maengel.push('Kennzahlen');
  }
  if (!eintrag.ausgeloesteRegeln?.length) maengel.push('ausgelöste Regeln');
  if (Date.parse(eintrag.zeitpunkt) !== Date.parse(stichtag)) maengel.push('Zeitpunkt');
  return maengel;
}

function laufeFall(fall: Referenzfall, stichtag: string, pruefe: typeof fuehreUnderwritingDurch): Fallergebnis {
  const abgewiesen = (grund: string): Fallergebnis => ({
    fall,
    entscheidung: null,
    regeln: [],
    abweichungen: [grund],
  });
  const speicher = createSpeicher(new MemoryStorage());
  const jetzt = (): Date => new Date(stichtag);
  try {
    const eingereicht = einreichen(fall.daten, speicher, jetzt());
    if (!eingereicht.gespeichert) return abgewiesen(`abgewiesen: ${eingereicht.grund}`);
    const { antragsnummer } = eingereicht.antrag;
    const auskunftei = { abfragen: (): Auskunft => structuredClone(fall.auskunft) };
    pruefe(antragsnummer, { speicher, auskunftei, jetzt });

    const eintraege = leseVerlauf(speicher, antragsnummer) as AutomatischeEntscheidung[];
    const [eintrag] = eintraege;
    if (!eintrag || eintraege.length !== 1) {
      return abgewiesen(`${eintraege.length} Protokolle statt genau eines`);
    }
    const abweichungen: string[] = [];
    if (eintrag.entscheidung !== fall.erwartet.entscheidung) {
      abweichungen.push(`Entscheidung ${eintrag.entscheidung} statt ${fall.erwartet.entscheidung}`);
    }
    if (!gleich(alsMenge(eintrag.ausgeloesteRegeln), alsMenge(fall.erwartet.regeln))) {
      abweichungen.push(`Regeln ${liste(eintrag.ausgeloesteRegeln)} statt ${liste(fall.erwartet.regeln)}`);
    }
    const status = leseAntraege(speicher)[0]?.status;
    if (status !== eintrag.entscheidung) abweichungen.push(`Status ${status} passt nicht zur Entscheidung`);
    const maengel = protokollMaengel(eintrag, fall, stichtag);
    if (maengel.length > 0) abweichungen.push(`Protokoll unvollständig: ${maengel.join(', ')}`);

    return { fall, entscheidung: eintrag.entscheidung, regeln: eintrag.ausgeloesteRegeln, abweichungen };
  } catch (ursache) {
    return abgewiesen(`Prüfung abgebrochen: ${ursache instanceof Error ? ursache.message : String(ursache)}`);
  }
}

export function laufePortfolio(
  portfolio: Referenzportfolio,
  { pruefe = fuehreUnderwritingDurch }: Laufoptionen = {},
): Bericht {
  const faelle = portfolio.faelle.map((fall) => laufeFall(fall, portfolio.stichtag, pruefe));
  const anzahl = faelle.length;
  const nachEntscheidung: Bericht['nachEntscheidung'] = { ZUGESAGT: 0, ABGELEHNT: 0, MANUELLE_PRUEFUNG: 0 };
  const regelIds = Object.keys(DATEI_REGELWERK.regeln) as RegelId[];
  const nachRegel = Object.fromEntries(regelIds.map((r) => [r, 0])) as Bericht['nachRegel'];
  for (const { entscheidung, regeln } of faelle) {
    if (entscheidung) nachEntscheidung[entscheidung]++;
    for (const regel of regeln) nachRegel[regel]++;
  }
  const automatisch = nachEntscheidung.ZUGESAGT + nachEntscheidung.ABGELEHNT;
  const getroffen = faelle.filter((f) => f.abweichungen.length === 0).length;
  const anteil = (teil: number): number => (anzahl === 0 ? 0 : (teil * 100) / anzahl);
  const okr3Prozent = anteil(automatisch);
  const okr4Prozent = anteil(getroffen);
  const fehlendeRegeln = regelIds.filter((r) => nachRegel[r] === 0);

  const fehler: string[] = [];
  if (okr3Prozent < ZIEL_OKR3_PROZENT) {
    fehler.push(`OKR-3 ${prozent(okr3Prozent)} liegt unter ${ZIEL_OKR3_PROZENT} %`);
  }
  if (okr4Prozent < ZIEL_OKR4_PROZENT) {
    const falsch = faelle.filter((f) => f.abweichungen.length > 0).map((f) => f.fall.id);
    fehler.push(
      `OKR-4 ${prozent(okr4Prozent)} liegt unter ${ZIEL_OKR4_PROZENT} %; abweichend: ${falsch.join(', ') || 'keine Fälle vorhanden'}`,
    );
  }
  if (fehlendeRegeln.length > 0) fehler.push(`Regel(n) nie ausgelöst: ${fehlendeRegeln.join(', ')}`);

  return {
    faelle,
    automatisch,
    getroffen,
    okr3Prozent,
    okr4Prozent,
    nachEntscheidung,
    nachRegel,
    fehlendeRegeln,
    fehler,
  };
}
