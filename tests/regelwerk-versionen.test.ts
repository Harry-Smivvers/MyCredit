// Matrix-Fälle E02-S4: Versionen des Regelwerks anlegen, lesen und anwenden (E02-REQ-25, -29 bis
// -32; INV-1, INV-12; A-50 bis A-52).
import { beforeEach, describe, expect, it } from 'vitest';
import beispiel from '../specs/beispiele/antrag-beispiel.json';
import { SAMMLUNG_ANTRAEGE, leseAntraege } from '../src/antrag/formular';
import { fuehreUnderwritingDurch } from '../src/pruefung/underwriting';
import { SAMMLUNG_VERLAUF, leseVerlauf, type AutomatischeEntscheidung } from '../src/pruefung/verlauf';
import { DATEI_REGELWERK } from '../src/regelwerk/regelwerk';
import {
  SAMMLUNG_REGELWERK,
  aktivesRegelwerk,
  legeVersionAn,
  pruefeWerte,
  werteVon,
  type Regelwerte,
  type Wertname,
} from '../src/regelwerk/versionen';
import type { Antrag } from '../src/schema/antrag';
import { MemoryStorage, createSpeicher, type Speicher } from '../src/storage/speicher';

const DATEI = werteVon(DATEI_REGELWERK);
const mit = (aenderung: Partial<Regelwerte>): Regelwerte => ({ ...DATEI, ...aenderung });

let storage: Storage;
let speicher: Speicher;

beforeEach(() => {
  storage = new MemoryStorage();
  speicher = createSpeicher(storage);
});

const roh = (): string | null => storage.getItem(`mycredit.${SAMMLUNG_REGELWERK}`);

/**
 * Prüft einen neuen Antrag mit 800 € frei verfügbar nach v1 (Einkommen 3200, zwei Personen) und
 * 10.000 € über 36 Monate (Prüfrate 322,20 €, Quote rund 40 %).
 */
function pruefe(score: number) {
  const antraege = leseAntraege(speicher);
  const antrag = structuredClone(beispiel) as Antrag;
  antrag.antragsnummer = `MC-2026-${String(antraege.length + 1).padStart(6, '0')}`;
  antrag.status = 'ERFASST';
  antrag.eingereichtAm = '2026-12-07T10:15:00+01:00';
  antrag.antragsteller.geburtsdatum = '1985-04-12';
  antrag.antragsteller.wohnsitzland = 'DE';
  antrag.haushalt = {
    nettoeinkommen: 3200,
    wohnkosten: 950,
    sonstigeAusgaben: 250,
    kreditraten: 0,
    personenImHaushalt: 2,
  };
  antrag.kreditwunsch = { ...antrag.kreditwunsch, kreditbetrag: 10000, laufzeitMonate: 36 };
  antrag.einwilligungen = { datenverarbeitung: true, auskunftei: true };
  speicher.schreiben(SAMMLUNG_ANTRAEGE, [...antraege, antrag]);
  fuehreUnderwritingDurch(antrag.antragsnummer, { speicher, auskunftei: { abfragen: () => ({ score, merkmale: [] }) } });
  return leseVerlauf(speicher, antrag.antragsnummer)[0] as AutomatischeEntscheidung;
}

