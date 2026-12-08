// Schritte zu specs/features/02-ko-kriterien.feature und 03-haushaltsrechnung.feature sowie zur
// Entscheidung in 04-entscheidung.feature (E02-S1, -S2) und zu ihren Konditionen (E03-S2). Die
// Underwriting-Szenarien speichern echte Anträge und rufen den Prüfablauf direkt auf, die
// Rechen-Szenarien rufen die Funktionen der Haushaltsrechnung auf. Die Auskunftei ist die simulierte.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Given, Then, When } from '@cucumber/cucumber';
import beispiel from '../beispiele/antrag-beispiel.json' with { type: 'json' };
import { SAMMLUNG_ANTRAEGE, leseAntraege } from '../../src/antrag/formular';
import {
  DEMO_PROFILE,
  STANDARDPROFIL,
  createAuskunftei,
  profilZu,
  speichereWahl,
  type DemoProfil,
} from '../../src/auskunftei/auskunftei';
import { ermittleKonditionen, konditionenZumZins } from '../../src/konditionen/konditionen';
import {
  belastungsquoteProzent,
  freiVerfuegbar,
  monatsrate,
  rechneHaushalt,
  type Haushaltsrechnung,
} from '../../src/pruefung/haushalt';
import { fuehreUnderwritingDurch, type UnderwritingErgebnis } from '../../src/pruefung/underwriting';
import { leseVerlauf, type AutomatischeEntscheidung } from '../../src/pruefung/verlauf';
import { DATEI_REGELWERK } from '../../src/regelwerk/regelwerk';
import { validateAntrag, type Antrag } from '../../src/schema/antrag';
import { MemoryStorage, createSpeicher, type Speicher } from '../../src/storage/speicher';
import type { MyCreditWelt } from './welt';

const EINGEREICHT = '2026-12-07T10:15:00+01:00';
const GEPRUEFT = new Date('2026-12-07T10:16:00+01:00');
const LAENDER: Record<string, string> = { Deutschland: 'DE', Österreich: 'AT' };

/** Setzt das Geburtsdatum so, dass der Antragsteller am Antragstag `jahre` Jahre alt ist. */
function setzeAlter(antrag: Antrag, jahre: number): void {
  const tag = antrag.eingereichtAm.slice(0, 10);
  antrag.antragsteller.geburtsdatum = `${Number(tag.slice(0, 4)) - jahre}${tag.slice(4)}`;
}

/** Frische Kopie des fiktiven Beispielantrags, 35 Jahre alt am Antragstag. */
function neuerAntrag(): Antrag {
  const antrag = structuredClone(beispiel) as Antrag;
  antrag.eingereichtAm = EINGEREICHT;
  setzeAlter(antrag, 35);
  return antrag;
}

function land(name: string): string {
  const code = LAENDER[name];
  assert.ok(code, `Unbekanntes Land "${name}"`);
  return code;
}

/** "02.12.2008" → "2008-12-02". */
const isoDatum = (datum: string): string => datum.split('.').reverse().join('-');

function speicherVon(welt: MyCreditWelt): Speicher {
  welt.speicher ??= createSpeicher(new MemoryStorage());
  return welt.speicher;
}

function antragVon(welt: MyCreditWelt): Antrag {
  assert.ok(welt.antrag, 'Kein Antrag vorbereitet');
  return welt.antrag;
}

function waehleProfil(welt: MyCreditWelt, profil: DemoProfil): void {
  speichereWahl(speicherVon(welt), { profil: profil.id, score: profil.score });
}

function waehleProfilMitMerkmal(welt: MyCreditWelt, merkmal: string): void {
  const profil = DEMO_PROFILE.find((p) => p.merkmale.includes(merkmal));
  assert.ok(profil, `Kein Demo-Profil mit dem Merkmal "${merkmal}"`);
  waehleProfil(welt, profil);
}

