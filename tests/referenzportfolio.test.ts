// Referenzportfolio v1 und Portfolio-Lauf (E02-REQ-26, -27; OQ-4, OKR-3, OKR-4; A-42, A-43).
import { describe, expect, it } from 'vitest';
import daten from '../specs/referenzportfolio/referenzportfolio-v1.json' with { type: 'json' };
import { laufePortfolio, type Referenzfall, type Referenzportfolio } from '../scripts/portfolio';
import { SAMMLUNG_ANTRAEGE, leseAntraege } from '../src/antrag/formular';
import { istGueltigerScore } from '../src/auskunftei/auskunftei';
import { fuehreUnderwritingDurch } from '../src/pruefung/underwriting';
import { SAMMLUNG_VERLAUF, leseVerlauf, type AutomatischeEntscheidung } from '../src/pruefung/verlauf';
import { DATEI_REGELWERK } from '../src/regelwerk/regelwerk';
import { validateAntrag } from '../src/schema/antrag';

const portfolio = daten as Referenzportfolio;

const kopie = (): Referenzportfolio => structuredClone(portfolio);
const fall = (p: Referenzportfolio, id: string): Referenzfall => p.faelle.find((f) => f.id === id)!;
const anzahl = (bedingung: (f: Referenzfall) => boolean): number => portfolio.faelle.filter(bedingung).length;
const regeln = (f: Referenzfall): string => f.erwartet.regeln.join('+');
const nurKo = (f: Referenzfall): boolean => f.erwartet.regeln.every((r) => r.startsWith('KO-'));

describe('Datei referenzportfolio-v1.json', () => {
  it('hat 50 Fälle mit eigener Kennung, gültigen Anträgen, fester Auskunft und Herleitung', () => {
    expect(portfolio.version).toBe(1);
    expect(portfolio.stichtag).toBe('2026-12-07T12:00:00Z');
    expect(portfolio.faelle.map((f) => f.id)).toEqual(
      Array.from({ length: 50 }, (_, i) => `RP-${String(i + 1).padStart(2, '0')}`),
    );
    for (const f of portfolio.faelle) {
      const antrag = { antragsnummer: f.id, eingereichtAm: portfolio.stichtag, status: 'ERFASST', ...f.daten };
      expect(validateAntrag(antrag).gueltig, f.id).toBe(true);
      expect(istGueltigerScore(f.auskunft.score), f.id).toBe(true);
      expect(f.herleitung, f.id).not.toBe('');
      expect(f.beschreibung, f.id).not.toBe('');
      // Namen sind offensichtlich erfunden.
      expect(f.daten.antragsteller.vorname, f.id).toBe('Fiktiv');
      expect(f.daten.antragsteller.nachname, f.id).toMatch(/^Testfall-\d{2}$/);
    }
  });

  it('hat die Mischung aus A-42', () => {
    expect(anzahl((f) => f.erwartet.entscheidung === 'ZUGESAGT' && regeln(f) === 'EN-01')).toBe(26);
    expect(anzahl((f) => f.erwartet.entscheidung === 'MANUELLE_PRUEFUNG' && regeln(f) === 'EN-02')).toBe(2);
    expect(anzahl((f) => f.erwartet.entscheidung === 'MANUELLE_PRUEFUNG' && regeln(f) === 'EN-03')).toBe(2);
    const abgelehnt = portfolio.faelle.filter((f) => f.erwartet.entscheidung === 'ABGELEHNT');
    expect(abgelehnt).toHaveLength(20);

    const ko = abgelehnt.filter(nurKo);
    expect(ko).toHaveLength(10);
    expect(ko.map(regeln).sort()).toEqual(
      ['KO-01', 'KO-01', 'KO-01+KO-02+KO-03', 'KO-02', 'KO-02', 'KO-03', 'KO-03', 'KO-03', 'KO-04', 'KO-04'].sort(),
    );
    expect(new Set(ko.filter((f) => regeln(f) === 'KO-03').flatMap((f) => f.auskunft.merkmale)).size).toBe(3);

    expect(abgelehnt.filter((f) => f.erwartet.regeln.includes('HH-01')).map(regeln).sort()).toEqual(
      ['HH-01', 'HH-01', 'HH-01+EN-06'].sort(),
    );
    expect(
      abgelehnt
        .filter((f) => !nurKo(f) && !f.erwartet.regeln.includes('HH-01'))
        .map(regeln)
        .sort(),
    ).toEqual(['EN-04', 'EN-04', 'EN-05', 'EN-05', 'EN-05+EN-06', 'EN-06', 'EN-06']);
  });

  it('enthält die genannten Grenzfälle', () => {
    const zusagen = portfolio.faelle.filter((f) => f.erwartet.entscheidung === 'ZUGESAGT');
    expect(zusagen.some((f) => f.daten.antragsteller.geburtsdatum === '2008-12-07')).toBe(true);
    expect(zusagen.some((f) => f.auskunft.score === 600)).toBe(true);
    expect(zusagen.some((f) => f.herleitung.includes('Quote 60,00 %'))).toBe(true);
    expect(zusagen.some((f) => f.auskunft.merkmale.length > 0)).toBe(true);
    expect(new Set(zusagen.map((f) => f.daten.haushalt.personenImHaushalt))).toEqual(new Set([1, 2, 3, 4, 5]));
    expect(new Set(zusagen.map((f) => f.daten.kreditwunsch.verwendungszweck)).size).toBe(8);
    expect(new Set(zusagen.map((f) => f.daten.antragsteller.beschaeftigungsart)).size).toBe(7);
    const scores = (r: string): number[] =>
      portfolio.faelle.filter((f) => regeln(f) === r).map((f) => f.auskunft.score);
    expect(scores('EN-02').sort()).toEqual([450, 599]);
    expect(scores('EN-06')).toContain(449);
    expect(portfolio.faelle.some((f) => f.daten.antragsteller.geburtsdatum === '2008-12-08')).toBe(true);
  });
});

