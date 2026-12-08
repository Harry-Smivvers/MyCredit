// Schritte zu specs/features/07-demo-rollen-und-zuruecksetzen.feature (E01-S3), zum Absenden
// (E02-REQ-01) und zum Regelwerk zur Laufzeit (E02-REQ-29 bis -32) in
// specs/features/04-entscheidung.feature.
// Sie bedienen die ganze App (`starteApp`) mit dem Body aus index-dev.html in happy-dom.
// „Neu laden“ heißt: neues Fenster, App neu gestartet über demselben Storage.
// Das Fenster schließt der After-Hook in antrag-erfassen.steps.ts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Given, Then, When } from '@cucumber/cucumber';
import { Window } from 'happy-dom';
import { zeitstempel } from '../../src/antrag/antragsnummer';
import { leseAntraege } from '../../src/antrag/formular';
import { STANDARDPROFIL } from '../../src/auskunftei/auskunftei';
import { SAMMLUNG_ROLLE, starteApp } from '../../src/demo/app';
import { leseVerlauf, type AutomatischeEntscheidung } from '../../src/pruefung/verlauf';
import { DATEI_REGELWERK } from '../../src/regelwerk/regelwerk';
import { SAMMLUNG_REGELWERK } from '../../src/regelwerk/versionen';
import type { Antrag } from '../../src/schema/antrag';
import { MemoryStorage, createSpeicher } from '../../src/storage/speicher';
import type { MyCreditWelt } from './welt';

/** Uhr der Demo für Einreichen und Entscheidung. */
export const UHR = new Date('2026-12-07T10:15:00+01:00');

const indexHtml = readFileSync(new URL('../../index-dev.html', import.meta.url), 'utf8');
const body = /<body>([\s\S]*)<\/body>/.exec(indexHtml)?.[1]?.replace(/<script[\s\S]*?<\/script>/g, '');