/** Speichert die Anträge mit eigenen Nummern und prüft jeden. */
function pruefe(welt: MyCreditWelt, antraege: Antrag[]): void {
  const speicher = speicherVon(welt);
  antraege.forEach((antrag, i) => {
    antrag.antragsnummer = `MC-2026-${String(i + 1).padStart(6, '0')}`;
    const gueltig = validateAntrag(antrag);
    assert.ok(gueltig.gueltig, `Testantrag verletzt das Schema: ${JSON.stringify(gueltig)}`);
  });
  speicher.schreiben(SAMMLUNG_ANTRAEGE, antraege);
  const echte = createAuskunftei(speicher);
  welt.abfragen = 0;
  const auskunftei = {
    abfragen: () => {
      welt.abfragen++;
      return echte.abfragen();
    },
  };
  welt.ergebnisse = antraege.map((a) =>
    fuehreUnderwritingDurch(a.antragsnummer, { speicher, auskunftei, jetzt: () => GEPRUEFT }),
  );
}

function ergebnis(welt: MyCreditWelt): UnderwritingErgebnis {
  assert.equal(welt.ergebnisse.length, 1, 'Genau eine Prüfung erwartet');
  return welt.ergebnisse[0]!;
}

/** Der gespeicherte Verlaufseintrag des einen geprüften Antrags. */
function protokoll(welt: MyCreditWelt): AutomatischeEntscheidung {
  const eintraege = leseVerlauf(speicherVon(welt), antragVon(welt).antragsnummer) as AutomatischeEntscheidung[];
  assert.equal(eintraege.length, 1, 'Genau ein Verlaufseintrag erwartet');
  return eintraege[0]!;
}

function beideProtokolle(welt: MyCreditWelt): [AutomatischeEntscheidung, AutomatischeEntscheidung] {
  const [erster, zweiter, ...rest] = leseVerlauf(speicherVon(welt)) as AutomatischeEntscheidung[];
  assert.ok(erster && zweiter && rest.length === 0, 'Genau zwei Verlaufseinträge erwartet');
  assert.notEqual(erster.antragsnummer, zweiter.antragsnummer);
  return [erster, zweiter];
}

// ---------------------------------------------------------------------------------------------
// Grundlage

Given('ein vollständiger Antrag eines {int}-jährigen Antragstellers', function (this: MyCreditWelt, jahre: number) {
  this.antrag = neuerAntrag();
  setzeAlter(this.antrag, jahre);
});

Given('ein Antrag ohne ausgelöste KO-Kriterien', function (this: MyCreditWelt) {
  this.antrag = neuerAntrag();
  waehleProfil(this, STANDARDPROFIL);
});

Given('der frei verfügbare Betrag ist größer als 0 €', function (this: MyCreditWelt) {
  const h = antragVon(this).haushalt;
  const { pauschaleGrundbetrag, pauschaleJeWeiterePerson } = DATEI_REGELWERK.haushalt;
  const pauschale = pauschaleGrundbetrag + pauschaleJeWeiterePerson * (h.personenImHaushalt - 1);
  assert.ok(h.nettoeinkommen - h.wohnkosten - h.sonstigeAusgaben - h.kreditraten - pauschale > 0);
});

Given(/^der Wohnsitz liegt in (Deutschland|Österreich)$/, function (this: MyCreditWelt, name: string) {
  antragVon(this).antragsteller.wohnsitzland = land(name);
});

Given('der Antragsteller hat der Auskunftei-Abfrage zugestimmt', function (this: MyCreditWelt) {
  antragVon(this).einwilligungen.auskunftei = true;
});

Given('der Antragsteller hat der Auskunftei-Abfrage nicht zugestimmt', function (this: MyCreditWelt) {
  antragVon(this).einwilligungen.auskunftei = false;
});

Given('die Auskunftei meldet keine Negativmerkmale', function (this: MyCreditWelt) {
  assert.deepEqual(STANDARDPROFIL.merkmale, []);
  waehleProfil(this, STANDARDPROFIL);
});

// ---------------------------------------------------------------------------------------------
// Angaben der Szenarien

Given('der Antragsteller ist am Antragstag {int} Jahre alt', function (this: MyCreditWelt, jahre: number) {
  setzeAlter(antragVon(this), jahre);
});

Given(/^der Antragsteller ist am (\d{2}\.\d{2}\.\d{4}) geboren$/, function (this: MyCreditWelt, datum: string) {
  antragVon(this).antragsteller.geburtsdatum = isoDatum(datum);
});

