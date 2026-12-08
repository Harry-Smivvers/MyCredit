import { describe, expect, it } from 'vitest';
import antragSchema from '../specs/schema/antrag.schema.json' with { type: 'json' };
import laenderSchema from '../specs/schema/laender.json' with { type: 'json' };
import pruefliste from '../specs/schema/unzulaessige-datenkategorien.json' with { type: 'json' };
import beispiel from '../specs/beispiele/antrag-beispiel.json' with { type: 'json' };
import {
  ANTRAG_STATUS,
  BESCHAEFTIGUNGSARTEN,
  LAENDER,
  SCHEMA_VERSION,
  VERWENDUNGSZWECKE,
  validateAntrag,
} from '../src/schema/antrag';
import { type Pruefliste, pruefeUnzulaessigeDaten } from '../src/schema/pruefe-unzulaessige-daten';

const liste = pruefliste as Pruefliste;
const kopie = <T>(wert: T): T => structuredClone(wert);

describe('Antrag-Schema (E01-REQ-13)', () => {
  it('hat Schema-Version 1', () => {
    expect(SCHEMA_VERSION).toBe(1);
  });

  it('der Beispielantrag besteht die Schema-Prüfung', () => {
    const ergebnis = validateAntrag(beispiel);
    expect(ergebnis.gueltig ? [] : ergebnis.fehler).toEqual([]);
  });

  it.each([
    ['Pflichtfeld fehlt', (a: any) => delete a.haushalt.sonstigeAusgaben],
    ['Pflichtfeld fehlt', (a: any) => delete a.haushalt.kreditraten],
    ['negativer Betrag', (a: any) => (a.haushalt.wohnkosten = -1)],
    ['Kreditbetrag zu klein', (a: any) => (a.kreditwunsch.kreditbetrag = 999)],
    ['Laufzeit zu lang', (a: any) => (a.kreditwunsch.laufzeitMonate = 85)],
    ['unbekannter Verwendungszweck', (a: any) => (a.kreditwunsch.verwendungszweck = 'GESUNDHEIT')],
    ['unmögliches Geburtsdatum 1990-02-31', (a: any) => (a.antragsteller.geburtsdatum = '1990-02-31')],
    ['ungültiger Zeitstempel', (a: any) => (a.eingereichtAm = '2026-99-99T99:99xyz')],
    ['unbekanntes Land', (a: any) => (a.antragsteller.wohnsitzland = 'XX')],
    ['zusätzliches Feld', (a: any) => (a.antragsteller.religion = 'keine')],
    ['ohne Zustimmung zur Datenverarbeitung', (a: any) => (a.einwilligungen.datenverarbeitung = false)],
  ])('weist einen Antrag ab: %s', (_fall, aendere) => {
    const antrag = kopie(beispiel);
    aendere(antrag);
    expect(validateAntrag(antrag).gueltig).toBe(false);
  });

  it('akzeptiert 0 € bei sonstigen festen Ausgaben und bestehenden Kreditraten', () => {
    const antrag = kopie(beispiel);
    antrag.haushalt.sonstigeAusgaben = 0;
    antrag.haushalt.kreditraten = 0;
    expect(validateAntrag(antrag).gueltig).toBe(true);
  });

  it('akzeptiert Österreich als Wohnsitzland (KO-02 prüft später auf DE)', () => {
    const antrag = kopie(beispiel);
    antrag.antragsteller.wohnsitzland = 'AT';
    expect(validateAntrag(antrag).gueltig).toBe(true);
  });

  it('zeigt ZUGESAGT als "Vorläufige Zusage" an (INV-11)', () => {
    expect(ANTRAG_STATUS.find((s) => s.code === 'ZUGESAGT')?.titel).toBe('Vorläufige Zusage');
  });

  it('bietet die festgelegten Verwendungszwecke und Beschäftigungsarten an', () => {
    expect(VERWENDUNGSZWECKE.map((v) => v.code)).toEqual([
      'FAHRZEUG', 'MOEBEL', 'MODERNISIERUNG', 'ELEKTRONIK', 'REISE', 'BILDUNG', 'UMSCHULDUNG', 'FREIE_VERWENDUNG',
    ]);
    expect(BESCHAEFTIGUNGSARTEN).toHaveLength(7);
  });

  it('enthält alle 249 Länder nach ISO 3166-1, eindeutig und nach deutschem Namen sortiert', () => {
    const codes = LAENDER.map((l) => l.code);
    expect(codes).toHaveLength(249);
    expect(new Set(codes).size).toBe(249);
    expect(codes.every((c) => /^[A-Z]{2}$/.test(c))).toBe(true);
    expect(LAENDER.find((l) => l.code === 'DE')?.titel).toBe('Deutschland');
    expect(LAENDER.find((l) => l.code === 'AT')?.titel).toBe('Österreich');
    const titel = LAENDER.map((l) => l.titel);
    expect(titel).toEqual([...titel].sort((a, b) => a.localeCompare(b, 'de')));
  });
});

describe('INV-8: Prüfung auf unzulässige Daten', () => {
  it('findet im Antrag-Schema und in der Länderliste keine Treffer', () => {
    expect(pruefeUnzulaessigeDaten(antragSchema, liste)).toEqual([]);
    expect(pruefeUnzulaessigeDaten(laenderSchema, liste)).toEqual([]);
  });

  it('greift bei einem Feld "religion" (Art. 9)', () => {
    const schema = kopie(antragSchema) as any;
    schema.properties.antragsteller.properties.religion = { title: 'Konfession', type: 'string' };

    const treffer = pruefeUnzulaessigeDaten(schema, liste);

    expect(treffer.map((t) => t.kategorie)).toContain('RELIGION');
    expect(treffer.some((t) => t.pfad.endsWith('/properties/religion'))).toBe(true);
  });

  it('greift bei einem Feld "instagramProfil" (soziale Netzwerke)', () => {
    const schema = kopie(antragSchema) as any;
    schema.properties.antragsteller.properties.instagramProfil = { type: 'string' };

    const treffer = pruefeUnzulaessigeDaten(schema, liste, ['SOZIALE_NETZWERKE']);

    expect(treffer).toHaveLength(1);
    expect(treffer[0]).toMatchObject({ kategorie: 'SOZIALE_NETZWERKE', begriff: 'instagram' });
  });

  it('greift bei einem Art.-9-Verwendungszweck', () => {
    const schema = kopie(antragSchema) as any;
    schema.properties.kreditwunsch.properties.verwendungszweck.oneOf.push({
      const: 'BEHANDLUNG',
      title: 'Zahnärztliche Behandlung',
    });

    const treffer = pruefeUnzulaessigeDaten(schema, liste, ['ART9']);

    expect(treffer.map((t) => t.kategorie)).toContain('GESUNDHEIT');
  });

  it('findet Begriffe auch in Beschreibungen und Enum-Werten', () => {
    const schema = {
      properties: {
        a: { description: 'Mitglied einer Gewerkschaft?' },
        b: { enum: ['KEINE', 'Facebook'] },
      },
    };
    const kategorien = pruefeUnzulaessigeDaten(schema, liste).map((t) => t.kategorie);
    expect(kategorien).toEqual(expect.arrayContaining(['GEWERKSCHAFT', 'SOZIALE_NETZWERKE']));
  });
});
