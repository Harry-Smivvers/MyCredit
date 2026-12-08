// @vitest-environment happy-dom
// Matrix-Fälle E02-S4: Demo-Bedienfeld „Demo: Regelwerk“ (E02-REQ-29, -31, -32; A-54 bis A-56)
// in der ganzen App.
import { beforeEach, describe, expect, it } from 'vitest';
import indexHtml from '../index-dev.html?raw';
import { einreichen } from '../src/antrag/formular';
import type { AntragDaten } from '../src/antrag/pruefe-eingaben';
import { starteApp } from '../src/demo/app';
import { fuehreUnderwritingDurch } from '../src/pruefung/underwriting';
import { leseVerlauf, type AutomatischeEntscheidung } from '../src/pruefung/verlauf';
import { SAMMLUNG_REGELWERK, aktivesRegelwerk, type Wertname } from '../src/regelwerk/versionen';
import { MemoryStorage, createSpeicher, type Speicher } from '../src/storage/speicher';

const body = /<body>([\s\S]*)<\/body>/.exec(indexHtml)![1]!.replace(/<script[\s\S]*?<\/script>/g, '');
const jetzt = new Date('2026-12-07T10:15:00+01:00');

const DATEI_FELDER = ['600', '450', '60', '80', '9,9', '900', '300'];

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
const eingabe = (name: Wertname) => $<HTMLInputElement>(`#regelwerk-${name}`);
const fehler = (name: Wertname) => $(`#regelwerk-${name}-fehler`);
const version = () => $('[data-regelwerk-version]').textContent;
const meldung = () => $('.regelwerk [role="status"]').textContent;
const werte = () => [...document.querySelectorAll<HTMLInputElement>('.regelwerk input')].map((i) => i.value);
const markiert = () =>
  [...document.querySelectorAll('.regelwerk [aria-invalid="true"]')].map((i) => i.getAttribute('name'));

function speichere(eingaben: Partial<Record<Wertname, string>> = {}): void {
  for (const [name, wert] of Object.entries(eingaben)) eingabe(name as Wertname).value = wert;
  $<HTMLButtonElement>('.regelwerk button[type="submit"]').click();
}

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
  einwilligungen: { datenverarbeitung: true, auskunftei: true },
};

function pruefeNeuenAntrag() {
  const neu = einreichen(DATEN, speicher, jetzt);
  if (!neu.gespeichert) throw new Error(neu.grund);
  const nummer = neu.antrag.antragsnummer;
  fuehreUnderwritingDurch(nummer, { speicher, auskunftei: { abfragen: () => ({ score: 560, merkmale: [] }) } });
  return leseVerlauf(speicher, nummer)[0] as AutomatischeEntscheidung;
}

