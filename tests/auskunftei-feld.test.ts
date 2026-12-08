// @vitest-environment happy-dom
// Matrix-Fälle E02-S1: Demo-Bedienfeld der simulierten Auskunftei (E02-REQ-02, -05) in der ganzen App.
import { beforeEach, describe, expect, it } from 'vitest';
import indexHtml from '../index-dev.html?raw';
import { einreichen } from '../src/antrag/formular';
import type { AntragDaten } from '../src/antrag/pruefe-eingaben';
import { SAMMLUNG_AUSKUNFTEI, createAuskunftei, leseWahl } from '../src/auskunftei/auskunftei';
import { starteApp } from '../src/demo/app';
import { fuehreUnderwritingDurch } from '../src/pruefung/underwriting';
import { leseVerlauf, type AutomatischeEntscheidung } from '../src/pruefung/verlauf';
import { MemoryStorage, createSpeicher, type Speicher } from '../src/storage/speicher';

const body = /<body>([\s\S]*)<\/body>/.exec(indexHtml)![1]!.replace(/<script[\s\S]*?<\/script>/g, '');
const jetzt = new Date('2026-12-07T10:15:00+01:00');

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
const profil = () => $<HTMLSelectElement>('#demo-profil');
const score = () => $<HTMLInputElement>('#demo-score');
const fehler = () => $('#demo-score-fehler');
const merkmale = () => $('[data-merkmale]').textContent;

function aendere(el: HTMLInputElement | HTMLSelectElement, wert: string): void {
  el.value = wert;
  el.dispatchEvent(new Event('change', { bubbles: true }));
  speichern();
}

function speichern(): void {
  $<HTMLButtonElement>('.auskunftei button[type="submit"]').click();
}

describe('Demo-Bedienfeld', () => {
  it('steht als Demo gekennzeichnet im Fuß, außerhalb des Formulars', () => {
    const feld = $('.auskunftei');
    expect(feld.querySelector('h2')!.textContent).toBe('Demo: Simulierte Auskunftei');
    expect(feld.closest('footer')).not.toBeNull();
    expect(feld.closest('form')).toBeNull();
    expect($('form.antrag').querySelector('[name*="score" i], [name*="profil" i]')).toBeNull();
  });

  it('beginnt mit dem Standardprofil und speichert noch nichts', () => {
    expect(profil().value).toBe('unauffaellig');
    expect(score().value).toBe('720');
    expect(merkmale()).toBe('Keine');
    expect(fehler().hidden).toBe(true);
    expect(speicher.lesen(SAMMLUNG_AUSKUNFTEI)).toBeUndefined();
  });

  it('ist nur in der Sicht Fach-Admin sichtbar (A-94)', () => {
    for (const rolle of ['antragsteller', 'sachbearbeiter', 'fachadmin']) {
      $<HTMLButtonElement>(`[data-rolle="${rolle}"]`).click();
      expect($('.auskunftei').closest('[hidden]') === null).toBe(rolle === 'fachadmin');
    }
  });

  it('eine Änderung gilt erst mit „Speichern“', () => {
    profil().value = 'niedrig';
    profil().dispatchEvent(new Event('change', { bubbles: true }));
    score().value = '400';
    score().dispatchEvent(new Event('input', { bubbles: true }));
    expect(leseWahl(speicher)).toEqual({ profil: 'unauffaellig', score: 720 });
    expect($('.auskunftei-meldung').textContent).toBe('Noch nicht gespeichert.');
    speichern();
    expect(leseWahl(speicher)).toEqual({ profil: 'niedrig', score: 400 });
    expect($('.auskunftei-meldung').textContent).toBe('Gespeichert.');
  });

  it('Profilwahl setzt Score und Merkmale und bleibt nach dem Neuladen', () => {
    aendere(score(), '999');
    aendere(profil(), 'privatinsolvenz');
    expect(score().value).toBe('250');
    expect(merkmale()).toBe('Privatinsolvenz');
    lade();
    expect(profil().value).toBe('privatinsolvenz');
    expect(score().value).toBe('250');
    expect(merkmale()).toBe('Privatinsolvenz');
    expect(createAuskunftei(speicher).abfragen()).toEqual({ score: 250, merkmale: ['Privatinsolvenz'] });
  });

  it('der geänderte Score steht im Protokoll der nächsten Prüfung', () => {
    aendere(score(), '400');
    const daten: AntragDaten = {
      antragsteller: {
        vorname: 'Erika',
        nachname: 'Beispiel',
        geburtsdatum: '1985-04-12',
        wohnsitzland: 'AT',
        beschaeftigungsart: 'ANGESTELLT_UNBEFRISTET',
      },
      haushalt: { nettoeinkommen: 3200, wohnkosten: 950, sonstigeAusgaben: 250, kreditraten: 0, personenImHaushalt: 2 },
      kreditwunsch: { kreditbetrag: 10000, laufzeitMonate: 36, verwendungszweck: 'MODERNISIERUNG' },
      einwilligungen: { datenverarbeitung: true, auskunftei: true },
    };
    const neu = einreichen(daten, speicher, jetzt);
    if (!neu.gespeichert) throw new Error(neu.grund);
    fuehreUnderwritingDurch(neu.antrag.antragsnummer, { speicher, auskunftei: createAuskunftei(speicher) });
    expect((leseVerlauf(speicher)[0] as AutomatischeEntscheidung).kennzahlen.score).toBe(400);
  });

  it.each(['', '1001', '-1', '12.5', '12,5', '1e2', 'abc'])(
    'ungültiger Score „%s“: Hinweis am Feld, alter Score gilt',
    (wert) => {
      aendere(score(), '500');
      aendere(score(), wert);
      expect(leseWahl(speicher).score).toBe(500);
      expect(fehler().hidden).toBe(false);
      expect(fehler().textContent).toBe('Bitte eine ganze Zahl von 0 bis 1000 eingeben. Es gilt weiter 500.');
      expect(score().getAttribute('aria-invalid')).toBe('true');
      expect(score().getAttribute('aria-describedby')).toBe(fehler().id);
      aendere(score(), '600');
      expect(fehler().hidden).toBe(true);
      expect(score().hasAttribute('aria-invalid')).toBe(false);
      expect(leseWahl(speicher).score).toBe(600);
    },
  );

  it.each(['0', '1000'])('übernimmt den Grenzwert %s', (wert) => {
    aendere(score(), wert);
    expect(leseWahl(speicher).score).toBe(Number(wert));
    expect(fehler().hidden).toBe(true);
  });

  it('„Demo zurücksetzen“ stellt das Standardprofil wieder her', () => {
    aendere(profil(), 'niedrig');
    aendere(score(), 'abc');
    $<HTMLButtonElement>('[data-zuruecksetzen]').click();
    $<HTMLButtonElement>('[data-bestaetigen]').click();
    expect(profil().value).toBe('unauffaellig');
    expect(score().value).toBe('720');
    expect(fehler().hidden).toBe(true);
    expect(leseWahl(speicher)).toEqual({ profil: 'unauffaellig', score: 720 });
  });

  it('ein unbekanntes Profil im Speicher ergibt das Standardprofil ohne Absturz', () => {
    storage.setItem(`mycredit.${SAMMLUNG_AUSKUNFTEI}`, '{"profil":"gibt-es-nicht","score":5}');
    lade();
    expect(profil().value).toBe('unauffaellig');
    expect(score().value).toBe('720');
    expect(document.querySelector('form.antrag')).not.toBeNull();
  });
});
