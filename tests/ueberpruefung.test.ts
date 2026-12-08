// @vitest-environment happy-dom
// Matrix-Fälle E03-S3: Antrag auf Überprüfung durch eine Person (E03-REQ-20 bis -25; INV-1, INV-4, INV-7).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../index-dev.html?raw';
import { SAMMLUNG_ANTRAEGE, leseAntraege } from '../src/antrag/formular';
import { speichereWahl } from '../src/auskunftei/auskunftei';
import { starteApp } from '../src/demo/app';
import { erstelleMitteilung } from '../src/mitteilung/mitteilung';
import { beantrageUeberpruefung } from '../src/pruefung/ueberpruefung';
import { SAMMLUNG_VERLAUF, leseVerlauf } from '../src/pruefung/verlauf';
import type { Antrag, AntragStatus } from '../src/schema/antrag';
import { MemoryStorage, PRAEFIX, createSpeicher, type Speicher } from '../src/storage/speicher';

const NUMMER = 'MC-2026-000001';
const jetzt = (): Date => new Date('2026-12-07T10:15:00+01:00');
const ablehnung = { art: 'AUTOMATISCHE_ENTSCHEIDUNG', antragsnummer: NUMMER, entscheidung: 'ABGELEHNT' };

let storage: Storage;
let speicher: Speicher;

