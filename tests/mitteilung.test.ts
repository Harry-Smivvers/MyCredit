// @vitest-environment happy-dom
// Matrix-Fälle E03-S1 und -S2: Mitteilung, Antragsliste, Wiederöffnen und Konditionen
// (E03-REQ-01 bis -10 und -14 bis -19; INV-4, INV-5, INV-6, INV-11).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../index-dev.html?raw';
import { SAMMLUNG_ANTRAEGE, leseAntraege } from '../src/antrag/formular';
import { speichereWahl } from '../src/auskunftei/auskunftei';
import { starteApp } from '../src/demo/app';
import { erklaerungHtml } from '../src/demo/erklaerung';
import { richteMeineAntraegeEin } from '../src/demo/meine-antraege';
import {
  GEBUEHREN_TEXT,
  RECHTE_HINWEIS,
  WIDERRUF_DEMO_TEXT,
  WIDERRUF_TEXT,
  mitteilungHtml,
} from '../src/mitteilung/ansicht';
import { erstelleMitteilung } from '../src/mitteilung/mitteilung';
import { SAMMLUNG_VERLAUF, leseVerlauf } from '../src/pruefung/verlauf';
import { DATEI_REGELWERK, type RegelId } from '../src/regelwerk/regelwerk';
import type { Antrag, AntragStatus } from '../src/schema/antrag';
import { MemoryStorage, PRAEFIX, createSpeicher, type Speicher } from '../src/storage/speicher';

const REGEL_ID = /(KO|HH|EN)-\d{2}/;
const grundtext = (regel: RegelId): string => DATEI_REGELWERK.regeln[regel].grundtext;

const antrag = (status: AntragStatus, antragsnummer = 'MC-2026-000001'): Antrag =>
  ({ antragsnummer, status }) as Antrag;
const protokoll = (entscheidung: string, regeln: unknown, antragsnummer = 'MC-2026-000001') => ({
  art: 'AUTOMATISCHE_ENTSCHEIDUNG',
  antragsnummer,
  entscheidung,
  ausgeloesteRegeln: regeln,
});
const ablehnung = (...regeln: string[]) =>
  erstelleMitteilung(antrag('ABGELEHNT'), [protokoll('ABGELEHNT', regeln)]);

describe('Demo-Abschnitt zur Entscheidung (A-101)', () => {
  it('rechnet den frei verfügbaren Betrag vor und nennt die Regel in Klartext ohne ID', () => {
    const speicher = createSpeicher(new MemoryStorage());
    speicher.schreiben(SAMMLUNG_VERLAUF, [
      {
        art: 'AUTOMATISCHE_ENTSCHEIDUNG',
        antragsnummer: 'MC-2026-000001',
        regelwerkVersion: 1,
        entscheidung: 'ABGELEHNT',
        ausgeloesteRegeln: ['HH-01'],
        eingangswerte: {
          haushalt: { nettoeinkommen: 1000, wohnkosten: 500, sonstigeAusgaben: 400, kreditraten: 100, personenImHaushalt: 1 },
          kreditwunsch: { kreditbetrag: 1000, laufzeitMonate: 84 },
        },
        kennzahlen: {
          alterJahre: 76,
          score: 720,
          haushaltsrechnung: { lebenshaltungspauschale: 900, freiVerfuegbar: -900, monatsrate: 16.55, belastungsquoteProzent: null },
        },
      },
    ]);
    const html = erklaerungHtml('MC-2026-000001', speicher);
    expect(html).toContain('-900,00 €');
    expect(html).toContain(grundtext('HH-01'));
    expect(html).not.toMatch(/(KO|HH|EN)-\d{2}/);
    expect(html).toContain('Nicht berechnet');
    expect(erklaerungHtml('MC-2026-000002', speicher)).toBe('');
  });
});

describe('Ampel in „Ihre Anträge“ (A-98)', () => {
  it.each([
    ['ZUGESAGT', 'gruen'],
    ['ABGELEHNT', 'rot'],
    ['RUECKFRAGE', 'gelb'],
    ['MANUELLE_PRUEFUNG', 'gelb'],
    ['ERFASST', 'gelb'],
  ])('%s ist %s', (status, farbe) => {
    const ziel = document.createElement('div');
    const speicher = createSpeicher(new MemoryStorage());
    speicher.schreiben('antraege', [{ antragsnummer: 'MC-2026-000001', status }]);
    richteMeineAntraegeEin(ziel, speicher).aktualisiere();
    expect(ziel.querySelector('.ampel')!.className).toBe(`ampel ampel--${farbe}`);
  });
});

