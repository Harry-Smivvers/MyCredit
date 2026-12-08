// Bearbeitung durch eine Person (E04): Entscheidung mit Pflichtbegründung, Rückfrage und Antwort
// des Kunden. Jede Funktion prüft selbst, ob der Schritt zulässig ist; sonst wirft sie und schreibt
// nichts. Der Verlauf wird nur ergänzt (INV-1, INV-2, INV-3, INV-10).
import { zeitstempel } from '../antrag/antragsnummer';
import { leseAntraege } from '../antrag/formular';
import { konditionenAus, offeneRueckfrage } from '../mitteilung/mitteilung';
import { DATEI_REGELWERK } from '../regelwerk/regelwerk';
import type { Antrag, AntragStatus } from '../schema/antrag';
import type { Speicher } from '../storage/speicher';
import { wechsleStatus } from './statuswechsel';
import { TEXT_MAX, leseVerlauf, type ManuelleEntscheidung } from './verlauf';

/** Feste Kennung, weil die Demo keine Anmeldung hat (A-24). */
export const SACHBEARBEITER = 'Demo-Sachbearbeiter';

export const HINWEIS_BEGRUENDUNG = 'Bitte begründen Sie Ihre Entscheidung';
export const HINWEIS_RUECKFRAGE = 'Bitte schreiben Sie Ihre Rückfrage';
export const HINWEIS_ANTWORT = 'Bitte schreiben Sie eine Antwort';

/** Nur wenn ausschließlich diese Regeln ausgelöst sind, darf eine Person zusagen (A-22; INV-10). */
const ZUSAGE_MOEGLICH_BEI: readonly string[] = ['EN-02', 'EN-03', 'EN-04'];

export type Pruefprotokoll = Pick<
  ManuelleEntscheidung,
  'regelwerkVersion' | 'eingangswerte' | 'ausgeloesteRegeln' | 'kennzahlen'
>;

export interface BearbeitungOptionen {
  speicher: Speicher;
  /** Uhr für den Zeitpunkt; in Tests austauschbar. */
  jetzt?: () => Date;
}

const istObjekt = (wert: unknown): boolean => typeof wert === 'object' && wert !== null && !Array.isArray(wert);

/**
 * Grundlagen aus dem Protokoll der automatischen Prüfung. `undefined`, wenn es fehlt oder
 * unvollständig ist: Dann lässt sich keine belegte Entscheidung speichern (E04-REQ-15).
 */
export function pruefprotokoll(antragsnummer: string, verlauf: readonly unknown[]): Pruefprotokoll | undefined {
  const protokoll = (verlauf as readonly ({ art?: unknown; antragsnummer?: unknown } | null)[]).findLast(
    (e) => e?.antragsnummer === antragsnummer && e.art === 'AUTOMATISCHE_ENTSCHEIDUNG',
  ) as Partial<Pruefprotokoll> | undefined;
  if (!protokoll) return undefined;
  const { regelwerkVersion, eingangswerte, ausgeloesteRegeln, kennzahlen } = protokoll;
  if (!Number.isInteger(regelwerkVersion) || !istObjekt(eingangswerte) || !istObjekt(kennzahlen)) return undefined;
  if (!Array.isArray(ausgeloesteRegeln) || !ausgeloesteRegeln.every((r) => typeof r === 'string')) return undefined;
  return { regelwerkVersion, eingangswerte, ausgeloesteRegeln, kennzahlen } as Pruefprotokoll;
}

/** Ausgelöste Regeln, die eine Zusage ausschließen (E04-REQ-13, -14). */
export function sperrendeRegeln(protokoll: Pruefprotokoll): string[] {
  return protokoll.ausgeloesteRegeln.filter((r) => !ZUSAGE_MOEGLICH_BEI.includes(r));
}

/**
 * Im Zweifel gesperrt: ohne Regeln, mit einer anderen als EN-02 bis EN-04 oder ohne Werte, aus denen
 * sich die Konditionen der vorläufigen Zusage ergeben (E04-REQ-17).
 */
export function zusageMoeglich(protokoll: Pruefprotokoll): boolean {
  return (
    protokoll.ausgeloesteRegeln.length > 0 &&
    sperrendeRegeln(protokoll).length === 0 &&
    konditionenAus(protokoll, DATEI_REGELWERK.sollzins) !== null
  );
}

