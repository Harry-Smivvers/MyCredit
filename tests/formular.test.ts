// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import antragSchema from '../specs/schema/antrag.schema.json' with { type: 'json' };
import { LAENDER, VERWENDUNGSZWECKE } from '../src/schema/antrag';
import { MemoryStorage, createSpeicher } from '../src/storage/speicher';
import { LAUFZEIT_SCHNELLWAHL, leseAntraege, zeigeAntragsformular } from '../src/antrag/formular';

let ziel: HTMLElement;

beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  ziel = document.querySelector<HTMLElement>('#app')!;
  zeigeAntragsformular(ziel, createSpeicher(new MemoryStorage()));
});

const optionenVon = (name: string): string[] =>
  [...ziel.querySelectorAll<HTMLOptionElement>(`select[name="${name}"] option`)].map((o) => o.value);

describe('Antragsformular', () => {
  it('fragt nur Felder des Antrag-Schemas v1 ab (INV-8)', () => {
    const p = antragSchema.properties;
    const erlaubt = new Set([
      ...Object.keys(p.antragsteller.properties),
      ...Object.keys(p.haushalt.properties),
      ...Object.keys(p.kreditwunsch.properties),
      ...Object.keys(p.einwilligungen.properties),
    ]);
    const namen = [...ziel.querySelectorAll('[name]')].map((el) => el.getAttribute('name') ?? '');
    expect(namen.length).toBe(15);
    expect(namen.filter((n) => !erlaubt.has(n))).toEqual([]);
  });

  it('bietet genau die 8 Verwendungszwecke des Schemas an (E01-REQ-10)', () => {
    expect(optionenVon('verwendungszweck').filter(Boolean)).toEqual(VERWENDUNGSZWECKE.map((v) => v.code));
    expect(VERWENDUNGSZWECKE).toHaveLength(8);
  });

  it('Wohnsitzland: Deutschland vorausgewählt und oben, darunter alle Länder alphabetisch', () => {
    const select = ziel.querySelector<HTMLSelectElement>('select[name="wohnsitzland"]')!;
    expect(select.value).toBe('DE');
    const werte = optionenVon('wohnsitzland');
    expect(werte[0]).toBe('DE');
    expect(werte.slice(1)).toEqual(LAENDER.map((l) => l.code));
  });

  it('Schnellwahl füllt die Laufzeit', () => {
    const knoepfe = [...ziel.querySelectorAll<HTMLButtonElement>('.schnellwahl-knopf')];
    expect(knoepfe.map((k) => Number(k.textContent))).toEqual([...LAUFZEIT_SCHNELLWAHL]);
    knoepfe[3]!.click();
    expect(ziel.querySelector<HTMLInputElement>('[name="laufzeitMonate"]')!.value).toBe('48');
    expect(knoepfe[3]!.getAttribute('aria-pressed')).toBe('true');
  });

  it('bei Fehlern: Hinweis am Feld, Fokus auf dem ersten fehlerhaften Feld, nichts gespeichert', () => {
    const speicher = createSpeicher(new MemoryStorage());
    zeigeAntragsformular(ziel, speicher);
    ziel.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    const erstes = ziel.querySelector<HTMLInputElement>('[name="kreditbetrag"]')!;
    expect(document.activeElement).toBe(erstes);
    expect(erstes.getAttribute('aria-invalid')).toBe('true');
    expect(erstes.getAttribute('aria-describedby')).toContain('fehler-kreditbetrag');
    expect(ziel.querySelector('#fehler-kreditbetrag')!.textContent).toBe('Bitte ausfüllen');
    expect(leseAntraege(speicher)).toEqual([]);
  });

  it('Auskunftei-Hinweis erscheint nur ohne Haken', () => {
    const hinweis = ziel.querySelector<HTMLElement>('#hinweis-auskunftei')!;
    const haken = ziel.querySelector<HTMLInputElement>('[name="auskunftei"]')!;
    expect(hinweis.hidden).toBe(false);
    expect(haken.getAttribute('aria-describedby')).toBe('hinweis-auskunftei');
    haken.click();
    expect(hinweis.hidden).toBe(true);
    expect(haken.hasAttribute('aria-describedby')).toBe(false);
    haken.click();
    expect(hinweis.hidden).toBe(false);
    expect(haken.getAttribute('aria-describedby')).toBe('hinweis-auskunftei');
  });
});
