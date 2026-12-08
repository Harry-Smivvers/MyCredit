import { describe, expect, it } from 'vitest';
import { validateAntrag } from '../src/schema/antrag';
import {
  HINWEIS_DATENVERARBEITUNG,
  HINWEIS_KREDITBETRAG,
  HINWEIS_LAUFZEIT,
  HINWEIS_NEGATIV,
  HINWEIS_PFLICHT,
  HINWEIS_ZAHL,
  type Feld,
  type Formularwerte,
  leseZahl,
  pruefeEingaben,
} from '../src/antrag/pruefe-eingaben';

const gueltig = (): Formularwerte => ({
  vorname: 'Erika',
  nachname: 'Beispiel',
  geburtsdatum: '1985-04-12',
  wohnsitzland: 'DE',
  beschaeftigungsart: 'ANGESTELLT_UNBEFRISTET',
  nettoeinkommen: '3.200',
  wohnkosten: '950,50',
  sonstigeAusgaben: '250',
  kreditraten: '0',
  personenImHaushalt: '2',
  kreditbetrag: '10.000',
  laufzeitMonate: '36',
  verwendungszweck: 'MODERNISIERUNG',
  datenverarbeitung: true,
  auskunftei: true,
});

const fehlerVon = (werte: Formularwerte): Partial<Record<Feld, string>> => {
  const ergebnis = pruefeEingaben(werte);
  return 'fehler' in ergebnis ? ergebnis.fehler : {};
};

describe('pruefeEingaben (E01-REQ-01, -04 … -09, -11)', () => {
  it('vollständige Eingaben ergeben Antrag-Daten, die mit Nummer und Status das Schema bestehen', () => {
    const ergebnis = pruefeEingaben(gueltig());
    expect('daten' in ergebnis).toBe(true);
    if (!('daten' in ergebnis)) return;
    expect(ergebnis.daten.haushalt).toEqual({
      nettoeinkommen: 3200,
      wohnkosten: 950.5,
      sonstigeAusgaben: 250,
      kreditraten: 0,
      personenImHaushalt: 2,
    });
    expect(ergebnis.daten.kreditwunsch.kreditbetrag).toBe(10000);
    const antrag = {
      antragsnummer: 'MC-2026-000001',
      eingereichtAm: '2026-12-07T10:15:00+01:00',
      status: 'ERFASST',
      ...ergebnis.daten,
    };
    const pruefung = validateAntrag(antrag);
    expect(pruefung.gueltig ? [] : pruefung.fehler).toEqual([]);
  });

  it.each<[Feld]>([
    ['vorname'],
    ['nachname'],
    ['geburtsdatum'],
    ['wohnsitzland'],
    ['beschaeftigungsart'],
    ['nettoeinkommen'],
    ['wohnkosten'],
    ['sonstigeAusgaben'],
    ['kreditraten'],
    ['personenImHaushalt'],
    ['kreditbetrag'],
    ['laufzeitMonate'],
    ['verwendungszweck'],
  ])('leeres Pflichtfeld %s → „Bitte ausfüllen“ nur an diesem Feld', (feld) => {
    const werte = { ...gueltig(), [feld]: '   ' };
    expect(fehlerVon(werte)).toEqual({ [feld]: HINWEIS_PFLICHT });
  });

  it('ohne Zustimmung zur Datenverarbeitung kein Antrag', () => {
    expect(fehlerVon({ ...gueltig(), datenverarbeitung: false })).toEqual({
      datenverarbeitung: HINWEIS_DATENVERARBEITUNG,
    });
  });

  it('ohne Auskunftei-Einwilligung trotzdem gültig (E01-REQ-12)', () => {
    const ergebnis = pruefeEingaben({ ...gueltig(), auskunftei: false });
    expect('daten' in ergebnis && ergebnis.daten.einwilligungen).toEqual({ datenverarbeitung: true, auskunftei: false });
  });

  it.each([
    ['999', HINWEIS_KREDITBETRAG],
    ['1000', undefined],
    ['50000', undefined],
    ['50.000,00', undefined],
    ['50001', HINWEIS_KREDITBETRAG],
    ['-5000', HINWEIS_KREDITBETRAG],
    ['viel', HINWEIS_KREDITBETRAG],
  ])('Kreditbetrag %s → %s', (betrag, hinweis) => {
    expect(fehlerVon({ ...gueltig(), kreditbetrag: betrag }).kreditbetrag).toBe(hinweis);
  });

  it.each([
    ['11', HINWEIS_LAUFZEIT],
    ['12', undefined],
    ['84', undefined],
    ['85', HINWEIS_LAUFZEIT],
    ['36,5', HINWEIS_LAUFZEIT],
  ])('Laufzeit %s → %s', (monate, hinweis) => {
    expect(fehlerVon({ ...gueltig(), laufzeitMonate: monate }).laufzeitMonate).toBe(hinweis);
  });

  it.each<[Feld]>([['nettoeinkommen'], ['wohnkosten'], ['sonstigeAusgaben'], ['kreditraten']])(
    'negativer Betrag in %s wird abgewiesen',
    (feld) => {
      expect(fehlerVon({ ...gueltig(), [feld]: '-1' })).toEqual({ [feld]: HINWEIS_NEGATIV });
    },
  );

  it('„3.20“ im Nettoeinkommen ist keine Zahl', () => {
    expect(fehlerVon({ ...gueltig(), nettoeinkommen: '3.20' })).toEqual({ nettoeinkommen: HINWEIS_ZAHL });
  });

  it.each([
    ['geburtsdatum', '1990-02-31'],
    ['wohnsitzland', 'XX'],
    ['verwendungszweck', 'GESUNDHEIT'],
    ['personenImHaushalt', '0'],
    ['personenImHaushalt', '1,5'],
    ['vorname', 'x'.repeat(101)],
  ] as [Feld, string][])('%s = %s wird abgewiesen', (feld, wert) => {
    expect(fehlerVon({ ...gueltig(), [feld]: wert })[feld]).toBeTruthy();
  });

  it('Text wird ohne Leerzeichen am Rand übernommen', () => {
    const ergebnis = pruefeEingaben({ ...gueltig(), vorname: '  Erika ' });
    expect('daten' in ergebnis && ergebnis.daten.antragsteller.vorname).toBe('Erika');
  });
});

describe('leseZahl', () => {
  it.each([
    ['1000', 1000],
    ['1.000', 1000],
    ['1.250,50', 1250.5],
    ['1250,5', 1250.5],
    ['12.5', undefined],
    ['3.20', undefined],
    ['2.50', undefined],
    ['1.000.000', 1000000],
    ['1.0000', undefined],
    ['10.000 €', 10000],
    ['-1', -1],
    ['\u22121', -1],
    ['0', 0],
    ['', undefined],
    ['abc', undefined],
    ['1,2,3', undefined],
    ['1e5', undefined],
  ])('%s → %s', (roh, zahl) => {
    expect(leseZahl(roh)).toBe(zahl);
  });
});
