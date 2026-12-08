// Schritte zu specs/features/06-mitteilung.feature (E03-S1 bis -S3). Sie bedienen die ganze App wie
// demo.steps.ts: Antrag über das Formular einreichen, Seite neu laden, aus der Liste „Ihre Anträge“
// öffnen. Die Schritte zu manueller Entscheidung und Rückfrage stehen in sachbearbeiter.steps.ts.
import assert from 'node:assert/strict';
import { Given, Then, When, type DataTable } from '@cucumber/cucumber';
import { zeitstempel } from '../../src/antrag/antragsnummer';
import { leseAntraege } from '../../src/antrag/formular';
import { STANDARDPROFIL, profilZu, speichereWahl } from '../../src/auskunftei/auskunftei';
import { SAMMLUNG_VERLAUF, leseVerlauf, type AutomatischeEntscheidung } from '../../src/pruefung/verlauf';
import { DATEI_REGELWERK } from '../../src/regelwerk/regelwerk';
import type { AntragStatus } from '../../src/schema/antrag';
import { MemoryStorage } from '../../src/storage/speicher';
import { ANGABEN, UHR, dokument, element, istSichtbar, ladeSeite, trageEin, waehle } from './demo.steps';
import type { MyCreditWelt } from './welt';

const REGEL_ID = /(KO|HH|EN)-\d{2}/;
const LAENDER: Record<string, string> = { Deutschland: 'DE', Österreich: 'AT' };

export interface Fall {
  angaben?: Record<string, string>;
  /** Demo-Profil der Auskunftei und gegebenenfalls ein abweichender Score. */
  profil?: string;
  score?: number;
  einwilligung?: boolean;
}

// Mit den Angaben der App sind 800 € frei, die Prüfrate ist 322,20 € (rund 40 %).
/** Je Ablehnungsregel ein Fall, der genau diese Regel auslöst. */
export const FALL_JE_REGEL: Record<string, Fall> = {
  'KO-01': { angaben: { geburtsdatum: '2009-06-01' } },
  'KO-02': { angaben: { wohnsitzland: 'AT' } },
  'KO-03': { profil: 'privatinsolvenz' },
  'KO-04': { einwilligung: false },
  'HH-01': { angaben: { nettoeinkommen: '2400' } },
  'EN-04': { angaben: { nettoeinkommen: '2860' }, profil: 'mittel' },
  'EN-05': { angaben: { nettoeinkommen: '2750' } },
  'EN-06': { profil: 'niedrig' },
};

export function sendeAb(welt: MyCreditWelt, { angaben, profil, score, einwilligung = true }: Fall): void {
  assert.ok(welt.speicher);
  if (profil) {
    const gewaehlt = profilZu(profil);
    assert.ok(gewaehlt, `Unbekanntes Demo-Profil "${profil}"`);
    speichereWahl(welt.speicher, { profil: gewaehlt.id, score: score ?? gewaehlt.score });
  }
  for (const [name, wert] of Object.entries({ ...ANGABEN, ...angaben })) trageEin(welt, name, wert);
  element<HTMLInputElement>(welt, 'form.antrag [name="datenverarbeitung"]').click();
  if (einwilligung) element<HTMLInputElement>(welt, 'form.antrag [name="auskunftei"]').click();
  waehle(welt, 'Antrag einreichen');
  assert.equal(leseAntraege(welt.speicher).length, 1, 'Antrag wurde nicht gespeichert');
}

/** Frische Demo, ein Antrag; Status und ausgelöste Regeln müssen zum Fall passen. */
export async function entschiedenerAntrag(
  welt: MyCreditWelt,
  fall: Fall,
  status: AntragStatus,
  regeln: string[],
): Promise<void> {
  welt.storage = new MemoryStorage();
  await ladeSeite(welt);
  sendeAb(welt, fall);
  assert.ok(welt.speicher);
  assert.equal(leseAntraege(welt.speicher)[0]?.status, status);
  assert.deepEqual((leseVerlauf(welt.speicher)[0] as AutomatischeEntscheidung).ausgeloesteRegeln, regeln);
}

