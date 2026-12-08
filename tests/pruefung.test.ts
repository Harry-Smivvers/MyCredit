// Matrix-Fälle E02-S1: KO-Prüfung, Prüfablauf, Protokoll, Verlauf und simulierte Auskunftei.
// Haushaltsrechnung und Entscheidungstabelle (E02-S2) stehen in haushalt.test.ts.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import beispiel from '../specs/beispiele/antrag-beispiel.json' with { type: 'json' };
import { zeitstempel } from '../src/antrag/antragsnummer';
import { SAMMLUNG_ANTRAEGE, leseAntraege } from '../src/antrag/formular';
import {
  DEMO_PROFILE,
  SAMMLUNG_AUSKUNFTEI,
  STANDARDPROFIL,
  createAuskunftei,
  leseWahl,
  speichereWahl,
  type Auskunft,
} from '../src/auskunftei/auskunftei';
import { alterAm } from '../src/pruefung/ko';
import { fuehreUnderwritingDurch } from '../src/pruefung/underwriting';
import { SAMMLUNG_VERLAUF, leseVerlauf, type AutomatischeEntscheidung } from '../src/pruefung/verlauf';
import { DATEI_REGELWERK, type Regelwerk } from '../src/regelwerk/regelwerk';
import type { Antrag, AntragStatus } from '../src/schema/antrag';
import { MemoryStorage, createSpeicher, type Speicher } from '../src/storage/speicher';

const JETZT = new Date('2026-12-07T10:16:00+01:00');
const UNAUFFAELLIG: Auskunft = { score: 720, merkmale: [] };

let storage: Storage;
let speicher: Speicher;

beforeEach(() => {
  storage = new MemoryStorage();
  speicher = createSpeicher(storage);
});

interface Abweichung {
  nummer?: string;
  geburtsdatum?: string;
  antragstag?: string;
  wohnsitzland?: string;
  einwilligung?: boolean;
  status?: AntragStatus;
}

function antrag(a: Abweichung = {}): Antrag {
  const neu = structuredClone(beispiel) as Antrag;
  neu.antragsnummer = a.nummer ?? 'MC-2026-000001';
  neu.eingereichtAm = `${a.antragstag ?? '2026-12-02'}T10:15:00+01:00`;
  neu.antragsteller.geburtsdatum = a.geburtsdatum ?? '1990-05-15';
  neu.antragsteller.wohnsitzland = a.wohnsitzland ?? 'DE';
  neu.einwilligungen.auskunftei = a.einwilligung ?? true;
  neu.status = a.status ?? 'ERFASST';
  return neu;
}

const MINDERJAEHRIG = { geburtsdatum: '2009-01-01' };

/** Speichert den Antrag und prüft ihn mit einer Auskunftei, die `auskunft` meldet. */
function pruefe(a: Abweichung = {}, auskunft: Auskunft = UNAUFFAELLIG, regelwerk?: Regelwerk) {
  const neu = antrag(a);
  speicher.schreiben(SAMMLUNG_ANTRAEGE, [...leseAntraege(speicher), neu]);
  const abfragen = vi.fn((): Auskunft => structuredClone(auskunft));
  const ergebnis = fuehreUnderwritingDurch(neu.antragsnummer, {
    speicher,
    auskunftei: { abfragen },
    jetzt: () => JETZT,
    ...(regelwerk ? { regelwerk } : {}),
  });
  return { ergebnis, abfragen, eintrag: leseVerlauf(speicher, neu.antragsnummer)[0] as AutomatischeEntscheidung | undefined };
}

const status = (): AntragStatus[] => leseAntraege(speicher).map((a) => a.status);

describe('KO-01 Alter am Antragstag (E02-REQ-08)', () => {
  it.each([
    ['2008-12-03', '2026-12-02', 17, true],
    ['2008-12-02', '2026-12-02', 18, false],
    ['2008-12-01', '2026-12-02', 18, false],
    // Schalttag
    ['2008-02-29', '2026-02-28', 17, true],
    ['2008-02-29', '2026-03-01', 18, false],
  ])('geboren %s, Antragstag %s: %i Jahre', (geburtsdatum, antragstag, alter, abgelehnt) => {
    expect(alterAm(geburtsdatum, antragstag)).toBe(alter);
    const { ergebnis } = pruefe({ geburtsdatum, antragstag });
    expect(ergebnis.ausgeloesteRegeln).toEqual(abgelehnt ? ['KO-01'] : ['EN-01']);
  });

  it('wirft bei unlesbarem Datum statt die Prüfung zu bestehen', () => {
    expect(() => pruefe({ geburtsdatum: '' })).toThrow('Ungültiges Datum');
    expect(status()).toEqual(['ERFASST']);
    expect(leseVerlauf(speicher)).toEqual([]);
  });
});

