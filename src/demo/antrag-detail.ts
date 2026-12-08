// Detailansicht eines Antrags für den Sachbearbeiter (E04-REQ-05 bis -09, -23, -24, -30): Angaben,
// Kennzahlen, ausgelöste Regeln, Standpunkt, Rückfragen und der ganze Verlauf; Aktionen nur bei
// manueller Prüfung. Gespeicherte Daten gelten als ungeprüft: Alles wird maskiert, Fehlendes benannt.
import { leseAntraege } from '../antrag/formular';
import { esc } from '../html';
import {
  HINWEIS_BEGRUENDUNG,
  HINWEIS_RUECKFRAGE,
  entscheideManuell,
  pruefprotokoll,
  sperrendeRegeln,
  stelleRueckfrage,
  zusageMoeglich,
  type Pruefprotokoll,
} from '../pruefung/bearbeitung';
import { TEXT_MAX, leseVerlauf } from '../pruefung/verlauf';
import { DATEI_REGELWERK, type RegelId } from '../regelwerk/regelwerk';
import { ANTRAG_STATUS, BESCHAEFTIGUNGSARTEN, LAENDER, VERWENDUNGSZWECKE, type Antrag } from '../schema/antrag';
import type { Speicher } from '../storage/speicher';
import { erklaerungHtml } from './erklaerung';

export const KENNZEICHNUNG = 'Überprüfung auf Kundenwunsch';
export const NICHT_BERECHNET = 'nicht berechnet';
const FEHLT_PROTOKOLL =
  'Zu diesem Antrag fehlt ein vollständiges Protokoll der automatischen Prüfung. Eine Entscheidung ist deshalb nicht möglich.';
const GEAENDERT = 'Der Antrag wurde inzwischen geändert. Sie sehen jetzt den gespeicherten Stand.';
const NICHT_GESPEICHERT = 'Es wurde nichts gespeichert. Bitte versuchen Sie es noch einmal.';

const zahl = new Intl.NumberFormat('de-DE');
const zweiStellen = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const quote = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

/** „2026-12-07T10:15:00+01:00“ → „07.12.2026, 10:15“ (Uhrzeit wie beim Speichern erfasst). */
export function eingang(zeitstempel: string): string {
  const teile = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/.exec(zeitstempel);
  return teile ? `${teile[3]}.${teile[2]}.${teile[1]}, ${teile[4]}` : zeitstempel;
}

/** Ein Verlaufseintrag, wie er gespeichert sein mag. */
interface Eintrag {
  art?: unknown;
  antragsnummer?: unknown;
  zeitpunkt?: unknown;
  entscheidung?: unknown;
  regelwerkVersion?: unknown;
  ausgeloesteRegeln?: unknown;
  begruendung?: unknown;
  sachbearbeiter?: unknown;
  standpunkt?: unknown;
  frage?: unknown;
  antwort?: unknown;
}

function eintraegeZu(antragsnummer: string, verlauf: readonly unknown[]): Eintrag[] {
  return (verlauf as readonly (Eintrag | null)[]).filter((e): e is Eintrag => e?.antragsnummer === antragsnummer);
}

/** Irgendwann wurde eine Überprüfung beantragt; spätere Einträge ändern daran nichts (E04-REQ-32; INV-7). */
export function istUeberpruefung(antragsnummer: string, verlauf: readonly unknown[]): boolean {
  return eintraegeZu(antragsnummer, verlauf).some((e) => e.art === 'UEBERPRUEFUNG_BEANTRAGT');
}

const text = (wert: unknown): string => (typeof wert === 'string' && wert !== '' ? wert : '–');
const betrag = (wert: unknown): string => (typeof wert === 'number' ? `${zahl.format(wert)} €` : '–');
const anzahl = (wert: unknown, einheit = ''): string => (typeof wert === 'number' ? `${wert}${einheit}` : '–');
const titelZu = (liste: readonly { code: string; titel: string }[], code: unknown): string =>
  liste.find((a) => a.code === code)?.titel ?? text(code);

/** Liste aus Begriff und Wert; der Wert wird maskiert. */
function angaben(werte: [name: string, titel: string, wert: string][]): string {
  return `<dl class="konditionen">${werte
    .map(([name, titel, wert]) => `<div><dt>${titel}</dt><dd data-wert="${name}">${esc(wert)}</dd></div>`)
    .join('')}</dl>`;
}

