import { describe, expect, it } from 'vitest';
import { naechsteAntragsnummer, zeitstempel } from '../src/antrag/antragsnummer';

describe('Antragsnummer (E01-REQ-02)', () => {
  it.each([
    [0, 2026, 'MC-2026-000001'],
    [1, 2026, 'MC-2026-000002'],
    [41, 2027, 'MC-2027-000042'],
    [999_998, 2026, 'MC-2026-999999'],
  ])('nach %i gespeicherten Anträgen im Jahr %i → %s', (anzahl, jahr, nummer) => {
    expect(naechsteAntragsnummer(anzahl, jahr)).toBe(nummer);
    expect(nummer).toMatch(/^MC-\d{4}-\d{6}$/);
  });

  it('lehnt unsinnige Zählerstände ab', () => {
    expect(() => naechsteAntragsnummer(-1, 2026)).toThrow();
    expect(() => naechsteAntragsnummer(1.5, 2026)).toThrow();
    expect(() => naechsteAntragsnummer(999_999, 2026)).toThrow();
  });
});

describe('zeitstempel', () => {
  it('liefert RFC 3339 mit Zeitzone, der denselben Zeitpunkt bezeichnet', () => {
    const jetzt = new Date('2026-12-07T09:15:30Z');
    const text = zeitstempel(jetzt);
    expect(text).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
    expect(new Date(text).getTime()).toBe(jetzt.getTime());
  });
});