Given(/^der Antragstag ist der (\d{2}\.\d{2}\.\d{4})$/, function (this: MyCreditWelt, datum: string) {
  antragVon(this).eingereichtAm = `${isoDatum(datum)}T10:15:00+01:00`;
});

Given('die Auskunftei meldet das Negativmerkmal {string}', function (this: MyCreditWelt, merkmal: string) {
  waehleProfilMitMerkmal(this, merkmal);
});

Given('die Auskunftei meldet das Merkmal {string}', function (this: MyCreditWelt, merkmal: string) {
  waehleProfilMitMerkmal(this, merkmal);
});

Given('für die Auskunftei ist das Demo-Profil {string} gewählt', function (this: MyCreditWelt, id: string) {
  const profil = profilZu(id);
  assert.equal(profil.id, id, `Unbekanntes Demo-Profil "${id}"`);
  waehleProfil(this, profil);
});

Given(
  'ein Antrag von {string}, {int} Jahre alt, mit Wohnsitz in {word}',
  function (this: MyCreditWelt, name: string, jahre: number, wohnsitz: string) {
    const antrag = neuerAntrag();
    const [vorname = '', nachname = ''] = name.split(' ');
    Object.assign(antrag.antragsteller, { vorname, nachname, wohnsitzland: land(wohnsitz) });
    setzeAlter(antrag, jahre);
    this.antraege.push(antrag);
  },
);

Given('zwei gleiche Anträge eines {int}-jährigen Antragstellers', function (this: MyCreditWelt, jahre: number) {
  const antrag = neuerAntrag();
  setzeAlter(antrag, jahre);
  this.antrag = undefined; // ersetzt den Antrag der Grundlage
  this.antraege = [antrag, structuredClone(antrag)];
});

// ---------------------------------------------------------------------------------------------
// Haushaltsrechnung und Entscheidungstabelle (03, 04)

/** "322,20" → 322.2. */
const zahl = (text: string): number => Number(text.replace(',', '.'));

const eineStelle = (wert: number): number => Math.round(wert * 10) / 10;

/** Der vorbereitete Antrag; Szenarien ohne Grundlage beginnen mit dem Beispielantrag. */
function antragOderNeu(welt: MyCreditWelt): Antrag {
  welt.antrag ??= neuerAntrag();
  return welt.antrag;
}

/** Stellt den frei verfügbaren Betrag über das Nettoeinkommen her. */
function setzeFrei(antrag: Antrag, euro: number): void {
  const h = antrag.haushalt;
  const bisher = freiVerfuegbar(h, DATEI_REGELWERK.haushalt);
  h.nettoeinkommen = Math.round((h.nettoeinkommen - bisher + euro) * 100) / 100;
  assert.equal(freiVerfuegbar(h, DATEI_REGELWERK.haushalt), euro);
}

function rechnung(welt: MyCreditWelt): Haushaltsrechnung {
  assert.ok(welt.haushaltsrechnung, 'Keine Haushaltsrechnung durchgeführt');
  return welt.haushaltsrechnung;
}

Given('im Haushalt leben {int} Personen', function (this: MyCreditWelt, personen: number) {
  antragOderNeu(this).haushalt.personenImHaushalt = personen;
});

Given('ein Antragsteller mit Nettoeinkommen {int} €', function (this: MyCreditWelt, euro: number) {
  antragOderNeu(this).haushalt.nettoeinkommen = euro;
});

Given('Wohnkosten von {int} €', function (this: MyCreditWelt, euro: number) {
  antragVon(this).haushalt.wohnkosten = euro;
});

Given('sonstigen festen Ausgaben von {int} €', function (this: MyCreditWelt, euro: number) {
  antragVon(this).haushalt.sonstigeAusgaben = euro;
});

Given('bestehenden Kreditraten von {int} €', function (this: MyCreditWelt, euro: number) {
  antragVon(this).haushalt.kreditraten = euro;
});

Given('{int} Personen im Haushalt', function (this: MyCreditWelt, personen: number) {
  antragVon(this).haushalt.personenImHaushalt = personen;
});