/** Die eine sichtbare Mitteilung. */
export function mitteilung(welt: MyCreditWelt): Element {
  const sichtbar = [...dokument(welt).querySelectorAll('.mitteilung')].filter(istSichtbar);
  assert.equal(sichtbar.length, 1, 'Genau eine sichtbare Mitteilung erwartet');
  return sichtbar[0]!;
}

export const text = (el: Element): string => (el.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Neu laden und den Antrag aus der Liste „Ihre Anträge“ öffnen. */
async function oeffneMitteilung(welt: MyCreditWelt): Promise<void> {
  await ladeSeite(welt);
  waehle(welt, 'Mitteilung öffnen');
}

// ---------------------------------------------------------------------------------------------
// Anträge

When('ich in der App einen Antrag mit Wohnsitz {string} absende', function (this: MyCreditWelt, land: string) {
  const code = LAENDER[land];
  assert.ok(code, `Unbekanntes Land "${land}"`);
  sendeAb(this, { angaben: { wohnsitzland: code } });
  this.mitteilungNachAbsenden = text(mitteilung(this));
});

Given('mein Antrag wurde wegen Regel {string} abgelehnt', async function (this: MyCreditWelt, regel: string) {
  const fall = FALL_JE_REGEL[regel];
  assert.ok(fall, `Kein Fall zur Regel ${regel}`);
  await entschiedenerAntrag(this, fall, 'ABGELEHNT', [regel]);
});

Given('mein Antrag wurde mit 17 Jahren und Wohnsitz in Österreich abgelehnt', async function (this: MyCreditWelt) {
  const angaben = { geburtsdatum: '2009-06-01', wohnsitzland: 'AT' };
  await entschiedenerAntrag(this, { angaben }, 'ABGELEHNT', ['KO-01', 'KO-02']);
});

Given('mein Antrag wurde automatisch abgelehnt', async function (this: MyCreditWelt) {
  await entschiedenerAntrag(this, FALL_JE_REGEL['KO-02']!, 'ABGELEHNT', ['KO-02']);
});

Given('mein Antrag wurde automatisch vorläufig zugesagt', async function (this: MyCreditWelt) {
  await entschiedenerAntrag(this, {}, 'ZUGESAGT', ['EN-01']);
});

// „RUECKFRAGE“ entsteht erst durch den Sachbearbeiter (sachbearbeiter.steps.ts).
Given(/^mein Antrag hat den Status "MANUELLE_PRUEFUNG"$/, async function (this: MyCreditWelt) {
  await entschiedenerAntrag(this, { profil: 'mittel' }, 'MANUELLE_PRUEFUNG', ['EN-02']);
});

When('ich die Mitteilung öffne', async function (this: MyCreditWelt) {
  await oeffneMitteilung(this);
});

When('ich den Status meines Antrags ansehe', async function (this: MyCreditWelt) {
  await oeffneMitteilung(this);
});

// ---------------------------------------------------------------------------------------------
// Was der Kunde sieht. Die Muster decken beide Satzstellungen ab („Dann sehe ich“, „Und ich sehe“).

Then('sehe ich meine Antragsnummer', function (this: MyCreditWelt) {
  assert.ok(this.speicher);
  const nummer = mitteilung(this).querySelector('[data-antragsnummer]');
  assert.ok(nummer);
  assert.equal(text(nummer), leseAntraege(this.speicher)[0]?.antragsnummer);
});

Then(/^(?:ich sehe|sehe ich) "([^"]*)"$/, function (this: MyCreditWelt, erwartet: string) {
  assert.ok(text(mitteilung(this)).includes(erwartet), `"${erwartet}" fehlt in: ${text(mitteilung(this))}`);
});

Then('ich sehe den Grund {string}', function (this: MyCreditWelt, grund: string) {
  const gruende = [...mitteilung(this).querySelectorAll('.gruende li')].map(text);
  assert.ok(gruende.includes(grund), `Grund fehlt: ${grund}; angezeigt: ${gruende.join(' | ')}`);
});