describe('KO-02 bis KO-04', () => {
  it('Wohnsitz AT: abgelehnt mit KO-02 (E02-REQ-09)', () => {
    const { ergebnis } = pruefe({ wohnsitzland: 'AT' });
    expect(ergebnis).toEqual({ entscheidung: 'ABGELEHNT', ausgeloesteRegeln: ['KO-02'] });
  });

  it.each(['Privatinsolvenz', 'Eidesstattliche Versicherung', 'Haftbefehl zur Vermögensauskunft', 'Gekündigter Kredit'])(
    'hartes Merkmal %s: abgelehnt mit KO-03 (E02-REQ-10)',
    (merkmal) => {
      const { ergebnis } = pruefe({}, { score: 800, merkmale: [merkmal] });
      expect(ergebnis).toEqual({ entscheidung: 'ABGELEHNT', ausgeloesteRegeln: ['KO-03'] });
    },
  );

  it('weiches Merkmal: kein KO-03 (E02-REQ-11)', () => {
    const { ergebnis } = pruefe({}, { score: 640, merkmale: ['Mehrere Kreditanfragen in den letzten 12 Monaten'] });
    expect(ergebnis).toEqual({ entscheidung: 'ZUGESAGT', ausgeloesteRegeln: ['EN-01'] });
  });

  it('ohne Einwilligung: KO-04, keine Abfrage, Auskunft und Score leer (E02-REQ-07, -12)', () => {
    const { ergebnis, abfragen, eintrag } = pruefe({ einwilligung: false }, { score: 100, merkmale: ['Privatinsolvenz'] });
    expect(ergebnis).toEqual({ entscheidung: 'ABGELEHNT', ausgeloesteRegeln: ['KO-04'] });
    expect(abfragen).not.toHaveBeenCalled();
    expect(eintrag?.eingangswerte.auskunft).toBeNull();
    expect(eintrag?.eingangswerte.einwilligungAuskunftei).toBe(false);
    expect(eintrag?.kennzahlen.score).toBeNull();
  });

  it('mit Einwilligung: genau eine Abfrage ohne Angaben aus dem Antrag, auch bei anderem KO (INV-9, A-30)', () => {
    const { abfragen } = pruefe(MINDERJAEHRIG);
    expect(abfragen).toHaveBeenCalledTimes(1);
    expect(abfragen.mock.calls[0]).toEqual([]);
  });

  it('alle zutreffenden Regeln werden gespeichert (E02-REQ-21, INV-5)', () => {
    const { eintrag } = pruefe({ ...MINDERJAEHRIG, wohnsitzland: 'AT' }, { score: 250, merkmale: ['Privatinsolvenz'] });
    expect(eintrag?.ausgeloesteRegeln).toEqual(['KO-01', 'KO-02', 'KO-03']);
  });

  it('Schwellen und Merkmalsliste kommen aus dem übergebenen Regelwerk (INV-12)', () => {
    const anders: Regelwerk = {
      ...DATEI_REGELWERK,
      version: 99,
      ko: { mindestalter: 40, wohnsitzland: 'AT', harteMerkmale: ['Erfunden'] },
    };
    const { eintrag } = pruefe({}, { score: 720, merkmale: ['Erfunden'] }, anders);
    expect(eintrag?.ausgeloesteRegeln).toEqual(['KO-01', 'KO-02', 'KO-03']);
    expect(eintrag?.regelwerkVersion).toBe(99);
  });
});

