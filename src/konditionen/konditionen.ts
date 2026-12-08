// Konditionen einer vorläufigen Zusage (E03-REQ-14 bis -19; A-06, A-16, A-17). Reine Funktionen
// ohne DOM und Speicher; die Zinsstaffel kommt vom Aufrufer aus dem Regelwerk. Beträge in Euro,
// gerechnet wird in ganzen Cent.
import { monatsrate, zuCent } from '../pruefung/haushalt';
import type { Regelwerk } from '../regelwerk/regelwerk';

export interface PlanRate {
  nr: number;
  rate: number;
  zinsanteil: number;
  tilgungsanteil: number;
  /** Restschuld nach dieser Rate. */
  restschuld: number;
}

export interface Konditionen {
  kreditbetrag: number;
  laufzeitMonate: number;
  sollzinsProzent: number;
  /** Gleichbleibende Rate; nur die letzte Rate des Plans kann abweichen. */
  monatsrate: number;
  /** Rate × Laufzeit (A-17); die Summe des Ratenplans kann um Cent abweichen. */
  gesamtbetrag: number;
  effektiverJahreszinsProzent: number;
  ratenplan: PlanRate[];
}

/** Zinssatz der höchsten Stufe, deren `scoreAb` erreicht ist; null, wenn keine passt. */
export function sollzinsZumScore(score: number, staffel: Regelwerk['sollzins']): number | null {
  let treffer: Regelwerk['sollzins'][number] | undefined;
  for (const stufe of staffel) {
    if (stufe.scoreAb <= score && (!treffer || stufe.scoreAb > treffer.scoreAb)) treffer = stufe;
  }
  return treffer?.zinsProzent ?? null;
}

/**
 * Tilgungsplan mit Monatszins = Sollzins / 12, Zinsanteil je Monat kaufmännisch auf Cent. Die
 * letzte Rate ist Restschuld plus Zins, danach ist nichts mehr offen (E03-REQ-18, -19).
 */
export function ratenplan(
  kreditbetrag: number,
  laufzeitMonate: number,
  sollzinsProzent: number,
  rate: number,
): PlanRate[] {
  // Zinssatz als Ganzzahl (Zehntausendstel Prozent), damit halbe Cent sicher aufgerundet werden.
  const zinsGanz = Math.round(sollzinsProzent * 10_000);
  const rateCent = zuCent(rate);
  let rest = zuCent(kreditbetrag);
  return Array.from({ length: laufzeitMonate }, (_, i) => {
    const zins = Math.round((rest * zinsGanz) / (12 * 100 * 10_000));
    const tilgung = i === laufzeitMonate - 1 ? rest : rateCent - zins;
    rest -= tilgung;
    return {
      nr: i + 1,
      rate: (tilgung + zins) / 100,
      zinsanteil: zins / 100,
      tilgungsanteil: tilgung / 100,
      restschuld: rest / 100,
    };
  });
}

/**
 * Effektiver Jahreszins ohne Gebühren (E03-REQ-17, A-16): der Satz i, für den
 * Kreditbetrag = Summe k=1..n Rate × (1 + i)^(−k/12) gilt, auf zwei Nachkommastellen in Prozent.
 */
export function effektiverJahreszinsProzent(kreditbetrag: number, rate: number, laufzeitMonate: number): number {
  const barwert = (monatszins: number): number => (rate * (1 - (1 + monatszins) ** -laufzeitMonate)) / monatszins;
  // Intervallhalbierung über den Monatszins; der Barwert fällt mit steigendem Zins.
  let unten = 0;
  let oben = 1;
  for (let schritt = 0; schritt < 100; schritt++) {
    const mitte = (unten + oben) / 2;
    if (barwert(mitte) > kreditbetrag) unten = mitte;
    else oben = mitte;
  }
  const jahreszins = (1 + (unten + oben) / 2) ** 12 - 1;
  return Math.round(jahreszins * 10_000) / 100;
}

/** Alle Konditionen zu einem vorgegebenen Sollzins. */
export function konditionenZumZins(
  kreditbetrag: number,
  laufzeitMonate: number,
  sollzinsProzent: number,
): Konditionen {
  const rate = monatsrate(kreditbetrag, laufzeitMonate, sollzinsProzent);
  return {
    kreditbetrag,
    laufzeitMonate,
    sollzinsProzent,
    monatsrate: rate,
    gesamtbetrag: (zuCent(rate) * laufzeitMonate) / 100,
    effektiverJahreszinsProzent: effektiverJahreszinsProzent(kreditbetrag, rate, laufzeitMonate),
    ratenplan: ratenplan(kreditbetrag, laufzeitMonate, sollzinsProzent, rate),
  };
}

/** Konditionen zum Score; null, wenn die Staffel für ihn keinen Sollzins kennt. */
export function ermittleKonditionen(
  kreditbetrag: number,
  laufzeitMonate: number,
  score: number,
  staffel: Regelwerk['sollzins'],
): Konditionen | null {
  const zins = sollzinsZumScore(score, staffel);
  return zins === null ? null : konditionenZumZins(kreditbetrag, laufzeitMonate, zins);
}
