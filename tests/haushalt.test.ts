// Matrix-Fälle E02-S2: Haushaltsrechnung, Prüfrate, Belastungsquote, Entscheidungstabelle und der
// Prüfablauf für Anträge ohne KO-Kriterium.
import { beforeEach, describe, expect, it } from 'vitest';
import beispiel from '../specs/beispiele/antrag-beispiel.json' with { type: 'json' };
import { zeitstempel } from '../src/antrag/antragsnummer';
import { SAMMLUNG_ANTRAEGE, leseAntraege } from '../src/antrag/formular';
import { entscheide } from '../src/pruefung/entscheidung';
import {
  belastungsquoteProzent,
  freiVerfuegbar,
  lebenshaltungspauschale,
  monatsrate,
  rechneHaushalt,
} from '../src/pruefung/haushalt';
import { fuehreUnderwritingDurch } from '../src/pruefung/underwriting';
import { leseVerlauf, type AutomatischeEntscheidung } from '../src/pruefung/verlauf';
import { DATEI_REGELWERK, type Regelwerk } from '../src/regelwerk/regelwerk';
import type { Antrag } from '../src/schema/antrag';
import { MemoryStorage, createSpeicher, type Speicher } from '../src/storage/speicher';

const JETZT = new Date('2026-12-07T10:16:00+01:00');
const { haushalt: PARAMETER, entscheidung: SCHWELLEN } = DATEI_REGELWERK;

const haushalt = (
  nettoeinkommen: number,
  wohnkosten = 900,
  sonstigeAusgaben = 200,
  kreditraten = 0,
  personenImHaushalt = 1,
): Antrag['haushalt'] => ({ nettoeinkommen, wohnkosten, sonstigeAusgaben, kreditraten, personenImHaushalt });

describe('Haushaltsrechnung (E02-REQ-15, -16)', () => {
  it.each([
    [1, 900],
    [2, 1200],
    [4, 1800],
  ])('%i Personen: Pauschale %i €', (personen, pauschale) => {
    expect(lebenshaltungspauschale(personen, PARAMETER)).toBe(pauschale);
  });

  it.each([
    [haushalt(3000, 900, 200, 0, 1), 1000],
    [haushalt(4000, 1200, 300, 200, 3), 800],
    [haushalt(1800, 800, 100, 0, 1), 0],
    [haushalt(1800, 800, 300, 0, 1), -200],
    // Cent-Beträge ohne Float-Reste
    [haushalt(3000.3, 900.1, 200.1, 0.1), 1000],
    [haushalt(2000.01, 800.5, 299.5, 0.02), -0.01],
    [haushalt(2000.3, 0.1, 0.2), 1100],
  ])('%o: frei %d €', (angaben, frei) => {
    expect(freiVerfuegbar(angaben, PARAMETER)).toBe(frei);
  });
});

describe('Prüfrate und Belastungsquote (E02-REQ-18, -19)', () => {
  it.each([
    [5000, 24, 230.49],
    [10000, 36, 322.2],
    [20000, 48, 506.29],
  ])('%i € über %i Monate: %d €', (betrag, monate, rate) => {
    expect(monatsrate(betrag, monate, DATEI_REGELWERK.pruefzinsProzent)).toBe(rate);
  });

  it('ohne Zins wird gleichmäßig geteilt', () => {
    expect(monatsrate(1000, 12, 0)).toBe(83.33);
  });

  it('die Quote bleibt ungerundet', () => {
    expect(belastungsquoteProzent(1000, 322.2)).toBe(32.22);
    expect(belastungsquoteProzent(800, 506.29)).toBeCloseTo(63.28625, 8);
  });

  it.each([0, -200])('frei %i €: keine Quote (A-41)', (frei) => {
    expect(belastungsquoteProzent(frei, 322.2)).toBeNull();
  });

  it('rechneHaushalt liefert alle Kennzahlen', () => {
    expect(rechneHaushalt(haushalt(3000), beispiel.kreditwunsch, DATEI_REGELWERK)).toEqual({
      lebenshaltungspauschale: 900,
      freiVerfuegbar: 1000,
      monatsrate: 322.2,
      belastungsquoteProzent: 32.22,
    });
  });
});

