import { World, setWorldConstructor } from '@cucumber/cucumber';
import type { Window } from 'happy-dom';
import type { Konditionen } from '../../src/konditionen/konditionen';
import type { Haushaltsrechnung } from '../../src/pruefung/haushalt';
import type { UnderwritingErgebnis } from '../../src/pruefung/underwriting';
import type { Verlaufseintrag } from '../../src/pruefung/verlauf';
import type { Antrag } from '../../src/schema/antrag';
import type { Treffer } from '../../src/schema/pruefe-unzulaessige-daten';
import type { Speicher } from '../../src/storage/speicher';

/** Gemeinsamer Zustand eines Szenarios. Spätere Stories ergänzen ihre Felder hier. */
export class MyCreditWelt extends World {
  /**
   * Antrag, den der Kunde gerade erfasst (Angaben noch unvollständig): Formularwerte je
   * Feldname (Strings für Eingaben und Auswahlfelder, Wahrheitswerte für die Einwilligungen).
   */
  antragEntwurf: Record<string, unknown> | undefined;
  /** Ergebnis der INV-8-Prüfung. */
  unzulaessigeDaten: { schema: Treffer[]; verwendungszwecke: Treffer[] } | undefined;
  /** Browserfenster (happy-dom), in dem das echte Antragsformular gerendert ist. */
  fenster: Window | undefined;
  /** Element, in das die App rendert (`#app`). */
  app: HTMLElement | undefined;
  /** Speicher-Schnittstelle des Szenarios über einem flüchtigen Storage. */
  speicher: Speicher | undefined;
  /** Flüchtiger Storage der Demo; bleibt beim „Neu laden“ erhalten (E01-S3). */
  storage: Storage | undefined;
  /** Text der Mitteilung direkt nach dem Absenden (E03). */
  mitteilungNachAbsenden: string | undefined;
  /** Verlauf vor dem Beantragen der Überprüfung (E03-S3). */
  verlaufVorher: Verlaufseintrag[] | undefined;
  /** Antrag und Verlauf vor dem Öffnen des Angebots (E05). */
  datenVorher: string | undefined;
  /** Antrag, der geprüft werden soll (E02). */
  antrag: Antrag | undefined;
  /** Anträge in Szenarien, die mehrere vergleichen (E02). */
  antraege: Antrag[] = [];
  /** Ergebnisse der durchgeführten Prüfungen in der Reihenfolge der Anträge (E02). */
  ergebnisse: UnderwritingErgebnis[] = [];
  /** Zahl der Abfragen an die Auskunftei bei der letzten Prüfung (E02). */
  abfragen = 0;
  /** Ergebnis einer Haushaltsrechnung ohne Prüfablauf (E02). */
  haushaltsrechnung: Haushaltsrechnung | undefined;
  /** Monatsrate zum Prüfzins, berechnet oder vorgegeben (E02). */
  monatsrate: number | undefined;
  /** Berechnete Belastungsquote in Prozent (E02). */
  belastungsquote: number | null | undefined;
  /** Vorgabe „der Antrag wird zugesagt“ für die Sollzins-Regel (E03-S2). */
  zugesagt = false;
  /** Vorgegebener Sollzins in Prozent (E03-S2). */
  sollzinsVorgabe: number | undefined;
  /** Ermittelte Konditionen (E03-S2). */
  konditionen: Konditionen | undefined;
}

setWorldConstructor(MyCreditWelt);
