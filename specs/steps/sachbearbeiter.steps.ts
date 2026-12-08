// Schritte zu specs/features/05-sachbearbeiter.feature und zu den Szenarien mit Sachbearbeiter in
// 06-mitteilung.feature (E04). Sie bedienen die ganze App: Antrag einreichen, Rolle wechseln,
// Antrag öffnen, entscheiden, nachfragen und antworten.
import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import { zeitstempel } from '../../src/antrag/antragsnummer';
import { einreichen, leseAntraege } from '../../src/antrag/formular';
import { createAuskunftei, speichereWahl } from '../../src/auskunftei/auskunftei';
import { fuehreUnderwritingDurch } from '../../src/pruefung/underwriting';
import { leseVerlauf, type Verlaufseintrag } from '../../src/pruefung/verlauf';
import { DATEI_REGELWERK, type RegelId } from '../../src/regelwerk/regelwerk';
import type { Antrag, AntragStatus } from '../../src/schema/antrag';
import { MemoryStorage } from '../../src/storage/speicher';
import { UHR, element, istSichtbar, ladeSeite, waehle } from './demo.steps';
import { FALL_JE_REGEL, entschiedenerAntrag, mitteilung, sendeAb, text, type Fall } from './mitteilung.steps';
import type { MyCreditWelt } from './welt';

/** EN-04 mit Score 500: Quote zwischen 60 und 80 %, Score unter der Zusage-Schwelle (E04-REQ-17). */
const FALL_EN_04: Fall = { ...FALL_JE_REGEL['EN-04']!, score: 500 };
/** Grenzfall wegen EN-02 (Score im mittleren Bereich). */
const GRENZFALL: Fall = { profil: 'mittel' };
/** Grenzfall wegen EN-03: 500 € frei, Quote rund 64 %. */
const GRENZFALL_EN_03: Fall = { angaben: { nettoeinkommen: '2900' } };

const BEGRUENDUNG = 'Interner Vermerk: Rücklagen geprüft';
const FRAGE = 'Bitte nennen Sie Ihre weiteren Einnahmen.';
const ANTWORT = 'Ich habe zusätzlich eine Mieteinnahme.';

