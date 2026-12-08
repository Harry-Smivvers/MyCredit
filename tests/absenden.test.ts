// @vitest-environment happy-dom
// Matrix-Fälle E02-S3: Absenden führt direkt zur Entscheidung (E02-REQ-01, INV-1; A-44, A-45).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../index-dev.html?raw';
import { zeitstempel } from '../src/antrag/antragsnummer';
import { leseAntraege, zeigeAntragsformular, type FormularOptionen } from '../src/antrag/formular';
import { speichereWahl } from '../src/auskunftei/auskunftei';
import { starteApp } from '../src/demo/app';
import { SAMMLUNG_VERLAUF, leseVerlauf, type AutomatischeEntscheidung } from '../src/pruefung/verlauf';
import { DATEI_REGELWERK } from '../src/regelwerk/regelwerk';
import { MemoryStorage, PRAEFIX, createSpeicher, type Speicher } from '../src/storage/speicher';

const body = /<body>([\s\S]*)<\/body>/.exec(indexHtml)![1]!.replace(/<script[\s\S]*?<\/script>/g, '');
const jetzt = new Date('2026-12-07T10:15:00+01:00');

const ANGABEN: Record<string, string> = {
  kreditbetrag: '10000',
  laufzeitMonate: '36',
  verwendungszweck: 'MODERNISIERUNG',
  vorname: 'Erika',
  nachname: 'Beispiel',
  geburtsdatum: '1985-04-12',
  wohnsitzland: 'DE',
  beschaeftigungsart: 'ANGESTELLT_UNBEFRISTET',
  nettoeinkommen: '3200',
  wohnkosten: '950',
  sonstigeAusgaben: '250',
  kreditraten: '0',
  personenImHaushalt: '2',
};

let storage: Storage;
let speicher: Speicher;

const $ = <T extends HTMLElement = HTMLElement>(auswahl: string): T => document.querySelector<T>(auswahl)!;

function lade(): void {
  document.body.innerHTML = body;
  speicher = createSpeicher(storage);
  starteApp(document, speicher, { jetzt: () => jetzt });
}

function sendeAb({ einwilligung = true } = {}): void {
  for (const [name, wert] of Object.entries(ANGABEN)) $<HTMLInputElement>(`form.antrag [name="${name}"]`).value = wert;
  $<HTMLInputElement>('[name="datenverarbeitung"]').click();
  if (einwilligung) $<HTMLInputElement>('[name="auskunftei"]').click();
  $<HTMLButtonElement>('form.antrag button[type="submit"]').click();
}

const status = (): string[] => leseAntraege(speicher).map((a) => a.status);
const nummer = (): string | null => document.querySelector('[data-antragsnummer]')?.textContent ?? null;
const statuszeile = (): HTMLElement | null => document.querySelector('.bestaetigung [data-status]');

