// INV-8: Durchsucht ein JSON Schema rekursiv nach Begriffen unzulässiger Datenkategorien
// (Art. 9 DSGVO, soziale Netzwerke). Die Begriffe stehen in
// specs/schema/unzulaessige-datenkategorien.json.

export type KategorieArt = 'ART9' | 'SOZIALE_NETZWERKE';

export interface Datenkategorie {
  id: string;
  art: KategorieArt;
  bezeichnung: string;
  begriffe: string[];
}

export interface Pruefliste {
  kategorien: Datenkategorie[];
}

export interface Treffer {
  kategorie: string;
  art: KategorieArt;
  begriff: string;
  /** JSON-Pointer-ähnlicher Pfad zur Fundstelle im Schema. */
  pfad: string;
  text: string;
}

/** Schlüssel, deren Kind-Schlüssel Feldnamen sind. */
const FELDNAMEN_SCHLUESSEL = new Set(['properties', 'patternProperties', '$defs', 'definitions', 'dependentSchemas']);
/** Schlüssel, deren Werte durchsucht werden. */
const TEXT_SCHLUESSEL = new Set(['title', 'description', '$comment', 'const', 'enum', 'default', 'examples']);

export function normalisiere(text: string): string {
  return text
    .toLowerCase()
    .replaceAll('ä', 'ae')
    .replaceAll('ö', 'oe')
    .replaceAll('ü', 'ue')
    .replaceAll('ß', 'ss')
    .normalize('NFKD')
    .replace(/[^a-z0-9]/g, '');
}

interface Fundstelle {
  pfad: string;
  text: string;
}

function sammleTexte(knoten: unknown, pfad: string, ziel: Fundstelle[]): void {
  if (Array.isArray(knoten)) {
    knoten.forEach((kind, i) => sammleTexte(kind, `${pfad}/${i}`, ziel));
    return;
  }
  if (knoten === null || typeof knoten !== 'object') return;

  for (const [schluessel, wert] of Object.entries(knoten)) {
    const kindPfad = `${pfad}/${schluessel}`;
    if (FELDNAMEN_SCHLUESSEL.has(schluessel) && wert !== null && typeof wert === 'object') {
      for (const [feldname, feldSchema] of Object.entries(wert)) {
        ziel.push({ pfad: `${kindPfad}/${feldname}`, text: feldname });
        sammleTexte(feldSchema, `${kindPfad}/${feldname}`, ziel);
      }
    } else if (TEXT_SCHLUESSEL.has(schluessel)) {
      sammleWerte(wert, kindPfad, ziel);
    } else {
      sammleTexte(wert, kindPfad, ziel);
    }
  }
}

function sammleWerte(wert: unknown, pfad: string, ziel: Fundstelle[]): void {
  if (typeof wert === 'string') {
    ziel.push({ pfad, text: wert });
  } else if (Array.isArray(wert)) {
    wert.forEach((w, i) => sammleWerte(w, `${pfad}/${i}`, ziel));
  } else if (wert !== null && typeof wert === 'object') {
    sammleTexte(wert, pfad, ziel);
  }
}

/**
 * Liefert alle Treffer der Prüfliste im Schema. Leeres Ergebnis heißt: keine unzulässigen Daten.
 * Mit `arten` lässt sich die Prüfung auf Art.-9- oder Social-Media-Kategorien beschränken.
 */
export function pruefeUnzulaessigeDaten(
  schema: unknown,
  pruefliste: Pruefliste,
  arten: readonly KategorieArt[] = ['ART9', 'SOZIALE_NETZWERKE'],
): Treffer[] {
  const fundstellen: Fundstelle[] = [];
  sammleTexte(schema, '', fundstellen);

  const treffer: Treffer[] = [];
  for (const kategorie of pruefliste.kategorien) {
    if (!arten.includes(kategorie.art)) continue;
    for (const begriff of kategorie.begriffe) {
      const suchbegriff = normalisiere(begriff);
      for (const { pfad, text } of fundstellen) {
        if (normalisiere(text).includes(suchbegriff)) {
          treffer.push({ kategorie: kategorie.id, art: kategorie.art, begriff, pfad, text });
        }
      }
    }
  }
  return treffer;
}