function kundenangaben(antrag: Antrag): string {
  const person = antrag.antragsteller;
  const haushalt = antrag.haushalt;
  const wunsch = antrag.kreditwunsch;
  const geburt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(person?.geburtsdatum));
  const einwilligung = antrag.einwilligungen?.auskunftei;
  return `
    <section data-angaben>
      <h2>Angaben des Kunden</h2>
      ${angaben([
        ['vorname', 'Vorname', text(person?.vorname)],
        ['nachname', 'Nachname', text(person?.nachname)],
        ['geburtsdatum', 'Geburtsdatum', geburt ? `${geburt[3]}.${geburt[2]}.${geburt[1]}` : text(person?.geburtsdatum)],
        ['wohnsitzland', 'Wohnsitz', titelZu(LAENDER, person?.wohnsitzland)],
        ['beschaeftigungsart', 'Beschäftigungsart', titelZu(BESCHAEFTIGUNGSARTEN, person?.beschaeftigungsart)],
        ['nettoeinkommen', 'Nettoeinkommen', betrag(haushalt?.nettoeinkommen)],
        ['wohnkosten', 'Wohnkosten', betrag(haushalt?.wohnkosten)],
        ['sonstigeAusgaben', 'Sonstige feste Ausgaben', betrag(haushalt?.sonstigeAusgaben)],
        ['kreditraten', 'Bestehende Kreditraten', betrag(haushalt?.kreditraten)],
        ['personenImHaushalt', 'Personen im Haushalt', anzahl(haushalt?.personenImHaushalt)],
        ['kreditbetrag', 'Kreditbetrag', betrag(wunsch?.kreditbetrag)],
        ['laufzeit', 'Laufzeit', anzahl(wunsch?.laufzeitMonate, ' Monate')],
        ['verwendungszweck', 'Verwendungszweck', titelZu(VERWENDUNGSZWECKE, wunsch?.verwendungszweck)],
        ['auskunftei', 'Einwilligung Auskunftei', einwilligung === true ? 'Ja' : einwilligung === false ? 'Nein' : '–'],
      ])}
    </section>`;
}

function kennzahlen(protokoll: Pruefprotokoll | undefined): string {
  const rechnung = protokoll?.kennzahlen.haushaltsrechnung;
  const wert = (v: unknown, anzeige: (n: number) => string): string =>
    typeof v === 'number' ? anzeige(v) : NICHT_BERECHNET;
  const euroCent = (n: number): string => `${zweiStellen.format(n)} €`;
  return `
    <section data-kennzahlen>
      <h2>Kennzahlen der Prüfung</h2>
      ${angaben([
        ['freiVerfuegbar', 'Frei verfügbarer Betrag', wert(rechnung?.freiVerfuegbar, euroCent)],
        ['monatsrate', 'Monatsrate zum Prüfzins', wert(rechnung?.monatsrate, euroCent)],
        ['belastungsquote', 'Belastungsquote', wert(rechnung?.belastungsquoteProzent, (n) => `${quote.format(n)} %`)],
        ['score', 'Score', wert(protokoll?.kennzahlen.score, String)],
      ])}
    </section>`;
}

/** Regel-ID mit Grundtext aus dem Regelwerk (E04-REQ-08; A-61). */
function regelText(id: string): string {
  const regeln = DATEI_REGELWERK.regeln;
  const grundtext = Object.hasOwn(regeln, id) ? regeln[id as RegelId].grundtext : 'Unbekannte Regel';
  return `<strong>${esc(id)}</strong>: ${esc(grundtext)}`;
}

const regelPunkte = (ids: string[]): string =>
  `<ul class="gruende">${ids.map((id) => `<li>${regelText(id)}</li>`).join('')}</ul>`;

function regelListe(regeln: unknown): string {
  const ids = Array.isArray(regeln) ? regeln.filter((r): r is string => typeof r === 'string') : [];
  return ids.length > 0 ? regelPunkte(ids) : '<p>Keine Regeln gespeichert.</p>';
}

function standpunkte(eintraege: Eintrag[]): string {
  const texte = eintraege.flatMap((e) =>
    e.art === 'UEBERPRUEFUNG_BEANTRAGT' && typeof e.standpunkt === 'string' && e.standpunkt ? [e.standpunkt] : [],
  );
  if (texte.length === 0) return '';
  return `
    <section data-standpunkt>
      <h2>Standpunkt des Kunden</h2>
      ${texte.map((t) => `<p class="freitext">${esc(t)}</p>`).join('')}
    </section>`;
}

function rueckfragen(eintraege: Eintrag[]): string {
  const zeilen = eintraege.flatMap((e): [string, string][] => {
    if (e.art === 'RUECKFRAGE_GESTELLT') return [['Frage', text(e.frage)]];
    if (e.art === 'RUECKFRAGE_BEANTWORTET') return [['Antwort', text(e.antwort)]];
    return [];
  });
  if (zeilen.length === 0) return '';
  return `
    <section data-rueckfragen>
      <h2>Rückfragen und Antworten</h2>
      ${zeilen.map(([titel, inhalt]) => `<p class="freitext"><strong>${titel}:</strong> ${esc(inhalt)}</p>`).join('')}
    </section>`;
}

