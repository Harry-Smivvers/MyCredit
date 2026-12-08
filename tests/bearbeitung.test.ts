// @vitest-environment happy-dom
// Matrix-Fälle E04: manuelle Entscheidung, Rückfrage und Antwort (E04-REQ-01 bis -33; INV-1, INV-2,
// INV-3, INV-7, INV-10).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../index-dev.html?raw';
import { SAMMLUNG_ANTRAEGE, einreichen, leseAntraege } from '../src/antrag/formular';
import type { AntragDaten } from '../src/antrag/pruefe-eingaben';
import { createAuskunftei, speichereWahl } from '../src/auskunftei/auskunftei';
import { starteApp } from '../src/demo/app';
import { erstelleMitteilung } from '../src/mitteilung/mitteilung';
import { beantworteRueckfrage, entscheideManuell, stelleRueckfrage } from '../src/pruefung/bearbeitung';
import { beantrageUeberpruefung } from '../src/pruefung/ueberpruefung';
import { fuehreUnderwritingDurch } from '../src/pruefung/underwriting';
import { SAMMLUNG_VERLAUF, leseVerlauf } from '../src/pruefung/verlauf';
import type { Antrag } from '../src/schema/antrag';
import { MemoryStorage, PRAEFIX, createSpeicher, type Speicher } from '../src/storage/speicher';

const NUMMER = 'MC-2026-000001';
const frueher = (): Date => new Date('2026-12-07T10:15:00+01:00');
const jetzt = (): Date => new Date('2026-12-08T09:30:00+01:00');
const body = /<body>([\s\S]*)<\/body>/.exec(indexHtml)![1]!.replace(/<script[\s\S]*?<\/script>/g, '');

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

let storage: Storage;
let speicher: Speicher;

