// @vitest-environment happy-dom
// Matrix-Fälle E01-S3: Rollen-Umschalter (E01-REQ-15) und Zurücksetzen (E01-REQ-16).
import { beforeEach, describe, expect, it } from 'vitest';
import indexHtml from '../index-dev.html?raw';
import { einreichen, leseAntraege } from '../src/antrag/formular';
import type { AntragDaten } from '../src/antrag/pruefe-eingaben';
import { SAMMLUNG_ROLLE, starteApp } from '../src/demo/app';
import { MemoryStorage, createSpeicher, type Speicher } from '../src/storage/speicher';

const body = /<body>([\s\S]*)<\/body>/.exec(indexHtml)![1]!.replace(/<script[\s\S]*?<\/script>/g, '');
const jetzt = new Date('2026-12-07T10:15:00+01:00');

const DATEN: AntragDaten = {
  antragsteller: {
    vorname: 'Erika',
    nachname: 'Beispiel',
    geburtsdatum: '1985-04-12',
    wohnsitzland: 'DE',
    beschaeftigungsart: 'ANGESTELLT_UNBEFRISTET',
  },
  haushalt: { nettoeinkommen: 3200, wohnkosten: 950, sonstigeAusgaben: 250, kreditraten: 0, personenImHaushalt: 2 },
  kreditwunsch: { kreditbetrag: 10000, laufzeitMonate: 36, verwendungszweck: 'MODERNISIERUNG' },
  einwilligungen: { datenverarbeitung: true, auskunftei: false },
};

let storage: Storage;
let speicher: Speicher;

function lade(): void {
  document.body.innerHTML = body;
  speicher = createSpeicher(storage);
  starteApp(document, speicher, { jetzt: () => jetzt });
}

beforeEach(() => {
  storage = new MemoryStorage();
  lade();
});

const $ = <T extends HTMLElement = HTMLElement>(auswahl: string): T => document.querySelector<T>(auswahl)!;
const rolle = (code: string): HTMLButtonElement => $<HTMLButtonElement>(`#rollen [data-rolle="${code}"]`);
const formularSicht = (): HTMLElement => $('[data-sicht="antragsteller"]');
const arbeitsplatz = (): HTMLElement => $('[data-sicht="sachbearbeiter"]');
const zeilen = (): string[][] =>
  [...arbeitsplatz().querySelectorAll('[data-alle-antraege] tbody tr')].map((tr) =>
    [...tr.children].map((zelle) => zelle.textContent!.trim()),
  );

function pruefeSicht(code: 'antragsteller' | 'sachbearbeiter'): void {
  expect(formularSicht().hidden).toBe(code !== 'antragsteller');
  expect(arbeitsplatz().hidden).toBe(code !== 'sachbearbeiter');
  expect(rolle('antragsteller').getAttribute('aria-pressed')).toBe(String(code === 'antragsteller'));
  expect(rolle('sachbearbeiter').getAttribute('aria-pressed')).toBe(String(code === 'sachbearbeiter'));
}

describe('Rollen-Umschalter (E01-REQ-15)', () => {
  it('erster Besuch: Sicht Antragsteller, kein Antrag und keine Rolle gespeichert', () => {
    pruefeSicht('antragsteller');
    expect(formularSicht().querySelector('form.antrag')).not.toBeNull();
    expect(leseAntraege(speicher)).toEqual([]);
    expect(speicher.lesen(SAMMLUNG_ROLLE)).toBeUndefined();
  });

  it('Umschalten zeigt die Tabelle und verbirgt das Formular; leerer Bestand wird benannt', () => {
    rolle('sachbearbeiter').click();
    pruefeSicht('sachbearbeiter');
    expect(arbeitsplatz().textContent).toContain('Noch keine Anträge');
    expect(arbeitsplatz().querySelector('table')).toBeNull();
  });

  it('merkt sich die Rolle über das Neuladen', () => {
    rolle('sachbearbeiter').click();
    lade();
    pruefeSicht('sachbearbeiter');
    rolle('antragsteller').click();
    lade();
    pruefeSicht('antragsteller');
  });

  it.each(['"revision"', '42', 'null', 'kein JSON'])('unbekannter Rollenwert %s ergibt Antragsteller', (roh) => {
    storage.setItem(`mycredit.${SAMMLUNG_ROLLE}`, roh);
    lade();
    pruefeSicht('antragsteller');
  });

  it('behält halb ausgefüllte Eingaben beim Hin- und Herwechseln', () => {
    $<HTMLInputElement>('[name="vorname"]').value = 'Erika';
    rolle('sachbearbeiter').click();
    rolle('antragsteller').click();
    expect($<HTMLInputElement>('[name="vorname"]').value).toBe('Erika');
  });

  it('zeigt jeden Antrag als Zeile, neu gelesen bei jedem Wechsel', () => {
    rolle('sachbearbeiter').click();
    rolle('antragsteller').click();
    einreichen(DATEN, speicher, jetzt);
    rolle('sachbearbeiter').click();
    expect(zeilen()).toEqual([
      ['MC-2026-000001', '07.12.2026, 10:15', 'Erika Beispiel', '10.000 €', '36 Monate', 'Erfasst', '–'],
    ]);
    expect([...arbeitsplatz().querySelectorAll('[data-alle-antraege] thead th')].map((th) => th.textContent)).toEqual([
      'Antragsnummer',
      'Eingang',
      'Name',
      'Kreditbetrag',
      'Laufzeit',
      'Status',
      'Regelwerk',
    ]);
    // Nur die Antragsnummer ist bedienbar; sie öffnet Detail und Verlauf (E04-REQ-22).
    expect([...arbeitsplatz().querySelectorAll('tbody button, tbody a, tbody input')].map((el) => el.textContent)).toEqual([
      'MC-2026-000001',
    ]);
  });

  it('zeigt alle Anträge ohne Begrenzung', () => {
    for (let i = 0; i < 120; i++) einreichen(DATEN, speicher, jetzt);
    rolle('sachbearbeiter').click();
    expect(zeilen()).toHaveLength(120);
    expect(zeilen()[119]![0]).toBe('MC-2026-000120');
  });

  it('zeigt Namen als Text, nicht als Markup', () => {
    const vorname = '<img src=x onerror=alert(1)>';
    einreichen({ ...DATEN, antragsteller: { ...DATEN.antragsteller, vorname } }, speicher, jetzt);
    rolle('sachbearbeiter').click();
    expect(arbeitsplatz().querySelector('img')).toBeNull();
    expect(zeilen()[0]![2]).toBe(`${vorname} Beispiel`);
  });
});