describe('Entscheidungstabelle (E02-REQ-17, -20, -21; INV-5, INV-10)', () => {
  // Bei 1.000 € frei entspricht eine Rate von 400 € einer Quote von 40 %.
  it.each([
    [40, 700, 'ZUGESAGT', ['EN-01']],
    [40, 500, 'MANUELLE_PRUEFUNG', ['EN-02']],
    [70, 700, 'MANUELLE_PRUEFUNG', ['EN-03']],
    [70, 500, 'ABGELEHNT', ['EN-04']],
    [90, 800, 'ABGELEHNT', ['EN-05']],
    [40, 400, 'ABGELEHNT', ['EN-06']],
    [60, 700, 'ZUGESAGT', ['EN-01']],
    [60.1, 700, 'MANUELLE_PRUEFUNG', ['EN-03']],
    [80, 700, 'MANUELLE_PRUEFUNG', ['EN-03']],
    [80.1, 700, 'ABGELEHNT', ['EN-05']],
    [40, 600, 'ZUGESAGT', ['EN-01']],
    [40, 599, 'MANUELLE_PRUEFUNG', ['EN-02']],
    [40, 450, 'MANUELLE_PRUEFUNG', ['EN-02']],
    [40, 449, 'ABGELEHNT', ['EN-06']],
    // Zwischenzone
    [70, 449, 'ABGELEHNT', ['EN-06']],
    [70, 450, 'ABGELEHNT', ['EN-04']],
    [70, 599, 'ABGELEHNT', ['EN-04']],
    [70, 600, 'MANUELLE_PRUEFUNG', ['EN-03']],
    // Zwei Gründe
    [90, 400, 'ABGELEHNT', ['EN-05', 'EN-06']],
  ] as const)('Quote %d %%, Score %i: %s', (quote, score, entscheidung, regeln) => {
    expect(entscheide({ freiVerfuegbar: 1000, monatsrate: quote * 10, score }, SCHWELLEN)).toEqual({
      entscheidung,
      ausgeloesteRegeln: regeln,
    });
  });

  it.each([
    [0, 720, ['HH-01']],
    [-200, 720, ['HH-01']],
    [0, 500, ['HH-01']],
    [0, 400, ['HH-01', 'EN-06']],
    [-200, 400, ['HH-01', 'EN-06']],
  ] as const)('frei %i €, Score %i: abgelehnt', (frei, score, regeln) => {
    expect(entscheide({ freiVerfuegbar: frei, monatsrate: 322.2, score }, SCHWELLEN)).toEqual({
      entscheidung: 'ABGELEHNT',
      ausgeloesteRegeln: regeln,
    });
  });

  // Krumme Beträge: 322,20 € sind genau 60 % von 537,00 € und genau 80 % von 402,75 €;
  // 506,31 € sind genau 60 % von 843,85 €.
  it.each([
    [537, 322.2, 700, 'EN-01'],
    [536.99, 322.2, 700, 'EN-03'],
    [843.85, 506.31, 700, 'EN-01'],
    [843.84, 506.31, 700, 'EN-03'],
    [402.75, 322.2, 700, 'EN-03'],
    [402.74, 322.2, 700, 'EN-05'],
    [402.75, 322.2, 500, 'EN-04'],
    [402.74, 322.2, 500, 'EN-05'],
  ] as const)('frei %d €, Rate %d €, Score %i: %s (A-40)', (frei, rate, score, regel) => {
    expect(entscheide({ freiVerfuegbar: frei, monatsrate: rate, score }, SCHWELLEN).ausgeloesteRegeln).toEqual([regel]);
  });
});