describe('Bedienfeld „Demo: Regelwerk“ (A-55)', () => {
  it('steht in der Sicht Fach-Admin, die Version nur an dieser Stelle (A-94)', () => {
    const feld = $('.regelwerk');
    expect(feld.querySelector('h2')!.textContent).toBe('Demo: Regelwerk');
    expect(feld.closest('footer')).not.toBeNull();
    expect(document.querySelectorAll('[data-regelwerk-version]')).toHaveLength(1);
    for (const rolle of ['antragsteller', 'sachbearbeiter', 'fachadmin']) {
      $<HTMLButtonElement>(`[data-rolle="${rolle}"]`).click();
      expect(feld.closest('[hidden]') === null).toBe(rolle === 'fachadmin');
    }
  });

  it('zeigt Version 1 und die Datei-Werte mit Dezimalkomma, eingeklappt (E02-REQ-02)', () => {
    expect(version()).toBe('Version 1');
    expect($<HTMLDetailsElement>('.regelwerk details').open).toBe(false);
    expect([...document.querySelectorAll('.regelwerk label')].map((l) => l.textContent)).toEqual([
      'Zusage ab Score',
      'Manuelle Prüfung ab Score',
      'Zusage bis Belastungsquote (%)',
      'Manuelle Prüfung bis Belastungsquote (%)',
      'Prüfzins (% p. a.)',
      'Pauschale Grundbetrag (€)',
      'Pauschale je weitere Person (€)',
    ]);
    expect(werte()).toEqual(DATEI_FELDER);
    expect(speicher.lesen(SAMMLUNG_REGELWERK)).toBeUndefined();
  });

  it('Speichern legt Version 2 an und meldet das; sie bleibt nach dem Neuladen', () => {
    speichere({ scoreZusageAb: '550', pruefzinsProzent: ' 10,25 ', pauschaleGrundbetrag: '1.200' });
    expect(version()).toBe('Version 2');
    expect(meldung()).toBe('Version 2 gespeichert. Sie gilt ab der nächsten Prüfung.');
    const erwartet = ['550', '450', '60', '80', '10,25', '1200', '300'];
    expect(werte()).toEqual(erwartet);
    lade();
    expect(version()).toBe('Version 2');
    expect(werte()).toEqual(erwartet);
    expect(aktivesRegelwerk(speicher).pruefzinsProzent).toBe(10.25);
  });

  it('meldet „Keine Änderung“, auch bei anderer Schreibweise desselben Werts', () => {
    speichere({ pruefzinsProzent: '9,90' });
    expect(version()).toBe('Version 1');
    expect(meldung()).toBe('Keine Änderung. Es gilt weiter Version 1.');
    expect(eingabe('pruefzinsProzent').value).toBe('9,9');
    expect(speicher.lesen(SAMMLUNG_REGELWERK)).toBeUndefined();
  });

  it.each<[Wertname, Wertname, string, string]>([
    ['quoteZusageBisProzent', 'quotePruefungBisProzent', '85', '80'],
    ['quoteZusageBisProzent', 'quotePruefungBisProzent', '80', '80'],
    ['scorePruefungAb', 'scoreZusageAb', '600', '600'],
  ])('widersprüchlich (%s, %s = %s, %s): nicht gespeichert, beide Felder genannt', (unten, oben, a, b) => {
    speichere({ [unten]: a, [oben]: b });
    expect(version()).toBe('Version 1');
    expect(speicher.lesen(SAMMLUNG_REGELWERK)).toBeUndefined();
    expect(markiert().sort()).toEqual([unten, oben].sort());
    const titel = (name: Wertname) => $(`label[for="regelwerk-${name}"]`).textContent!;
    for (const name of [unten, oben]) {
      expect(fehler(name).hidden).toBe(false);
      expect(fehler(name).textContent).toContain(titel(unten));
      expect(fehler(name).textContent).toContain(titel(oben));
    }
    expect(eingabe(unten).value).toBe(a);
  });

  it.each<[Wertname, string]>([
    ['scoreZusageAb', ''],
    ['scoreZusageAb', 'abc'],
    ['scoreZusageAb', '599,5'],
    ['scoreZusageAb', '599,99999999999999999'],
    ['scoreZusageAb', '1001'],
    ['scorePruefungAb', '449'],
    ['quoteZusageBisProzent', '60,5'],
    ['quoteZusageBisProzent', '0'],
    ['quotePruefungBisProzent', '101'],
    ['pruefzinsProzent', '9,999'],
    ['pruefzinsProzent', '9.9'],
    ['pruefzinsProzent', '1e1'],
    ['pauschaleGrundbetrag', '-1'],
    ['pauschaleGrundbetrag', '0.500'],
    ['pauschaleJeWeiterePerson', '100.001'],
  ])('ungültig %s = „%s“: Hinweis am Feld, nichts gespeichert, Eingaben bleiben', (name, wert) => {
    // Eine zweite, gültige Änderung darf nicht allein gespeichert werden.
    const andere: Wertname = name === 'pauschaleJeWeiterePerson' ? 'pauschaleGrundbetrag' : 'pauschaleJeWeiterePerson';
    speichere({ [andere]: '350', [name]: wert });
    expect(version()).toBe('Version 1');
    expect(speicher.lesen(SAMMLUNG_REGELWERK)).toBeUndefined();
    expect(markiert()).toEqual([name]);
    expect(fehler(name).hidden).toBe(false);
    expect(fehler(name).textContent).toMatch(/^Bitte eine (ganze )?Zahl von /);
    expect(eingabe(name).getAttribute('aria-describedby')).toBe(fehler(name).id);
    expect(document.activeElement).toBe(eingabe(name));
    expect(eingabe(name).value).toBe(wert);
    expect(eingabe(andere).value).toBe('350');
    expect(meldung()).toBe('Nicht gespeichert. Es gilt weiter Version 1. Bitte die markierten Felder prüfen.');
  });

  it('nach der Korrektur verschwinden die Hinweise', () => {
    speichere({ scoreZusageAb: 'abc' });
    speichere({ scoreZusageAb: '550' });
    expect(version()).toBe('Version 2');
    expect(markiert()).toEqual([]);
    expect(fehler('scoreZusageAb').hidden).toBe(true);
    expect(eingabe('scoreZusageAb').hasAttribute('aria-describedby')).toBe(false);
  });

  it('„Demo zurücksetzen“ zeigt Version 1 und die Datei-Werte; die nächste Prüfung nutzt sie (E02-REQ-32)', () => {
    speichere({ scoreZusageAb: '550' });
    speichere({ scoreZusageAb: 'abc' });
    $<HTMLButtonElement>('[data-zuruecksetzen]').click();
    $<HTMLButtonElement>('[data-bestaetigen]').click();
    expect(version()).toBe('Version 1');
    expect(werte()).toEqual(DATEI_FELDER);
    expect(markiert()).toEqual([]);
    expect(meldung()).toBe('');
    expect(pruefeNeuenAntrag().regelwerkVersion).toBe(1);
  });

  it('kaputte Sammlung: Version 1 ohne Absturz', () => {
    storage.setItem(`mycredit.${SAMMLUNG_REGELWERK}`, '[{"version":2,"werte":{}}]');
    lade();
    expect(version()).toBe('Version 1');
    expect(werte()).toEqual(DATEI_FELDER);
    expect(document.querySelector('form.antrag')).not.toBeNull();
  });
});

describe('Spalte „Regelwerk“ der Sicht Sachbearbeiter (A-54)', () => {
  it('zeigt je Antrag die Version der Entscheidung, ohne Entscheidung „–“', () => {
    pruefeNeuenAntrag();
    speichere({ scoreZusageAb: '550' });
    pruefeNeuenAntrag();
    einreichen(DATEN, speicher, jetzt);
    $<HTMLButtonElement>('[data-rolle="sachbearbeiter"]').click();
    const zellen = [...document.querySelectorAll('[data-sicht="sachbearbeiter"] [data-alle-antraege] tbody tr')].map((tr) =>
      [...tr.children].slice(-2).map((z) => z.textContent),
    );
    expect(zellen).toEqual([
      ['In manueller Prüfung', 'v1'],
      ['Vorläufige Zusage', 'v2'],
      ['Erfasst', '–'],
    ]);
  });
});