const DATEN: Parameters<typeof einreichen>[0] = {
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

function speicherVon(welt: MyCreditWelt) {
  assert.ok(welt.speicher, 'Demo nicht geöffnet');
  return welt.speicher;
}

/** Der erste gespeicherte Antrag; die Szenarien mit einem Antrag meinen ihn. */
function antrag(welt: MyCreditWelt): Antrag {
  const [erster] = leseAntraege(speicherVon(welt));
  assert.ok(erster, 'Kein Antrag gespeichert');
  return erster;
}

const verlauf = (welt: MyCreditWelt): Verlaufseintrag[] => leseVerlauf(speicherVon(welt), antrag(welt).antragsnummer);

function arbeitsplatz(welt: MyCreditWelt): HTMLElement {
  return element(welt, '[data-sicht="sachbearbeiter"]');
}

/** Wechselt zur Sicht Sachbearbeiter; die Übersicht wird dabei neu gelesen. */
function zurUebersicht(welt: MyCreditWelt): void {
  waehle(welt, 'Sachbearbeiter');
}

const detail = (welt: MyCreditWelt): Element => {
  const offen = arbeitsplatz(welt).querySelector('[data-detail]');
  assert.ok(offen && istSichtbar(offen), 'Keine Detailansicht offen');
  return offen;
};

function zeilenNummern(welt: MyCreditWelt, bereich: 'arbeitsliste' | 'alle-antraege'): string[] {
  return [...arbeitsplatz(welt).querySelectorAll(`[data-${bereich}] tbody th`)].map(text);
}

function oeffne(welt: MyCreditWelt, bereich: 'arbeitsliste' | 'alle-antraege'): void {
  zurUebersicht(welt);
  const nummer = antrag(welt).antragsnummer;
  const knopf = [...arbeitsplatz(welt).querySelectorAll<HTMLButtonElement>(`[data-${bereich}] tbody button`)].find(
    (b) => text(b) === nummer,
  );
  assert.ok(knopf, `Antrag ${nummer} steht nicht in: ${bereich}`);
  knopf.click();
  detail(welt);
}

/** Frische Demo mit einem entschiedenen Antrag, danach Sicht Sachbearbeiter. */
async function antragBeimSachbearbeiter(
  welt: MyCreditWelt,
  fall: Fall,
  status: AntragStatus,
  regeln: string[],
): Promise<void> {
  await entschiedenerAntrag(welt, fall, status, regeln);
  zurUebersicht(welt);
}

async function ueberpruefung(welt: MyCreditWelt, regel: string, standpunkt = ''): Promise<void> {
  const fall = regel === 'EN-04' ? FALL_EN_04 : FALL_JE_REGEL[regel];
  assert.ok(fall, `Kein Fall zur Regel ${regel}`);
  await entschiedenerAntrag(welt, fall, 'ABGELEHNT', [regel]);
  mitteilung(welt).querySelector<HTMLTextAreaElement>('textarea[name="standpunkt"]')!.value = standpunkt;
  waehle(welt, 'Überprüfung beantragen');
  zurUebersicht(welt);
}

function textfeld(wurzel: Element, name: string): HTMLTextAreaElement {
  const feld = wurzel.querySelector<HTMLTextAreaElement>(`textarea[name="${name}"]`);
  assert.ok(feld && istSichtbar(feld), `Kein Textfeld "${name}"`);
  return feld;
}

function entscheide(welt: MyCreditWelt, entscheidung: string, begruendung: string): void {
  textfeld(detail(welt), 'begruendung').value = begruendung;
  welt.verlaufVorher = verlauf(welt);
  waehle(welt, entscheidung);
}

function frage(welt: MyCreditWelt, inhalt: string): void {
  textfeld(detail(welt), 'frage').value = inhalt;
  welt.verlaufVorher = verlauf(welt);
  waehle(welt, 'Rückfrage stellen');
}

/** Sicht Antragsteller mit der aus der Liste geöffneten Mitteilung. */
async function alsKunde(welt: MyCreditWelt): Promise<void> {
  await ladeSeite(welt);
  waehle(welt, 'Antragsteller');
  waehle(welt, 'Mitteilung öffnen');
}

function antworte(welt: MyCreditWelt, inhalt: string): void {
  textfeld(mitteilung(welt), 'antwort').value = inhalt;
  welt.verlaufVorher = verlauf(welt);
  waehle(welt, 'Antwort absenden');
}

/** Grenzfall, zu dem der Sachbearbeiter eine Rückfrage gestellt hat. */
async function mitRueckfrage(welt: MyCreditWelt): Promise<void> {
  await antragBeimSachbearbeiter(welt, GRENZFALL, 'MANUELLE_PRUEFUNG', ['EN-02']);
  oeffne(welt, 'arbeitsliste');
  frage(welt, FRAGE);
  assert.equal(antrag(welt).status, 'RUECKFRAGE');
}

// ---------------------------------------------------------------------------------------------
// Ausgangslagen

Given('ich bin als Sachbearbeiter angemeldet', async function (this: MyCreditWelt) {
  this.storage = new MemoryStorage();
  await ladeSeite(this);
  zurUebersicht(this);
});

Given('ein Antrag hat den Status {string}', async function (this: MyCreditWelt, status: string) {
  switch (status) {
    case 'ERFASST': {
      // Die App prüft sofort; ungeprüft bleibt nur ein direkt gespeicherter Antrag.
      assert.ok(einreichen(DATEN, speicherVon(this), UHR).gespeichert);
      break;
    }
    case 'ZUGESAGT':
      await antragBeimSachbearbeiter(this, {}, 'ZUGESAGT', ['EN-01']);
      break;
    case 'ABGELEHNT':
      await antragBeimSachbearbeiter(this, FALL_JE_REGEL['KO-02']!, 'ABGELEHNT', ['KO-02']);
      break;
    case 'RUECKFRAGE':
      await mitRueckfrage(this);
      break;
    case 'MANUELLE_PRUEFUNG':
      await antragBeimSachbearbeiter(this, GRENZFALL, 'MANUELLE_PRUEFUNG', ['EN-02']);
      break;
    default:
      assert.fail(`Unbekannter Status ${status}`);
  }
  assert.equal(antrag(this).status, status);
});

Given(
  /^zwei Anträge mit Status "MANUELLE_PRUEFUNG" vom (\S+) und vom (\S+)$/,
  function (this: MyCreditWelt, erster: string, zweiter: string) {
    const speicher = speicherVon(this);
    speichereWahl(speicher, { profil: 'mittel', score: 520 });
    // Der jüngere wird zuerst gespeichert, damit nur die Sortierung die Reihenfolge herstellt.
    for (const datum of [zweiter, erster]) {
      const [tag, monat, jahr] = datum.split('.');
      const gespeichert = einreichen(DATEN, speicher, new Date(`${jahr}-${monat}-${tag}T10:00:00+01:00`));
      assert.ok(gespeichert.gespeichert);
      fuehreUnderwritingDurch(gespeichert.antrag.antragsnummer, { speicher, auskunftei: createAuskunftei(speicher) });
    }
    assert.deepEqual(
      leseAntraege(speicher).map((a) => a.status),
      ['MANUELLE_PRUEFUNG', 'MANUELLE_PRUEFUNG'],
    );
  },
);

Given('ein Antrag mit Status "MANUELLE_PRUEFUNG" wegen Regel {string}', async function (this: MyCreditWelt, regel: string) {
  assert.equal(regel, 'EN-03');
  await antragBeimSachbearbeiter(this, GRENZFALL_EN_03, 'MANUELLE_PRUEFUNG', [regel]);
});

Given(/^ich habe einen Antrag mit Status "MANUELLE_PRUEFUNG" geöffnet$/, async function (this: MyCreditWelt) {
  await antragBeimSachbearbeiter(this, GRENZFALL, 'MANUELLE_PRUEFUNG', ['EN-02']);
  oeffne(this, 'arbeitsliste');
});

Given(
  'der Kunde hat für eine Ablehnung wegen Regel {string} eine Überprüfung beantragt',
  async function (this: MyCreditWelt, regel: string) {
    await ueberpruefung(this, regel);
  },
);

Given(
  'der Kunde hat eine Überprüfung mit dem Standpunkt {string} beantragt',
  async function (this: MyCreditWelt, standpunkt: string) {
    await ueberpruefung(this, 'KO-02', standpunkt);
  },
);

Given('ein Antrag wurde automatisch abgelehnt', async function (this: MyCreditWelt) {
  await antragBeimSachbearbeiter(this, FALL_JE_REGEL['KO-02']!, 'ABGELEHNT', ['KO-02']);
});

Given('ein Antrag wurde automatisch zugesagt', async function (this: MyCreditWelt) {
  await antragBeimSachbearbeiter(this, {}, 'ZUGESAGT', ['EN-01']);
});

Given(
  'ich habe einen Antrag mit der Begründung {string} zugesagt',
  async function (this: MyCreditWelt, begruendung: string) {
    await antragBeimSachbearbeiter(this, GRENZFALL, 'MANUELLE_PRUEFUNG', ['EN-02']);
    oeffne(this, 'arbeitsliste');
    entscheide(this, 'Zusage', begruendung);
    assert.equal(antrag(this).status, 'ZUGESAGT');
  },
);

/** Überprüfung nach EN-04, vom Sachbearbeiter entschieden (06-mitteilung.feature). */
async function manuellEntschieden(welt: MyCreditWelt, entscheidung: string): Promise<void> {
  await ueberpruefung(welt, 'EN-04');
  oeffne(welt, 'arbeitsliste');
  entscheide(welt, entscheidung, BEGRUENDUNG);
  waehle(welt, 'Antragsteller');
}

Given('mein Antrag wurde von einem Sachbearbeiter abgelehnt', async function (this: MyCreditWelt) {
  await manuellEntschieden(this, 'Ablehnung');
});

Given(
  'mein Grenzfall wegen Regel {string} wurde von einem Sachbearbeiter abgelehnt',
  async function (this: MyCreditWelt, regel: string) {
    const fall = { 'EN-02': GRENZFALL, 'EN-03': GRENZFALL_EN_03 }[regel];
    assert.ok(fall, `Kein Grenzfall zur Regel ${regel}`);
    await antragBeimSachbearbeiter(this, fall, 'MANUELLE_PRUEFUNG', [regel]);
    oeffne(this, 'arbeitsliste');
    entscheide(this, 'Ablehnung', BEGRUENDUNG);
    waehle(this, 'Antragsteller');
  },
);

Given('mein Antrag wurde von einem Sachbearbeiter zugesagt', async function (this: MyCreditWelt) {
  await manuellEntschieden(this, 'Zusage');
});

Given(/^mein Antrag hat den Status "RUECKFRAGE"$/, async function (this: MyCreditWelt) {
  this.storage = new MemoryStorage();
  await ladeSeite(this);
  sendeAb(this, GRENZFALL);
  zurUebersicht(this);
  oeffne(this, 'arbeitsliste');
  frage(this, FRAGE);
  waehle(this, 'Antragsteller');
});

// ---------------------------------------------------------------------------------------------
// Handlungen

When('ich die Arbeitsliste öffne', function (this: MyCreditWelt) {
  zurUebersicht(this);
});

When('ich den Antrag öffne', function (this: MyCreditWelt) {
  oeffne(this, 'arbeitsliste');
});

When('ich den Antrag aus der Tabelle aller Anträge öffne', function (this: MyCreditWelt) {
  oeffne(this, 'alle-antraege');
});

When('ich {string} mit der Begründung {string} wähle', function (this: MyCreditWelt, wahl: string, grund: string) {
  entscheide(this, wahl, grund);
});

When('ich {string} ohne Begründung wähle', function (this: MyCreditWelt, wahl: string) {
  entscheide(this, wahl, '');
});

When('ich die Rückfrage {string} stelle', function (this: MyCreditWelt, inhalt: string) {
  frage(this, inhalt);
});

When('der Kunde die Rückfrage beantwortet', async function (this: MyCreditWelt) {
  await alsKunde(this);
  antworte(this, ANTWORT);
  zurUebersicht(this);
});

When('der Kunde eine leere Antwort absendet', async function (this: MyCreditWelt) {
  await alsKunde(this);
  antworte(this, '   ');
});

When('ich die Rückfrage mit {string} beantworte', function (this: MyCreditWelt, inhalt: string) {
  antworte(this, inhalt);
});

When('der Kunde eine Überprüfung durch einen Mitarbeiter beantragt', async function (this: MyCreditWelt) {
  await alsKunde(this);
  waehle(this, 'Überprüfung beantragen');
  zurUebersicht(this);
});

When('jemand den Verlauf des Antrags ansieht', function (this: MyCreditWelt) {
  oeffne(this, 'alle-antraege');
});

// ---------------------------------------------------------------------------------------------
// Arbeitsliste

Then(/^(?:sehe ich|ich sehe) den Antrag in der Arbeitsliste$/, function (this: MyCreditWelt) {
  zurUebersicht(this);
  assert.deepEqual(zeilenNummern(this, 'arbeitsliste'), [antrag(this).antragsnummer]);
});

Then(/^(?:sehe ich|ich sehe) den Antrag nicht in der Arbeitsliste$/, function (this: MyCreditWelt) {
  zurUebersicht(this);
  assert.ok(zeilenNummern(this, 'alle-antraege').includes(antrag(this).antragsnummer));
  assert.deepEqual(zeilenNummern(this, 'arbeitsliste'), []);
});

Then(/^steht der Antrag vom (\S+) oben$/, function (this: MyCreditWelt, datum: string) {
  const zeilen = [...arbeitsplatz(this).querySelectorAll('[data-arbeitsliste] tbody tr')];
  assert.equal(zeilen.length, 2);
  assert.ok(text(zeilen[0]!).includes(datum), text(zeilen[0]!));
});

Then(
  /^(?:ist )?der Antrag (?:ist )?in der Arbeitsliste als "([^"]*)" gekennzeichnet$/,
  function (this: MyCreditWelt, kennzeichnung: string) {
    zurUebersicht(this);
    const zeile = arbeitsplatz(this).querySelector('[data-arbeitsliste] tbody tr');
    assert.ok(zeile, 'Arbeitsliste ist leer');
    assert.equal(text(zeile.lastElementChild!), kennzeichnung);
  },
);