describe('Prüfablauf ohne KO-Kriterium (E02-REQ-17, -22; INV-1, INV-10)', () => {
  let speicher: Speicher;

  beforeEach(() => {
    speicher = createSpeicher(new MemoryStorage());
  });

  function pruefe(nettoeinkommen: number, score: number, regelwerk?: Regelwerk, geburtsdatum = '1990-05-15') {
    const antrag = structuredClone(beispiel) as Antrag;
    antrag.haushalt = haushalt(nettoeinkommen);
    antrag.antragsteller.geburtsdatum = geburtsdatum;
    speicher.schreiben(SAMMLUNG_ANTRAEGE, [antrag]);
    const ergebnis = fuehreUnderwritingDurch(antrag.antragsnummer, {
      speicher,
      auskunftei: { abfragen: () => ({ score, merkmale: [] }) },
      jetzt: () => JETZT,
      ...(regelwerk ? { regelwerk } : {}),
    });
    const eintraege = leseVerlauf(speicher) as AutomatischeEntscheidung[];
    expect(eintraege).toHaveLength(1);
    return { ergebnis, eintrag: eintraege[0]!, status: leseAntraege(speicher)[0]!.status };
  }

  // Netto 2.805,50 € ergibt 805,50 € frei, bei 322,20 € Rate also 40 %.
  it('speichert ZUGESAGT mit dem vollständigen Protokoll', () => {
    const { ergebnis, eintrag, status } = pruefe(2805.5, 700);
    expect(ergebnis).toEqual({ entscheidung: 'ZUGESAGT', ausgeloesteRegeln: ['EN-01'] });
    expect(status).toBe('ZUGESAGT');
    expect(eintrag).toEqual({
      art: 'AUTOMATISCHE_ENTSCHEIDUNG',
      antragsnummer: 'MC-2026-000001',
      zeitpunkt: zeitstempel(JETZT),
      regelwerkVersion: 1,
      entscheidung: 'ZUGESAGT',
      ausgeloesteRegeln: ['EN-01'],
      eingangswerte: {
        antragstag: '2026-12-02',
        geburtsdatum: '1990-05-15',
        wohnsitzland: 'DE',
        einwilligungAuskunftei: true,
        haushalt: haushalt(2805.5),
        kreditwunsch: { kreditbetrag: 10000, laufzeitMonate: 36 },
        auskunft: { score: 700, merkmale: [] },
      },
      kennzahlen: {
        alterJahre: 36,
        score: 700,
        haushaltsrechnung: {
          lebenshaltungspauschale: 900,
          freiVerfuegbar: 805.5,
          monatsrate: 322.2,
          belastungsquoteProzent: 40,
        },
      },
    });
  });

  it('speichert MANUELLE_PRUEFUNG mit EN-02', () => {
    const { ergebnis, status } = pruefe(2805.5, 500);
    expect(ergebnis).toEqual({ entscheidung: 'MANUELLE_PRUEFUNG', ausgeloesteRegeln: ['EN-02'] });
    expect(status).toBe('MANUELLE_PRUEFUNG');
  });

  it.each([
    [2000, 720, 0, ['HH-01']],
    [1800, 720, -200, ['HH-01']],
    [2000, 400, 0, ['HH-01', 'EN-06']],
  ] as const)('Netto %i €, Score %i: ABGELEHNT ohne Quote (A-41)', (netto, score, frei, regeln) => {
    const { ergebnis, eintrag, status } = pruefe(netto, score);
    expect(ergebnis).toEqual({ entscheidung: 'ABGELEHNT', ausgeloesteRegeln: regeln });
    expect(status).toBe('ABGELEHNT');
    expect(eintrag.ausgeloesteRegeln).toEqual(regeln);
    expect(eintrag.kennzahlen.haushaltsrechnung).toEqual({
      lebenshaltungspauschale: 900,
      freiVerfuegbar: frei,
      monatsrate: 322.2,
      belastungsquoteProzent: null,
    });
  });

  it('KO bleibt ohne Haushaltsrechnung (INV-10)', () => {
    const { ergebnis, eintrag } = pruefe(2805.5, 700, undefined, '2009-01-01');
    expect(ergebnis).toEqual({ entscheidung: 'ABGELEHNT', ausgeloesteRegeln: ['KO-01'] });
    expect(eintrag.kennzahlen.haushaltsrechnung).toBeNull();
  });

  it('Pauschale, Prüfzins und Schwellen kommen aus dem übergebenen Regelwerk (INV-12)', () => {
    const anders: Regelwerk = {
      ...DATEI_REGELWERK,
      version: 99,
      haushalt: { pauschaleGrundbetrag: 400, pauschaleJeWeiterePerson: 100 },
      pruefzinsProzent: 0,
      entscheidung: { quoteZusageBisProzent: 10, quotePruefungBisProzent: 20, scoreZusageAb: 900, scorePruefungAb: 800 },
    };
    // frei 2.805,50 − 1.100 − 400 = 1.305,50 €; Rate 277,78 € = 21,3 %.
    const { ergebnis, eintrag } = pruefe(2805.5, 700, anders);
    expect(ergebnis).toEqual({ entscheidung: 'ABGELEHNT', ausgeloesteRegeln: ['EN-05', 'EN-06'] });
    expect(eintrag.regelwerkVersion).toBe(99);
    expect(eintrag.kennzahlen.haushaltsrechnung).toMatchObject({
      lebenshaltungspauschale: 400,
      freiVerfuegbar: 1305.5,
      monatsrate: 277.78,
    });
  });
});