describe('Portfolio-Lauf (E02-REQ-26, -27)', () => {
  it('ist grün: OKR-3 92 %, OKR-4 100 %, alle elf Regeln ausgelöst', () => {
    const bericht = laufePortfolio(portfolio);
    expect(bericht.faelle.filter((f) => f.abweichungen.length > 0)).toEqual([]);
    expect(bericht.okr3Prozent).toBeGreaterThanOrEqual(90);
    expect([bericht.automatisch, bericht.okr3Prozent]).toEqual([46, 92]);
    expect([bericht.getroffen, bericht.okr4Prozent]).toEqual([50, 100]);
    expect(bericht.nachEntscheidung).toEqual({ ZUGESAGT: 26, ABGELEHNT: 20, MANUELLE_PRUEFUNG: 4 });
    expect(Object.keys(bericht.nachRegel)).toHaveLength(11);
    expect(Object.values(bericht.nachRegel).every((n) => n > 0)).toBe(true);
    expect(bericht.fehlendeRegeln).toEqual([]);
    expect(bericht.fehler).toEqual([]);
  });

  it('wird rot bei falscher erwarteter Entscheidung und benennt den Fall', () => {
    const p = kopie();
    fall(p, 'RP-01').erwartet.entscheidung = 'ABGELEHNT';
    const bericht = laufePortfolio(p);
    expect(bericht.okr4Prozent).toBe(98);
    expect(bericht.faelle[0]!.abweichungen).toEqual(['Entscheidung ZUGESAGT statt ABGELEHNT']);
    expect(bericht.fehler).toEqual(['OKR-4 98,0 % liegt unter 100 %; abweichend: RP-01']);
  });

  it.each([
    ['zu wenige Regeln', ['KO-01', 'KO-02']],
    ['zu viele Regeln', ['KO-01', 'KO-02', 'KO-03', 'KO-04']],
  ] as const)('wird rot bei falscher Regelmenge: %s', (_, falsch) => {
    const p = kopie();
    fall(p, 'RP-40').erwartet.regeln = [...falsch];
    const bericht = laufePortfolio(p);
    expect(bericht.getroffen).toBe(49);
    expect(bericht.fehler.join()).toContain('RP-40');
  });

  it('vergleicht die Regeln ohne Reihenfolge', () => {
    const p = kopie();
    fall(p, 'RP-40').erwartet.regeln.reverse();
    expect(laufePortfolio(p).fehler).toEqual([]);
  });

  it('wird rot, wenn eine Regel nie ausgelöst wird, und benennt sie', () => {
    const p = kopie();
    p.faelle = p.faelle.filter((f) => !f.erwartet.regeln.includes('EN-04'));
    const bericht = laufePortfolio(p);
    expect(bericht.okr4Prozent).toBe(100);
    expect(bericht.fehlendeRegeln).toEqual(['EN-04']);
    expect(bericht.fehler).toEqual(['Regel(n) nie ausgelöst: EN-04']);
  });

  it('wird rot, wenn OKR-3 unter 90 % liegt (6 Grenzfälle von 52)', () => {
    const p = kopie();
    for (const id of ['RP-27', 'RP-29']) p.faelle.push({ ...fall(p, id), id: `${id}-b` });
    const bericht = laufePortfolio(p);
    expect(bericht.getroffen).toBe(52);
    expect(bericht.fehler).toEqual(['OKR-3 88,5 % liegt unter 90 %']);
  });

  it('zählt einen abgewiesenen Fall als falsch und nicht als automatisch', () => {
    const p = kopie();
    fall(p, 'RP-01').daten.kreditwunsch.kreditbetrag = 1;
    const bericht = laufePortfolio(p);
    expect([bericht.automatisch, bericht.getroffen]).toEqual([45, 49]);
    expect(bericht.faelle[0]!.abweichungen[0]).toMatch(/^abgewiesen: /);
  });

  it('wird bei leerem Portfolio rot', () => {
    expect(laufePortfolio({ ...portfolio, faelle: [] }).fehler).toHaveLength(3);
  });

  it.each([
    [
      'ohne Protokoll',
      (o: Parameters<typeof fuehreUnderwritingDurch>[1]) => {
        o.speicher.schreiben(SAMMLUNG_VERLAUF, []);
      },
      '0 Protokolle statt genau eines',
    ],
    [
      'doppeltes Protokoll',
      (o: Parameters<typeof fuehreUnderwritingDurch>[1]) => {
        o.speicher.schreiben(SAMMLUNG_VERLAUF, [...leseVerlauf(o.speicher), ...leseVerlauf(o.speicher)]);
      },
      '2 Protokolle statt genau eines',
    ],
    [
      'Protokoll ohne Eingangswerte',
      (o: Parameters<typeof fuehreUnderwritingDurch>[1]) => {
        o.speicher.schreiben(
          SAMMLUNG_VERLAUF,
          (leseVerlauf(o.speicher) as AutomatischeEntscheidung[]).map(({ eingangswerte: _, ...rest }) => rest),
        );
      },
      'Protokoll unvollständig: Eingangswerte',
    ],
    [
      'Protokoll mit falschem Antragstag',
      (o: Parameters<typeof fuehreUnderwritingDurch>[1]) => {
        o.speicher.schreiben(
          SAMMLUNG_VERLAUF,
          (leseVerlauf(o.speicher) as AutomatischeEntscheidung[]).map((e) => ({
            ...e,
            eingangswerte: { ...e.eingangswerte, antragstag: '2026-12-06' },
          })),
        );
      },
      'Protokoll unvollständig: Eingangswerte',
    ],
    [
      'Status passt nicht',
      (o: Parameters<typeof fuehreUnderwritingDurch>[1]) => {
        o.speicher.schreiben(
          SAMMLUNG_ANTRAEGE,
          leseAntraege(o.speicher).map((a) => ({ ...a, status: 'ERFASST' })),
        );
      },
      'Status ERFASST passt nicht zur Entscheidung',
    ],
  ] as const)('zählt einen Fall nicht für OKR-4: %s', (_, verfaelsche, meldung) => {
    const bericht = laufePortfolio(portfolio, {
      pruefe: (nr, o) => {
        const ergebnis = fuehreUnderwritingDurch(nr, o);
        verfaelsche(o);
        return ergebnis;
      },
    });
    expect(bericht.getroffen).toBe(0);
    expect(bericht.faelle[0]!.abweichungen).toContain(meldung);
  });

  it('nutzt die Auskunft des Falls, nicht die Demo-Profile, und den Stichtag als Uhr', () => {
    const gesehen: unknown[] = [];
    laufePortfolio(portfolio, {
      pruefe: (nr, o) => {
        gesehen.push([o.auskunftei.abfragen().score, o.jetzt?.().getTime(), o.regelwerk ?? DATEI_REGELWERK]);
        return fuehreUnderwritingDurch(nr, o);
      },
    });
    expect(gesehen).toEqual(
      portfolio.faelle.map((f) => [f.auskunft.score, Date.parse(portfolio.stichtag), DATEI_REGELWERK]),
    );
  });
});
