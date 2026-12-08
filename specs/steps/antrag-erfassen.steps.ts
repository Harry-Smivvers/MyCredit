// Schritte zu specs/features/01-antrag-erfassen.feature.
// E01-S1: Grundlage und INV-8. E01-S2: Die Schritte bedienen das echte Antragsformular in happy-dom:
// Angenommen-Schritte sammeln die Eingaben in `antragEntwurf`, Wenn-Schritte tragen sie ins
// Formular ein und reichen ein, Dann-Schritte lesen Formular, Bestätigung und Speicher.
import assert from 'node:assert/strict';
import { After, Given, Then, When } from '@cucumber/cucumber';
import { Window } from 'happy-dom';
import antragSchema from '../schema/antrag.schema.json' with { type: 'json' };
import laenderSchema from '../schema/laender.json' with { type: 'json' };
import pruefliste from '../schema/unzulaessige-datenkategorien.json' with { type: 'json' };
import {
  type Pruefliste,
  type Treffer,
  pruefeUnzulaessigeDaten,
} from '../../src/schema/pruefe-unzulaessige-daten';
import { validateAntrag } from '../../src/schema/antrag';
import { MemoryStorage, createSpeicher } from '../../src/storage/speicher';
import { leseAntraege, zeigeAntragsformular } from '../../src/antrag/formular';
import { FELD_TITEL, type Feld } from '../../src/antrag/pruefe-eingaben';
import type { MyCreditWelt } from './welt';

const liste = pruefliste as Pruefliste;

function beschreibe(treffer: Treffer[]): string {
  return treffer.map((t) => `${t.kategorie} "${t.begriff}" bei ${t.pfad}: ${t.text}`).join('\n');
}