Then('ich sehe keine Gründe', function (this: MyCreditWelt) {
  const angezeigt = mitteilung(this);
  assert.equal(angezeigt.querySelector('.gruende'), null);
  for (const { grundtext } of Object.values(DATEI_REGELWERK.regeln)) {
    assert.ok(!text(angezeigt).includes(grundtext), grundtext);
  }
});

/** In der ganzen Sicht Antragsteller, auch in Attributen und in der Antragsliste (INV-4). */
function kundensicht(welt: MyCreditWelt): string {
  return element(welt, '[data-sicht="antragsteller"]').innerHTML;
}

Then('ich sehe die Regel-ID {string} nicht', function (this: MyCreditWelt, regel: string) {
  mitteilung(this);
  assert.ok(!kundensicht(this).includes(regel), `Regel-ID ${regel} steht in der Kundensicht`);
});

Then('ich sehe keine Regel-ID', function (this: MyCreditWelt) {
  mitteilung(this);
  assert.doesNotMatch(kundensicht(this), REGEL_ID);
});

Then(/^(?:ich sehe|sehe ich) den Rechte-Hinweis "([^"]*)"$/, function (this: MyCreditWelt, hinweis: string) {
  const angezeigt = mitteilung(this).querySelector('[data-rechte-hinweis] p');
  assert.ok(angezeigt && istSichtbar(angezeigt), 'Kein Rechte-Hinweis');
  assert.equal(text(angezeigt), hinweis);
});

Then('ich sehe keinen Rechte-Hinweis', function (this: MyCreditWelt) {
  assert.equal(mitteilung(this).querySelector('[data-rechte-hinweis]'), null);
  assert.ok(!text(mitteilung(this)).includes('das Recht'));
});

Then('ich sehe die Schaltfläche {string} nicht', function (this: MyCreditWelt, titel: string) {
  mitteilung(this);
  const knoepfe = [...dokument(this).querySelectorAll('button')].filter(istSichtbar).map(text);
  assert.ok(!knoepfe.includes(titel), `Schaltfläche "${titel}" ist sichtbar`);
});

Then('sehe ich die Schaltfläche {string}', function (this: MyCreditWelt, titel: string) {
  const knoepfe = [...mitteilung(this).querySelectorAll('button')].filter(istSichtbar).map(text);
  assert.ok(knoepfe.includes(titel), `Schaltfläche "${titel}" fehlt`);
});

// ---------------------------------------------------------------------------------------------
// Überprüfung durch eine Person (E03-S3)

const standpunktFeld = (welt: MyCreditWelt): HTMLTextAreaElement => {
  const feld = mitteilung(welt).querySelector<HTMLTextAreaElement>('textarea[name="standpunkt"]');
  assert.ok(feld && istSichtbar(feld), 'Kein Textfeld für den Standpunkt');
  return feld;
};

Then(
  'sehe ich ein freiwilliges Textfeld für meinen Standpunkt mit höchstens {int} Zeichen',
  function (this: MyCreditWelt, zeichen: number) {
    const feld = standpunktFeld(this);
    assert.equal(feld.getAttribute('maxlength'), String(zeichen));
    assert.equal(feld.required, false);
    const beschriftung = feld.closest('label');
    assert.ok(beschriftung && text(beschriftung).includes('Ihr Standpunkt (freiwillig)'), 'Feld ohne Beschriftung');
  },
);

Then('das Textfeld bittet darum, nichts über Gesundheit oder Religion zu schreiben', function (this: MyCreditWelt) {
  const bitte = text(standpunktFeld(this).closest('label')!);
  assert.match(bitte, /Bitte schreiben Sie nichts über [^.]*Gesundheit[^.]*Religion/);
});

When('ich als Standpunkt {string} eintrage', function (this: MyCreditWelt, standpunkt: string) {
  standpunktFeld(this).value = standpunkt;
});

