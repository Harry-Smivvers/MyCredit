// Lesbarkeit der Grundtexte nach Amstad (E03-REQ-12, -13; OKR-2; A-14).
// FRE_deutsch = 180 − Wörter/Sätze − 58,5 × Silben/Wörter. Die Zählweise ist eine Näherung:
// Silben sind Vokalgruppen (äu, eu, au, ei, ai, ey, ay, ie, aa, ee, oo zählen einfach, das u nach q
// nicht), jede Ziffer zählt als eine Silbe, ein Bindestrich-Wort ist ein Wort, Sätze enden auf . ! ?
import type { Regelwerk } from '../src/regelwerk/regelwerk';

/** Jeder einzelne Grundtext muss mindestens diesen Index erreichen (OKR-2, „passable“). */
export const ZIEL_FLESCH = 50;

const SILBENKERN = /äu|eu|au|ei|ai|ey|ay|ie|aa|ee|oo|[aeiouyäöü]|\d/g;

export function zaehleSilben(wort: string): number {
  const ohneQu = wort.toLowerCase().replace(/qu/g, 'q');
  // Auch ein Wort ohne Vokal (z. B. „z“, „€“) wird gesprochen.
  return Math.max(1, ohneQu.match(SILBENKERN)?.length ?? 0);
}

export interface Zaehlung {
  woerter: number;
  saetze: number;
  silben: number;
}

export function zaehle(text: string): Zaehlung {
  const woerter = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  // Satzzeichen nur vor Leerraum oder am Ende, damit „10.000“ keinen Satz beendet.
  const saetze = text.split(/[.!?]+(?=\s|["“”)]|$)/).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;
  return { woerter: woerter.length, saetze, silben: woerter.reduce((summe, w) => summe + zaehleSilben(w), 0) };
}

/** Flesch-Index nach Amstad; für einen Text ohne Wörter gibt es keinen (NaN). */
export function fleschAmstad(text: string): number {
  const { woerter, saetze, silben } = zaehle(text);
  if (woerter === 0) return Number.NaN;
  return 180 - woerter / saetze - 58.5 * (silben / woerter);
}

export interface Lesbarkeit {
  regel: string;
  grundtext: string;
  index: number;
  erfuellt: boolean;
}

export interface Lesbarkeitsbericht {
  texte: Lesbarkeit[];
  /** Gründe für einen roten Lauf; leer heißt grün. */
  fehler: string[];
}

export const alsIndex = (index: number): string => (Number.isNaN(index) ? '–' : index.toFixed(1).replace('.', ','));

/** Misst jeden Grundtext einzeln. `regelwerk` ist ungeprüft, weil auch fremde Dateien gemessen werden. */
export function pruefeLesbarkeit(regelwerk: unknown): Lesbarkeitsbericht {
  const regeln = (regelwerk as Partial<Regelwerk> | null | undefined)?.regeln;
  const texte = Object.entries(typeof regeln === 'object' && regeln !== null ? regeln : {}).map(([regel, eintrag]) => {
    const roh = (eintrag as { grundtext?: unknown } | null)?.grundtext;
    const grundtext = typeof roh === 'string' ? roh : '';
    const index = fleschAmstad(grundtext);
    return { regel, grundtext, index, erfuellt: index >= ZIEL_FLESCH };
  });
  const fehler = texte
    .filter((t) => !t.erfuellt)
    .map((t) =>
      Number.isNaN(t.index)
        ? `${t.regel}: kein Grundtext`
        : `${t.regel}: Index ${alsIndex(t.index)} liegt unter ${ZIEL_FLESCH}`,
    );
  if (texte.length === 0) fehler.push('Keine Grundtexte gefunden');
  return { texte, fehler };
}