describe('Ableitung der Mitteilung', () => {
  it('Ablehnung: Titel, alle Grundtexte, Rechte-Hinweis', () => {
    expect(ablehnung('KO-01', 'KO-02')).toMatchObject({
      art: 'ABLEHNUNG',
      titel: 'Ihr Antrag wurde leider abgelehnt',
      gruende: [grundtext('KO-01'), grundtext('KO-02')],
      rechteHinweis: true,
      status: null,
      ueberpruefungMoeglich: true,
      ueberpruefungBeantragt: false,
    });
  });

  it('vorläufige Zusage: Rechte-Hinweis, keine Gründe', () => {
    const m = erstelleMitteilung(antrag('ZUGESAGT'), [protokoll('ZUGESAGT', ['EN-01'])]);
    expect(m).toMatchObject({ titel: 'Ihr Kredit wurde vorläufig zugesagt', gruende: [], rechteHinweis: true });
    expect(mitteilungHtml(m)).toContain('vorläufige Zusage');
    expect(mitteilungHtml(m)).not.toContain(grundtext('EN-01'));
    // Dieses Protokoll hat weder Score noch Kreditwunsch.
    expect(m.konditionen).toBeNull();
    expect(m.ueberpruefungMoeglich).toBe(false);
    expect(mitteilungHtml(m)).not.toMatch(/Sollzins|Monatsrate|Gesamtbetrag|Überprüfung beantragen/);
  });

  it('manuelle Prüfung: weder Gründe noch Rechte-Hinweis', () => {
    const m = erstelleMitteilung(antrag('MANUELLE_PRUEFUNG'), [protokoll('MANUELLE_PRUEFUNG', ['EN-02'])]);
    expect(m).toMatchObject({
      titel: 'Ihr Antrag wird von einer Mitarbeiterin oder einem Mitarbeiter geprüft',
      gruende: [],
      rechteHinweis: false,
      schuldnerberatung: false,
      auskunftGenannt: false,
    });
    expect(mitteilungHtml(m)).not.toContain(RECHTE_HINWEIS);
  });

  it.each([
    ['KO-01', false, false],
    ['KO-02', false, false],
    ['KO-03', true, true],
    ['KO-04', false, false],
    ['HH-01', true, false],
    ['EN-04', true, true],
    ['EN-05', true, false],
    ['EN-06', false, true],
  ] as const)('%s: Schuldnerberatung %s, Auskunft %s', (regel, schuldnerberatung, auskunftGenannt) => {
    expect(ablehnung(regel)).toMatchObject({ schuldnerberatung, auskunftGenannt, gruende: [grundtext(regel)] });
  });

  it.each<[string, AntragStatus, unknown[]]>([
    ['Status ERFASST (A-45)', 'ERFASST', []],
    ['Status ohne Protokoll', 'ABGELEHNT', []],
    ['Protokoll eines anderen Antrags', 'ZUGESAGT', [protokoll('ZUGESAGT', ['EN-01'], 'MC-2026-000009')]],
    ['Protokoll passt nicht zum Status', 'ZUGESAGT', [protokoll('ABGELEHNT', ['KO-01'])]],
    [
      'letzter Eintrag ist von anderer Art',
      'ABGELEHNT',
      [protokoll('ABGELEHNT', ['KO-01']), { art: 'SPAETER', antragsnummer: 'MC-2026-000001' }],
    ],
  ])('%s: Eingang mit Statuszeile, keine Gründe', (_name, status, verlauf) => {
    const m = erstelleMitteilung(antrag(status), verlauf);
    expect(m).toMatchObject({ art: 'EINGANG', gruende: [], rechteHinweis: false, schuldnerberatung: false });
    expect(m.titel).toBe('Vielen Dank, Ihr Antrag ist eingegangen');
    expect(m.status?.code).toBe(status);
  });

  it('kaputte Daten: unbekannte Regel-IDs und null-Einträge ohne Absturz (E03-REQ-05)', () => {
    const m = erstelleMitteilung(antrag('ABGELEHNT'), [
      null,
      protokoll('ABGELEHNT', ['XX-99', 'KO-99', 'toString', null, 'KO-02', 'KO-02']),
      null,
    ]);
    expect(m.gruende).toEqual([grundtext('KO-02')]);
    expect(mitteilungHtml(m)).not.toMatch(/XX-99|KO-\d{2}|toString/);
    for (const kaputt of [undefined, 'KO-01', null]) {
      expect(erstelleMitteilung(antrag('ABGELEHNT'), [protokoll('ABGELEHNT', kaputt)]).gruende).toEqual([]);
    }
  });

  it('maskiert gespeicherte Werte und setzt keine id-Attribute', () => {
    const boese = '<img src=x onerror=alert(1)>';
    document.body.innerHTML = mitteilungHtml(erstelleMitteilung(antrag('ERFASST', boese), []));
    expect(document.querySelector('img')).toBeNull();
    expect(document.querySelector('[data-antragsnummer]')?.textContent).toBe(boese);
    expect(document.querySelector('[id]')).toBeNull();
  });
});

