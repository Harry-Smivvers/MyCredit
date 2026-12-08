// Matrix-Fälle E03-S2: Sollzins, Rate, Gesamtbetrag, effektiver Jahreszins und Ratenplan
// (E03-REQ-15 bis -19).
import { describe, expect, it } from 'vitest';
import antragSchema from '../specs/schema/antrag.schema.json' with { type: 'json' };
import {
  effektiverJahreszinsProzent,
  ermittleKonditionen,
  konditionenZumZins,
  ratenplan,
  sollzinsZumScore,
} from '../src/konditionen/konditionen';
import { DATEI_REGELWERK } from '../src/regelwerk/regelwerk';

const STAFFEL = DATEI_REGELWERK.sollzins;
const cent = (euro: number): number => Math.round(euro * 100);

describe('Sollzins zum Score (E03-REQ-15)', () => {
  it.each([
    [800, 5.9],
    [750, 5.9],
    [749, 7.9],
    [600, 7.9],
    [599, 9.9],
    [450, 9.9],
    [449, null],
  ])('Score %i: %s', (score, zins) => {
    expect(sollzinsZumScore(score, STAFFEL)).toBe(zins);
  });

  it('nimmt die höchste passende Stufe unabhängig von der Reihenfolge der Staffel', () => {
    expect(sollzinsZumScore(800, [...STAFFEL].reverse())).toBe(5.9);
    expect(ermittleKonditionen(10_000, 36, 449, STAFFEL)).toBeNull();
  });
});

describe('Rate, Gesamtbetrag und effektiver Jahreszins (E03-REQ-16, -17)', () => {
  it.each([
    [10_000, 36, 5.9, 303.77, 10_935.72],
    [10_000, 36, 7.9, 312.9, 11_264.4],
    [20_000, 48, 7.9, 487.32, 23_391.36],
  ])('%i €, %i Monate, %s %%', (betrag, monate, zins, rate, gesamt) => {
    expect(konditionenZumZins(betrag, monate, zins)).toMatchObject({ monatsrate: rate, gesamtbetrag: gesamt });
  });

  it.each([
    [5.9, 6.06],
    [7.9, 8.19],
    [9.9, 10.36],
  ])('Sollzins %s %%: effektiv %s %%', (sollzins, effektiv) => {
    expect(konditionenZumZins(10_000, 36, sollzins).effektiverJahreszinsProzent).toBe(effektiv);
  });

  it.each([
    [1_000, 12, 5.9, 6.06],
    [20_000, 48, 7.9, 8.19],
    [50_000, 84, 9.9, 10.36],
  ])('Referenzfall %i €, %i Monate, %s %%: effektiv %s %% (E05-REQ-08)', (betrag, monate, zins, effektiv) => {
    expect(konditionenZumZins(betrag, monate, zins).effektiverJahreszinsProzent).toBe(effektiv);
  });

  it('erfüllt die Zinseszins-Gleichung mit der gleichbleibenden Rate', () => {
    const i = effektiverJahreszinsProzent(10_000, 312.9, 36) / 100;
    let barwert = 0;
    for (let k = 1; k <= 36; k++) barwert += 312.9 * (1 + i) ** (-k / 12);
    // i ist auf zwei Nachkommastellen in Prozent gerundet; das macht weniger als 1 € aus.
    expect(Math.abs(barwert - 10_000)).toBeLessThan(1);
  });
});

describe('Ratenplan (E03-REQ-18, -19)', () => {
  const { ratenplan: plan, monatsrate } = konditionenZumZins(10_000, 36, 7.9);

  it('erste und letzte Rate, Plansumme', () => {
    expect(plan).toHaveLength(36);
    expect(plan[0]).toEqual({ nr: 1, rate: 312.9, zinsanteil: 65.83, tilgungsanteil: 247.07, restschuld: 9752.93 });
    expect(plan.slice(0, -1).every((r) => r.rate === monatsrate)).toBe(true);
    expect(plan.at(-1)).toMatchObject({ nr: 36, rate: 312.99, restschuld: 0 });
    expect(plan.reduce((summe, r) => summe + cent(r.rate), 0)).toBe(1_126_449);
  });

  it('rundet einen halben Cent Zins auf', () => {
    // 100,00 € × 5,9 % / 12 sind 49,1666… Cent.
    expect(ratenplan(100, 2, 5.9, 51)[0]?.zinsanteil).toBe(0.49);
    // 60,00 € × 0,1 % / 12 sind genau 0,5 Cent.
    expect(ratenplan(60, 2, 0.1, 31)[0]?.zinsanteil).toBe(0.01);
  });

  it('geht im ganzen Produktrahmen auf', () => {
    const { kreditbetrag, laufzeitMonate } = antragSchema.properties.kreditwunsch.properties;
    for (const betrag of [kreditbetrag.minimum, kreditbetrag.maximum]) {
      for (let monate = laufzeitMonate.minimum; monate <= laufzeitMonate.maximum; monate++) {
        for (const { zinsProzent } of STAFFEL) {
          const k = konditionenZumZins(betrag, monate, zinsProzent);
          const fall = `${betrag} € / ${monate} / ${zinsProzent} %`;
          expect(k.ratenplan, fall).toHaveLength(monate);
          expect(k.ratenplan.at(-1)?.restschuld, fall).toBe(0);
          expect(k.ratenplan.reduce((s, r) => s + cent(r.tilgungsanteil), 0), fall).toBe(cent(betrag));
          expect(k.ratenplan.every((r) => r.rate > 0 && r.tilgungsanteil > 0 && r.restschuld >= 0), fall).toBe(true);
          expect(Number.isFinite(k.effektiverJahreszinsProzent), fall).toBe(true);
        }
      }
    }
  });
});
