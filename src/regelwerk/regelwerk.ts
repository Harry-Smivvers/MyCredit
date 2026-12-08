// Regelwerk (E02-REQ-02, -03, -25; INV-12). Alle Schwellen, Listen und Grundtexte stehen in
// specs/regelwerk/; der Code enthält keine davon. Eine veröffentlichte Version bleibt unverändert,
// deshalb ist das geladene Regelwerk tief eingefroren.
import regelwerkV1 from '../../specs/regelwerk/regelwerk-v1.json' with { type: 'json' };

export type RegelId =
  | 'KO-01'
  | 'KO-02'
  | 'KO-03'
  | 'KO-04'
  | 'HH-01'
  | 'EN-01'
  | 'EN-02'
  | 'EN-03'
  | 'EN-04'
  | 'EN-05'
  | 'EN-06';

export interface Regelwerk {
  readonly version: number;
  readonly ko: {
    readonly mindestalter: number;
    readonly wohnsitzland: string;
    readonly harteMerkmale: readonly string[];
  };
  readonly haushalt: {
    readonly pauschaleGrundbetrag: number;
    readonly pauschaleJeWeiterePerson: number;
  };
  readonly pruefzinsProzent: number;
  readonly entscheidung: {
    readonly quoteZusageBisProzent: number;
    readonly quotePruefungBisProzent: number;
    readonly scoreZusageAb: number;
    readonly scorePruefungAb: number;
  };
  readonly sollzins: readonly { readonly scoreAb: number; readonly zinsProzent: number }[];
  readonly regeln: Readonly<Record<RegelId, { readonly grundtext: string }>>;
  /** Welche Zusätze die Mitteilung einer Ablehnung zeigt (E03-REQ-09, -10; A-11, A-12). */
  readonly mitteilung: {
    readonly schuldnerberatungBei: readonly string[];
    readonly auskunftGenanntBei: readonly string[];
  };
}

export function friereTiefEin<T>(wert: T): T {
  if (typeof wert === 'object' && wert !== null) {
    for (const kind of Object.values(wert)) friereTiefEin(kind);
    Object.freeze(wert);
  }
  return wert;
}

/**
 * Version 1 aus der Datei. Wonach neue Prüfungen entscheiden, sagt `aktivesRegelwerk` in
 * versionen.ts (E02-REQ-30).
 */
export const DATEI_REGELWERK: Regelwerk = friereTiefEin<Regelwerk>(regelwerkV1);