/** Gültige Pflichtangaben eines fiktiven Kunden, wie er sie ins Formular tippt. */
const GUELTIGE_PFLICHTFELDER: Record<string, string> = {
  kreditbetrag: '10.000',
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

/** Feldname zum Feldtitel aus der Feature-Datei, z. B. "Sonstige feste Ausgaben" → sonstigeAusgaben. */
function feldZuTitel(titel: string): Feld {
  const eintrag = Object.entries(FELD_TITEL).find(([, t]) => t === titel);
  assert.ok(eintrag, `Unbekanntes Feld "${titel}"`);
  return eintrag[0] as Feld;
}

function app(welt: MyCreditWelt): HTMLElement {
  assert.ok(welt.app, 'Kein Antrag begonnen');
  return welt.app;
}

function entwurf(welt: MyCreditWelt): Record<string, unknown> {
  assert.ok(welt.antragEntwurf, 'Kein Antrag begonnen');
  return welt.antragEntwurf;
}

/** Eingabe zum sichtbaren Label, so wie der Kunde das Feld findet. */
function eingabeMitLabel(welt: MyCreditWelt, titel: string): HTMLInputElement | HTMLSelectElement {
  const label = [...app(welt).querySelectorAll('label')].find((l) => l.textContent?.trim() === titel);
  assert.ok(label, `Kein Feld mit der Beschriftung "${titel}"`);
  const id = label.getAttribute('for');
  assert.ok(id, `Label "${titel}" verweist auf kein Feld`);
  const el = app(welt).querySelector<HTMLInputElement | HTMLSelectElement>(`#${id}`);
  assert.ok(el, `Feld zu "${titel}" fehlt`);
  return el;
}

function ereignis(welt: MyCreditWelt, typ: string): Event {
  assert.ok(welt.fenster);
  return new welt.fenster.Event(typ, { bubbles: true }) as unknown as Event;
}

/** Trägt den Entwurf ins Formular ein, wie ein Kunde es tun würde. */
function fuelleFormular(welt: MyCreditWelt): void {
  for (const [name, wert] of Object.entries(entwurf(welt))) {
    const el = app(welt).querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
    assert.ok(el, `Formular hat kein Feld "${name}"`);
    if (typeof wert === 'boolean') {
      const haken = el as HTMLInputElement;
      if (haken.checked !== wert) haken.click();
      continue;
    }
    const text = String(wert);
    if (el.tagName === 'SELECT') {
      const select = el as HTMLSelectElement;
      select.value = text;
      if (text === '') select.selectedIndex = -1;
      assert.equal(select.value, text, `Auswahl "${text}" in "${name}" nicht möglich`);
      el.dispatchEvent(ereignis(welt, 'change'));
    } else {
      el.value = text;
      el.dispatchEvent(ereignis(welt, 'input'));
    }
  }
}

function reicheEin(welt: MyCreditWelt): void {
  const knopf = app(welt).querySelector<HTMLButtonElement>('form.antrag button[type="submit"]');
  assert.ok(knopf, 'Knopf „Antrag einreichen“ fehlt');
  assert.equal(knopf.textContent?.trim(), 'Antrag einreichen');
  knopf.click();
}

/** Text aller sichtbaren Elemente (ohne `hidden` auf dem Weg nach oben). */
function istSichtbar(el: Element | null): boolean {
  for (let e = el; e; e = e.parentElement) {
    if ((e as HTMLElement).hidden) return false;
  }
  return true;
}

function hinweisAmFeld(welt: MyCreditWelt, titel: string): string | undefined {
  const el = eingabeMitLabel(welt, titel);
  if (el.getAttribute('aria-invalid') !== 'true') return undefined;
  const ids = (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
  const fehler = ids
    .map((id) => app(welt).querySelector(`#${id}`))
    .find((e) => e?.classList.contains('feld-fehler') && istSichtbar(e));
  return fehler?.textContent?.trim();
}

function nichtAngenommen(welt: MyCreditWelt): void {
  assert.ok(welt.speicher);
  assert.deepEqual(leseAntraege(welt.speicher), [], 'Es wurde ein Antrag gespeichert');
  assert.ok(app(welt).querySelector('form.antrag'), 'Formular ist nicht mehr sichtbar');
  assert.equal(app(welt).querySelector('[data-antragsnummer]'), null, 'Antragsnummer wird angezeigt');
}

// ---------------------------------------------------------------------------------------------
// Grundlage

Given('ein Kunde hat einen neuen Antrag begonnen', function (this: MyCreditWelt) {
  this.antragEntwurf = {};
  this.fenster = new Window({ url: 'http://localhost/' });
  const dokument = this.fenster.document;
  dokument.body.innerHTML = '<main id="app"></main>';
  this.app = dokument.querySelector('#app') as unknown as HTMLElement;
  this.speicher = createSpeicher(new MemoryStorage());
  zeigeAntragsformular(this.app, this.speicher, { jetzt: () => new Date('2026-12-07T10:15:00+01:00') });
});

After(async function (this: MyCreditWelt) {
  await this.fenster?.happyDOM.close();
});

// ---------------------------------------------------------------------------------------------
// Regel: Pflichtangaben

Given('der Kunde hat alle Pflichtfelder gültig ausgefüllt', function (this: MyCreditWelt) {
  Object.assign(entwurf(this), GUELTIGE_PFLICHTFELDER);
});

Given('der Kunde hat alle Pflichtfelder außer {string} gültig ausgefüllt', function (this: MyCreditWelt, titel: string) {
  Object.assign(entwurf(this), GUELTIGE_PFLICHTFELDER, { [feldZuTitel(titel)]: '' }, { datenverarbeitung: true });
});

Given('der Kunde hat der Datenverarbeitung zugestimmt', function (this: MyCreditWelt) {
  entwurf(this).datenverarbeitung = true;
});

Given('der Kunde hat der Datenverarbeitung nicht zugestimmt', function (this: MyCreditWelt) {
  entwurf(this).datenverarbeitung = false;
});

When('der Kunde den Antrag einreicht', function (this: MyCreditWelt) {
  fuelleFormular(this);
  reicheEin(this);
});

Then('hat der Antrag den Status {string}', function (this: MyCreditWelt, status: string) {
  assert.ok(this.speicher);
  const antraege = leseAntraege(this.speicher);
  assert.equal(antraege.length, 1, 'Es sollte genau ein Antrag gespeichert sein');
  const antrag = antraege[0];
  assert.equal(antrag?.status, status);
  const pruefung = validateAntrag(antrag);
  assert.ok(pruefung.gueltig, `Gespeicherter Antrag verletzt das Schema: ${JSON.stringify(pruefung)}`);
  // Nur die Formular-Szenarien zeigen den Status direkt; in der ganzen App prüfen eigene Schritte.
  if (!this.app) return;
  const anzeige = app(this).querySelector('[data-status]');
  assert.equal(anzeige?.getAttribute('data-status'), status);
});

Then('der Kunde erhält eine Antragsnummer', function (this: MyCreditWelt) {
  assert.ok(this.speicher);
  const nummer = app(this).querySelector('[data-antragsnummer]');
  assert.ok(nummer && istSichtbar(nummer), 'Keine Antragsnummer sichtbar');
  const text = nummer.textContent?.trim() ?? '';
  assert.match(text, /^MC-\d{4}-\d{6}$/);
  assert.equal(text, leseAntraege(this.speicher)[0]?.antragsnummer);
});

Then('wird der Antrag nicht angenommen', function (this: MyCreditWelt) {
  nichtAngenommen(this);
});

Then(
  'der Kunde sieht beim Feld {string} den Hinweis {string}',
  function (this: MyCreditWelt, titel: string, hinweis: string) {
    assert.equal(hinweisAmFeld(this, titel), hinweis);
  },
);

function siehtHinweis(welt: MyCreditWelt, hinweis: string): void {
  const sichtbar = [...app(welt).querySelectorAll('p')].filter(
    (p) => p.textContent?.trim() === hinweis && istSichtbar(p),
  );
  assert.ok(sichtbar.length > 0, `Hinweis "${hinweis}" ist nicht sichtbar`);
}

Then('der Kunde sieht den Hinweis {string}', function (this: MyCreditWelt, hinweis: string) {
  siehtHinweis(this, hinweis);
});

Then('sieht der Kunde den Hinweis {string}', function (this: MyCreditWelt, hinweis: string) {
  siehtHinweis(this, hinweis);
});

// ---------------------------------------------------------------------------------------------
// Regel: Produktrahmen

Given('der Kunde gibt einen Kreditbetrag von {int} € ein', function (this: MyCreditWelt, betrag: number) {
  entwurf(this).kreditbetrag = String(betrag);
});

Given('der Kunde gibt eine Laufzeit von {int} Monaten ein', function (this: MyCreditWelt, monate: number) {
  entwurf(this).laufzeitMonate = String(monate);
});

function pruefeRahmen(welt: MyCreditWelt, titel: string, ergebnis: string): void {
  const hinweis = hinweisAmFeld(welt, titel);
  if (ergebnis === 'gültig') {
    assert.equal(hinweis, undefined, `${titel} sollte gültig sein, Hinweis: ${hinweis}`);
  } else if (ergebnis === 'ungültig') {
    assert.ok(hinweis, `${titel} sollte ungültig sein`);
    assert.notEqual(hinweis, 'Bitte ausfüllen');
    assert.match(hinweis, /zwischen \S+ .*und \S+/, `Hinweis nennt den Rahmen nicht: ${hinweis}`);
  } else {
    assert.fail(`Unbekanntes Ergebnis "${ergebnis}"`);
  }
}

Then('ist der Kreditbetrag {word}', function (this: MyCreditWelt, ergebnis: string) {
  pruefeRahmen(this, 'Kreditbetrag', ergebnis);
});

Then('ist die Laufzeit {word}', function (this: MyCreditWelt, ergebnis: string) {
  pruefeRahmen(this, 'Laufzeit', ergebnis);
});

// ---------------------------------------------------------------------------------------------
// Regel: Beträge nicht negativ

Given('der Kunde gibt beim Feld {string} den Wert {int} ein', function (this: MyCreditWelt, titel: string, wert: number) {
  entwurf(this)[feldZuTitel(titel)] = String(wert);
});

// ---------------------------------------------------------------------------------------------
// Regel: Auskunftei-Einwilligung freiwillig

Given('der Kunde hat der Auskunftei-Abfrage nicht zugestimmt', function (this: MyCreditWelt) {
  entwurf(this).auskunftei = false;
});

When('der Kunde den Antrag einreichen möchte', function (this: MyCreditWelt) {
  fuelleFormular(this);
  const knopf = app(this).querySelector<HTMLButtonElement>('form.antrag button[type="submit"]');
  assert.ok(knopf && !knopf.disabled, 'Knopf „Antrag einreichen“ ist nicht bedienbar');
  knopf.focus();
});

Then('der Kunde kann den Antrag trotzdem einreichen', function (this: MyCreditWelt) {
  Object.assign(entwurf(this), GUELTIGE_PFLICHTFELDER, { datenverarbeitung: true, auskunftei: false });
  fuelleFormular(this);
  reicheEin(this);
  assert.ok(this.speicher);
  const antraege = leseAntraege(this.speicher);
  assert.equal(antraege.length, 1, 'Antrag ohne Auskunftei-Einwilligung wurde nicht gespeichert');
  assert.equal(antraege[0]?.status, 'ERFASST');
  assert.equal(antraege[0]?.einwilligungen.auskunftei, false);
});

// ---------------------------------------------------------------------------------------------
// Regel: INV-8

When('das Antrag-Schema auf unzulässige Datenkategorien geprüft wird', function (this: MyCreditWelt) {
  const verwendungszwecke = antragSchema.properties.kreditwunsch.properties.verwendungszweck;
  this.unzulaessigeDaten = {
    schema: [...pruefeUnzulaessigeDaten(antragSchema, liste), ...pruefeUnzulaessigeDaten(laenderSchema, liste)],
    verwendungszwecke: pruefeUnzulaessigeDaten(verwendungszwecke, liste, ['ART9']),
  };
});

Then('enthält das Antrag-Schema keine Daten nach Art. 9 DSGVO', function (this: MyCreditWelt) {
  assert.ok(this.unzulaessigeDaten, 'Prüfung wurde nicht durchgeführt');
  const treffer = this.unzulaessigeDaten.schema.filter((t) => t.art === 'ART9');
  assert.equal(treffer.length, 0, beschreibe(treffer));
});

Then('das Antrag-Schema enthält keine Daten aus sozialen Netzwerken', function (this: MyCreditWelt) {
  assert.ok(this.unzulaessigeDaten, 'Prüfung wurde nicht durchgeführt');
  const treffer = this.unzulaessigeDaten.schema.filter((t) => t.art === 'SOZIALE_NETZWERKE');
  assert.equal(treffer.length, 0, beschreibe(treffer));
});

Then('die Liste der Verwendungszwecke enthält keine Kategorie nach Art. 9 DSGVO', function (this: MyCreditWelt) {
  assert.ok(this.unzulaessigeDaten, 'Prüfung wurde nicht durchgeführt');
  const { verwendungszwecke } = this.unzulaessigeDaten;
  assert.equal(verwendungszwecke.length, 0, beschreibe(verwendungszwecke));
});
