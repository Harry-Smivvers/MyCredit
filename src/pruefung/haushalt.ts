// Haushaltsrechnung, Prüfrate und Belastungsquote (E02-REQ-15, -16, -18, -19). Reine Funktionen;
// Pauschale und Prüfzins kommen aus dem Regelwerk. Gerechnet wird in ganzen Cent, damit bei
// Beträgen mit Nachkommastellen keine Float-Reste entstehen. Beträge in Euro je Monat.
import type { Regelwerk } from '../regelwerk/regelwerk';
import type { Antrag } from '../schema/antrag';

export interface Haushaltsrechnung {
  lebenshaltungspauschale: number;
  freiVerfuegbar: number;
  /** Monatsrate zum Prüfzins. */
  monatsrate: number;
  /** Ungerundet (A-40); null, wenn nichts frei verfügbar ist (A-41). */
  belastungsquoteProzent: number | null;
}

export const zuCent = (euro: number): number => Math.round(euro * 100);

export function lebenshaltungspauschale(personen: number, parameter: Regelwerk['haushalt']): number {
  return (
    (zuCent(parameter.pauschaleGrundbetrag) + (personen - 1) * zuCent(parameter.pauschaleJeWeiterePerson)) / 100
  );
}

export function freiVerfuegbar(haushalt: Antrag['haushalt'], parameter: Regelwerk['haushalt']): number {
  const cent =
    zuCent(haushalt.nettoeinkommen) -
    zuCent(haushalt.wohnkosten) -
    zuCent(haushalt.sonstigeAusgaben) -
    zuCent(haushalt.kreditraten) -
    zuCent(lebenshaltungspauschale(haushalt.personenImHaushalt, parameter));
  return cent / 100;
}

/** Annuität mit Monatszins = Jahreszins / 12, auf Cent gerundet. */
export function monatsrate(kreditbetrag: number, laufzeitMonate: number, jahreszinsProzent: number): number {
  const zins = jahreszinsProzent / 100 / 12;
  const rate =
    zins === 0 ? kreditbetrag / laufzeitMonate : (kreditbetrag * zins) / (1 - (1 + zins) ** -laufzeitMonate);
  return zuCent(rate) / 100;
}

/** Rate im Verhältnis zum frei verfügbaren Betrag in Prozent, ungerundet (A-40, A-41). */
export function belastungsquoteProzent(frei: number, rate: number): number | null {
  const freiCent = zuCent(frei);
  return freiCent > 0 ? (zuCent(rate) * 100) / freiCent : null;
}

export function rechneHaushalt(
  haushalt: Antrag['haushalt'],
  { kreditbetrag, laufzeitMonate }: Pick<Antrag['kreditwunsch'], 'kreditbetrag' | 'laufzeitMonate'>,
  regelwerk: Regelwerk,
): Haushaltsrechnung {
  const frei = freiVerfuegbar(haushalt, regelwerk.haushalt);
  const rate = monatsrate(kreditbetrag, laufzeitMonate, regelwerk.pruefzinsProzent);
  return {
    lebenshaltungspauschale: lebenshaltungspauschale(haushalt.personenImHaushalt, regelwerk.haushalt),
    freiVerfuegbar: frei,
    monatsrate: rate,
    belastungsquoteProzent: belastungsquoteProzent(frei, rate),
  };
}