describe('Anlegen und Lesen', () => {
  it('ohne gespeicherte Version gilt die Datei', () => {
    expect(aktivesRegelwerk(speicher)).toBe(DATEI_REGELWERK);
  });

  it('legt Version 2 an: nur Nummer und sieben Werte; alles Übrige folgt der Datei', () => {
    const neu = legeVersionAn(speicher, mit({ scoreZusageAb: 550 }))!;
    expect(neu.version).toBe(2);
    expect(aktivesRegelwerk(speicher)).toEqual(neu);
    expect(neu.entscheidung.scoreZusageAb).toBe(550);
    expect(neu.ko).toEqual(DATEI_REGELWERK.ko);
    expect(neu.sollzins).toEqual(DATEI_REGELWERK.sollzins);
    expect(neu.regeln).toEqual(DATEI_REGELWERK.regeln);
    expect(speicher.lesen(SAMMLUNG_REGELWERK)).toEqual([{ version: 2, werte: mit({ scoreZusageAb: 550 }) }]);
    // Die Datei-Version bleibt, wie sie war.
    expect(DATEI_REGELWERK.version).toBe(1);
    expect(werteVon(DATEI_REGELWERK)).toEqual(DATEI);
  });

  it('bleibt über einen neuen Speicher auf demselben Storage erhalten (Neuladen)', () => {
    legeVersionAn(speicher, mit({ pruefzinsProzent: 12.5 }));
    const nachher = aktivesRegelwerk(createSpeicher(storage));
    expect(nachher.version).toBe(2);
    expect(nachher.pruefzinsProzent).toBe(12.5);
  });

  it('jedes geladene Regelwerk ist tief eingefroren (E02-REQ-25)', () => {
    const neu = legeVersionAn(speicher, mit({ scoreZusageAb: 550 }))!;
    for (const regelwerk of [neu, aktivesRegelwerk(speicher)]) {
      const r = regelwerk as any;
      expect(() => (r.version = 9)).toThrow(TypeError);
      expect(() => (r.entscheidung.scoreZusageAb = 1)).toThrow(TypeError);
      expect(() => (r.haushalt.pauschaleGrundbetrag = 1)).toThrow(TypeError);
      expect(() => r.ko.harteMerkmale.push('Neu')).toThrow(TypeError);
      expect(() => (r.regeln['KO-01'].grundtext = 'Neu')).toThrow(TypeError);
    }
  });

  it('die zweite Änderung ergibt Version 3; Version 2 bleibt unverändert', () => {
    legeVersionAn(speicher, mit({ scoreZusageAb: 550 }));
    const zwei = JSON.stringify(speicher.lesen<unknown[]>(SAMMLUNG_REGELWERK)![0]);
    const drei = legeVersionAn(speicher, mit({ scoreZusageAb: 550, pauschaleGrundbetrag: 1000 }))!;
    expect(drei.version).toBe(3);
    expect(JSON.stringify(speicher.lesen<unknown[]>(SAMMLUNG_REGELWERK)![0])).toBe(zwei);
    expect(aktivesRegelwerk(speicher).version).toBe(3);
  });

  it('auch zurück auf die Datei-Werte ist eine neue Version', () => {
    legeVersionAn(speicher, mit({ scoreZusageAb: 550 }));
    expect(legeVersionAn(speicher, DATEI)!.version).toBe(3);
  });

  it('ohne geänderten Wert entsteht keine Version (A-52)', () => {
    expect(legeVersionAn(speicher, { ...DATEI })).toBeNull();
    expect(roh()).toBeNull();
    legeVersionAn(speicher, mit({ scoreZusageAb: 550 }));
    const vorher = roh();
    expect(legeVersionAn(speicher, mit({ scoreZusageAb: 550 }))).toBeNull();
    expect(roh()).toBe(vorher);
  });

  it.each([0, 1, 2, 2.5, -3, Number.NaN])('weist die Nummer %s ab, der Speicher bleibt gleich (E02-REQ-25)', (nummer) => {
    legeVersionAn(speicher, mit({ scoreZusageAb: 550 }));
    const vorher = roh();
    expect(() => legeVersionAn(speicher, mit({ scoreZusageAb: 560 }), nummer)).toThrow(/vergeben oder ungültig/);
    expect(roh()).toBe(vorher);
  });

  it('weist eine freie Nummer unter der höchsten vergebenen ab', () => {
    legeVersionAn(speicher, mit({ scoreZusageAb: 550 }), 5);
    const vorher = roh();
    expect(() => legeVersionAn(speicher, mit({ scoreZusageAb: 560 }), 3)).toThrow(/vergeben oder ungültig/);
    expect(roh()).toBe(vorher);
  });

  it('weist Nummer 1 auch bei leerem Speicher ab', () => {
    expect(() => legeVersionAn(speicher, mit({ scoreZusageAb: 550 }), 1)).toThrow(Error);
    expect(roh()).toBeNull();
  });

  it('speichert keine ungültigen Werte', () => {
    expect(() => legeVersionAn(speicher, mit({ scoreZusageAb: 450 }))).toThrow('Ungültige Regelwerk-Werte');
    expect(roh()).toBeNull();
  });

  it('„Alles löschen“ aktiviert wieder die Datei; die Zählung beginnt wieder bei 2 (E02-REQ-32)', () => {
    legeVersionAn(speicher, mit({ scoreZusageAb: 550 }));
    speicher.loeschenAlles();
    expect(aktivesRegelwerk(speicher)).toBe(DATEI_REGELWERK);
    expect(legeVersionAn(speicher, mit({ scoreZusageAb: 560 }))!.version).toBe(2);
  });
});