describe('Konditionen der vorläufigen Zusage (E03-REQ-14)', () => {
  const zusage = (score: unknown, kreditbetrag: unknown = 10_000, laufzeitMonate: unknown = 36) => ({
    ...protokoll('ZUGESAGT', ['EN-01']),
    eingangswerte: { kreditwunsch: { kreditbetrag, laufzeitMonate } },
    kennzahlen: { score },
  });
  const aus = (eintrag: unknown, status: AntragStatus = 'ZUGESAGT') => erstelleMitteilung(antrag(status), [eintrag]);

  it('zeigt Konditionen, Hinweis zur letzten Rate und zugeklappten Ratenplan; bleibt vorläufig (INV-11)', () => {
    document.body.innerHTML = mitteilungHtml(aus(zusage(700)));
    const wert = (name: string) => document.querySelector(`[data-wert="${name}"]`)?.textContent;
    expect(wert('kreditbetrag')).toBe('10.000,00 €');
    expect(wert('laufzeit')).toBe('36 Monate');
    expect(wert('sollzins')).toBe('7,9 % p. a.');
    expect(wert('effektivzins')).toBe('8,19 %');
    expect(wert('monatsrate')).toBe('312,90 €');
    expect(wert('gesamtbetrag')).toBe('11.264,40 €');
    expect(document.querySelector('[data-letzte-rate]')?.textContent).toBe(
      'Die letzte Rate ist 312,99 € statt 312,90 €. So ist der Kredit ganz zurückgezahlt. Mit ihr zahlen Sie insgesamt 11.264,49 €.',
    );
    expect(document.querySelector('details')?.open).toBe(false);
    expect(document.querySelectorAll('.ratenplan tbody tr')).toHaveLength(36);
    expect(document.body.textContent).toContain('vorläufige Zusage');
    expect(document.querySelector('[id]')).toBeNull();
  });

  it('Angebot: Gebühren, Widerrufshinweis mit Demo-Absatz, Schritte ohne Bedienelemente (E05-REQ-01 bis -05)', () => {
    document.body.innerHTML = mitteilungHtml(aus(zusage(700)));
    const angebot = document.querySelector('[data-konditionen]')!;
    expect(angebot.querySelector('h2')?.textContent).toBe('Ihr Angebot');
    expect([...angebot.querySelectorAll(':scope > p:not([data-letzte-rate])')].map((p) => [p.textContent, p.className])).toEqual([
      [GEBUEHREN_TEXT, ''],
      [WIDERRUF_TEXT, ''],
      [WIDERRUF_DEMO_TEXT, 'demo-hinweis'],
    ]);
    expect([...angebot.querySelectorAll('[data-angebot-status] li')].map((li) => li.textContent)).toEqual([
      'Vertrag: Noch offen',
      'Legitimation: Noch offen',
      'Auszahlung: Noch offen',
    ]);
    expect(angebot.querySelector('button, a, input, select, textarea, form')).toBeNull();
  });

  it('ohne Abweichung der letzten Rate kein Hinweis', () => {
    const m = aus(zusage(700));
    const rate = m.konditionen!.monatsrate;
    m.konditionen!.ratenplan.at(-1)!.rate = rate;
    expect(mitteilungHtml(m)).not.toContain('data-letzte-rate');
  });

  it.each<[string, AntragStatus]>([
    ['Ablehnung', 'ABGELEHNT'],
    ['manuelle Prüfung', 'MANUELLE_PRUEFUNG'],
    ['Eingang', 'ERFASST'],
  ])('%s: keine Konditionen', (_name, status) => {
    const m = aus({ ...zusage(700), entscheidung: status }, status);
    expect(m.konditionen).toBeNull();
    expect(mitteilungHtml(m)).not.toMatch(/Angebot|Gebühren|Widerruf|Noch offen|Ratenplan/);
  });

  it.each<[string, unknown]>([
    ['ohne Score', zusage(undefined)],
    ['Score null', zusage(null)],
    ['Score als Text', zusage('700')],
    ['Score NaN', zusage(Number.NaN)],
    ['Score unter 450', zusage(449)],
    ['Score außerhalb des Rahmens', zusage(1e9)],
    ['ohne Betrag', { ...zusage(700), eingangswerte: { kreditwunsch: { laufzeitMonate: 36 } } }],
    ['Betrag als Text', zusage(700, '10000')],
    ['Betrag zu klein', zusage(700, 999)],
    ['Betrag zu groß', zusage(700, 50_001)],
    ['Betrag NaN', zusage(700, Number.NaN)],
    ['ohne Laufzeit', { ...zusage(700), eingangswerte: { kreditwunsch: { kreditbetrag: 10_000 } } }],
    ['Laufzeit als Text', zusage(700, 10_000, '36')],
    ['Laufzeit 0', zusage(700, 10_000, 0)],
    ['Laufzeit zu lang', zusage(700, 10_000, 1e12)],
    ['Laufzeit gebrochen', zusage(700, 10_000, 36.5)],
    ['Kreditwunsch null', { ...zusage(700), eingangswerte: { kreditwunsch: null } }],
    ['Eingangswerte und Kennzahlen null', { ...zusage(700), eingangswerte: null, kennzahlen: null }],
  ])('gespeicherte Daten kaputt (%s): Mitteilung ohne Konditionen', (_name, eintrag) => {
    const m = aus(eintrag);
    expect(m.art).toBe('VORLAEUFIGE_ZUSAGE');
    expect(m.konditionen).toBeNull();
    expect(mitteilungHtml(m)).not.toMatch(/NaN|undefined|Sollzins|Ratenplan|Angebot|Widerruf|Noch offen/);
  });
});

