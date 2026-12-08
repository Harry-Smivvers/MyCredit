// Schritte zu den Demo-Zusätzen in 05-, 06- und 07-*.feature: Ampel vor dem Status (A-98),
// Erklärung der automatischen Entscheidung (A-101), „Speichern“ bei der Auskunftei (A-96) und
// Seitenanfang beim Ergebnis (A-103).
import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { leseWahl } from '../../src/auskunftei/auskunftei';
import { dokument, element, istSichtbar, ladeSeite, waehle } from './demo.steps';
import { text } from './mitteilung.steps';
import type { MyCreditWelt } from './welt';

const FARBEN: Record<string, string> = { Grün: 'ampel--gruen', Gelb: 'ampel--gelb', Rot: 'ampel--rot' };

/** In `auswahl` steht genau ein sichtbarer Status mit dem Text `anzeige` und dem Kreis in `farbe`. */
function pruefeAmpel(welt: MyCreditWelt, auswahl: string, anzeige: string, farbe: string): void {
  const klasse = FARBEN[farbe];
  assert.ok(klasse, `Unbekannte Farbe "${farbe}"`);
  const stellen = [...dokument(welt).querySelectorAll(auswahl)].filter(istSichtbar);
  assert.equal(stellen.length, 1, 'Genau ein Status erwartet');
  assert.equal(text(stellen[0]!), anzeige);
  const kreis = stellen[0]!.firstElementChild;
  assert.ok(kreis?.classList.contains(klasse), `Kreis in ${farbe} fehlt vor "${anzeige}"`);
}

When('der Kunde die Liste seiner Anträge ansieht', async function (this: MyCreditWelt) {
  await ladeSeite(this);
  waehle(this, 'Antragsteller');
});

Then('steht in seiner Liste vor {string} ein Kreis in {string}', function (this: MyCreditWelt, anzeige: string, farbe: string) {
  pruefeAmpel(this, '.antragsliste-status', anzeige, farbe);
});

Then(
  'steht in der Tabelle aller Anträge vor {string} ein Kreis in {string}',
  function (this: MyCreditWelt, anzeige: string, farbe: string) {
    pruefeAmpel(this, '[data-alle-antraege] .status-mit-ampel', anzeige, farbe);
  },
);

/** Der eine sichtbare Demo-Abschnitt zur Entscheidung. */
function erklaerung(welt: MyCreditWelt): HTMLDetailsElement {
  const sichtbar = [...dokument(welt).querySelectorAll<HTMLDetailsElement>('[data-erklaerung]')].filter(istSichtbar);
  assert.equal(sichtbar.length, 1, 'Genau eine sichtbare Erklärung erwartet');
  return sichtbar[0]!;
}

Then('ist die Erklärung der Entscheidung zugeklappt', function (this: MyCreditWelt) {
  assert.equal(erklaerung(this).open, false);
});

Then('die Erklärung nennt bei {string} den Wert {string}', function (this: MyCreditWelt, titel: string, wert: string) {
  const zeile = [...erklaerung(this).querySelectorAll('dt')].find((dt) => text(dt) === titel);
  assert.ok(zeile, `Zeile "${titel}" fehlt`);
  assert.equal(text(zeile.nextElementSibling!), wert);
});

Then('die Erklärung nennt als Regel {string}', function (this: MyCreditWelt, grundtext: string) {
  const regeln = [...erklaerung(this).querySelectorAll('.gruende li')].map(text);
  assert.deepEqual(regeln, [grundtext]);
});

Then('die Erklärung enthält keine Regel-ID', function (this: MyCreditWelt) {
  assert.doesNotMatch(text(erklaerung(this)), /(KO|HH|EN)-\d{2}/);
});

Then('weist die Erklärung darauf hin, dass danach eine Person entschieden hat', function (this: MyCreditWelt) {
  assert.ok(text(erklaerung(this)).includes('Danach hat eine Person entschieden.'));
});

Then('die Erklärung enthält die Begründung des Sachbearbeiters nicht', function (this: MyCreditWelt) {
  assert.doesNotMatch(text(erklaerung(this)), /Interner Vermerk/);
});

When('der Nutzer bei der Auskunftei den Score {int} einträgt', function (this: MyCreditWelt, score: number) {
  const feld = element<HTMLInputElement>(this, '#demo-score');
  assert.ok(istSichtbar(feld), 'Score-Feld nicht sichtbar');
  feld.value = String(score);
  assert.ok(this.fenster);
  feld.dispatchEvent(new this.fenster.Event('input', { bubbles: true }) as unknown as Event);
});

Then('meldet das Bedienfeld der Auskunftei {string}', function (this: MyCreditWelt, meldung: string) {
  assert.equal(text(element(this, '.auskunftei-meldung')), meldung);
});

Then('für die nächste Prüfung gilt der Score {int}', function (this: MyCreditWelt, score: number) {
  assert.ok(this.speicher);
  assert.equal(leseWahl(this.speicher).score, score);
});

Given('ich auf der Seite nach unten gescrollt habe', function (this: MyCreditWelt) {
  assert.ok(this.fenster);
  this.fenster.scrollTo(0, 1500);
  assert.equal(this.fenster.scrollY, 1500, 'Die Testumgebung merkt sich die Scrollposition nicht');
});

Then('steht die Seite am Anfang', function (this: MyCreditWelt) {
  assert.equal(this.fenster?.scrollY, 0);
});
