// Gemeinsames Schreiben von neuem Status und Verlaufseintrag (A-76).
import { SAMMLUNG_ANTRAEGE } from '../antrag/formular';
import type { Antrag, AntragStatus } from '../schema/antrag';
import type { Speicher } from '../storage/speicher';
import { haengeAnVerlauf, type Verlaufseintrag } from './verlauf';

/**
 * Setzt den Status von `antrag` (ein Element von `antraege`) und hängt `eintrag` an den Verlauf an.
 * Der Status kommt zuerst: Er lässt sich zurücknehmen, ein Eintrag im Verlauf nicht (nur anhängen).
 * Scheitert das Anhängen, gilt wieder der vorige Status, damit sich der Schritt wiederholen lässt.
 */
export function wechsleStatus(
  speicher: Speicher,
  antraege: Antrag[],
  antrag: Antrag,
  status: AntragStatus,
  eintrag: Verlaufseintrag,
): void {
  speicher.schreiben<Antrag[]>(
    SAMMLUNG_ANTRAEGE,
    antraege.map((a) => (a === antrag ? { ...a, status } : a)),
  );
  try {
    haengeAnVerlauf(speicher, eintrag);
  } catch (fehler) {
    speicher.schreiben<Antrag[]>(SAMMLUNG_ANTRAEGE, antraege);
    throw fehler;
  }
}
