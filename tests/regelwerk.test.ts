// Regelwerk v1 Wert für Wert (E02-REQ-02, -03) und unveränderlich (E02-REQ-25).
import { describe, expect, it } from 'vitest';
import mitteilung from '../specs/features/06-mitteilung.feature?raw';
import { DATEI_REGELWERK, type RegelId, type Regelwerk } from '../src/regelwerk/regelwerk';

/** Zeilen der Tabelle „Grundtexte zu den ausgelösten Regeln“; andere Tabellen zählen nicht. */
const grundriss = mitteilung.split('Szenariogrundriss: Grundtexte zu den ausgelösten Regeln')[1]!.split('Szenario:')[0]!;
const tabelle = [...grundriss.matchAll(/^[ \t]*\|[ \t]*((?:KO|HH|EN)-\d{2})[ \t]*\|[ \t]*(.+?)[ \t]*\|[ \t]*\r?$/gm)].map(
  (t) => [t[1] as RegelId, t[2]!] as const,
);

describe('Regelwerk v1', () => {
  it('enthält die Parameter aus 02 bis 04', () => {
    const { regeln, ...parameter } = DATEI_REGELWERK;
    expect(parameter).toEqual({
      version: 1,
      ko: {
        mindestalter: 18,
        wohnsitzland: 'DE',
        harteMerkmale: [
          'Privatinsolvenz',
          'Eidesstattliche Versicherung',
          'Haftbefehl zur Vermögensauskunft',
          'Gekündigter Kredit',
        ],
      },
      haushalt: { pauschaleGrundbetrag: 900, pauschaleJeWeiterePerson: 300 },
      pruefzinsProzent: 9.9,
      entscheidung: {
        quoteZusageBisProzent: 60,
        quotePruefungBisProzent: 80,
        scoreZusageAb: 600,
        scorePruefungAb: 450,
      },
      sollzins: [
        { scoreAb: 750, zinsProzent: 5.9 },
        { scoreAb: 600, zinsProzent: 7.9 },
        { scoreAb: 450, zinsProzent: 9.9 },
      ],
      // Zusätze der Mitteilung (E03-REQ-09, -10; A-11, A-12).
      mitteilung: {
        schuldnerberatungBei: ['KO-03', 'HH-01', 'EN-04', 'EN-05'],
        auskunftGenanntBei: ['KO-03', 'EN-02', 'EN-04', 'EN-06'],
      },
    });
    expect(Object.keys(regeln)).toEqual([
      'KO-01',
      'KO-02',
      'KO-03',
      'KO-04',
      'HH-01',
      'EN-01',
      'EN-02',
      'EN-03',
      'EN-04',
      'EN-05',
      'EN-06',
    ]);
  });

  it('übernimmt die Grundtexte wörtlich aus 06-mitteilung.feature', () => {
    expect(tabelle.map(([regel]) => regel)).toEqual([
      'KO-01',
      'KO-02',
      'KO-03',
      'KO-04',
      'HH-01',
      'EN-04',
      'EN-05',
      'EN-06',
    ]);
    for (const [regel, grundtext] of tabelle) {
      expect(DATEI_REGELWERK.regeln[regel].grundtext, regel).toBe(grundtext);
    }
  });

  it('hat Grundtexte in Alltagssprache für EN-01 bis EN-03 (A-33)', () => {
    expect(DATEI_REGELWERK.regeln['EN-01'].grundtext).toBe('Ihr Einkommen und die Auskunft sprechen für den Kredit.');
    expect(DATEI_REGELWERK.regeln['EN-02'].grundtext).toBe(
      'Ihr Score bei der Auskunftei liegt im Grenzbereich.',
    );
    expect(DATEI_REGELWERK.regeln['EN-03'].grundtext).toBe(
      'Die Rate liegt im Vergleich zu Ihrem freien Geld im Grenzbereich.',
    );
  });

  // Der Typ verbietet das Schreiben schon beim Übersetzen; hier zählt die Laufzeit.
  const schreibzugriffe: [string, (r: any) => void][] = [
    ['Version', (r) => (r.version = 2)],
    ['Schwelle', (r) => (r.ko.mindestalter = 16)],
    ['Zinsstaffel', (r) => (r.sollzins[0].zinsProzent = 1)],
    ['Liste ergänzen', (r) => r.ko.harteMerkmale.push('Neu')],
    ['Listeneintrag', (r) => (r.ko.harteMerkmale[0] = 'Neu')],
    ['Grundtext', (r) => (r.regeln['KO-01'].grundtext = 'Neu')],
    ['neue Regel', (r) => (r.regeln['KO-99'] = { grundtext: 'Neu' })],
    ['Regel löschen', (r) => delete r.regeln['KO-01']],
  ];

  it.each(schreibzugriffe)('weist den Schreibzugriff „%s“ mit TypeError ab', (_name, schreibe) => {
    const vorher = JSON.stringify(DATEI_REGELWERK);
    expect(() => schreibe(DATEI_REGELWERK as Regelwerk)).toThrow(TypeError);
    expect(JSON.stringify(DATEI_REGELWERK)).toBe(vorher);
  });
});