// ---------------------------------------------------------------------------------------------
// Detailansicht

const wert = (welt: MyCreditWelt, bereich: string, name: string): string => {
  const el = detail(welt).querySelector(`[data-${bereich}] [data-wert="${name}"]`);
  assert.ok(el, `Wert "${name}" fehlt`);
  return text(el);
};

Then('sehe ich die Angaben des Kunden', function (this: MyCreditWelt) {
  const erwartet: [string, string][] = [
    ['vorname', 'Erika'],
    ['nachname', 'Beispiel'],
    ['geburtsdatum', '12.04.1985'],
    ['wohnsitzland', 'Deutschland'],
    ['nettoeinkommen', '2.900 €'],
    ['wohnkosten', '950 €'],
    ['personenImHaushalt', '2'],
    ['kreditbetrag', '10.000 €'],
    ['laufzeit', '36 Monate'],
  ];
  for (const [name, anzeige] of erwartet) assert.equal(wert(this, 'angaben', name), anzeige, name);
});

Then(
  'ich sehe den frei verfügbaren Betrag, die Monatsrate, die Belastungsquote und den Score',
  function (this: MyCreditWelt) {
    assert.equal(wert(this, 'kennzahlen', 'freiVerfuegbar'), '500,00 €');
    assert.equal(wert(this, 'kennzahlen', 'monatsrate'), '322,20 €');
    assert.equal(wert(this, 'kennzahlen', 'belastungsquote'), '64,4 %');
    assert.equal(wert(this, 'kennzahlen', 'score'), '720');
  },
);