beforeEach(() => {
  storage = new MemoryStorage();
  speicher = createSpeicher(storage);
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** Reicht ein und prüft. Score 520 ergibt den Grenzfall EN-02. */
function antrag(score = 520, daten: AntragDaten = DATEN): void {
  speichereWahl(speicher, { profil: 'mittel', score });
  const gespeichert = einreichen(daten, speicher, frueher());
  if (!gespeichert.gespeichert) throw new Error(gespeichert.grund);
  fuehreUnderwritingDurch(gespeichert.antrag.antragsnummer, {
    speicher,
    auskunftei: createAuskunftei(speicher),
    jetzt: frueher,
  });
}

const status = (): string | undefined => leseAntraege(speicher)[0]?.status;
const abbild = (): string => JSON.stringify([speicher.lesen(SAMMLUNG_ANTRAEGE), speicher.lesen(SAMMLUNG_VERLAUF)]);

function weistAb(aktion: () => void, meldung?: string): void {
  const vorher = abbild();
  expect(aktion).toThrow(meldung);
  expect(abbild()).toBe(vorher);
}

const zusage = (grund = 'Rücklagen'): void => entscheideManuell(NUMMER, 'ZUGESAGT', grund, { speicher, jetzt });
const ablehnung = (grund = 'Nicht tragbar'): void =>
  entscheideManuell(NUMMER, 'ABGELEHNT', grund, { speicher, jetzt });

describe('Protokoll der manuellen Entscheidung (INV-1, INV-2)', () => {
  it.each([
    ['ZUGESAGT', zusage, 'Rücklagen'],
    ['ABGELEHNT', ablehnung, 'Nicht tragbar'],
  ] as const)('%s: jedes Feld einzeln, frühere Einträge unverändert', (entscheidung, aktion, grund) => {
    antrag();
    const vorher = leseVerlauf(speicher);
    aktion(`  ${grund}  `);
    expect(status()).toBe(entscheidung);
    const verlauf = leseVerlauf(speicher);
    expect(verlauf.slice(0, -1)).toEqual(vorher);
    // toStrictEqual: kein Feld fehlt, keines kommt dazu.
    expect(verlauf.at(-1)).toStrictEqual({
      art: 'MANUELLE_ENTSCHEIDUNG',
      antragsnummer: NUMMER,
      zeitpunkt: '2026-12-08T09:30:00+01:00',
      entscheidung,
      begruendung: grund,
      sachbearbeiter: 'Demo-Sachbearbeiter',
      regelwerkVersion: 1,
      ausgeloesteRegeln: ['EN-02'],
      eingangswerte: {
        antragstag: '2026-12-07',
        geburtsdatum: '1985-04-12',
        wohnsitzland: 'DE',
        einwilligungAuskunftei: true,
        haushalt: DATEN.haushalt,
        kreditwunsch: { kreditbetrag: 10000, laufzeitMonate: 36 },
        auskunft: { score: 520, merkmale: [] },
      },
      kennzahlen: {
        alterJahre: 41,
        score: 520,
        haushaltsrechnung: {
          lebenshaltungspauschale: 1200,
          freiVerfuegbar: 800,
          monatsrate: 322.2,
          belastungsquoteProzent: 40.275,
        },
      },
    });
  });
});

describe('Verweigern ohne zu schreiben', () => {
  it.each(['', '   ', '\n\t '])('Begründung %j (INV-3)', (grund) => {
    antrag();
    weistAb(() => zusage(grund), 'Bitte begründen Sie Ihre Entscheidung');
    weistAb(() => ablehnung(grund), 'Bitte begründen Sie Ihre Entscheidung');
  });

  it('Texte: 1000 Zeichen gehen, 1001 nicht', () => {
    antrag();
    weistAb(() => zusage('a'.repeat(1001)));
    weistAb(() => stelleRueckfrage(NUMMER, 'a'.repeat(1001), { speicher }));
    stelleRueckfrage(NUMMER, ` ${'a'.repeat(1000)} `, { speicher });
    weistAb(() => beantworteRueckfrage(NUMMER, 'a'.repeat(1001), { speicher }));
    beantworteRueckfrage(NUMMER, 'a'.repeat(1000), { speicher });
    zusage('a'.repeat(1000));
    expect(status()).toBe('ZUGESAGT');
  });

  it.each([
    ['KO-01'],
    ['KO-02'],
    ['KO-03'],
    ['KO-04'],
    ['HH-01'],
    ['EN-05'],
    ['EN-06'],
    ['EN-01'],
    ['ZZ-99'],
  ])('keine Zusage bei %s, auch neben EN-04 (INV-10)', (regel) => {
    antrag();
    for (const regeln of [[regel], ['EN-04', regel]]) {
      const [auto] = leseVerlauf(speicher);
      speicher.schreiben(SAMMLUNG_VERLAUF, [{ ...auto, ausgeloesteRegeln: regeln }]);
      weistAb(() => zusage(), 'Zusage ausgeschlossen');
    }
    ablehnung();
    expect(status()).toBe('ABGELEHNT');
  });

  it.each([
    ['ohne Regeln', { ausgeloesteRegeln: [] }],
    ['ohne Score', { kennzahlen: { alterJahre: 41, score: null, haushaltsrechnung: null } }],
  ])('keine Zusage %s', (_name, aenderung) => {
    antrag();
    speicher.schreiben(SAMMLUNG_VERLAUF, [{ ...leseVerlauf(speicher)[0], ...aenderung }]);
    weistAb(() => zusage(), 'Zusage ausgeschlossen');
  });

  it.each([
    ['kein Eintrag', () => null],
    ['Regeln fehlen', (e: object) => ({ ...e, ausgeloesteRegeln: undefined })],
    ['Regeln keine Texte', (e: object) => ({ ...e, ausgeloesteRegeln: [7] })],
    ['Eingangswerte fehlen', (e: object) => ({ ...e, eingangswerte: null })],
    ['Kennzahlen fehlen', (e: object) => ({ ...e, kennzahlen: undefined })],
    ['Version fehlt', (e: object) => ({ ...e, regelwerkVersion: '1' })],
  ])('ohne brauchbares Auto-Protokoll (%s) keine Entscheidung (E04-REQ-15)', (_name, kaputt) => {
    antrag();
    speicher.schreiben(SAMMLUNG_VERLAUF, [kaputt(leseVerlauf(speicher)[0]!)]);
    weistAb(() => zusage(), 'Protokoll');
    weistAb(() => ablehnung(), 'Protokoll');
  });

  it('veralteter Stand und unbekannte Werte (E04-REQ-24)', () => {
    antrag();
    weistAb(() => entscheideManuell('MC-2026-999999', 'ZUGESAGT', 'x', { speicher }));
    weistAb(() => entscheideManuell(NUMMER, 'MANUELLE_PRUEFUNG' as 'ZUGESAGT', 'x', { speicher }));
    weistAb(() => beantworteRueckfrage(NUMMER, 'x', { speicher }));
    zusage();
    weistAb(() => zusage());
    weistAb(() => ablehnung());
    weistAb(() => stelleRueckfrage(NUMMER, 'x', { speicher }));
    weistAb(() => beantworteRueckfrage(NUMMER, 'x', { speicher }));
  });

  it('leere Rückfrage und leere Antwort (E04-REQ-26, -29)', () => {
    antrag();
    weistAb(() => stelleRueckfrage(NUMMER, '  ', { speicher }), 'Bitte schreiben Sie Ihre Rückfrage');
    stelleRueckfrage(NUMMER, 'Frage?', { speicher });
    weistAb(() => zusage());
    weistAb(() => stelleRueckfrage(NUMMER, 'Noch eine?', { speicher }));
    weistAb(() => beantworteRueckfrage(NUMMER, '  ', { speicher }), 'Bitte schreiben Sie eine Antwort');
    expect(status()).toBe('RUECKFRAGE');
  });

  it('scheitert der Eintrag, bleibt der alte Status und ein neuer Versuch gelingt', () => {
    antrag();
    const setItem = storage.setItem.bind(storage);
    const gesperrt = vi.spyOn(storage, 'setItem').mockImplementation((schluessel, wert) => {
      if (schluessel === PRAEFIX + SAMMLUNG_VERLAUF) throw new Error('Speicher voll');
      setItem(schluessel, wert);
    });
    weistAb(() => zusage(), 'Speicher voll');
    weistAb(() => stelleRueckfrage(NUMMER, 'x', { speicher }), 'Speicher voll');
    gesperrt.mockRestore();
    zusage();
    expect(status()).toBe('ZUGESAGT');
  });
});

describe('Mitteilung nach der Bearbeitung', () => {
  const mitteilung = () => erstelleMitteilung(leseAntraege(speicher)[0]!, leseVerlauf(speicher));

  it('manuelle Ablehnung: eigener Titel, Gründe, keine Begründung, keine Regel-ID, keine Überprüfung', () => {
    antrag(400); // EN-06
    beantrageUeberpruefung(NUMMER, '', { speicher, jetzt });
    ablehnung('Geheime Notiz');
    const m = mitteilung();
    expect(m).toMatchObject({
      art: 'ABLEHNUNG',
      titel: 'Ihr Antrag wurde nach persönlicher Prüfung leider abgelehnt',
      rechteHinweis: false,
      ueberpruefungMoeglich: false,
      auskunftGenannt: true,
    });
    expect(m.gruende).toHaveLength(1);
    expect(JSON.stringify(m)).not.toMatch(/Geheime|Demo-Sachbearbeiter|EN-\d\d/);
    weistAb(() => beantrageUeberpruefung(NUMMER, '', { speicher, jetzt }));
  });

  it('Überprüfung mit Rückfrage: Kennzeichnung bleibt (E04-REQ-32)', () => {
    antrag(400);
    beantrageUeberpruefung(NUMMER, '', { speicher, jetzt });
    stelleRueckfrage(NUMMER, 'Frage?', { speicher, jetzt });
    expect(mitteilung()).toMatchObject({ art: 'RUECKFRAGE', rueckfrage: 'Frage?', gruende: [] });
    beantworteRueckfrage(NUMMER, 'Antwort.', { speicher, jetzt });
    expect(mitteilung()).toMatchObject({
      art: 'MANUELLE_PRUEFUNG',
      antwortErhalten: true,
      ueberpruefungBeantragt: true,
      rueckfrage: null,
    });
  });

  it('Rückfrage ohne Eintrag im Verlauf: kein Antwortfeld, Antworten wird verweigert', () => {
    antrag();
    speicher.schreiben(SAMMLUNG_ANTRAEGE, [{ ...leseAntraege(speicher)[0], status: 'RUECKFRAGE' }]);
    expect(mitteilung()).toMatchObject({ art: 'EINGANG', rueckfrage: null });
    weistAb(() => beantworteRueckfrage(NUMMER, 'x', { speicher }), 'keine offene Rückfrage');
  });
});

describe('Arbeitsplatz in der App', () => {
  const $ = <T extends HTMLElement = HTMLElement>(auswahl: string): T => document.querySelector<T>(auswahl)!;
  const alle = (auswahl: string): Element[] => [...document.querySelectorAll(auswahl)];
  const lade = (): void => {
    document.body.innerHTML = body;
    starteApp(document, speicher, { jetzt });
  };
  const rolle = (code: string): void => $<HTMLButtonElement>(`#rollen [data-rolle="${code}"]`).click();
  const oeffne = (): void => {
    rolle('sachbearbeiter');
    $<HTMLButtonElement>('[data-alle-antraege] [data-antrag-oeffnen]').click();
  };

  it('veraltete Ansicht: nichts geschrieben, gespeicherter Stand erscheint', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    antrag();
    lade();
    oeffne();
    $<HTMLTextAreaElement>('[name="begruendung"]').value = 'Zweiter Tab';
    ablehnung();
    const vorher = abbild();
    $<HTMLButtonElement>('[data-entscheidung="ZUGESAGT"]').click();
    expect(abbild()).toBe(vorher);
    expect($('[data-detail] [role="status"]').textContent).toContain('inzwischen geändert');
    expect(alle('[data-aktionen]')).toHaveLength(0);
  });

  it('ohne Auto-Protokoll: Hinweis statt Entscheidung', () => {
    antrag();
    speicher.schreiben(SAMMLUNG_VERLAUF, []);
    lade();
    oeffne();
    expect(alle('[data-protokoll-fehlt]')).toHaveLength(1);
    expect(alle('[data-entscheidung]')).toHaveLength(0);
    expect(alle('[data-kennzahlen] dd').map((dd) => dd.textContent)).toEqual(Array(4).fill('nicht berechnet'));
  });

  it('kaputte Daten und Markup: kein Absturz, alles als Text', () => {
    const boese = '<img src=x onerror=alert(1)>';
    antrag();
    const auto = leseVerlauf(speicher)[0];
    speicher.schreiben(SAMMLUNG_ANTRAEGE, [null, { antragsnummer: NUMMER, status: 'MANUELLE_PRUEFUNG' }]);
    speicher.schreiben(SAMMLUNG_VERLAUF, [
      null,
      auto,
      { art: 'UEBERPRUEFUNG_BEANTRAGT', antragsnummer: NUMMER, standpunkt: boese },
      { art: boese, antragsnummer: NUMMER, zeitpunkt: 5 },
    ]);
    lade();
    oeffne();
    expect(alle('[data-sicht="sachbearbeiter"] img')).toHaveLength(0);
    expect($('[data-standpunkt]').textContent).toContain(boese);
    expect(alle('[data-verlauf] > ol > li')).toHaveLength(3);
    stelleRueckfrage(NUMMER, boese, { speicher, jetzt });
    rolle('antragsteller');
    $<HTMLButtonElement>('[data-oeffnen]').click();
    expect(alle('[data-sicht="antragsteller"] img')).toHaveLength(0);
    expect($('[data-rueckfrage] p').textContent).toBe(boese);
  });

  it('„Zurück“ führt zur Übersicht und auf den geöffneten Antrag', () => {
    antrag();
    lade();
    oeffne();
    $<HTMLButtonElement>('[data-zurueck]').click();
    expect(alle('[data-detail]')).toHaveLength(0);
    expect((document.activeElement as HTMLElement).dataset.antragOeffnen).toBe(NUMMER);
  });

  it('eine offene Mitteilung folgt der Entscheidung beim Rollenwechsel', () => {
    antrag();
    lade();
    $<HTMLButtonElement>('[data-oeffnen]').click();
    rolle('sachbearbeiter');
    $<HTMLButtonElement>('[data-arbeitsliste] [data-antrag-oeffnen]').click();
    $<HTMLTextAreaElement>('[name="begruendung"]').value = 'Rücklagen';
    $<HTMLButtonElement>('[data-entscheidung="ZUGESAGT"]').click();
    rolle('antragsteller');
    expect($('.mitteilung h1').textContent).toBe('Ihr Kredit wurde vorläufig zugesagt');
  });

  it('eingegebene Antwort bleibt beim Rollenwechsel stehen; zweite Antwort zeigt den Stand', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    antrag();
    stelleRueckfrage(NUMMER, 'Frage?', { speicher, jetzt });
    lade();
    $<HTMLButtonElement>('[data-oeffnen]').click();
    $<HTMLTextAreaElement>('[name="antwort"]').value = 'Halb getippt';
    rolle('sachbearbeiter');
    rolle('antragsteller');
    expect($<HTMLTextAreaElement>('[name="antwort"]').value).toBe('Halb getippt');
    beantworteRueckfrage(NUMMER, 'Aus dem zweiten Tab', { speicher, jetzt });
    const vorher = abbild();
    $<HTMLButtonElement>('[data-antwort] button').click();
    expect(abbild()).toBe(vorher);
    expect(alle('[data-antwort]')).toHaveLength(0);
    expect(alle('[data-antwort-erhalten]')).toHaveLength(1);
  });

  it('abgewiesene leere Antwort: danach getippter Text bleibt beim Rollenwechsel', () => {
    antrag();
    stelleRueckfrage(NUMMER, 'Frage?', { speicher, jetzt });
    lade();
    $<HTMLButtonElement>('[data-oeffnen]').click();
    $<HTMLButtonElement>('[data-antwort] button').click();
    expect($('[data-antwort] [role="alert"]').textContent).toBe('Bitte schreiben Sie eine Antwort');
    $<HTMLTextAreaElement>('[name="antwort"]').value = 'Nachgetragen';
    rolle('sachbearbeiter');
    rolle('antragsteller');
    expect($<HTMLTextAreaElement>('[name="antwort"]').value).toBe('Nachgetragen');
  });

  it('Sachbearbeiter: neue Rückfrage und Antwort seit der Anzeige, keine Entscheidung', () => {
    antrag();
    lade();
    oeffne();
    $<HTMLTextAreaElement>('[name="begruendung"]').value = 'Ohne die Antwort';
    stelleRueckfrage(NUMMER, 'Frage?', { speicher, jetzt });
    beantworteRueckfrage(NUMMER, 'Antwort.', { speicher, jetzt });
    const vorher = abbild();
    $<HTMLButtonElement>('[data-entscheidung="ZUGESAGT"]').click();
    expect(abbild()).toBe(vorher);
    expect($('[data-detail] [role="status"]').textContent).toContain('inzwischen geändert');
    expect($('[data-rueckfragen]').textContent).toContain('Antwort.');
  });

  it('Kunde: altes Formular beantwortet keine neuere Rückfrage', () => {
    antrag();
    stelleRueckfrage(NUMMER, 'Erste Frage?', { speicher, jetzt });
    lade();
    $<HTMLButtonElement>('[data-oeffnen]').click();
    $<HTMLTextAreaElement>('[name="antwort"]').value = 'Zur ersten Frage';
    beantworteRueckfrage(NUMMER, 'Aus dem zweiten Tab', { speicher, jetzt });
    stelleRueckfrage(NUMMER, 'Zweite Frage?', { speicher, jetzt });
    const vorher = abbild();
    $<HTMLButtonElement>('[data-antwort] button').click();
    expect(abbild()).toBe(vorher);
    expect($('[data-rueckfrage] p').textContent).toBe('Zweite Frage?');
    expect($<HTMLTextAreaElement>('[name="antwort"]').value).toBe('');
  });

  it('Arbeitsliste ohne offene Anträge nennt das', () => {
    antrag(720);
    expect((leseAntraege(speicher)[0] as Antrag).status).toBe('ZUGESAGT');
    lade();
    rolle('sachbearbeiter');
    expect($('[data-arbeitsliste]').textContent).toContain('Zurzeit ist kein Antrag zu prüfen');
  });
});