beforeEach(() => {
  storage = new MemoryStorage();
  speicher = createSpeicher(storage);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('beantrageUeberpruefung', () => {
  function bestand(status: AntragStatus, verlauf: unknown[]): void {
    speicher.schreiben(SAMMLUNG_ANTRAEGE, [null, { antragsnummer: NUMMER, status }]);
    speicher.schreiben(SAMMLUNG_VERLAUF, verlauf);
  }
  const beantrage = (standpunkt = '', antragsnummer = NUMMER) =>
    beantrageUeberpruefung(antragsnummer, standpunkt, { speicher, jetzt });
  const abbild = () => [speicher.lesen(SAMMLUNG_ANTRAEGE), speicher.lesen(SAMMLUNG_VERLAUF)];

  it('hängt einen Eintrag an, setzt MANUELLE_PRUEFUNG und lässt die Entscheidung unverändert', () => {
    bestand('ABGELEHNT', [null, ablehnung]);
    beantrage('  Bitte noch einmal ansehen.  ');
    expect(speicher.lesen<unknown[]>(SAMMLUNG_VERLAUF)).toEqual([
      null,
      ablehnung,
      {
        art: 'UEBERPRUEFUNG_BEANTRAGT',
        antragsnummer: NUMMER,
        zeitpunkt: '2026-12-07T10:15:00+01:00',
        kennzeichnung: 'Überprüfung auf Kundenwunsch',
        standpunkt: 'Bitte noch einmal ansehen.',
      },
    ]);
    expect(speicher.lesen<unknown[]>(SAMMLUNG_ANTRAEGE)).toEqual([
      null,
      { antragsnummer: NUMMER, status: 'MANUELLE_PRUEFUNG' },
    ]);
  });

  it.each([
    ['des Status', SAMMLUNG_ANTRAEGE],
    ['in den Verlauf', SAMMLUNG_VERLAUF],
  ])('Schreiben %s scheitert: nichts bleibt, ein neuer Versuch gelingt', (_name, sammlung) => {
    bestand('ABGELEHNT', [ablehnung]);
    const vorher = abbild();
    const setItem = storage.setItem.bind(storage);
    const gesperrt = vi.spyOn(storage, 'setItem').mockImplementation((schluessel, wert) => {
      if (schluessel === PRAEFIX + sammlung) throw new Error('Speicher voll');
      setItem(schluessel, wert);
    });
    expect(() => beantrage()).toThrow('Speicher voll');
    expect(abbild()).toEqual(vorher);

    gesperrt.mockRestore();
    beantrage();
    expect(leseVerlauf(speicher)).toHaveLength(2);
    expect(speicher.lesen<(Antrag | null)[]>(SAMMLUNG_ANTRAEGE)?.[1]?.status).toBe('MANUELLE_PRUEFUNG');
  });

  it('genau 1000 Zeichen sind erlaubt, Leerraum am Rand zählt nicht', () => {
    bestand('ABGELEHNT', [ablehnung]);
    beantrage(` ${'a'.repeat(1000)} `);
    expect(leseVerlauf(speicher)).toHaveLength(2);
  });

  it('zweiter Aufruf wirft und schreibt nichts', () => {
    bestand('ABGELEHNT', [ablehnung]);
    beantrage();
    const vorher = abbild();
    expect(() => beantrage()).toThrow();
    // Auch wenn der Status wieder auf ABGELEHNT steht: höchstens eine Überprüfung (A-19).
    speicher.schreiben(SAMMLUNG_ANTRAEGE, [{ antragsnummer: NUMMER, status: 'ABGELEHNT' }]);
    expect(() => beantrage()).toThrow();
    expect(leseVerlauf(speicher)).toEqual(vorher[1]);
  });

  it.each<[string, AntragStatus, unknown[], string?, string?]>([
    ['Status ZUGESAGT', 'ZUGESAGT', [{ ...ablehnung, entscheidung: 'ZUGESAGT' }]],
    ['Status MANUELLE_PRUEFUNG', 'MANUELLE_PRUEFUNG', [ablehnung]],
    ['ohne Protokoll', 'ABGELEHNT', []],
    ['Protokoll ohne Ablehnung', 'ABGELEHNT', [{ ...ablehnung, entscheidung: 'ZUGESAGT' }]],
    ['letzter Eintrag von anderer Art', 'ABGELEHNT', [ablehnung, { art: 'SPAETER', antragsnummer: NUMMER }]],
    ['1001 Zeichen', 'ABGELEHNT', [ablehnung], 'a'.repeat(1001)],
    ['unbekannte Antragsnummer', 'ABGELEHNT', [ablehnung], '', 'MC-2026-000009'],
  ])('%s: wirft und schreibt nichts', (_name, status, verlauf, standpunkt, antragsnummer) => {
    bestand(status, verlauf);
    const vorher = abbild();
    expect(() => beantrage(standpunkt, antragsnummer)).toThrow();
    expect(abbild()).toEqual(vorher);
  });

  it('Mitteilung: beantragt nur in manueller Prüfung, ohne Gründe, Konditionen und Angebot', () => {
    const eintrag = { art: 'UEBERPRUEFUNG_BEANTRAGT', antragsnummer: NUMMER };
    const aus = (status: AntragStatus) =>
      erstelleMitteilung({ antragsnummer: NUMMER, status } as Antrag, [ablehnung, eintrag]);
    expect(aus('MANUELLE_PRUEFUNG')).toMatchObject({
      art: 'MANUELLE_PRUEFUNG',
      ueberpruefungBeantragt: true,
      ueberpruefungMoeglich: false,
      rechteHinweis: false,
      gruende: [],
      konditionen: null,
      status: null,
    });
    expect(aus('ABGELEHNT')).toMatchObject({
      art: 'EINGANG',
      ueberpruefungBeantragt: false,
      ueberpruefungMoeglich: false,
    });
  });
});

// ---------------------------------------------------------------------------------------------
// Ganze App

const body = /<body>([\s\S]*)<\/body>/.exec(indexHtml)![1]!.replace(/<script[\s\S]*?<\/script>/g, '');
const ANGABEN: Record<string, string> = {
  kreditbetrag: '10000',
  laufzeitMonate: '36',
  verwendungszweck: 'MODERNISIERUNG',
  vorname: 'Erika',
  nachname: 'Beispiel',
  geburtsdatum: '1985-04-12',
  wohnsitzland: 'AT',
  beschaeftigungsart: 'ANGESTELLT_UNBEFRISTET',
  nettoeinkommen: '3200',
  wohnkosten: '950',
  sonstigeAusgaben: '250',
  kreditraten: '0',
  personenImHaushalt: '2',
};

const $ = <T extends HTMLElement = HTMLElement>(auswahl: string): T => document.querySelector<T>(auswahl)!;
const alle = (auswahl: string): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(auswahl)];
const knopf = 'form.ueberpruefung button[type="submit"]';

function lade(): void {
  document.body.innerHTML = body;
  speicher = createSpeicher(storage);
  starteApp(document, speicher, { jetzt });
}

function sendeAb(angaben: Record<string, string> = {}): void {
  for (const [name, wert] of Object.entries({ ...ANGABEN, ...angaben })) {
    $<HTMLInputElement>(`form.antrag [name="${name}"]`).value = wert;
  }
  $<HTMLInputElement>('[name="datenverarbeitung"]').click();
  $<HTMLInputElement>('[name="auskunftei"]').click();
  $<HTMLButtonElement>('form.antrag button[type="submit"]').click();
}

describe('Überprüfung in der App', () => {
  beforeEach(() => lade());

  it('Angebot nur nach automatischer Ablehnung', () => {
    sendeAb({ wohnsitzland: 'DE' });
    expect(alle('form.ueberpruefung')).toHaveLength(0);
    $<HTMLButtonElement>('[data-neuer-antrag]').click();
    speichereWahl(speicher, { profil: 'mittel', score: 520 });
    sendeAb({ wohnsitzland: 'DE' });
    expect(alle('form.ueberpruefung')).toHaveLength(0);
  });

  it('beide Mitteilungen des Antrags wechseln, Liste und Fokus folgen', () => {
    sendeAb();
    $<HTMLButtonElement>('[data-oeffnen]').click();
    expect(alle(knopf)).toHaveLength(2);
    const geoeffnet = $('[data-geoeffnet]');
    geoeffnet.querySelector('textarea')!.value = 'Mein Standpunkt';
    geoeffnet.querySelector<HTMLButtonElement>(knopf)!.click();

    expect(alle(knopf)).toHaveLength(0);
    expect(alle('.mitteilung [data-ueberpruefung-beantragt]')).toHaveLength(2);
    expect(document.activeElement).toBe(geoeffnet.querySelector('.mitteilung h1'));
    expect($('.antragsliste').textContent).toContain('In manueller Prüfung');
    expect($('[data-sicht="antragsteller"]').innerHTML).not.toMatch(/(KO|HH|EN)-\d{2}/);
  });

  it('direkt in der Bestätigung beantragt, auch nach „Demo zurücksetzen“', () => {
    $<HTMLButtonElement>('[data-zuruecksetzen]').click();
    $<HTMLButtonElement>('[data-bestaetigen]').click();
    sendeAb();
    $<HTMLButtonElement>(knopf).click();
    expect(document.activeElement).toBe($('.bestaetigung .mitteilung h1'));
    expect(leseVerlauf(speicher)).toHaveLength(2);
    // Eine zweite Überprüfung gibt es nicht, auch nicht nach dem Neuladen.
    lade();
    $<HTMLButtonElement>('[data-oeffnen]').click();
    expect(alle(knopf)).toHaveLength(0);
  });

  it('nur die Mitteilung dieses Antrags ändert sich', () => {
    sendeAb();
    $<HTMLButtonElement>('[data-neuer-antrag]').click();
    sendeAb();
    // Der ältere Antrag steht unten in der Liste; die Bestätigung gehört zum neueren.
    alle('[data-oeffnen]')[1]!.click();
    $<HTMLButtonElement>(`[data-geoeffnet] ${knopf}`).click();
    expect(document.querySelector(`.bestaetigung ${knopf}`)).not.toBeNull();
    expect(leseAntraege(speicher).map((a) => a.status)).toEqual(['MANUELLE_PRUEFUNG', 'ABGELEHNT']);
  });

  it('Speichern scheitert: Fehlermeldung, kein Erfolg, Text bleibt', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    sendeAb();
    const setItem = storage.setItem.bind(storage);
    vi.spyOn(storage, 'setItem').mockImplementation((schluessel, wert) => {
      if (schluessel === PRAEFIX + SAMMLUNG_VERLAUF) throw new Error('Speicher voll');
      setItem(schluessel, wert);
    });
    $<HTMLTextAreaElement>('textarea').value = 'Mein Standpunkt';
    $<HTMLButtonElement>(knopf).click();
    expect($('form.ueberpruefung [role="alert"]').textContent).toContain('nicht beantragt');
    expect($<HTMLTextAreaElement>('textarea').value).toBe('Mein Standpunkt');
    expect(alle('[data-ueberpruefung-beantragt]')).toHaveLength(0);
    expect(leseAntraege(speicher)[0]?.status).toBe('ABGELEHNT');
    expect(leseVerlauf(speicher)).toHaveLength(1);
  });

  it('veraltetes Formular (zweiter Tab): gespeicherter Stand statt Fehlermeldung', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    sendeAb();
    beantrageUeberpruefung(NUMMER, '', { speicher, jetzt });
    $<HTMLButtonElement>(knopf).click();
    expect(alle(knopf)).toHaveLength(0);
    expect(alle('.mitteilung [role="alert"]')).toHaveLength(0);
    expect(alle('[data-ueberpruefung-beantragt]')).toHaveLength(1);
    expect($('.antragsliste').textContent).toContain('In manueller Prüfung');
    expect(document.activeElement).toBe($('.bestaetigung .mitteilung h1'));
    expect(leseVerlauf(speicher)).toHaveLength(2);
  });

  it('Sicht Sachbearbeiter: manuelle Prüfung mit der bisherigen Regelwerk-Version', () => {
    sendeAb();
    $<HTMLButtonElement>(knopf).click();
    $<HTMLButtonElement>('[data-rolle="sachbearbeiter"]').click();
    const zellen = alle('[data-sicht="sachbearbeiter"] [data-alle-antraege] tbody tr > *').map((z) => z.textContent?.trim());
    expect(zellen.slice(-2)).toEqual(['In manueller Prüfung', 'v1']);
  });
});