describe('Protokoll und Status (E02-REQ-13, -14, -22, -23; INV-1, INV-10)', () => {
  it('speichert ABGELEHNT und das vollständige Protokoll ohne Namen', () => {
    const { eintrag } = pruefe(MINDERJAEHRIG);
    expect(status()).toEqual(['ABGELEHNT']);
    expect(eintrag).toEqual({
      art: 'AUTOMATISCHE_ENTSCHEIDUNG',
      antragsnummer: 'MC-2026-000001',
      zeitpunkt: zeitstempel(JETZT),
      regelwerkVersion: 1,
      entscheidung: 'ABGELEHNT',
      ausgeloesteRegeln: ['KO-01'],
      eingangswerte: {
        antragstag: '2026-12-02',
        geburtsdatum: '2009-01-01',
        wohnsitzland: 'DE',
        einwilligungAuskunftei: true,
        haushalt: beispiel.haushalt,
        kreditwunsch: { kreditbetrag: 10000, laufzeitMonate: 36 },
        auskunft: { score: 720, merkmale: [] },
      },
      kennzahlen: { alterJahre: 17, score: 720, haushaltsrechnung: null },
    });
    const roh = storage.getItem(`mycredit.${SAMMLUNG_VERLAUF}`) ?? '';
    expect(roh).not.toContain('Mustermann');
    expect(roh).not.toContain('Max');
  });

  it('ändert nur den Status des geprüften Antrags', () => {
    const anderer = antrag({ nummer: 'MC-2026-000009' });
    speicher.schreiben(SAMMLUNG_ANTRAEGE, [anderer]);
    pruefe(MINDERJAEHRIG);
    expect(leseAntraege(speicher)).toEqual([anderer, { ...antrag(MINDERJAEHRIG), status: 'ABGELEHNT' }]);
  });

  it('hängt die zweite Entscheidung an und lässt den ersten Eintrag unverändert (E02-REQ-24)', () => {
    pruefe(MINDERJAEHRIG);
    const erster = structuredClone(leseVerlauf(speicher)[0]);
    pruefe({ nummer: 'MC-2026-000002', wohnsitzland: 'AT' });
    expect(leseVerlauf(speicher)).toHaveLength(2);
    expect(leseVerlauf(speicher)[0]).toEqual(erster);
    expect((leseVerlauf(speicher, 'MC-2026-000002') as AutomatischeEntscheidung[]).map((e) => e.ausgeloesteRegeln)).toEqual([['KO-02']]);
  });

  it('wirft bei unbekannter Antragsnummer und speichert nichts', () => {
    speicher.schreiben(SAMMLUNG_ANTRAEGE, [antrag()]);
    const abfragen = vi.fn(() => UNAUFFAELLIG);
    expect(() => fuehreUnderwritingDurch('MC-2026-999999', { speicher, auskunftei: { abfragen } })).toThrow(
      'Unbekannte Antragsnummer',
    );
    expect(abfragen).not.toHaveBeenCalled();
    expect(leseVerlauf(speicher)).toEqual([]);
    expect(status()).toEqual(['ERFASST']);
  });

  it.each(['MANUELLE_PRUEFUNG', 'RUECKFRAGE', 'ZUGESAGT', 'ABGELEHNT'] as const)(
    'wirft bei Status %s und speichert nichts (A-29)',
    (alt) => {
      expect(() => pruefe({ ...MINDERJAEHRIG, status: alt })).toThrow('geprüft wird nur ERFASST');
      expect(leseVerlauf(speicher)).toEqual([]);
      expect(status()).toEqual([alt]);
    },
  );
});

describe('Simulierte Auskunftei (E02-REQ-04, -05)', () => {
  const abfragen = () => createAuskunftei(speicher).abfragen();

  it('hat neun Profile; ohne Wahl gilt das Standardprofil', () => {
    expect(DEMO_PROFILE.map((p) => [p.id, p.score, [...p.merkmale]])).toEqual([
      ['unauffaellig', 720, []],
      ['sehr-gut', 800, []],
      ['mittel', 520, []],
      ['niedrig', 400, []],
      ['viele-anfragen', 640, ['Mehrere Kreditanfragen in den letzten 12 Monaten']],
      ['privatinsolvenz', 250, ['Privatinsolvenz']],
      ['eidesstattliche-versicherung', 260, ['Eidesstattliche Versicherung']],
      ['haftbefehl', 220, ['Haftbefehl zur Vermögensauskunft']],
      ['gekuendigter-kredit', 300, ['Gekündigter Kredit']],
    ]);
    expect(STANDARDPROFIL.id).toBe('unauffaellig');
    expect(abfragen()).toEqual({ score: 720, merkmale: [] });
  });

  it('liest die Wahl bei jeder Abfrage; sie übersteht das Neuladen', () => {
    const auskunftei = createAuskunftei(speicher);
    speichereWahl(speicher, { profil: 'privatinsolvenz', score: 250 });
    expect(auskunftei.abfragen()).toEqual({ score: 250, merkmale: ['Privatinsolvenz'] });
    speichereWahl(speicher, { profil: 'mittel', score: 530 });
    expect(auskunftei.abfragen()).toEqual({ score: 530, merkmale: [] });
    speicher = createSpeicher(storage);
    expect(leseWahl(speicher)).toEqual({ profil: 'mittel', score: 530 });
  });

  it.each(['{"profil":"unbekannt","score":10}', '"mittel"', 'null', '42', 'kein JSON'])(
    'kaputter Wert %s ergibt das Standardprofil',
    (roh) => {
      storage.setItem(`mycredit.${SAMMLUNG_AUSKUNFTEI}`, roh);
      expect(abfragen()).toEqual({ score: 720, merkmale: [] });
    },
  );

  it('ungültiger Score bei bekanntem Profil ergibt den Profil-Score (A-39)', () => {
    storage.setItem(`mycredit.${SAMMLUNG_AUSKUNFTEI}`, '{"profil":"niedrig","score":"900"}');
    expect(leseWahl(speicher)).toEqual({ profil: 'niedrig', score: 400 });
  });

  it.each([-1, 1001, 12.5, Number.NaN])('speichert den Score %s nicht', (score) => {
    expect(() => speichereWahl(speicher, { profil: 'mittel', score })).toThrow('Ungültiger Score');
    expect(speicher.lesen(SAMMLUNG_AUSKUNFTEI)).toBeUndefined();
  });

  it.each([0, 1000])('erlaubt den Grenzwert %i', (score) => {
    speichereWahl(speicher, { profil: 'mittel', score });
    expect(abfragen().score).toBe(score);
  });
});
