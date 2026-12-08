// KO-Prüfung KO-01 bis KO-04 (E02-REQ-06 bis -12). Reine Funktion ohne Speicherzugriff; die
// Schwellen kommen aus dem Regelwerk. Alle zutreffenden Regeln werden gesammelt (INV-5).
import type { Auskunft, Auskunftei } from '../auskunftei/auskunftei';
import type { RegelId, Regelwerk } from '../regelwerk/regelwerk';
import type { Antrag } from '../schema/antrag';

export interface KoErgebnis {
  /** Vollendete Lebensjahre am Antragstag. */
  alterJahre: number;
  /** Antwort der Auskunftei; null, wenn ohne Einwilligung nicht abgefragt wurde. */
  auskunft: Auskunft | null;
  ausgeloesteRegeln: RegelId[];
}

function teile(datum: string): [jahr: number, monat: number, tag: number] {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datum);
  // Ein unlesbares Datum darf die Altersprüfung nicht stillschweigend bestehen.
  if (!t) throw new Error(`Ungültiges Datum "${datum}"`);
  return [Number(t[1]), Number(t[2]), Number(t[3])];
}

/**
 * Alter in vollendeten Jahren am Stichtag (beide als JJJJ-MM-TT).
 * Wer am 29.02. geboren ist, wird in Nicht-Schaltjahren am 01.03. ein Jahr älter.
 */
export function alterAm(geburtsdatum: string, stichtag: string): number {
  const [gj, gm, gt] = teile(geburtsdatum);
  const [sj, sm, st] = teile(stichtag);
  const hatteGeburtstag = sm > gm || (sm === gm && st >= gt);
  return sj - gj - (hatteGeburtstag ? 0 : 1);
}

export function pruefeKo(antrag: Antrag, antragstag: string, auskunftei: Auskunftei, regelwerk: Regelwerk): KoErgebnis {
  const alterJahre = alterAm(antrag.antragsteller.geburtsdatum, antragstag);
  const eingewilligt = antrag.einwilligungen.auskunftei === true;
  // Abfrage nur mit Einwilligung, dann immer, auch wenn schon ein anderes KO feststeht (A-30).
  const auskunft = eingewilligt ? auskunftei.abfragen() : null;

  const ausgeloesteRegeln: RegelId[] = [];
  if (alterJahre < regelwerk.ko.mindestalter) ausgeloesteRegeln.push('KO-01');
  if (antrag.antragsteller.wohnsitzland !== regelwerk.ko.wohnsitzland) ausgeloesteRegeln.push('KO-02');
  if (auskunft?.merkmale.some((m) => regelwerk.ko.harteMerkmale.includes(m))) ausgeloesteRegeln.push('KO-03');
  if (!eingewilligt) ausgeloesteRegeln.push('KO-04');

  return { alterJahre, auskunft, ausgeloesteRegeln };
}