/** Gültige Angaben eines fiktiven Kunden. */
export const ANGABEN: Record<string, string> = {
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

export async function ladeSeite(welt: MyCreditWelt): Promise<void> {
  assert.ok(body, 'index-dev.html hat keinen Body');
  assert.ok(welt.storage);
  await welt.fenster?.happyDOM.close();
  welt.fenster = new Window({ url: 'http://localhost/' });
  const dokument = welt.fenster.document;
  dokument.body.innerHTML = body;
  welt.speicher = createSpeicher(welt.storage);
  starteApp(dokument as unknown as Document, welt.speicher, {
    jetzt: () => UHR,
  });
}

export function dokument(welt: MyCreditWelt): Document {
  assert.ok(welt.fenster, 'Demo nicht geöffnet');
  return welt.fenster.document as unknown as Document;
}

export function element<T extends Element = HTMLElement>(welt: MyCreditWelt, auswahl: string): T {
  const el = dokument(welt).querySelector<T>(auswahl);
  assert.ok(el, `Element ${auswahl} fehlt`);
  return el;
}

export function istSichtbar(el: Element): boolean {
  for (let e: Element | null = el; e; e = e.parentElement) {
    if ((e as HTMLElement).hidden) return false;
  }
  return true;
}

/** Klickt den sichtbaren Knopf mit genau dieser Beschriftung. */
export function waehle(welt: MyCreditWelt, titel: string): void {
  const knopf = [...dokument(welt).querySelectorAll('button')].find(
    (b) => b.textContent?.trim() === titel && istSichtbar(b),
  );
  assert.ok(knopf, `Kein sichtbarer Knopf "${titel}"`);
  knopf.click();
}

export function trageEin(welt: MyCreditWelt, name: string, wert: string): void {
  const el = element<HTMLInputElement>(welt, `form.antrag [name="${name}"]`);
  el.value = wert;
  assert.ok(welt.fenster);
  const typ = el.tagName === 'SELECT' ? 'change' : 'input';
  el.dispatchEvent(new welt.fenster.Event(typ, { bubbles: true }) as unknown as Event);
}

function anzahlAntraege(welt: MyCreditWelt): number {
  assert.ok(welt.speicher);
  return leseAntraege(welt.speicher).length;
}

Given('die Demo wird zum ersten Mal geöffnet', async function (this: MyCreditWelt) {
  this.storage = new MemoryStorage();
  await ladeSeite(this);
});

When('der Nutzer die Seite neu lädt', async function (this: MyCreditWelt) {
  await ladeSeite(this);
});

When('der Nutzer zur Rolle {string} wechselt', function (this: MyCreditWelt, rolle: string) {
  waehle(this, rolle);
});

Then('zeigt die Demo die Sicht {string}', function (this: MyCreditWelt, rolle: string) {
  assert.ok(['Antragsteller', 'Sachbearbeiter', 'Fach-Admin'].includes(rolle), `Unbekannte Rolle "${rolle}"`);
  assert.equal(istSichtbar(element(this, '[data-sicht="sachbearbeiter"]')), rolle === 'Sachbearbeiter');
  assert.equal(istSichtbar(element(this, '[data-sicht="antragsteller"]')), rolle === 'Antragsteller');
  assert.equal(istSichtbar(element(this, '.fuss')), rolle === 'Fach-Admin');
  const gedrueckt = [...dokument(this).querySelectorAll('#rollen [aria-pressed="true"]')].map((b) =>
    b.textContent?.trim(),
  );
  assert.deepEqual(gedrueckt, [rolle]);
});

Then('sind die Demo-Bedienfelder verborgen', function (this: MyCreditWelt) {
  for (const auswahl of ['.auskunftei', '.regelwerk', '[data-zuruecksetzen]']) {
    assert.ok(!istSichtbar(element(this, auswahl)), auswahl);
  }
});

Then('die Demo-Bedienfelder sind sichtbar', function (this: MyCreditWelt) {
  for (const auswahl of ['.auskunftei', '.regelwerk', '[data-zuruecksetzen]']) {
    assert.ok(istSichtbar(element(this, auswahl)), auswahl);
  }
});

Then('in der Demo ist kein Antrag gespeichert', function (this: MyCreditWelt) {
  assert.equal(anzahlAntraege(this), 0);
});

Then('in der Demo ist weiterhin {int} Antrag gespeichert', function (this: MyCreditWelt, anzahl: number) {
  assert.equal(anzahlAntraege(this), anzahl);
});

Then('der Arbeitsplatz meldet {string}', function (this: MyCreditWelt, text: string) {
  const meldung = element(this, '[data-sicht="sachbearbeiter"] .leer');
  assert.ok(istSichtbar(meldung));
  assert.equal(meldung.textContent?.trim(), text);
});

Given('im Demo-Formular steht beim Vornamen {string}', function (this: MyCreditWelt, wert: string) {
  trageEin(this, 'vorname', wert);
});

Then('im Demo-Formular steht weiterhin beim Vornamen {string}', function (this: MyCreditWelt, wert: string) {
  assert.equal(element<HTMLInputElement>(this, 'form.antrag [name="vorname"]').value, wert);
});

Given('in der Demo wurde ein Antrag eingereicht', function (this: MyCreditWelt) {
  for (const [name, wert] of Object.entries(ANGABEN)) trageEin(this, name, wert);
  element<HTMLInputElement>(this, 'form.antrag [name="datenverarbeitung"]').click();
  waehle(this, 'Antrag einreichen');
  assert.equal(anzahlAntraege(this), 1, 'Antrag wurde nicht gespeichert');
});

Then('zeigt der Arbeitsplatz eine Zeile mit der Antragsnummer {string}', function (this: MyCreditWelt, nummer: string) {
  const zeilen = [...dokument(this).querySelectorAll('[data-sicht="sachbearbeiter"] [data-alle-antraege] tbody tr')];
  assert.equal(zeilen.length, 1);
  assert.ok(istSichtbar(zeilen[0]!));
  assert.equal(zeilen[0]!.querySelector('th')?.textContent?.trim(), nummer);
});

Given('in der Demo ist der Rollenwert {string} gespeichert', function (this: MyCreditWelt, wert: string) {
  assert.ok(this.speicher);
  this.speicher.schreiben(SAMMLUNG_ROLLE, wert);
});

When('der Nutzer in der Demo {string} wählt', function (this: MyCreditWelt, titel: string) {
  waehle(this, titel);
});

Then('die Rückfrage zum Zurücksetzen ist offen', function (this: MyCreditWelt) {
  assert.ok(istSichtbar(element(this, '.rueckfrage')));
});

Then('ist die Rückfrage zum Zurücksetzen geschlossen', function (this: MyCreditWelt) {
  assert.ok(!istSichtbar(element(this, '.rueckfrage')));
});

Then('die Demo meldet {string}', function (this: MyCreditWelt, text: string) {
  assert.equal(element(this, '#demo [role="status"]').textContent?.trim(), text);
});

Then('das Demo-Formular ist leer', function (this: MyCreditWelt) {
  const form = element(this, 'form.antrag');
  assert.ok(istSichtbar(form));
  for (const name of ['kreditbetrag', 'vorname', 'nachname', 'nettoeinkommen']) {
    assert.equal(element<HTMLInputElement>(this, `form.antrag [name="${name}"]`).value, '', name);
  }
});

// ---------------------------------------------------------------------------------------------
// Absenden führt zur Entscheidung (04-entscheidung.feature)

/** Der eine in der App gespeicherte Antrag. */
function abgesendeterAntrag(welt: MyCreditWelt): Antrag {
  assert.ok(welt.speicher);
  const [antrag, ...rest] = leseAntraege(welt.speicher);
  assert.ok(antrag && rest.length === 0, 'Genau ein gespeicherter Antrag erwartet');
  return antrag;
}

/** Der eine Verlaufseintrag zum abgesendeten Antrag. */
function verlaufseintrag(welt: MyCreditWelt): AutomatischeEntscheidung {
  assert.ok(welt.speicher);
  const [eintrag, ...rest] = leseVerlauf(welt.speicher) as AutomatischeEntscheidung[];
  assert.ok(eintrag && rest.length === 0, 'Genau ein Verlaufseintrag erwartet');
  assert.equal(eintrag.antragsnummer, abgesendeterAntrag(welt).antragsnummer);
  return eintrag;
}

Given('in der App ist das Antragsformular mit gültigen Angaben ausgefüllt', async function (this: MyCreditWelt) {
  this.storage = new MemoryStorage();
  await ladeSeite(this);
  for (const [name, wert] of Object.entries(ANGABEN)) trageEin(this, name, wert);
  element<HTMLInputElement>(this, 'form.antrag [name="datenverarbeitung"]').click();
});

Given(
  /^in der App ist die Einwilligung zur Auskunftei-Abfrage (erteilt|nicht erteilt)$/,
  function (this: MyCreditWelt, wie: string) {
    const haken = element<HTMLInputElement>(this, 'form.antrag [name="auskunftei"]');
    if (haken.checked !== (wie === 'erteilt')) haken.click();
    assert.equal(haken.checked, wie === 'erteilt');
  },
);

When('der Kunde den Antrag in der App absendet', function (this: MyCreditWelt) {
  waehle(this, 'Antrag einreichen');
});

Then('ist der abgesendete Antrag mit dem Status {string} gespeichert', function (this: MyCreditWelt, status: string) {
  assert.equal(abgesendeterAntrag(this).status, status);
});

Then('zum abgesendeten Antrag gibt es genau einen Verlaufseintrag', function (this: MyCreditWelt) {
  assert.equal(verlaufseintrag(this).entscheidung, abgesendeterAntrag(this).status);
});

Then(
  'dieser Verlaufseintrag enthält die Version des Regelwerks, die Eingangswerte, die Kennzahlen und den Zeitpunkt',
  function (this: MyCreditWelt) {
    const antrag = abgesendeterAntrag(this);
    const eintrag = verlaufseintrag(this);
    const eingewilligt = antrag.einwilligungen.auskunftei;
    const { kreditbetrag, laufzeitMonate } = antrag.kreditwunsch;
    assert.equal(eintrag.regelwerkVersion, DATEI_REGELWERK.version);
    assert.deepEqual(eintrag.eingangswerte, {
      antragstag: antrag.eingereichtAm.slice(0, 10),
      geburtsdatum: antrag.antragsteller.geburtsdatum,
      wohnsitzland: antrag.antragsteller.wohnsitzland,
      einwilligungAuskunftei: eingewilligt,
      haushalt: antrag.haushalt,
      kreditwunsch: { kreditbetrag, laufzeitMonate },
      auskunft: eingewilligt ? { score: STANDARDPROFIL.score, merkmale: [...STANDARDPROFIL.merkmale] } : null,
    });
    assert.equal(eintrag.kennzahlen.alterJahre, 41);
    assert.equal(eintrag.kennzahlen.score, eingewilligt ? STANDARDPROFIL.score : null);
    // Gerechnet wird nur ohne KO-Kriterium.
    assert.equal(eintrag.kennzahlen.haushaltsrechnung?.freiVerfuegbar, eingewilligt ? 800 : undefined);
    assert.equal(eintrag.zeitpunkt, zeitstempel(UHR));
  },
);

Then('dieser Verlaufseintrag nennt als ausgelöste Regel {string}', function (this: MyCreditWelt, regel: string) {
  assert.deepEqual(verlaufseintrag(this).ausgeloesteRegeln, [regel]);
});

Then('die Bestätigung zeigt die Antragsnummer ohne Status', function (this: MyCreditWelt) {
  const nummer = element(this, '.bestaetigung [data-antragsnummer]');
  assert.ok(istSichtbar(nummer));
  assert.equal(nummer.textContent?.trim(), abgesendeterAntrag(this).antragsnummer);
  assert.equal(dokument(this).querySelector('.bestaetigung [data-status]'), null);
  assert.ok(!element(this, '.bestaetigung').textContent?.includes('Status'));
});

// ---------------------------------------------------------------------------------------------
// Regelwerk zur Laufzeit ändern (04-entscheidung.feature)

/** Eingabe des Regelwerk-Bedienfelds zur Beschriftung. */
function regelwerkFeld(welt: MyCreditWelt, titel: string): HTMLInputElement {
  const label = [...dokument(welt).querySelectorAll('.regelwerk label')].find((l) => l.textContent?.trim() === titel);
  assert.ok(label, `Kein Feld "${titel}" im Regelwerk-Bedienfeld`);
  return element<HTMLInputElement>(welt, `#${label.getAttribute('for')}`);
}

/** Klappt das Formular auf, trägt die Werte ein und speichert. */
function speichereRegelwerk(welt: MyCreditWelt, werte: [titel: string, wert: string][]): void {
  waehle(welt, 'Fach-Admin');
  element<HTMLDetailsElement>(welt, '.regelwerk details').open = true;
  for (const [titel, wert] of werte) regelwerkFeld(welt, titel).value = wert;
  waehle(welt, 'Als neue Version speichern');
}

/** Der `nr`-te in der App eingereichte Antrag, ab 1 gezählt. */
function antragNummer(welt: MyCreditWelt, nr: number): Antrag {
  assert.ok(welt.speicher);
  const antrag = leseAntraege(welt.speicher)[nr - 1];
  assert.ok(antrag, `Antrag ${nr} fehlt`);
  return antrag;
}

When('der Nutzer in der App einen Antrag mit dem Score {int} einreicht', function (this: MyCreditWelt, score: number) {
  const bisher = anzahlAntraege(this);
  waehle(this, 'Fach-Admin');
  const feld = element<HTMLInputElement>(this, '#demo-score');
  feld.value = String(score);
  assert.ok(this.fenster);
  feld.dispatchEvent(new this.fenster.Event('input', { bubbles: true }) as unknown as Event);
  waehle(this, 'Speichern');
  waehle(this, 'Antragsteller');
  if (dokument(this).querySelector('.bestaetigung')) waehle(this, 'Weiteren Antrag stellen');
  for (const [name, wert] of Object.entries(ANGABEN)) trageEin(this, name, wert);
  for (const name of ['datenverarbeitung', 'auskunftei']) {
    const haken = element<HTMLInputElement>(this, `form.antrag [name="${name}"]`);
    if (!haken.checked) haken.click();
  }
  waehle(this, 'Antrag einreichen');
  assert.equal(anzahlAntraege(this), bisher + 1, 'Antrag wurde nicht gespeichert');
});

When(
  'der Nutzer im Regelwerk-Bedienfeld {string} auf {string} setzt und speichert',
  function (this: MyCreditWelt, titel: string, wert: string) {
    speichereRegelwerk(this, [[titel, wert]]);
  },
);

When(
  'der Nutzer im Regelwerk-Bedienfeld {string} auf {string} und {string} auf {string} setzt und speichert',
  function (this: MyCreditWelt, titel: string, wert: string, zweiterTitel: string, zweiterWert: string) {
    speichereRegelwerk(this, [
      [titel, wert],
      [zweiterTitel, zweiterWert],
    ]);
  },
);

Then('zeigt das Regelwerk-Bedienfeld als aktiv {string}', function (this: MyCreditWelt, version: string) {
  const anzeige = element(this, '#demo-regelwerk [data-regelwerk-version]');
  assert.ok(istSichtbar(anzeige));
  assert.equal(anzeige.textContent?.trim(), version);
});

Then(
  'das Regelwerk-Bedienfeld weist auf {string} und {string} hin',
  function (this: MyCreditWelt, unten: string, oben: string) {
    for (const titel of [unten, oben]) {
      const feld = regelwerkFeld(this, titel);
      assert.equal(feld.getAttribute('aria-invalid'), 'true', titel);
      const hinweis = element(this, `#${feld.getAttribute('aria-describedby')}`);
      assert.ok(istSichtbar(hinweis));
      for (const genannt of [unten, oben]) assert.ok(hinweis.textContent?.includes(genannt), genannt);
    }
  },
);

Then('in der Demo ist keine neue Regelwerk-Version gespeichert', function (this: MyCreditWelt) {
  assert.ok(this.speicher);
  assert.equal(this.speicher.lesen(SAMMLUNG_REGELWERK), undefined);
});

Then(
  'im Regelwerk-Bedienfeld steht bei {string} der Wert {string}',
  function (this: MyCreditWelt, titel: string, wert: string) {
    assert.equal(regelwerkFeld(this, titel).value, wert);
  },
);

Then(
  'zeigt die Sicht Sachbearbeiter für Antrag {int} den Status {string} und das Regelwerk {string}',
  function (this: MyCreditWelt, nr: number, status: string, version: string) {
    waehle(this, 'Sachbearbeiter');
    const { antragsnummer } = antragNummer(this, nr);
    const sicht = element(this, '[data-sicht="sachbearbeiter"] [data-alle-antraege]');
    const spalten = [...sicht.querySelectorAll('thead th')].map((th) => th.textContent?.trim());
    const zeile = [...sicht.querySelectorAll('tbody tr')].find(
      (tr) => tr.querySelector('th')?.textContent?.trim() === antragsnummer,
    );
    assert.ok(zeile && istSichtbar(zeile), `Keine sichtbare Zeile zu ${antragsnummer}`);
    const zelle = (spalte: string): string | undefined => zeile.children[spalten.indexOf(spalte)]?.textContent?.trim();
    assert.equal(zelle('Status'), status);
    assert.equal(zelle('Regelwerk'), version);
  },
);

Then(
  'der Verlaufseintrag zu Antrag {int} nennt die Regelwerk-Version {int} und die Regel {string}',
  function (this: MyCreditWelt, nr: number, version: number, regel: string) {
    assert.ok(this.speicher);
    const [eintrag, ...rest] = leseVerlauf(this.speicher, antragNummer(this, nr).antragsnummer) as AutomatischeEntscheidung[];
    assert.ok(eintrag && rest.length === 0, 'Genau ein Verlaufseintrag erwartet');
    assert.equal(eintrag.regelwerkVersion, version);
    assert.deepEqual(eintrag.ausgeloesteRegeln, [regel]);
  },
);