Then('ich sehe die ausgelöste Regel {string} mit ihrem Grundtext', function (this: MyCreditWelt, regel: string) {
  const punkte = [...detail(this).querySelectorAll('[data-regeln] li')].map(text);
  assert.deepEqual(punkte, [`${regel}: ${DATEI_REGELWERK.regeln[regel as RegelId].grundtext}`]);
});

Then('stehen alle vier Kennzahlen als {string} da', function (this: MyCreditWelt, anzeige: string) {
  for (const name of ['freiVerfuegbar', 'monatsrate', 'belastungsquote', 'score']) {
    assert.equal(wert(this, 'kennzahlen', name), anzeige, name);
  }
});

Then('ist der Antrag als {string} gekennzeichnet', function (this: MyCreditWelt, kennzeichnung: string) {
  const hinweis = detail(this).querySelector('[data-kennzeichnung]');
  assert.ok(hinweis);
  assert.equal(text(hinweis), kennzeichnung);
});

Then('ich sehe den Standpunkt {string}', function (this: MyCreditWelt, standpunkt: string) {
  const angezeigt = detail(this).querySelector('[data-standpunkt] p');
  assert.ok(angezeigt);
  assert.equal(text(angezeigt), standpunkt);
});

Then('ich sehe die Antwort des Kunden', function (this: MyCreditWelt) {
  oeffne(this, 'arbeitsliste');
  const bereich = detail(this).querySelector('[data-rueckfragen]');
  assert.ok(bereich);
  assert.deepEqual([...bereich.querySelectorAll('p')].map(text), [`Frage: ${FRAGE}`, `Antwort: ${ANTWORT}`]);
});