// ---------------------------------------------------------------------------------------------
// Ganze App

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
const sichtbar = (el: Element | null): boolean => !!el && !el.closest('[hidden]');
const mitteilungen = (): Element[] => [...document.querySelectorAll('.mitteilung')].filter(sichtbar);
const oeffnen = (): HTMLButtonElement[] => [...document.querySelectorAll<HTMLButtonElement>('[data-oeffnen]')];

function lade(): void {
  document.body.innerHTML = body;
  speicher = createSpeicher(storage);
  starteApp(document, speicher, { jetzt: () => jetzt });
}

function sendeAb(angaben: Record<string, string> = {}): void {
  for (const [name, wert] of Object.entries({ ...ANGABEN, ...angaben })) {
    $<HTMLInputElement>(`form.antrag [name="${name}"]`).value = wert;
  }
  $<HTMLInputElement>('[name="datenverarbeitung"]').click();
  $<HTMLInputElement>('[name="auskunftei"]').click();
  $<HTMLButtonElement>('form.antrag button[type="submit"]').click();
}

describe('Antragsliste und Wiederöffnen (E03-REQ-02)', () => {
  beforeEach(() => {
    storage = new MemoryStorage();
    lade();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ohne Anträge keine Liste', () => {
    expect(sichtbar($('.meine-antraege'))).toBe(false);
    expect(document.body.textContent).not.toContain('Ihre Anträge');
  });

  it('listet neueste zuerst und zeigt nach dem Neuladen dieselbe Mitteilung', () => {
    sendeAb({ wohnsitzland: 'AT' });
    const direkt = mitteilungen()[0]!.innerHTML;
    $<HTMLButtonElement>('[data-neuer-antrag]').click();
    sendeAb();

    lade();
    const eintraege = [...document.querySelectorAll('.antragsliste li')].map((li) => li.textContent!);
    expect(eintraege).toHaveLength(2);
    expect(eintraege[0]).toContain('MC-2026-000002');
    expect(eintraege[0]).toContain('Vorläufige Zusage');
    expect(eintraege[1]).toContain('MC-2026-000001');
    expect(eintraege[1]).toContain('07.12.2026, 10:15');
    expect(eintraege[1]).toContain('10.000 €');
    expect(eintraege[1]).toContain('Abgelehnt');
    expect($('[data-sicht="antragsteller"]').innerHTML).not.toMatch(REGEL_ID);

    oeffnen()[1]!.click();
    expect(mitteilungen()).toHaveLength(1);
    expect(mitteilungen()[0]!.innerHTML).toBe(direkt);
    expect(document.activeElement).toBe(mitteilungen()[0]!.querySelector('h1'));
    expect(sichtbar($('form.antrag'))).toBe(false);
    expect(sichtbar($('.meine-antraege'))).toBe(false);

    $<HTMLButtonElement>('[data-zurueck]').click();
    expect(mitteilungen()).toHaveLength(0);
    expect(sichtbar($('form.antrag'))).toBe(true);
    expect(document.activeElement).toBe(oeffnen()[1]);
  });

  it('halb ausgefülltes Formular bleibt beim Öffnen einer Mitteilung erhalten', () => {
    sendeAb();
    $<HTMLButtonElement>('[data-neuer-antrag]').click();
    $<HTMLInputElement>('[name="vorname"]').value = 'Max';
    oeffnen()[0]!.click();
    // Ein Rollenwechsel schließt die geöffnete Mitteilung nicht.
    $<HTMLButtonElement>('[data-rolle="sachbearbeiter"]').click();
    $<HTMLButtonElement>('[data-rolle="antragsteller"]').click();
    expect(sichtbar($('.meine-antraege'))).toBe(false);
    $<HTMLButtonElement>('[data-zurueck]').click();
    expect($<HTMLInputElement>('[name="vorname"]').value).toBe('Max');
    expect(sichtbar($('form.antrag'))).toBe(true);
  });

  it('„Demo zurücksetzen“ bei offener Mitteilung: Liste und Mitteilung weg, leeres Formular', () => {
    sendeAb();
    oeffnen()[0]!.click();
    $<HTMLButtonElement>('[data-zuruecksetzen]').click();
    $<HTMLButtonElement>('[data-bestaetigen]').click();
    expect(document.querySelector('.mitteilung')).toBeNull();
    expect(oeffnen()).toHaveLength(0);
    expect(sichtbar($('.meine-antraege'))).toBe(false);
    expect(sichtbar($('form.antrag'))).toBe(true);
    expect($<HTMLInputElement>('[name="vorname"]').value).toBe('');
  });

  it('gescheiterte Prüfung: Eingang mit „Erfasst“, Antrag steht in der Liste', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const setItem = storage.setItem.bind(storage);
    vi.spyOn(storage, 'setItem').mockImplementation((schluessel, wert) => {
      if (schluessel === PRAEFIX + SAMMLUNG_VERLAUF) throw new Error('Speicher voll');
      setItem(schluessel, wert);
    });
    sendeAb();
    expect(mitteilungen()[0]!.querySelector('[data-status]')?.textContent).toBe('Erfasst');
    expect(oeffnen()).toHaveLength(1);
  });

  it('manuelle Prüfung erscheint auch in der Liste ohne Regel-ID', () => {
    speichereWahl(speicher, { profil: 'mittel', score: 520 });
    sendeAb();
    expect(mitteilungen()[0]!.querySelector('h1')?.textContent).toContain('geprüft');
    expect($('.antragsliste').textContent).toContain('In manueller Prüfung');
    expect($('[data-sicht="antragsteller"]').innerHTML).not.toMatch(REGEL_ID);
  });

  it('null-Einträge und unbekannte Regel-ID im Speicher: kein Absturz, ID unsichtbar', () => {
    sendeAb({ wohnsitzland: 'AT' });
    const verlauf = leseVerlauf(speicher).map((e) => ({ ...e, ausgeloesteRegeln: ['ZZ-77', 'KO-02'] }));
    speicher.schreiben(SAMMLUNG_VERLAUF, [null, ...verlauf, null]);
    speicher.schreiben(SAMMLUNG_ANTRAEGE, [null, ...leseAntraege(speicher), { antragsnummer: 'kaputt' }]);

    expect(lade).not.toThrow();
    expect(oeffnen()).toHaveLength(2);
    oeffnen()[1]!.click();
    expect(mitteilungen()[0]!.querySelector('.gruende')?.textContent).toBe(grundtext('KO-02'));
    expect($('[data-sicht="antragsteller"]').innerHTML).not.toContain('ZZ-77');
    $<HTMLButtonElement>('[data-zurueck]').click();
    oeffnen()[0]!.click();
    expect(mitteilungen()[0]!.querySelector('h1')?.textContent).toBe('Vielen Dank, Ihr Antrag ist eingegangen');
  });
});
