// Mitteilung an den Kunden (E03-REQ-01 bis -10 und -14 bis -19; INV-4, INV-5, INV-6, INV-11). Reine
// Ableitung aus Antrag, Verlauf und Regelwerk; gespeichert wird nichts. Das Ergebnis enthält keine
// Regel-ID. Gespeicherte Daten gelten als ungeprüft: Kaputte Einträge führen nicht zum Absturz.
import antragSchema from '../../specs/schema/antrag.schema.json' with { type: 'json' };
import { istGueltigerScore } from '../auskunftei/auskunftei';
import { ermittleKonditionen, type Konditionen } from '../konditionen/konditionen';
import { DATEI_REGELWERK, type RegelId, type Regelwerk } from '../regelwerk/regelwerk';
import { ANTRAG_STATUS, type Antrag, type AntragStatus } from '../schema/antrag';

export type Mitteilungsart = 'VORLAEUFIGE_ZUSAGE' | 'ABLEHNUNG' | 'MANUELLE_PRUEFUNG' | 'RUECKFRAGE' | 'EINGANG';

export const TITEL: Readonly<Record<Mitteilungsart, string>> = {
  VORLAEUFIGE_ZUSAGE: 'Ihr Kredit wurde vorläufig zugesagt',
  ABLEHNUNG: 'Ihr Antrag wurde leider abgelehnt',
  MANUELLE_PRUEFUNG: 'Ihr Antrag wird von einer Mitarbeiterin oder einem Mitarbeiter geprüft',
  RUECKFRAGE: 'Wir haben eine Rückfrage zu Ihrem Antrag',
  EINGANG: 'Vielen Dank, Ihr Antrag ist eingegangen',
};

/** Titel der Ablehnung durch einen Sachbearbeiter (E04-REQ-18). */
export const TITEL_ABLEHNUNG_NACH_PRUEFUNG = 'Ihr Antrag wurde nach persönlicher Prüfung leider abgelehnt';

export interface Mitteilung {
  art: Mitteilungsart;
  titel: string;
  antragsnummer: string;
  /** Nur ohne bekanntes Ergebnis (Art EINGANG), sonst sagt es der Titel (A-45). */
  status: { code: AntragStatus; titel: string } | null;
  /** Grundtexte aller ausgelösten Regeln einer Ablehnung (INV-5). */
  gruende: string[];
  /** Hinweis auf die Prüfung durch eine Person nach automatischer Entscheidung (INV-6). */
  rechteHinweis: boolean;
  schuldnerberatung: boolean;
  auskunftGenannt: boolean;
  /** Nur bei vorläufiger Zusage mit brauchbarem Protokoll, sonst null (E03-REQ-14). */
  konditionen: Konditionen | null;
  /** Nach automatischer Ablehnung: Die Überprüfung durch eine Person lässt sich beantragen (E03-REQ-20). */
  ueberpruefungMoeglich: boolean;
  /** Der Kunde hat die Überprüfung beantragt, sie läuft (E03-REQ-24). */
  ueberpruefungBeantragt: boolean;
  /** Offene Rückfrage, die der Kunde beantworten kann (E04-REQ-27), sonst null. */
  rueckfrage: string | null;
  /** Die Antwort auf eine Rückfrage ist gespeichert, die Prüfung geht weiter. */
  antwortErhalten: boolean;
  /** Zahl der Verlaufseinträge des Antrags; daran erkennt die Sicht ein veraltetes Antwortformular. */
  verlaufStand: number;
}

interface Protokoll {
  art?: unknown;
  antragsnummer?: unknown;
  entscheidung?: unknown;
  frage?: unknown;
  ausgeloesteRegeln?: unknown;
  eingangswerte?: { kreditwunsch?: { kreditbetrag?: unknown; laufzeitMonate?: unknown } | null } | null;
  kennzahlen?: { score?: unknown } | null;
}

/** Zahl innerhalb der Grenzen, die das Antrag-Schema für das Feld des Kreditwunschs nennt. */
function imRahmen(wert: unknown, feld: 'kreditbetrag' | 'laufzeitMonate'): wert is number {
  const { minimum, maximum } = antragSchema.properties.kreditwunsch.properties[feld];
  return typeof wert === 'number' && wert >= minimum && wert <= maximum;
}

/**
 * Konditionen aus dem Protokoll der Entscheidung: Score, Kreditbetrag und Laufzeit, dazu die
 * Zinsstaffel des Regelwerks. Mit unbrauchbaren Werten wird nicht gerechnet.
 */
export function konditionenAus(protokoll: Protokoll, staffel: Regelwerk['sollzins']): Konditionen | null {
  const score = protokoll.kennzahlen?.score;
  const betrag = protokoll.eingangswerte?.kreditwunsch?.kreditbetrag;
  const monate = protokoll.eingangswerte?.kreditwunsch?.laufzeitMonate;
  if (!istGueltigerScore(score) || !imRahmen(betrag, 'kreditbetrag')) return null;
  if (!imRahmen(monate, 'laufzeitMonate') || !Number.isInteger(monate)) return null;
  return ermittleKonditionen(betrag, monate, score, staffel);
}

const ART_ZUR_ENTSCHEIDUNG: Partial<Record<AntragStatus, Mitteilungsart>> = {
  ZUGESAGT: 'VORLAEUFIGE_ZUSAGE',
  ABGELEHNT: 'ABLEHNUNG',
  MANUELLE_PRUEFUNG: 'MANUELLE_PRUEFUNG',
};