const knopf = (welt: MyCreditWelt, entscheidung: string): HTMLButtonElement => {
  const el = detail(welt).querySelector<HTMLButtonElement>(`[data-entscheidung="${entscheidung}"]`);
  assert.ok(el, `Knopf ${entscheidung} fehlt`);
  return el;
};

Then('ist die Zusage gesperrt mit der Regel {string}', function (this: MyCreditWelt, regel: string) {
  assert.equal(knopf(this, 'ZUGESAGT').disabled, true);
  const sperre = detail(this).querySelector('[data-zusage-gesperrt]');
  assert.ok(sperre && istSichtbar(sperre));
  assert.ok(text(sperre).includes(regel), text(sperre));
});

Then('eine Ablehnung ist möglich', function (this: MyCreditWelt) {
  assert.equal(knopf(this, 'ABGELEHNT').disabled, false);
});

Then('ich sehe keine Entscheidungsaktionen', function (this: MyCreditWelt) {
  assert.equal(detail(this).querySelector('[data-aktionen], textarea, [data-entscheidung]'), null);
});

// ---------------------------------------------------------------------------------------------
// Ergebnisse, Hinweise und Verlauf

Then('dem Kunden wird eine Mitteilung erstellt', async function (this: MyCreditWelt) {
  const status = antrag(this).status;
  await alsKunde(this);
  const titel =
    status === 'ZUGESAGT'
      ? 'Ihr Kredit wurde vorläufig zugesagt'
      : 'Ihr Antrag wurde nach persönlicher Prüfung leider abgelehnt';
  assert.equal(text(mitteilung(this).querySelector('h1')!), titel);
});