Given('der frei verfügbare Betrag beträgt {int} €', function (this: MyCreditWelt, euro: number) {
  setzeFrei(antragOderNeu(this), euro);
});

Given('ein Kreditwunsch von {int} € über {int} Monate', function (this: MyCreditWelt, betrag: number, monate: number) {
  Object.assign(antragOderNeu(this).kreditwunsch, { kreditbetrag: betrag, laufzeitMonate: monate });
});

Given(/^die Monatsrate zum Prüfzins beträgt (\d+,\d{2}) €$/, function (this: MyCreditWelt, rate: string) {
  this.monatsrate = zahl(rate);
});

// Hält die Rate des Antrags fest und wählt den frei verfügbaren Betrag centgenau passend zur Quote.
Given(/^die Belastungsquote beträgt (\d+(?:,\d)?) %$/, function (this: MyCreditWelt, text: string) {
  const antrag = antragVon(this);
  const quote = zahl(text);
  const { monatsrate: rate } = rechneHaushalt(antrag.haushalt, antrag.kreditwunsch, DATEI_REGELWERK);
  setzeFrei(antrag, Math.round((rate * 100 * 100) / quote) / 100);
  const erreicht = rechneHaushalt(antrag.haushalt, antrag.kreditwunsch, DATEI_REGELWERK).belastungsquoteProzent;
  assert.ok(erreicht !== null);
  assert.equal(eineStelle(erreicht), quote);
});

Given('die Auskunftei meldet den Score {int}', function (this: MyCreditWelt, score: number) {
  speichereWahl(speicherVon(this), { profil: STANDARDPROFIL.id, score });
});

When('die Haushaltsrechnung durchgeführt wird', function (this: MyCreditWelt) {
  const antrag = antragVon(this);
  this.haushaltsrechnung = rechneHaushalt(antrag.haushalt, antrag.kreditwunsch, DATEI_REGELWERK);
});

When('die Monatsrate zum Prüfzins berechnet wird', function (this: MyCreditWelt) {
  const { kreditbetrag, laufzeitMonate } = antragVon(this).kreditwunsch;
  this.monatsrate = monatsrate(kreditbetrag, laufzeitMonate, DATEI_REGELWERK.pruefzinsProzent);
});

When('die Belastungsquote berechnet wird', function (this: MyCreditWelt) {
  assert.ok(this.monatsrate !== undefined, 'Keine Monatsrate vorgegeben');
  const frei = freiVerfuegbar(antragVon(this).haushalt, DATEI_REGELWERK.haushalt);
  this.belastungsquote = belastungsquoteProzent(frei, this.monatsrate);
});

Then('beträgt die Lebenshaltungspauschale {int} €', function (this: MyCreditWelt, euro: number) {
  assert.equal(rechnung(this).lebenshaltungspauschale, euro);
});

Then('beträgt der frei verfügbare Betrag {int} €', function (this: MyCreditWelt, euro: number) {
  assert.equal(rechnung(this).freiVerfuegbar, euro);
});

Then(/^beträgt die Monatsrate (\d+,\d{2}) €$/, function (this: MyCreditWelt, rate: string) {
  assert.equal(this.monatsrate, zahl(rate));
});

Then(/^beträgt die Belastungsquote (\d+(?:,\d)?) %$/, function (this: MyCreditWelt, quote: string) {
  assert.ok(typeof this.belastungsquote === 'number', 'Keine Belastungsquote berechnet');
  assert.equal(eineStelle(this.belastungsquote), zahl(quote));
});

Then(
  'enthält die Entscheidung den frei verfügbaren Betrag, die Monatsrate, die Belastungsquote und den Score',
  function (this: MyCreditWelt) {
    const antrag = antragVon(this);
    const erwartet = rechneHaushalt(antrag.haushalt, antrag.kreditwunsch, DATEI_REGELWERK);
    const { haushaltsrechnung, score } = protokoll(this).kennzahlen;
    assert.deepEqual(haushaltsrechnung, erwartet);
    assert.equal(haushaltsrechnung?.monatsrate, 322.2);
    assert.equal(haushaltsrechnung?.freiVerfuegbar, 805.5);
    assert.equal(haushaltsrechnung?.belastungsquoteProzent, 40);
    assert.equal(score, 700);
  },
);

