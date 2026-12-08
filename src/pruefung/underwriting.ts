// Prüfablauf (E02-REQ-13, -14, -17, -20 bis -23): KO-Kriterien, sonst Haushaltsrechnung und
// Entscheidungstabelle. Die App ruft ihn direkt nach dem Speichern auf (E02-REQ-01), der
// Portfolio-Lauf (scripts/portfolio.ts) je Referenzfall.
import { zeitstempel } from '../antrag/antragsnummer';
import { SAMMLUNG_ANTRAEGE, leseAntraege } from '../antrag/formular';
import type { Auskunftei } from '../auskunftei/auskunftei';
import type { Regelwerk } from '../regelwerk/regelwerk';
import { aktivesRegelwerk } from '../regelwerk/versionen';
import type { Antrag } from '../schema/antrag';
import type { Speicher } from '../storage/speicher';
import { entscheide, type Entscheidungsergebnis } from './entscheidung';
import { rechneHaushalt, type Haushaltsrechnung } from './haushalt';
import { pruefeKo } from './ko';
import { haengeAnVerlauf } from './verlauf';

export interface UnderwritingOptionen {
  speicher: Speicher;
  auskunftei: Auskunftei;
  /** Ohne Angabe das aktive Regelwerk aus `speicher` (E02-REQ-30). */
  regelwerk?: Regelwerk;
  /** Uhr für den Zeitpunkt der Entscheidung; in Tests austauschbar. */
  jetzt?: () => Date;
}

export type UnderwritingErgebnis = Entscheidungsergebnis;

/**
 * Prüft den gespeicherten Antrag, hängt genau ein Protokoll an den Verlauf an und setzt den Status
 * auf die Entscheidung. Trifft ein KO-Kriterium zu, wird ohne Haushaltsrechnung abgelehnt (INV-10).
 * Wirft, wenn es den Antrag nicht gibt oder er nicht den Status ERFASST hat.
 */
export function fuehreUnderwritingDurch(
  antragsnummer: string,
  { speicher, auskunftei, regelwerk = aktivesRegelwerk(speicher), jetzt = () => new Date() }: UnderwritingOptionen,
): UnderwritingErgebnis {
  const antraege = leseAntraege(speicher);
  const antrag = antraege.find((a) => a.antragsnummer === antragsnummer);
  if (!antrag) throw new Error(`Unbekannte Antragsnummer "${antragsnummer}"`);
  if (antrag.status !== 'ERFASST') {
    throw new Error(`Antrag ${antragsnummer} hat den Status ${antrag.status}; geprüft wird nur ERFASST`);
  }

  const antragstag = antrag.eingereichtAm.slice(0, 10);
  const ko = pruefeKo(antrag, antragstag, auskunftei, regelwerk);
  const { alterJahre, auskunft } = ko;
  const { kreditbetrag, laufzeitMonate } = antrag.kreditwunsch;

  let haushaltsrechnung: Haushaltsrechnung | null = null;
  let ergebnis: Entscheidungsergebnis = { entscheidung: 'ABGELEHNT', ausgeloesteRegeln: ko.ausgeloesteRegeln };
  if (ko.ausgeloesteRegeln.length === 0) {
    // Ohne Einwilligung greift KO-04; hier gibt es deshalb immer eine Auskunft.
    if (!auskunft) throw new Error(`Antrag ${antragsnummer}: keine Auskunft trotz bestandener KO-Prüfung`);
    haushaltsrechnung = rechneHaushalt(antrag.haushalt, antrag.kreditwunsch, regelwerk);
    ergebnis = entscheide({ ...haushaltsrechnung, score: auskunft.score }, regelwerk.entscheidung);
  }
  const { entscheidung, ausgeloesteRegeln } = ergebnis;

  haengeAnVerlauf(speicher, {
    art: 'AUTOMATISCHE_ENTSCHEIDUNG',
    antragsnummer,
    zeitpunkt: zeitstempel(jetzt()),
    regelwerkVersion: regelwerk.version,
    entscheidung,
    ausgeloesteRegeln,
    eingangswerte: {
      antragstag,
      geburtsdatum: antrag.antragsteller.geburtsdatum,
      wohnsitzland: antrag.antragsteller.wohnsitzland,
      einwilligungAuskunftei: antrag.einwilligungen.auskunftei,
      haushalt: { ...antrag.haushalt },
      kreditwunsch: { kreditbetrag, laufzeitMonate },
      auskunft,
    },
    kennzahlen: { alterJahre, score: auskunft?.score ?? null, haushaltsrechnung },
  });
  speicher.schreiben<Antrag[]>(
    SAMMLUNG_ANTRAEGE,
    antraege.map((a) => (a === antrag ? { ...a, status: entscheidung } : a)),
  );
  return ergebnis;
}