When('ich die Überprüfung beantrage', function (this: MyCreditWelt) {
  assert.ok(this.speicher);
  this.verlaufVorher = leseVerlauf(this.speicher);
  waehle(this, 'Überprüfung beantragen');
});

Then('ich sehe den Hinweis, dass die Überprüfung beantragt ist', function (this: MyCreditWelt) {
  const hinweis = mitteilung(this).querySelector('[data-ueberpruefung-beantragt]');
  assert.ok(hinweis && istSichtbar(hinweis), 'Kein Hinweis zur beantragten Überprüfung');
  assert.ok(text(hinweis).includes('Überprüfung'));
});

Then('mein gespeicherter Antrag hat den Status {string}', function (this: MyCreditWelt, status: string) {
  assert.ok(this.speicher);
  assert.equal(leseAntraege(this.speicher)[0]?.status, status);
});

Then(
  'der Verlauf hat den neuen Eintrag {string} mit dem Standpunkt {string} und dem Zeitpunkt',
  function (this: MyCreditWelt, kennzeichnung: string, standpunkt: string) {
    assert.ok(this.speicher && this.verlaufVorher);
    const verlauf = leseVerlauf(this.speicher);
    assert.equal(verlauf.length, this.verlaufVorher.length + 1);
    assert.deepEqual(verlauf.at(-1), {
      art: 'UEBERPRUEFUNG_BEANTRAGT',
      antragsnummer: leseAntraege(this.speicher)[0]?.antragsnummer,
      zeitpunkt: zeitstempel(UHR),
      kennzeichnung,
      standpunkt,
    });
  },
);

Then('die automatische Entscheidung im Verlauf ist unverändert', function (this: MyCreditWelt) {
  assert.ok(this.speicher && this.verlaufVorher);
  assert.equal(this.verlaufVorher[0]?.art, 'AUTOMATISCHE_ENTSCHEIDUNG');
  assert.deepEqual(leseVerlauf(this.speicher)[0], this.verlaufVorher[0]);
});

Then('sehe ich den Verweis auf eine Schuldnerberatung', function (this: MyCreditWelt) {
  const verweis = mitteilung(this).querySelector('[data-schuldnerberatung]');
  assert.ok(verweis && istSichtbar(verweis));
  assert.ok(text(verweis).includes('Schuldnerberatung'));
});

Then('sehe ich keinen Verweis auf eine Schuldnerberatung', function (this: MyCreditWelt) {
  assert.ok(!text(mitteilung(this)).includes('Schuldnerberatung'));
});

Then(
  'sehe ich, dass die simulierte Auskunftei mit Score und Negativmerkmalen berücksichtigt wurde',
  function (this: MyCreditWelt) {
    const angabe = mitteilung(this).querySelector('[data-auskunft]');
    assert.ok(angabe && istSichtbar(angabe));
    for (const wort of ['Auskunftei', 'Score', 'Zahlungsprobleme', 'berücksichtigt', 'Auskunftei erfunden']) {
      assert.ok(text(angabe).includes(wort), wort);
    }
  },
);

Then('sehe ich keine Angabe zu Score und Negativmerkmalen', function (this: MyCreditWelt) {
  assert.doesNotMatch(text(mitteilung(this)), /Score|Negativmerkmal|Zahlungsproblem/);
});

Then('sehe ich dieselbe Mitteilung wie direkt nach dem Absenden', function (this: MyCreditWelt) {
  assert.ok(this.mitteilungNachAbsenden);
  assert.equal(text(mitteilung(this)), this.mitteilungNachAbsenden);
});

// ---------------------------------------------------------------------------------------------
// Konditionen, effektiver Jahreszins und Ratenplan (E03-S2)