Then('wird die Entscheidung nicht gespeichert', function (this: MyCreditWelt) {
  assert.equal(antrag(this).status, 'MANUELLE_PRUEFUNG');
  assert.deepEqual(verlauf(this), this.verlaufVorher);
});

Then('ich sehe den Hinweis {string}', function (this: MyCreditWelt, hinweis: string) {
  const meldungen = [...detail(this).querySelectorAll('[role="alert"]')].map(text).filter(Boolean);
  assert.deepEqual(meldungen, [hinweis]);
});

Then('wird die Rückfrage nicht gespeichert', function (this: MyCreditWelt) {
  assert.equal(antrag(this).status, 'MANUELLE_PRUEFUNG');
  assert.deepEqual(verlauf(this), this.verlaufVorher);
});

Then('wird die Antwort nicht gespeichert', function (this: MyCreditWelt) {
  assert.equal(antrag(this).status, 'RUECKFRAGE');
  assert.deepEqual(verlauf(this), this.verlaufVorher);
});

Then('der Kunde sieht am Antwortfeld den Hinweis {string}', function (this: MyCreditWelt, hinweis: string) {
  const meldung = mitteilung(this).querySelector('[data-antwort] [role="alert"]');
  assert.ok(meldung && istSichtbar(meldung));
  assert.equal(text(meldung), hinweis);
});

Then('der Kunde sieht die Rückfrage', async function (this: MyCreditWelt) {
  await alsKunde(this);
  const angezeigt = mitteilung(this).querySelector('[data-rueckfrage] p');
  assert.ok(angezeigt);
  assert.equal(text(angezeigt), 'Bitte reichen Sie die letzten drei Gehaltsnachweise ein');
});

Then('der Kunde sieht die vorläufige Zusage mit dem Sollzins 9,9 % p. a.', async function (this: MyCreditWelt) {
  await alsKunde(this);
  assert.equal(text(mitteilung(this).querySelector('h1')!), 'Ihr Kredit wurde vorläufig zugesagt');
  assert.equal(text(mitteilung(this).querySelector('[data-wert="sollzins"]')!), '9,9 % p. a.');
});

const verlaufsPunkte = (welt: MyCreditWelt): string[] =>
  [...detail(welt).querySelectorAll('[data-verlauf] > ol > li')].map(text);

const ZEIT = '07.12.2026, 10:15';