describe('Kaputter Speicher', () => {
  const setze = (inhalt: string): void => storage.setItem(`mycredit.${SAMMLUNG_REGELWERK}`, inhalt);

  it.each(['{"version":2}', '42', '"zwei"', 'null', 'kein JSON'])('Sammlung %s: es gilt die Datei', (inhalt) => {
    setze(inhalt);
    expect(aktivesRegelwerk(speicher)).toBe(DATEI_REGELWERK);
    expect(legeVersionAn(speicher, mit({ scoreZusageAb: 550 }))!.version).toBe(2);
    expect(aktivesRegelwerk(speicher).version).toBe(2);
  });

  const ungueltig = [
    null,
    'Eintrag',
    { version: 4 },
    { version: 5, werte: null },
    { version: 6, werte: { ...DATEI, scoreZusageAb: '550' } },
    { version: 7, werte: { ...DATEI, quoteZusageBisProzent: 85 } },
    { version: 8, werte: { ...DATEI, pruefzinsProzent: -1 } },
    { version: 1, werte: { ...DATEI, scoreZusageAb: 550 } },
    { version: '99', werte: DATEI },
  ];

  it('ungültige Einträge zählen nicht, ihre Nummern werden nicht neu vergeben', () => {
    setze(JSON.stringify(ungueltig));
    expect(aktivesRegelwerk(speicher)).toBe(DATEI_REGELWERK);
    expect(() => legeVersionAn(speicher, mit({ scoreZusageAb: 550 }), 7)).toThrow(Error);
    expect(legeVersionAn(speicher, mit({ scoreZusageAb: 550 }))!.version).toBe(9);
    // Die alten Einträge bleiben stehen.
    expect(speicher.lesen<unknown[]>(SAMMLUNG_REGELWERK)!.slice(0, -1)).toEqual(ungueltig);
  });

  it('die höchste gültige Version gilt, auch neben ungültigen und unsortiert', () => {
    setze(
      JSON.stringify([
        { version: 3, werte: { ...DATEI, scoreZusageAb: 530 } },
        { version: 2, werte: { ...DATEI, scoreZusageAb: 520 } },
        { version: 4, werte: {} },
      ]),
    );
    expect(aktivesRegelwerk(speicher).version).toBe(3);
    expect(aktivesRegelwerk(speicher).entscheidung.scoreZusageAb).toBe(530);
    expect(legeVersionAn(speicher, mit({ scoreZusageAb: 540 }))!.version).toBe(5);
  });
});

describe('Prüfung der Werte (A-51, E02-REQ-31)', () => {
  it('die Datei-Werte sind gültig', () => {
    expect(pruefeWerte(DATEI)).toEqual({});
  });

  it.each<[Wertname, number]>([
    ['scoreZusageAb', 1000],
    ['scorePruefungAb', 450],
    ['quoteZusageBisProzent', 1],
    ['quotePruefungBisProzent', 100],
    ['pruefzinsProzent', 0],
    ['pruefzinsProzent', 100],
    ['pruefzinsProzent', 9.99],
    ['pauschaleGrundbetrag', 0],
    ['pauschaleGrundbetrag', 100000],
    ['pauschaleJeWeiterePerson', 0.29],
  ])('%s = %s ist gültig', (name, wert) => {
    expect(pruefeWerte(mit({ [name]: wert }))).toEqual({});
  });

  it.each<[Wertname, unknown]>([
    ['scoreZusageAb', 1001],
    ['scoreZusageAb', 599.5],
    ['scoreZusageAb', undefined],
    ['scorePruefungAb', 449],
    ['quoteZusageBisProzent', 0],
    ['quoteZusageBisProzent', 60.5],
    ['quotePruefungBisProzent', 101],
    ['pruefzinsProzent', 9.999],
    ['pruefzinsProzent', 100.01],
    ['pauschaleGrundbetrag', -1],
    ['pauschaleGrundbetrag', 100000.01],
    ['pauschaleJeWeiterePerson', Number.NaN],
    ['pauschaleJeWeiterePerson', Number.POSITIVE_INFINITY],
    ['pauschaleJeWeiterePerson', '300'],
  ])('%s = %s wird genau an diesem Feld beanstandet', (name, wert) => {
    expect(Object.keys(pruefeWerte({ ...DATEI, [name]: wert }))).toEqual([name]);
  });

  it.each<[Partial<Regelwerte>, Wertname[]]>([
    [{ quoteZusageBisProzent: 85, quotePruefungBisProzent: 80 }, ['quoteZusageBisProzent', 'quotePruefungBisProzent']],
    [{ quoteZusageBisProzent: 80 }, ['quoteZusageBisProzent', 'quotePruefungBisProzent']],
    [{ scorePruefungAb: 600 }, ['scorePruefungAb', 'scoreZusageAb']],
    [{ scorePruefungAb: 700 }, ['scorePruefungAb', 'scoreZusageAb']],
  ])('widersprüchlich: %o nennt beide Felder', (aenderung, namen) => {
    const beanstandungen = pruefeWerte(mit(aenderung));
    expect(Object.keys(beanstandungen).sort()).toEqual([...namen].sort());
    expect(beanstandungen[namen[0]!]).toMatch(/^„.+“ muss kleiner sein als „.+“\.$/);
    expect(beanstandungen[namen[0]!]).toBe(beanstandungen[namen[1]!]);
  });
});