function verlaufsEintrag(e: Eintrag): string {
  const zeile = (titel: string, wert: string): string => `<p class="freitext">${titel}: ${esc(wert)}</p>`;
  const grundlagen = (): string =>
    zeile('Ergebnis', titelZu(ANTRAG_STATUS, e.entscheidung)) +
    zeile('Regelwerk', typeof e.regelwerkVersion === 'number' ? `v${e.regelwerkVersion}` : '–') +
    regelListe(e.ausgeloesteRegeln);
  let titel = 'Unbekannter Eintrag';
  let inhalt = '';
  switch (e.art) {
    case 'AUTOMATISCHE_ENTSCHEIDUNG':
      titel = 'Automatische Entscheidung';
      inhalt = grundlagen();
      break;
    case 'MANUELLE_ENTSCHEIDUNG':
      titel = 'Entscheidung durch eine Person';
      inhalt = grundlagen() + zeile('Begründung', text(e.begruendung)) + `<p class="freitext demo-hinweis">Sachbearbeiter: ${esc(text(e.sachbearbeiter))}</p>`;
      break;
    case 'UEBERPRUEFUNG_BEANTRAGT':
      titel = KENNZEICHNUNG;
      inhalt = zeile('Standpunkt', text(e.standpunkt));
      break;
    case 'RUECKFRAGE_GESTELLT':
      titel = 'Rückfrage gestellt';
      inhalt = zeile('Frage', text(e.frage));
      break;
    case 'RUECKFRAGE_BEANTWORTET':
      titel = 'Rückfrage beantwortet';
      inhalt = zeile('Antwort', text(e.antwort));
      break;
  }
  return `<li><p><strong>${esc(titel)}</strong> – ${esc(eingang(text(e.zeitpunkt)))}</p>${inhalt}</li>`;
}

function textfeld(name: string, titel: string, hilfe: string): string {
  return `
    <label>
      ${titel}
      <span class="feld-hilfe">${hilfe} Höchstens 1.000 Zeichen.</span>
      <textarea name="${name}" rows="4" maxlength="${TEXT_MAX}"></textarea>
    </label>
    <p class="formular-fehler" role="alert"></p>`;
}

function entscheidungsFormular(protokoll: Pruefprotokoll | undefined): string {
  if (!protokoll) return `<p class="hinweis" data-protokoll-fehlt>${esc(FEHLT_PROTOKOLL)}</p>`;
  const moeglich = zusageMoeglich(protokoll);
  const sperrend = sperrendeRegeln(protokoll);
  const grund = sperrend.length > 0 ? regelPunkte(sperrend) : '<p>Im Protokoll fehlen Angaben für eine Zusage.</p>';
  const sperre = moeglich
    ? ''
    : `<div class="hinweis" data-zusage-gesperrt><p><strong>Eine Zusage ist ausgeschlossen.</strong></p>${grund}</div>`;
  return `
    ${sperre}
    <form class="textformular" data-entscheiden novalidate>
      ${textfeld('begruendung', 'Begründung', 'Nur intern. Der Kunde sieht sie nicht.')}
      <div class="knoepfe">
        <button type="button" data-entscheidung="ZUGESAGT"${moeglich ? '' : ' disabled'}>Zusage</button>
        <button type="button" data-entscheidung="ABGELEHNT">Ablehnung</button>
      </div>
    </form>`;
}

function aktionen(protokoll: Pruefprotokoll | undefined): string {
  return `
    <section data-aktionen>
      <h2>Entscheiden</h2>
      ${entscheidungsFormular(protokoll)}
      <h2>Beim Kunden nachfragen</h2>
      <form class="textformular" data-rueckfrage-stellen novalidate>
        ${textfeld('frage', 'Rückfrage', 'Der Kunde sieht diesen Text.')}
        <button type="submit" class="knopf-zweit">Rückfrage stellen</button>
      </form>
    </section>`;
}

export interface DetailOptionen {
  jetzt?: () => Date;
  /** Zurück zur Übersicht. */
  zurueck(): void;
}