function antragImStatus(
  speicher: Speicher,
  antragsnummer: string,
  status: AntragStatus,
): { antraege: Antrag[]; antrag: Antrag } {
  const antraege = leseAntraege(speicher);
  const antrag = antraege.find((a) => a?.antragsnummer === antragsnummer);
  if (!antrag) throw new Error(`Unbekannte Antragsnummer "${antragsnummer}"`);
  if (antrag.status !== status) {
    throw new Error(`Antrag ${antragsnummer} hat den Status ${antrag.status}; erwartet ist ${status}`);
  }
  return { antraege, antrag };
}

/** Text ohne Leerraum am Rand; leer oder zu lang wird abgewiesen. */
function pflichttext(text: string, hinweis: string): string {
  const getrimmt = text.trim();
  if (getrimmt === '') throw new Error(hinweis);
  if (getrimmt.length > TEXT_MAX) throw new Error(`Text länger als ${TEXT_MAX} Zeichen`);
  return getrimmt;
}

/** Entscheidung eines Sachbearbeiters über einen Antrag in manueller Prüfung (E04-REQ-10 bis -16). */
export function entscheideManuell(
  antragsnummer: string,
  entscheidung: ManuelleEntscheidung['entscheidung'],
  begruendung: string,
  { speicher, jetzt = () => new Date() }: BearbeitungOptionen,
): void {
  const { antraege, antrag } = antragImStatus(speicher, antragsnummer, 'MANUELLE_PRUEFUNG');
  if (entscheidung !== 'ZUGESAGT' && entscheidung !== 'ABGELEHNT') {
    throw new Error(`Unbekannte Entscheidung "${String(entscheidung)}"`);
  }
  const text = pflichttext(begruendung, HINWEIS_BEGRUENDUNG);
  const protokoll = pruefprotokoll(antragsnummer, leseVerlauf(speicher));
  if (!protokoll) throw new Error(`Antrag ${antragsnummer}: Protokoll der automatischen Prüfung fehlt`);
  if (entscheidung === 'ZUGESAGT' && !zusageMoeglich(protokoll)) {
    throw new Error(`Antrag ${antragsnummer}: Zusage ausgeschlossen (${protokoll.ausgeloesteRegeln.join(', ')})`);
  }
  wechsleStatus(speicher, antraege, antrag, entscheidung, {
    art: 'MANUELLE_ENTSCHEIDUNG',
    antragsnummer,
    zeitpunkt: zeitstempel(jetzt()),
    entscheidung,
    begruendung: text,
    sachbearbeiter: SACHBEARBEITER,
    ...structuredClone(protokoll),
  });
}

/** Rückfrage an den Kunden; der Antrag wartet danach auf die Antwort (E04-REQ-25, -26). */
export function stelleRueckfrage(
  antragsnummer: string,
  frage: string,
  { speicher, jetzt = () => new Date() }: BearbeitungOptionen,
): void {
  const { antraege, antrag } = antragImStatus(speicher, antragsnummer, 'MANUELLE_PRUEFUNG');
  const text = pflichttext(frage, HINWEIS_RUECKFRAGE);
  wechsleStatus(speicher, antraege, antrag, 'RUECKFRAGE', {
    art: 'RUECKFRAGE_GESTELLT',
    antragsnummer,
    zeitpunkt: zeitstempel(jetzt()),
    frage: text,
  });
}

/** Antwort des Kunden; der Antrag kehrt in die Arbeitsliste zurück (E04-REQ-28, -29). */
export function beantworteRueckfrage(
  antragsnummer: string,
  antwort: string,
  { speicher, jetzt = () => new Date() }: BearbeitungOptionen,
): void {
  const { antraege, antrag } = antragImStatus(speicher, antragsnummer, 'RUECKFRAGE');
  if (offeneRueckfrage(antrag, leseVerlauf(speicher)) === undefined) {
    throw new Error(`Antrag ${antragsnummer}: keine offene Rückfrage`);
  }
  const text = pflichttext(antwort, HINWEIS_ANTWORT);
  wechsleStatus(speicher, antraege, antrag, 'MANUELLE_PRUEFUNG', {
    art: 'RUECKFRAGE_BEANTWORTET',
    antragsnummer,
    zeitpunkt: zeitstempel(jetzt()),
    antwort: text,
  });
}