beforeEach(() => {
  storage = new MemoryStorage();
  lade();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Absenden in der App (E02-REQ-01)', () => {
  it('Standardprofil: ZUGESAGT, genau ein Protokoll, Nummer ohne Statuszeile (A-44)', () => {
    sendeAb();
    expect(status()).toEqual(['ZUGESAGT']);
    expect(leseVerlauf(speicher)).toEqual([
      expect.objectContaining({
        antragsnummer: 'MC-2026-000001',
        regelwerkVersion: 1,
        entscheidung: 'ZUGESAGT',
        ausgeloesteRegeln: ['EN-01'],
        zeitpunkt: zeitstempel(jetzt),
        eingangswerte: expect.objectContaining({ auskunft: { score: 720, merkmale: [] } }),
        kennzahlen: expect.objectContaining({ score: 720 }),
      }),
    ]);
    expect(nummer()).toBe('MC-2026-000001');
    expect(statuszeile()).toBeNull();
    expect($('.bestaetigung').textContent).not.toContain('Status');
    // Statt der Bestätigung allein steht dort die Mitteilung (E03-REQ-01), ohne Regel-ID.
    expect($('.bestaetigung h1').textContent).toBe('Ihr Kredit wurde vorläufig zugesagt');
    expect($('.bestaetigung').innerHTML).not.toContain('EN-01');
  });

  it('ohne Einwilligung: ABGELEHNT mit KO-04', () => {
    sendeAb({ einwilligung: false });
    expect(status()).toEqual(['ABGELEHNT']);
    expect((leseVerlauf(speicher) as AutomatischeEntscheidung[]).map((e) => e.ausgeloesteRegeln)).toEqual([['KO-04']]);
    expect(statuszeile()).toBeNull();
    expect($('.bestaetigung h1').textContent).toBe('Ihr Antrag wurde leider abgelehnt');
    expect($('.bestaetigung .gruende').textContent).toBe(DATEI_REGELWERK.regeln['KO-04'].grundtext);
    expect($('.bestaetigung').innerHTML).not.toContain('KO-04');
  });

  it('die Wahl im Demo-Feld wirkt: Profil „Mittel“ ergibt MANUELLE_PRUEFUNG', () => {
    speichereWahl(speicher, { profil: 'mittel', score: 520 });
    sendeAb();
    expect(status()).toEqual(['MANUELLE_PRUEFUNG']);
    expect(statuszeile()).toBeNull();
  });

  it('zwei Absendungen: jede mit eigener Entscheidung', () => {
    sendeAb();
    $<HTMLButtonElement>('[data-neuer-antrag]').click();
    sendeAb({ einwilligung: false });
    expect(status()).toEqual(['ZUGESAGT', 'ABGELEHNT']);
    expect((leseVerlauf(speicher) as AutomatischeEntscheidung[]).map((e) => [e.antragsnummer, e.entscheidung])).toEqual([
      ['MC-2026-000001', 'ZUGESAGT'],
      ['MC-2026-000002', 'ABGELEHNT'],
    ]);
  });

  it('prüft auch nach „Demo zurücksetzen“', () => {
    $<HTMLButtonElement>('[data-zuruecksetzen]').click();
    $<HTMLButtonElement>('[data-bestaetigen]').click();
    sendeAb();
    expect(status()).toEqual(['ZUGESAGT']);
    expect(leseVerlauf(speicher)).toHaveLength(1);
  });

  it('Prüfung wirft: Antrag bleibt gespeichert und „Erfasst“, kein Absturz (A-45)', () => {
    const fehler = vi.spyOn(console, 'error').mockImplementation(() => {});
    const voll = new Error('Speicher voll');
    const setItem = storage.setItem.bind(storage);
    vi.spyOn(storage, 'setItem').mockImplementation((schluessel, wert) => {
      if (schluessel === PRAEFIX + SAMMLUNG_VERLAUF) throw voll;
      setItem(schluessel, wert);
    });
    sendeAb();
    expect(status()).toEqual(['ERFASST']);
    expect(leseVerlauf(speicher)).toEqual([]);
    expect(nummer()).toBe('MC-2026-000001');
    expect(statuszeile()?.textContent).toBe('Erfasst');
    expect(fehler).toHaveBeenCalledWith('Prüfung des Antrags MC-2026-000001 fehlgeschlagen:', voll);
    // Das nächste Formular arbeitet weiter.
    $<HTMLButtonElement>('[data-neuer-antrag]').click();
    expect($('form.antrag')).not.toBeNull();
  });
});

describe('Formular mit Rückruf', () => {
  function zeige(opt: FormularOptionen): void {
    document.body.innerHTML = '<main id="app"></main>';
    speicher = createSpeicher(new MemoryStorage());
    zeigeAntragsformular($('#app'), speicher, { jetzt: () => jetzt, ...opt });
  }

  it('ruft erst nach dem Speichern mit der Antragsnummer auf, auch beim nächsten Formular', () => {
    const gesehen: [string, number][] = [];
    zeige({ nachEinreichen: (nr) => gesehen.push([nr, leseAntraege(speicher).length]) });
    sendeAb();
    $<HTMLButtonElement>('[data-neuer-antrag]').click();
    sendeAb();
    expect(gesehen).toEqual([
      ['MC-2026-000001', 1],
      ['MC-2026-000002', 2],
    ]);
  });

  it('ruft bei fehlerhaften Eingaben nicht auf', () => {
    const nachEinreichen = vi.fn();
    zeige({ nachEinreichen });
    $<HTMLButtonElement>('button[type="submit"]').click();
    expect(nachEinreichen).not.toHaveBeenCalled();
  });

  it('zeigt ohne Rückruf weiterhin „Erfasst“', () => {
    zeige({});
    sendeAb();
    expect(statuszeile()?.textContent).toBe('Erfasst');
  });
});