/** Letzter Verlaufseintrag des Antrags; er erklärt den heutigen Status. */
function letzterEintrag(antrag: Antrag, verlauf: readonly unknown[]): Protokoll | undefined {
  const eintraege = verlauf as readonly (Protokoll | null | undefined)[];
  return eintraege.findLast((e) => e?.antragsnummer === antrag.antragsnummer) ?? undefined;
}

/**
 * Das Protokoll, das den heutigen Status erklärt: Der letzte Verlaufseintrag des Antrags ist eine
 * automatische Entscheidung mit genau diesem Ergebnis. Spätere Arten von Einträgen (E04) ändern
 * nur diese Ableitungen.
 */
export function automatischeEntscheidung(antrag: Antrag, verlauf: readonly unknown[]): Protokoll | undefined {
  const letzter = letzterEintrag(antrag, verlauf);
  const passt = letzter?.art === 'AUTOMATISCHE_ENTSCHEIDUNG' && letzter.entscheidung === antrag.status;
  return passt ? letzter : undefined;
}

/** Entscheidung eines Sachbearbeiters, die den heutigen Status erklärt. */
function manuelleEntscheidung(antrag: Antrag, verlauf: readonly unknown[]): Protokoll | undefined {
  if (antrag.status !== 'ZUGESAGT' && antrag.status !== 'ABGELEHNT') return undefined;
  const letzter = letzterEintrag(antrag, verlauf);
  return letzter?.art === 'MANUELLE_ENTSCHEIDUNG' && letzter.entscheidung === antrag.status ? letzter : undefined;
}

/** Die Frage, auf die der Antrag gerade wartet: letzter Eintrag bei Status RUECKFRAGE. */
export function offeneRueckfrage(antrag: Antrag, verlauf: readonly unknown[]): string | undefined {
  const letzter = letzterEintrag(antrag, verlauf);
  const offen = antrag.status === 'RUECKFRAGE' && letzter?.art === 'RUECKFRAGE_GESTELLT';
  return offen && typeof letzter.frage === 'string' ? letzter.frage : undefined;
}

export function erstelleMitteilung(
  antrag: Antrag,
  verlauf: readonly unknown[],
  regelwerk: Regelwerk = DATEI_REGELWERK,
): Mitteilung {
  const manuell = manuelleEntscheidung(antrag, verlauf);
  const protokoll = manuell ?? automatischeEntscheidung(antrag, verlauf);
  const rueckfrage = offeneRueckfrage(antrag, verlauf);
  const letzteArt = letzterEintrag(antrag, verlauf)?.art;
  const inPruefung = antrag.status === 'MANUELLE_PRUEFUNG';
  const antwortErhalten = inPruefung && letzteArt === 'RUECKFRAGE_BEANTWORTET';
  // Nach Überprüfung oder Antwort liegt der Antrag wieder bei einer Person.
  const wiederInPruefung = antwortErhalten || (inPruefung && letzteArt === 'UEBERPRUEFUNG_BEANTRAGT');
  const beantragt =
    wiederInPruefung &&
    (verlauf as readonly (Protokoll | null | undefined)[]).some(
      (e) => e?.antragsnummer === antrag.antragsnummer && e?.art === 'UEBERPRUEFUNG_BEANTRAGT',
    );
  const art: Mitteilungsart =
    rueckfrage !== undefined
      ? 'RUECKFRAGE'
      : wiederInPruefung
        ? 'MANUELLE_PRUEFUNG'
        : (protokoll && ART_ZUR_ENTSCHEIDUNG[antrag.status]) || 'EINGANG';

  // Nur bekannte Regeln: Eine unbekannte ID hat keinen Grundtext und wird nie angezeigt (INV-4).
  const roh = art === 'ABLEHNUNG' && Array.isArray(protokoll?.ausgeloesteRegeln) ? protokoll.ausgeloesteRegeln : [];
  const regeln = roh.filter((r): r is RegelId => typeof r === 'string' && Object.hasOwn(regelwerk.regeln, r));
  const eineAus = (liste: readonly string[]): boolean => regeln.some((r) => liste.includes(r));

  const status = art === 'EINGANG' ? ANTRAG_STATUS.find((s) => s.code === antrag.status) : undefined;
  return {
    art,
    titel: manuell && art === 'ABLEHNUNG' ? TITEL_ABLEHNUNG_NACH_PRUEFUNG : TITEL[art],
    antragsnummer: String(antrag.antragsnummer ?? ''),
    status: status ? { code: status.code, titel: status.titel } : null,
    gruende: [...new Set(regeln.map((r) => regelwerk.regeln[r].grundtext))],
    // Nach der Prüfung durch eine Person gibt es weder den Hinweis „automatisch“ noch eine Überprüfung.
    rechteHinweis: !manuell && (art === 'VORLAEUFIGE_ZUSAGE' || art === 'ABLEHNUNG'),
    schuldnerberatung: eineAus(regelwerk.mitteilung.schuldnerberatungBei),
    auskunftGenannt: eineAus(regelwerk.mitteilung.auskunftGenanntBei),
    konditionen:
      art === 'VORLAEUFIGE_ZUSAGE' && protokoll ? konditionenAus(protokoll, regelwerk.sollzins) : null,
    ueberpruefungMoeglich: !manuell && art === 'ABLEHNUNG',
    ueberpruefungBeantragt: beantragt,
    rueckfrage: rueckfrage ?? null,
    antwortErhalten,
    verlaufStand: (verlauf as readonly (Protokoll | null | undefined)[]).filter(
      (e) => e?.antragsnummer === antrag.antragsnummer,
    ).length,
  };
}