/** Rendert den Antrag in `ziel`, immer frisch aus dem Speicher; `meldung` steht über den Angaben. */
export function zeigeAntragDetail(
  ziel: HTMLElement,
  speicher: Speicher,
  antragsnummer: string,
  optionen: DetailOptionen,
  meldung = '',
): void {
  const antrag = leseAntraege(speicher).find((a) => a?.antragsnummer === antragsnummer);
  if (!antrag) return optionen.zurueck();
  const verlauf = leseVerlauf(speicher);
  const eintraege = eintraegeZu(antragsnummer, verlauf);
  const protokoll = pruefprotokoll(antragsnummer, verlauf);

  // Ein frisches Element je Aufruf, damit sich keine Ereignis-Handler sammeln.
  const detail = ziel.ownerDocument.createElement('div');
  detail.setAttribute('data-detail', antragsnummer);
  detail.innerHTML = `
    <button type="button" class="knopf-zweit mitteilung-zurueck" data-zurueck>Zurück zur Übersicht</button>
    <h1 tabindex="-1">Antrag ${esc(antragsnummer)}</h1>
    <p role="status">${esc(meldung)}</p>
    <p>Status: <strong data-status="${esc(String(antrag.status))}">${esc(titelZu(ANTRAG_STATUS, antrag.status))}</strong></p>
    <p>Eingang: ${esc(eingang(String(antrag.eingereichtAm ?? '')))}</p>
    ${istUeberpruefung(antragsnummer, verlauf) ? `<p class="hinweis" data-kennzeichnung>${esc(KENNZEICHNUNG)}</p>` : ''}
    ${standpunkte(eintraege)}
    ${rueckfragen(eintraege)}
    ${kundenangaben(antrag)}
    ${kennzahlen(protokoll)}
    ${erklaerungHtml(antragsnummer, speicher)}
    <section data-regeln><h2>Ausgelöste Regeln</h2>${regelListe(protokoll?.ausgeloesteRegeln)}</section>
    <section data-verlauf>
      <h2>Verlauf</h2>
      ${
        eintraege.length > 0
          ? `<ol class="verlauf">${eintraege.map(verlaufsEintrag).join('')}</ol>`
          : '<p>Keine Einträge gespeichert.</p>'
      }
    </section>
    ${antrag.status === 'MANUELLE_PRUEFUNG' ? aktionen(protokoll) : ''}`;
  ziel.replaceChildren(detail);
  detail.querySelector<HTMLElement>('h1')?.focus();
  detail.querySelector('[data-zurueck]')?.addEventListener('click', () => optionen.zurueck());

  /** Führt die Aktion aus und zeigt den neuen Stand; Fehler stehen am Feld. */
  const fuehreAus = (
    formular: HTMLFormElement,
    hinweisLeer: string,
    erfolg: string,
    aktion: (eingabe: string) => void,
  ): void => {
    const feld = formular.querySelector('textarea')!;
    // Seit der Anzeige kam etwas in den Verlauf (z. B. zweiter Tab): nichts schreiben, Stand zeigen.
    if (leseVerlauf(speicher, antragsnummer).length !== eintraege.length) {
      zeigeAntragDetail(ziel, speicher, antragsnummer, optionen, GEAENDERT);
      return;
    }
    try {
      aktion(feld.value);
    } catch (fehler) {
      const aktuell = leseAntraege(speicher).find((a) => a?.antragsnummer === antragsnummer);
      if (aktuell?.status !== 'MANUELLE_PRUEFUNG') {
        // Veraltete Ansicht (z. B. zweiter Tab): Es erscheint der gespeicherte Stand.
        console.error(fehler);
        zeigeAntragDetail(ziel, speicher, antragsnummer, optionen, GEAENDERT);
        return;
      }
      const leer = feld.value.trim() === '';
      if (!leer) console.error(fehler);
      formular.querySelector('[role="alert"]')!.textContent = leer ? hinweisLeer : NICHT_GESPEICHERT;
      if (leer) feld.setAttribute('aria-invalid', 'true');
      feld.focus();
      return;
    }
    zeigeAntragDetail(ziel, speicher, antragsnummer, optionen, erfolg);
  };

  const { jetzt } = optionen;
  const entscheiden = detail.querySelector<HTMLFormElement>('[data-entscheiden]');
  entscheiden?.addEventListener('submit', (ereignis) => ereignis.preventDefault());
  for (const knopf of detail.querySelectorAll<HTMLButtonElement>('[data-entscheidung]')) {
    knopf.addEventListener('click', () => {
      const entscheidung = knopf.dataset.entscheidung as 'ZUGESAGT' | 'ABGELEHNT';
      fuehreAus(entscheiden!, HINWEIS_BEGRUENDUNG, 'Entscheidung gespeichert.', (begruendung) =>
        entscheideManuell(antragsnummer, entscheidung, begruendung, { speicher, jetzt }),
      );
    });
  }
  const nachfragen = detail.querySelector<HTMLFormElement>('[data-rueckfrage-stellen]');
  nachfragen?.addEventListener('submit', (ereignis) => {
    ereignis.preventDefault();
    fuehreAus(nachfragen, HINWEIS_RUECKFRAGE, 'Rückfrage gespeichert.', (frage) =>
      stelleRueckfrage(antragsnummer, frage, { speicher, jetzt }),
    );
  });
}