describe('Demo zurücksetzen (E01-REQ-16)', () => {
  const zuruecksetzen = (): HTMLButtonElement => $<HTMLButtonElement>('[data-zuruecksetzen]');
  const rueckfrage = (): HTMLElement => $('.rueckfrage');
  const meldung = (): string => $('#demo [role="status"]').textContent!;

  it('fragt nach und ändert bei „Abbrechen“ nichts', () => {
    einreichen(DATEN, speicher, jetzt);
    $<HTMLInputElement>('[name="vorname"]').value = 'Erika';
    expect(rueckfrage().hidden).toBe(true);
    zuruecksetzen().click();
    expect(rueckfrage().hidden).toBe(false);
    expect(zuruecksetzen().hidden).toBe(true);
    expect(document.activeElement).toBe($('[data-abbrechen]'));
    $<HTMLButtonElement>('[data-abbrechen]').click();
    expect(rueckfrage().hidden).toBe(true);
    expect(zuruecksetzen().hidden).toBe(false);
    expect(document.activeElement).toBe(zuruecksetzen());
    expect(leseAntraege(speicher)).toHaveLength(1);
    expect($<HTMLInputElement>('[name="vorname"]').value).toBe('Erika');
    expect(meldung()).toBe('');
  });

  it('löscht bei Bestätigung alles, behält die Rolle und meldet das', () => {
    einreichen(DATEN, speicher, jetzt);
    speicher.schreiben('sonstiges', { a: 1 });
    rolle('sachbearbeiter').click();
    zuruecksetzen().click();
    $<HTMLButtonElement>('[data-bestaetigen]').click();
    expect(leseAntraege(speicher)).toEqual([]);
    expect(speicher.lesen('sonstiges')).toBeUndefined();
    pruefeSicht('sachbearbeiter');
    expect(arbeitsplatz().textContent).toContain('Noch keine Anträge');
    expect(meldung()).toBe('Demo zurückgesetzt.');
    expect(rueckfrage().hidden).toBe(true);
    expect(document.activeElement).toBe(zuruecksetzen());
    lade();
    pruefeSicht('sachbearbeiter');
  });

  it('zeigt dem Antragsteller danach ein leeres Formular; die Nummer beginnt von vorn', () => {
    einreichen(DATEN, speicher, jetzt);
    $<HTMLInputElement>('[name="vorname"]').value = 'Erika';
    zuruecksetzen().click();
    $<HTMLButtonElement>('[data-bestaetigen]').click();
    pruefeSicht('antragsteller');
    expect($<HTMLInputElement>('[name="vorname"]').value).toBe('');
    const neu = einreichen(DATEN, speicher, jetzt);
    expect(neu.gespeichert && neu.antrag.antragsnummer).toBe('MC-2026-000001');
  });

  it('räumt die Meldung beim nächsten Rollenwechsel weg', () => {
    zuruecksetzen().click();
    $<HTMLButtonElement>('[data-bestaetigen]').click();
    rolle('sachbearbeiter').click();
    expect(meldung()).toBe('');
  });
});
