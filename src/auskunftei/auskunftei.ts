// Simulierte Auskunftei (E02-REQ-04, -05, -06). Sie antwortet mit dem gewählten Demo-Profil.
// INV-9: Die Abfrage hat keinen Parameter; der Score kann deshalb nicht von Angaben aus dem
// Antrag (Alter, Geschlecht, Name, Anschrift, Kontoumsätze) abhängen.
import daten from '../../specs/auskunftei/demo-profile.json' with { type: 'json' };
import type { Speicher } from '../storage/speicher';

export interface Auskunft {
  score: number;
  merkmale: string[];
}

export interface Auskunftei {
  abfragen(): Auskunft;
}

export interface DemoProfil {
  readonly id: string;
  readonly titel: string;
  readonly score: number;
  readonly merkmale: readonly string[];
}

/** Die gespeicherte Wahl im Demo-Bedienfeld. */
export interface Wahl {
  profil: string;
  score: number;
}

/** Name der Sammlung im Speicher, in der die Wahl steht. */
export const SAMMLUNG_AUSKUNFTEI = 'auskunftei';
export const DEMO_PROFILE: readonly DemoProfil[] = daten.profile;
export const SCORE_RAHMEN: Readonly<{ min: number; max: number }> = daten.score;

function findeProfil(id: unknown): DemoProfil | undefined {
  return DEMO_PROFILE.find((p) => p.id === id);
}

/** Profil zur Kennung; eine unbekannte Kennung ergibt das Standardprofil. */
export function profilZu(id: unknown): DemoProfil {
  const profil = findeProfil(id) ?? findeProfil(daten.standard);
  if (!profil) throw new Error(`Standardprofil "${daten.standard}" fehlt in den Demo-Profilen`);
  return profil;
}

export const STANDARDPROFIL: DemoProfil = profilZu(daten.standard);

export function istGueltigerScore(score: unknown): score is number {
  return Number.isInteger(score) && (score as number) >= SCORE_RAHMEN.min && (score as number) <= SCORE_RAHMEN.max;
}

/**
 * Gespeicherte Wahl. Fehlt sie oder nennt sie ein unbekanntes Profil, gilt das Standardprofil;
 * bei ungültigem Score gilt der Score des Profils.
 */
export function leseWahl(speicher: Speicher): Wahl {
  const wert = speicher.lesen<unknown>(SAMMLUNG_AUSKUNFTEI) as Partial<Wahl> | null | undefined;
  const profil = findeProfil(wert?.profil);
  if (!profil) return { profil: STANDARDPROFIL.id, score: STANDARDPROFIL.score };
  const score = wert?.score;
  return { profil: profil.id, score: istGueltigerScore(score) ? score : profil.score };
}

export function speichereWahl(speicher: Speicher, wahl: Wahl): void {
  if (!findeProfil(wahl.profil)) throw new Error(`Unbekanntes Demo-Profil "${wahl.profil}"`);
  if (!istGueltigerScore(wahl.score)) throw new Error(`Ungültiger Score ${wahl.score}`);
  speicher.schreiben<Wahl>(SAMMLUNG_AUSKUNFTEI, { profil: wahl.profil, score: wahl.score });
}

/** Auskunftei, die bei jeder Abfrage die aktuelle Wahl liest. */
export function createAuskunftei(speicher: Speicher): Auskunftei {
  return {
    abfragen(): Auskunft {
      const wahl = leseWahl(speicher);
      return { score: wahl.score, merkmale: [...profilZu(wahl.profil).merkmale] };
    },
  };
}