Given(
  /^mein Antrag über ([\d.]+) € mit (\d+) Monaten Laufzeit wurde mit dem Score (\d+) vorläufig zugesagt$/,
  async function (this: MyCreditWelt, kreditbetrag: string, laufzeitMonate: string, score: string) {
    const fall = { angaben: { kreditbetrag, laufzeitMonate }, profil: STANDARDPROFIL.id, score: Number(score) };
    await entschiedenerAntrag(this, fall, 'ZUGESAGT', ['EN-01']);
  },
);

/** Sichtbarer Wert der Konditionen, geprüft samt Beschriftung. */
function pruefeKondition(welt: MyCreditWelt, name: string, titel: string, erwartet: string): void {
  const wert = mitteilung(welt).querySelector(`[data-konditionen] [data-wert="${name}"]`);
  assert.ok(wert && istSichtbar(wert), `Kondition "${titel}" fehlt`);
  assert.equal(text(wert.previousElementSibling!), titel);
  // Auch geschützte Leerzeichen zählen hier als Leerzeichen.
  assert.equal(text(wert), erwartet);
}

const KONDITIONEN: [muster: RegExp, name: string, titel: string, anzeige: (wert: string) => string][] = [
  [/^ich sehe den Kreditbetrag ([\d.,]+) €$/, 'kreditbetrag', 'Kreditbetrag', (w) => `${w} €`],
  [/^ich sehe die Laufzeit (\d+) Monate$/, 'laufzeit', 'Laufzeit', (w) => `${w} Monate`],
  [/^(?:ich sehe|sehe ich) den Sollzins (\d+,\d) % p\. a\.$/, 'sollzins', 'Sollzins', (w) => `${w} % p. a.`],
  [/^ich sehe die Monatsrate ([\d.,]+) €$/, 'monatsrate', 'Monatsrate', (w) => `${w} €`],
  [/^ich sehe den Gesamtbetrag ([\d.,]+) €$/, 'gesamtbetrag', 'Gesamtbetrag', (w) => `${w} €`],
  [
    /^ich sehe den effektiven Jahreszins (\d+,\d{2}) %$/,
    'effektivzins',
    'Effektiver Jahreszins (ohne Gebühren)',
    (w) => `${w} %`,
  ],
];

for (const [muster, name, titel, anzeige] of KONDITIONEN) {
  Then(muster, function (this: MyCreditWelt, wert: string) {
    pruefeKondition(this, name, titel, anzeige(wert));
  });
}

Then('sehe ich keine Konditionen und keinen Ratenplan', function (this: MyCreditWelt) {
  const angezeigt = mitteilung(this);
  assert.equal(angezeigt.querySelector('[data-konditionen], details, table'), null);
  assert.doesNotMatch(text(angezeigt), /Sollzins|Jahreszins|Monatsrate|Gesamtbetrag|Ratenplan/);
});

When('ich den Ratenplan öffne', async function (this: MyCreditWelt) {
  await oeffneMitteilung(this);
  const plan = mitteilung(this).querySelector<HTMLDetailsElement>('details.ratenplan');
  assert.ok(plan, 'Kein Ratenplan');
  assert.equal(plan.open, false, 'Der Ratenplan ist nicht zugeklappt');
  plan.querySelector('summary')!.click();
  assert.equal(plan.open, true, 'Der Ratenplan lässt sich nicht öffnen');
});

/** Zellen je Rate des geöffneten Ratenplans: Nr., Rate, Zinsanteil, Tilgungsanteil, Restschuld. */
function raten(welt: MyCreditWelt): string[][] {
  const plan = mitteilung(welt).querySelector<HTMLDetailsElement>('details.ratenplan');
  assert.ok(plan?.open, 'Ratenplan nicht geöffnet');
  return [...plan.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map(text));
}

Then('sehe ich {int} Raten mit Zinsanteil, Tilgungsanteil und Restschuld', function (this: MyCreditWelt, anzahl: number) {
  const spalten = [...mitteilung(this).querySelectorAll('.ratenplan thead th')].map(text);
  assert.deepEqual(spalten, ['Nr.', 'Rate', 'Zinsanteil', 'Tilgungsanteil', 'Restschuld']);
  const zeilen = raten(this);
  assert.equal(zeilen.length, anzahl);
  zeilen.forEach((zellen, i) => {
    assert.equal(zellen[0], String(i + 1));
    for (const zelle of zellen.slice(1)) assert.match(zelle, /^[\d.]+,\d{2} €$/);
  });
});