// ---------------------------------------------------------------------------------------------
// Prüfung

When('das Underwriting durchgeführt wird', function (this: MyCreditWelt) {
  pruefe(this, [antragVon(this)]);
});

When('das Underwriting für beide Anträge durchgeführt wird', function (this: MyCreditWelt) {
  assert.equal(this.antraege.length, 2);
  pruefe(this, this.antraege);
});

// ---------------------------------------------------------------------------------------------
// Ergebnisse

Then('lautet die Entscheidung {string}', function (this: MyCreditWelt, entscheidung: string) {
  assert.equal(ergebnis(this).entscheidung, entscheidung);
  assert.equal(protokoll(this).entscheidung, entscheidung);
  assert.equal(leseAntraege(speicherVon(this))[0]?.status, entscheidung);
});

Then('die Begründung enthält die Regel {string}', function (this: MyCreditWelt, regel: string) {
  assert.ok((protokoll(this).ausgeloesteRegeln as string[]).includes(regel));
});

Then(
  'die Begründung enthält die Regeln {string} und {string}',
  function (this: MyCreditWelt, erste: string, zweite: string) {
    const regeln = protokoll(this).ausgeloesteRegeln as string[];
    assert.ok(regeln.includes(erste) && regeln.includes(zweite), regeln.join(', '));
  },
);

Then(/^wird die Regel "([^"]+)" (ausgelöst|nicht ausgelöst)$/, function (this: MyCreditWelt, regel: string, wie: string) {
  assert.equal((ergebnis(this).ausgeloesteRegeln as string[]).includes(regel), wie === 'ausgelöst');
});

Then('es wurde keine Abfrage an die Auskunftei gestellt', function (this: MyCreditWelt) {
  assert.equal(this.ergebnisse.length, 1);
  assert.equal(this.abfragen, 0);
});

Then('wird keine Haushaltsrechnung durchgeführt', function (this: MyCreditWelt) {
  assert.equal(protokoll(this).kennzahlen.haushaltsrechnung, null);
});

// Bis E04 gibt es keine Arbeitsliste; sie wird Anträge in MANUELLE_PRUEFUNG zeigen (A-38).
Then('der Antrag erscheint nicht in der Arbeitsliste des Sachbearbeiters', function (this: MyCreditWelt) {
  const antraege = leseAntraege(speicherVon(this));
  assert.equal(antraege.length, 1);
  assert.notEqual(antraege[0]?.status, 'MANUELLE_PRUEFUNG');
});

Then('erhalten beide Anträge denselben Score', function (this: MyCreditWelt) {
  const [erster, zweiter] = beideProtokolle(this);
  assert.equal(typeof erster.kennzahlen.score, 'number');
  assert.equal(erster.kennzahlen.score, zweiter.kennzahlen.score);
  // Die beiden Anträge unterscheiden sich wirklich in Alter und Wohnsitz.
  assert.notEqual(erster.kennzahlen.alterJahre, zweiter.kennzahlen.alterJahre);
  assert.notEqual(erster.eingangswerte.wohnsitzland, zweiter.eingangswerte.wohnsitzland);
});

Then('die Entscheidung enthält die Version des Regelwerks', function (this: MyCreditWelt) {
  assert.equal(protokoll(this).regelwerkVersion, DATEI_REGELWERK.version);
});

Then('die Entscheidung enthält die Eingangswerte', function (this: MyCreditWelt) {
  const antrag = antragVon(this);
  const { kreditbetrag, laufzeitMonate } = antrag.kreditwunsch;
  assert.deepEqual(protokoll(this).eingangswerte, {
    antragstag: antrag.eingereichtAm.slice(0, 10),
    geburtsdatum: antrag.antragsteller.geburtsdatum,
    wohnsitzland: antrag.antragsteller.wohnsitzland,
    einwilligungAuskunftei: antrag.einwilligungen.auskunftei,
    haushalt: antrag.haushalt,
    kreditwunsch: { kreditbetrag, laufzeitMonate },
    auskunft: { score: STANDARDPROFIL.score, merkmale: [...STANDARDPROFIL.merkmale] },
  });
});

