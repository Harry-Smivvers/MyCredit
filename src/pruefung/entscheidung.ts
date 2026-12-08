// Entscheidungstabelle HH-01 und EN-01 bis EN-06 (E02-REQ-17, -20, -21). Reine Funktion; die
// Schwellen kommen aus dem Regelwerk. Eine Ablehnung nennt alle zutreffenden Gründe (INV-5) und
// lässt keine Ausnahme zu (INV-10).
import type { RegelId, Regelwerk } from '../regelwerk/regelwerk';
import { zuCent } from './haushalt';

export type Entscheidung = 'ZUGESAGT' | 'ABGELEHNT' | 'MANUELLE_PRUEFUNG';

export interface Entscheidungsergebnis {
  entscheidung: Entscheidung;
  ausgeloesteRegeln: RegelId[];
}

export interface Entscheidungswerte {
  freiVerfuegbar: number;
  /** Monatsrate zum Prüfzins. */
  monatsrate: number;
  score: number;
}

export function entscheide(
  { freiVerfuegbar, monatsrate, score }: Entscheidungswerte,
  schwellen: Regelwerk['entscheidung'],
): Entscheidungsergebnis {
  const freiCent = zuCent(freiVerfuegbar);
  const rateCent = zuCent(monatsrate);
  // Vergleich in ganzen Cent statt über eine gerundete Quote (A-40).
  const quoteUeber = (prozent: number): boolean => rateCent * 100 > prozent * freiCent;
  const nichtsFrei = freiCent <= 0;
  const scoreFuerZusage = score >= schwellen.scoreZusageAb;
  const scoreFuerPruefung = score >= schwellen.scorePruefungAb;

  const gruende: RegelId[] = [];
  // Ohne freien Betrag gibt es keine Quote: Dann werden nur HH-01 und EN-06 ausgewertet (A-41).
  if (nichtsFrei) gruende.push('HH-01');
  else if (quoteUeber(schwellen.quotePruefungBisProzent)) gruende.push('EN-05');
  if (!scoreFuerPruefung) gruende.push('EN-06');
  if (
    !nichtsFrei &&
    quoteUeber(schwellen.quoteZusageBisProzent) &&
    !quoteUeber(schwellen.quotePruefungBisProzent) &&
    scoreFuerPruefung &&
    !scoreFuerZusage
  ) {
    gruende.push('EN-04');
  }
  if (gruende.length > 0) return { entscheidung: 'ABGELEHNT', ausgeloesteRegeln: gruende };

  if (quoteUeber(schwellen.quoteZusageBisProzent)) {
    return { entscheidung: 'MANUELLE_PRUEFUNG', ausgeloesteRegeln: ['EN-03'] };
  }
  if (!scoreFuerZusage) return { entscheidung: 'MANUELLE_PRUEFUNG', ausgeloesteRegeln: ['EN-02'] };
  return { entscheidung: 'ZUGESAGT', ausgeloesteRegeln: ['EN-01'] };
}
