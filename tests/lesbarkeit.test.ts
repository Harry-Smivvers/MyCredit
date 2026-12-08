// Lesbarkeit der Grundtexte (E03-REQ-12, -13; OKR-2): Zählweise, alle Grundtexte, Negativtests.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ZIEL_FLESCH, fleschAmstad, pruefeLesbarkeit, zaehle, zaehleSilben } from '../scripts/lesbarkeit';
import { DATEI_REGELWERK } from '../src/regelwerk/regelwerk';

const ZU_SCHWER = 'Ohne Einwilligung zur Auskunftei-Abfrage können wir den Antrag nicht prüfen.';

describe('Zählweise nach Amstad', () => {
  it.each([
    ['Haus', 1],
    ['Häuser', 2],
    ['Leute', 2],
    ['Eier', 2],
    ['Mai', 1],
    ['Bayern', 2],
    ['Miete', 2],
    ['Boot', 1],
    ['Quelle', 2],
    ['bequem', 2],
    ['18', 2],
    ['Auskunftei-Abfrage', 6],
  ])('„%s“ hat %i Silben', (wort, silben) => {
    expect(zaehleSilben(wort)).toBe(silben);
  });

  it('zählt Wörter und Sätze; Punkte in Zahlen beenden keinen Satz', () => {
    expect(zaehle('Das kostet 10.000 Euro. Geht das? Ja!')).toMatchObject({ woerter: 7, saetze: 3 });
    expect(zaehle('Auskunftei-Abfrage – nötig')).toMatchObject({ woerter: 2, saetze: 1 });
  });

  it('rechnet 180 − Wörter/Sätze − 58,5 × Silben/Wörter', () => {
    // 8 Wörter, 1 Satz, 12 Silben.
    expect(fleschAmstad('Ein Kredit ist erst ab 18 Jahren möglich.')).toBeCloseTo(180 - 8 - 58.5 * 1.5, 10);
    expect(fleschAmstad('')).toBeNaN();
  });
});

describe('Bericht', () => {
  it('Regelwerk v1: ein Index je Grundtext, jeder mindestens 50', () => {
    const { texte, fehler } = pruefeLesbarkeit(DATEI_REGELWERK);
    expect(texte.map((t) => t.regel)).toEqual(Object.keys(DATEI_REGELWERK.regeln));
    expect(texte).toHaveLength(11);
    for (const { regel, index } of texte) expect(index, regel).toBeGreaterThanOrEqual(ZIEL_FLESCH);
    expect(fehler).toEqual([]);
  });

  it('ein einziger zu schwerer Text macht den Lauf rot, auch bei gutem Durchschnitt (A-14)', () => {
    const { fehler } = pruefeLesbarkeit({
      regeln: { 'KO-01': { grundtext: 'Das ist gut so.' }, 'KO-04': { grundtext: ZU_SCHWER } },
    });
    expect(fehler).toEqual(['KO-04: Index 41,3 liegt unter 50']);
  });

  it.each([null, {}, { regeln: {} }, { regeln: null }])('ohne Grundtexte rot: %j', (regelwerk) => {
    expect(pruefeLesbarkeit(regelwerk).fehler).toEqual(['Keine Grundtexte gefunden']);
  });

  it('eine Regel ohne Grundtext macht den Lauf rot', () => {
    expect(pruefeLesbarkeit({ regeln: { 'KO-01': {}, 'KO-02': null } }).fehler).toEqual([
      'KO-01: kein Grundtext',
      'KO-02: kein Grundtext',
    ]);
  });
});

describe('Lauf mit Exit-Code', () => {
  const skript = fileURLToPath(new URL('../scripts/lesbarkeit-lauf.ts', import.meta.url));
  const wurzel = fileURLToPath(new URL('..', import.meta.url));
  let ordner: string;

  beforeAll(() => {
    ordner = mkdtempSync(join(tmpdir(), 'lesbarkeit-'));
  });
  afterAll(() => {
    rmSync(ordner, { recursive: true, force: true });
  });

  const laufe = (...argumente: string[]) =>
    spawnSync(process.execPath, ['--import', 'tsx', skript, ...argumente], { cwd: wurzel, encoding: 'utf8' });
  const datei = (inhalt: string): string => {
    const pfad = join(ordner, 'regelwerk.json');
    writeFileSync(pfad, inhalt);
    return pfad;
  };

  it('Regelwerk v1: Exit 0', () => {
    const { status, stdout } = laufe();
    expect(status).toBe(0);
    expect(stdout).toContain('11 Grundtexte');
  }, 30_000);

  it.each([
    ['Testtext unter 50', JSON.stringify({ regeln: { 'KO-04': { grundtext: ZU_SCHWER } } })],
    ['ohne Grundtexte', '{}'],
    ['kein JSON', 'nicht lesbar'],
  ])('%s: Exit ≠ 0', (_name, inhalt) => {
    expect(laufe(datei(inhalt)).status).toBe(1);
  }, 30_000);
});