Then('die Entscheidung enthält die ausgelösten Regeln', function (this: MyCreditWelt) {
  const regeln = protokoll(this).ausgeloesteRegeln;
  assert.ok(regeln.length > 0);
  assert.deepEqual(regeln, ergebnis(this).ausgeloesteRegeln);
});

Then('die Entscheidung enthält den Zeitpunkt', function (this: MyCreditWelt) {
  assert.equal(Date.parse(protokoll(this).zeitpunkt), GEPRUEFT.getTime());
});

Then(
  'erhalten beide Anträge nach derselben Regelwerk-Version dieselbe Entscheidung mit denselben Regeln',
  function (this: MyCreditWelt) {
    const [erster, zweiter] = beideProtokolle(this);
    assert.equal(erster.regelwerkVersion, zweiter.regelwerkVersion);
    assert.equal(erster.entscheidung, zweiter.entscheidung);
    assert.ok(erster.ausgeloesteRegeln.length > 0);
    assert.deepEqual(erster.ausgeloesteRegeln, zweiter.ausgeloesteRegeln);
  },
);

Then('die Version des Regelwerks aus der Entscheidung existiert als Regelwerk-Datei', function (this: MyCreditWelt) {
  for (const { regelwerkVersion } of beideProtokolle(this)) {
    const datei = new URL(`../regelwerk/regelwerk-v${regelwerkVersion}.json`, import.meta.url);
    assert.ok(existsSync(datei), `Keine Regelwerk-Datei für Version ${regelwerkVersion}`);
    assert.equal((JSON.parse(readFileSync(datei, 'utf8')) as { version: number }).version, regelwerkVersion);
  }
});

// ---------------------------------------------------------------------------------------------
// Sollzins und Konditionen (04, E03-S2)

Given('der Antrag wird zugesagt', function (this: MyCreditWelt) {
  this.zugesagt = true;
});

Given(/^der Sollzins beträgt (\d+,\d) % p\. a\.$/, function (this: MyCreditWelt, zins: string) {
  this.sollzinsVorgabe = zahl(zins);
});

// Mit vorgegebenem Sollzins zu diesem Satz, sonst zum Score der Auskunftei bei Zusage.
When('die Konditionen ermittelt werden', function (this: MyCreditWelt) {
  const { kreditbetrag, laufzeitMonate } = antragVon(this).kreditwunsch;
  if (this.sollzinsVorgabe !== undefined) {
    this.konditionen = konditionenZumZins(kreditbetrag, laufzeitMonate, this.sollzinsVorgabe);
  } else {
    assert.ok(this.zugesagt, 'Konditionen gibt es nur bei Zusage');
    const { score } = createAuskunftei(speicherVon(this)).abfragen();
    this.konditionen =
      ermittleKonditionen(kreditbetrag, laufzeitMonate, score, DATEI_REGELWERK.sollzins) ?? undefined;
  }
  assert.ok(this.konditionen, 'Keine Konditionen ermittelt');
  this.monatsrate = this.konditionen.monatsrate;
});

Then(/^beträgt der Sollzins (\d+,\d) % p\. a\.$/, function (this: MyCreditWelt, zins: string) {
  assert.equal(this.konditionen?.sollzinsProzent, zahl(zins));
});

Then(
  /^weicht der effektive Jahreszins höchstens (\d+,\d{2}) Prozentpunkte von (\d+,\d{2}) % ab$/,
  function (this: MyCreditWelt, grenze: string, referenz: string) {
    assert.ok(this.konditionen, 'Keine Konditionen ermittelt');
    const abweichung = Math.abs(this.konditionen.effektiverJahreszinsProzent - zahl(referenz));
    // Spielraum nur für die Gleitkommadarstellung.
    assert.ok(abweichung <= zahl(grenze) + 1e-9, `${this.konditionen.effektiverJahreszinsProzent} % statt ${referenz} %`);
  },
);

Then(/^der Gesamtbetrag beträgt (\d+,\d{2}) €$/, function (this: MyCreditWelt, gesamt: string) {
  assert.equal(this.konditionen?.gesamtbetrag, zahl(gesamt));
});