Then('enthält der Verlauf die automatische Entscheidung mit Regel und Zeitpunkt', function (this: MyCreditWelt) {
  const [erster] = verlaufsPunkte(this);
  for (const teil of ['Automatische Entscheidung', 'EN-02', ZEIT]) assert.ok(erster?.includes(teil), teil);
});

Then(
  'der Verlauf enthält meine Entscheidung mit Begründung, Sachbearbeiter und Zeitpunkt',
  function (this: MyCreditWelt) {
    const letzter = verlaufsPunkte(this).at(-1);
    for (const teil of ['Entscheidung durch eine Person', 'Rücklagen vorhanden', 'Demo-Sachbearbeiter', ZEIT]) {
      assert.ok(letzter?.includes(teil), teil);
    }
    // Gespeichert mit allen Grundlagen der automatischen Prüfung (INV-1, INV-2).
    const [automatisch, manuell] = verlauf(this);
    assert.ok(automatisch?.art === 'AUTOMATISCHE_ENTSCHEIDUNG' && manuell?.art === 'MANUELLE_ENTSCHEIDUNG');
    assert.equal(manuell.zeitpunkt, zeitstempel(UHR));
    for (const feld of ['regelwerkVersion', 'eingangswerte', 'ausgeloesteRegeln', 'kennzahlen'] as const) {
      assert.deepEqual(manuell[feld], automatisch[feld], feld);
    }
  },
);

Then('enthält der Verlauf die Rückfrage und die Antwort mit Zeitpunkt', function (this: MyCreditWelt) {
  const [gestellt, beantwortet] = verlaufsPunkte(this).slice(-2);
  for (const teil of ['Rückfrage gestellt', FRAGE, ZEIT]) assert.ok(gestellt?.includes(teil), teil);
  for (const teil of ['Rückfrage beantwortet', ANTWORT, ZEIT]) assert.ok(beantwortet?.includes(teil), teil);
});

Then('die früheren Einträge sind unverändert', function (this: MyCreditWelt) {
  // Stand unmittelbar vor der Antwort: automatische Entscheidung und Rückfrage.
  assert.equal(this.verlaufVorher?.length, 2);
  assert.deepEqual(verlauf(this).slice(0, 2), this.verlaufVorher);
});

Then(
  'zeigt der Verlauf das Regelwerk {string}, die Regel {string} und den Zeitpunkt',
  function (this: MyCreditWelt, version: string, regel: string) {
    const punkte = verlaufsPunkte(this);
    assert.equal(punkte.length, 1);
    for (const teil of [`Regelwerk: ${version}`, regel, ZEIT]) assert.ok(punkte[0]!.includes(teil), teil);
  },
);

// ---------------------------------------------------------------------------------------------
// Sicht des Kunden (06-mitteilung.feature)

Then('ich sehe die Begründung des Sachbearbeiters nicht', function (this: MyCreditWelt) {
  mitteilung(this);
  const kunde = element(this, '[data-sicht="antragsteller"]').innerHTML;
  assert.ok(!kunde.includes(BEGRUENDUNG));
  assert.ok(!kunde.includes('Demo-Sachbearbeiter'));
});

Then('sehe ich die Rückfrage des Sachbearbeiters', function (this: MyCreditWelt) {
  assert.equal(text(mitteilung(this).querySelector('h1')!), 'Wir haben eine Rückfrage zu Ihrem Antrag');
  assert.equal(text(mitteilung(this).querySelector('[data-rueckfrage] p')!), FRAGE);
});

Then('ich kann die Rückfrage beantworten', function (this: MyCreditWelt) {
  textfeld(mitteilung(this), 'antwort');
  const knoepfe = [...mitteilung(this).querySelectorAll('button')].filter(istSichtbar).map(text);
  assert.ok(knoepfe.includes('Antwort absenden'));
});

Then('bittet das Antwortfeld darum, nichts über Gesundheit oder Religion zu schreiben', function (this: MyCreditWelt) {
  const bitte = text(textfeld(mitteilung(this), 'antwort').closest('label')!);
  assert.match(bitte, /Bitte schreiben Sie nichts über [^.]*Gesundheit[^.]*Religion/);
});