Then(
  /^die erste Rate hat den Zinsanteil ([\d.,]+) €, den Tilgungsanteil ([\d.,]+) € und die Restschuld ([\d.,]+) €$/,
  function (this: MyCreditWelt, zins: string, tilgung: string, rest: string) {
    assert.deepEqual(raten(this)[0]?.slice(2), [`${zins} €`, `${tilgung} €`, `${rest} €`]);
  },
);

Then(
  /^die letzte Rate ist als ([\d.,]+) € statt ([\d.,]+) € ausgewiesen$/,
  function (this: MyCreditWelt, letzte: string, sonst: string) {
    const zeilen = raten(this);
    assert.equal(zeilen.at(-1)?.[1], `${letzte} €`);
    assert.equal(zeilen.at(-2)?.[1], `${sonst} €`);
    const hinweis = mitteilung(this).querySelector('[data-letzte-rate]');
    assert.ok(hinweis && istSichtbar(hinweis) && !hinweis.closest('details'), 'Kein Hinweis bei den Konditionen');
    assert.ok(text(hinweis).includes(`${letzte} € statt ${sonst} €`), text(hinweis));
  },
);

Then(/^die Restschuld nach der letzten Rate beträgt ([\d.,]+) €$/, function (this: MyCreditWelt, rest: string) {
  assert.equal(raten(this).at(-1)?.[4], `${rest} €`);
});

// ---------------------------------------------------------------------------------------------
// Angebot und repräsentatives Beispiel (E05)

/** Das sichtbare Angebot in der Mitteilung. */
function angebot(welt: MyCreditWelt): Element {
  const block = mitteilung(welt).querySelector('[data-konditionen]');
  assert.ok(block && istSichtbar(block), 'Kein Angebot');
  return block;
}

/** Sichtbarer Absatz mit genau diesem Text; Demo-Hinweise sind eigene Absätze mit eigener Klasse. */
function pruefeAbsatz(bereich: Element, erwartet: string, demoHinweis: boolean): void {
  const absatz = [...bereich.querySelectorAll('p')].find((p) => text(p) === erwartet);
  assert.ok(absatz && istSichtbar(absatz), `Absatz "${erwartet}" fehlt in: ${text(bereich)}`);
  assert.equal(absatz.classList.contains('demo-hinweis'), demoHinweis, `Klasse demo-hinweis bei "${erwartet}"`);
}

Then('ich sehe das Angebot unter der Überschrift {string}', function (this: MyCreditWelt, titel: string) {
  assert.equal(text(angebot(this).querySelector('h2')!), titel);
});

Then('das Angebot enthält den Ratenplan mit {int} Raten', function (this: MyCreditWelt, anzahl: number) {
  assert.equal(angebot(this).querySelectorAll('details.ratenplan tbody tr').length, anzahl);
});

Then('das Angebot sagt {string}', function (this: MyCreditWelt, satz: string) {
  pruefeAbsatz(angebot(this), satz, false);
});

Then('das Angebot hat den Demo-Hinweis {string}', function (this: MyCreditWelt, satz: string) {
  pruefeAbsatz(angebot(this), satz, true);
});

Then('das Angebot zeigt Vertrag, Legitimation und Auszahlung als {string}', function (this: MyCreditWelt, stand: string) {
  const eintraege = [...angebot(this).querySelectorAll('[data-angebot-status] li')];
  assert.ok(eintraege.every(istSichtbar));
  assert.deepEqual(
    eintraege.map(text),
    ['Vertrag', 'Legitimation', 'Auszahlung'].map((schritt) => `${schritt}: ${stand}`),
  );
});