describe('Neue Version gilt (E02-REQ-30, INV-1, INV-12)', () => {
  it('Zusage-Score 550: neuer Antrag zugesagt nach Version 2, der alte bleibt bei Version 1', () => {
    const alt = pruefe(560);
    expect([alt.entscheidung, alt.ausgeloesteRegeln, alt.regelwerkVersion]).toEqual([
      'MANUELLE_PRUEFUNG',
      ['EN-02'],
      1,
    ]);
    const altRoh = JSON.stringify(speicher.lesen<unknown[]>(SAMMLUNG_VERLAUF)![0]);

    legeVersionAn(speicher, mit({ scoreZusageAb: 550 }));
    const neu = pruefe(560);
    expect([neu.entscheidung, neu.ausgeloesteRegeln, neu.regelwerkVersion]).toEqual(['ZUGESAGT', ['EN-01'], 2]);
    expect(JSON.stringify(speicher.lesen<unknown[]>(SAMMLUNG_VERLAUF)![0])).toBe(altRoh);
    expect(leseAntraege(speicher).map((a) => a.status)).toEqual(['MANUELLE_PRUEFUNG', 'ZUGESAGT']);
  });

  it.each<[string, Partial<Regelwerte>, number, string, string[]]>([
    ['Prüf-Score', { scorePruefungAb: 561 }, 560, 'ABGELEHNT', ['EN-06']],
    ['Zusage-Quote', { quoteZusageBisProzent: 40 }, 700, 'MANUELLE_PRUEFUNG', ['EN-03']],
    ['Prüf-Quote', { quoteZusageBisProzent: 30, quotePruefungBisProzent: 40 }, 700, 'ABGELEHNT', ['EN-05']],
    ['Prüfzins', { pruefzinsProzent: 50 }, 700, 'MANUELLE_PRUEFUNG', ['EN-03']],
    ['Grundbetrag', { pauschaleGrundbetrag: 1700 }, 700, 'ABGELEHNT', ['HH-01']],
    ['je weitere Person', { pauschaleJeWeiterePerson: 1100 }, 700, 'ABGELEHNT', ['HH-01']],
  ])('der Wert „%s“ wirkt auf die Prüfung', (_name, aenderung, score, entscheidung, regeln) => {
    expect(pruefe(score).entscheidung).not.toBe(entscheidung);
    legeVersionAn(speicher, mit(aenderung));
    const eintrag = pruefe(score);
    expect([eintrag.entscheidung, eintrag.ausgeloesteRegeln, eintrag.regelwerkVersion]).toEqual([entscheidung, regeln, 2]);
  });

  it('Prüfzins und Pauschale stehen in den Kennzahlen', () => {
    legeVersionAn(speicher, mit({ pruefzinsProzent: 0, pauschaleGrundbetrag: 800, pauschaleJeWeiterePerson: 200 }));
    expect(pruefe(700).kennzahlen.haushaltsrechnung).toMatchObject({
      lebenshaltungspauschale: 1000,
      freiVerfuegbar: 1000,
      monatsrate: 277.78,
    });
  });
});