Then('hat das Angebot keine Schaltfläche, keinen Link und kein Eingabefeld', function (this: MyCreditWelt) {
  const block = angebot(this);
  assert.ok(block.querySelector('[data-angebot-status]'), 'Keine Status');
  assert.equal(block.querySelector('button, a, input, select, textarea, form, [role="button"], [role="link"]'), null);
});

/** Antrag und Verlauf, wie sie gespeichert sind. */
const gespeicherteDaten = (welt: MyCreditWelt): string => {
  assert.ok(welt.speicher);
  return JSON.stringify([leseAntraege(welt.speicher), leseVerlauf(welt.speicher)]);
};

Given('ich mir die gespeicherten Daten merke', function (this: MyCreditWelt) {
  this.datenVorher = gespeicherteDaten(this);
});

Then('die gespeicherten Daten sind unverändert', function (this: MyCreditWelt) {
  assert.equal(gespeicherteDaten(this), this.datenVorher);
});

Given('im gespeicherten Protokoll fehlt der Score', function (this: MyCreditWelt) {
  assert.ok(this.speicher);
  const verlauf = leseVerlauf(this.speicher) as AutomatischeEntscheidung[];
  assert.equal(verlauf.length, 1);
  const kennzahlen = { ...verlauf[0]!.kennzahlen, score: null };
  this.speicher.schreiben(SAMMLUNG_VERLAUF, [{ ...verlauf[0]!, kennzahlen }]);
});

Then(/^(?:ich sehe|sehe ich) kein Angebot, keinen Widerrufshinweis und keine Status$/, function (this: MyCreditWelt) {
  const angezeigt = mitteilung(this);
  assert.equal(angezeigt.querySelector('[data-konditionen], [data-angebot-status]'), null);
  assert.doesNotMatch(text(angezeigt), /Ihr Angebot|Gebühren|Widerruf|Legitimation|Auszahlung|Noch offen/);
});

/** Das sichtbare repräsentative Beispiel. */
function beispiel(welt: MyCreditWelt): Element {
  const block = element(welt, '[data-sicht="antragsteller"] [data-beispiel]');
  assert.ok(istSichtbar(block), 'Beispiel nicht sichtbar');
  return block;
}

Then('steht über dem Antragsformular das repräsentative Beispiel mit', function (this: MyCreditWelt, tabelle: DataTable) {
  const block = beispiel(this);
  assert.equal(text(block.querySelector('h2')!), 'Repräsentatives Beispiel');
  const formular = element(this, 'form.antrag');
  assert.ok(istSichtbar(formular));
  // 4 = DOCUMENT_POSITION_FOLLOWING: Das Formular folgt auf das Beispiel.
  assert.ok(block.compareDocumentPosition(formular) & 4, 'Das Beispiel steht nicht über dem Formular');
  const werte = new Map([...block.querySelectorAll('dt')].map((dt) => [text(dt), text(dt.nextElementSibling!)]));
  for (const [titel, wert] of tabelle.raw()) assert.equal(werte.get(titel!), wert, titel);
});

Then('das Beispiel sagt {string}', function (this: MyCreditWelt, satz: string) {
  pruefeAbsatz(beispiel(this), satz, false);
});

Then('der Demo-Hinweis unter der Überschrift sagt {string}', function (this: MyCreditWelt, satz: string) {
  const hinweis = [...dokument(this).querySelectorAll('h1 + p.demo-hinweis')].find(istSichtbar);
  assert.ok(hinweis && text(hinweis).includes(satz), `Demo-Hinweis "${satz}" fehlt`);
});

Then('ist kein repräsentatives Beispiel zu sehen', function (this: MyCreditWelt) {
  assert.deepEqual([...dokument(this).querySelectorAll('[data-beispiel]')].filter(istSichtbar), []);
  const sichtbar = [...dokument(this).querySelectorAll('h1, h2, p')].filter(istSichtbar).map(text);
  assert.ok(!sichtbar.some((t) => /Repräsentatives Beispiel|Zwei-Drittel/.test(t)));
});
