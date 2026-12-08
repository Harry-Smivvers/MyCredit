// Demo-Abschnitt unter der Mitteilung und im geöffneten Antrag des Sachbearbeiters: wie die automatische Entscheidung zustande kam (A-101).
// Er steht außerhalb der Mitteilung der Bank und nennt Regeln nur in Alltagssprache, ohne ID (INV-4).
// Gezeigt wird, was das Protokoll gespeichert hat, mit den Schwellen der damaligen Version;
// entschieden oder gespeichert wird hier nichts. Gespeicherte Daten gelten als ungeprüft.
import { esc } from '../html';
import type { AutomatischeEntscheidung } from '../pruefung/verlauf';
import type { RegelId, Regelwerk } from '../regelwerk/regelwerk';
import { regelwerkZurVersion } from '../regelwerk/versionen';
import { ANTRAG_STATUS } from '../schema/antrag';
import type { Speicher } from '../storage/speicher';
import { leseVerlauf } from '../pruefung/verlauf';

const betrag = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const zahl = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const euro = (n: number): string => `${betrag.format(n)} €`;

type Zeile = [titel: string, wert: string];

const liste = (zeilen: Zeile[]): string =>
  `<dl class="konditionen">${zeilen.map(([t, w]) => `<div><dt>${esc(t)}</dt><dd>${esc(w)}</dd></div>`).join('')}</dl>`;

function koHtml(p: AutomatischeEntscheidung, regelwerk: Regelwerk): string {
  const trifft = (id: RegelId): boolean => p.ausgeloesteRegeln.includes(id);
  const stand = (id: RegelId): string => (trifft(id) ? 'Nicht erfüllt' : 'Erfüllt');
  return `<h3>1. Ausschlussgründe</h3>${liste([
    [`Mindestalter ${regelwerk.ko.mindestalter} Jahre (Alter ${p.kennzahlen.alterJahre})`, stand('KO-01')],
    ['Wohnsitz in Deutschland', stand('KO-02')],
    ['Kein hartes Negativmerkmal', stand('KO-03')],
    ['Einwilligung zur Auskunftei', stand('KO-04')],
  ])}`;
}

function rechnungHtml(p: AutomatischeEntscheidung, regelwerk: Regelwerk): string {
  const r = p.kennzahlen.haushaltsrechnung;
  if (!r) return '<p>Wegen eines Ausschlussgrunds wurde nicht weiter gerechnet.</p>';
  const h = p.eingangswerte.haushalt;
  const wunsch = p.eingangswerte.kreditwunsch;
  const s = regelwerk.entscheidung;
  const quote = r.belastungsquoteProzent;
  return `<h3>2. Haushaltsrechnung</h3>${liste([
    ['Nettoeinkommen', euro(h.nettoeinkommen)],
    ['− Wohnkosten', euro(h.wohnkosten)],
    ['− Sonstige feste Ausgaben', euro(h.sonstigeAusgaben)],
    ['− Bestehende Kreditraten', euro(h.kreditraten)],
    [`− Lebenshaltungspauschale (Personen: ${h.personenImHaushalt})`, euro(r.lebenshaltungspauschale)],
    ['= Frei verfügbarer Betrag', euro(r.freiVerfuegbar)],
  ])}
  <h3>3. Belastungsquote</h3>${liste([
    [
      `Monatsrate zum Prüfzins ${zahl.format(regelwerk.pruefzinsProzent)} % (${euro(wunsch.kreditbetrag)}, Monate: ${wunsch.laufzeitMonate})`,
      euro(r.monatsrate),
    ],
    [
      'Rate ÷ frei verfügbarer Betrag',
      quote === null ? 'Nicht berechnet, weil nichts frei ist' : `${zahl.format(quote)} %`,
    ],
    ['Grenze der Quote für eine Zusage', `Bis ${zahl.format(s.quoteZusageBisProzent)} %`],
    ['Grenze der Quote für eine manuelle Prüfung', `Bis ${zahl.format(s.quotePruefungBisProzent)} %`],
  ])}
  <h3>4. Score</h3>${liste([
    ['Score der Auskunftei', String(p.kennzahlen.score ?? '–')],
    ['Zusage ab Score', String(s.scoreZusageAb)],
    ['Manuelle Prüfung ab Score', String(s.scorePruefungAb)],
  ])}`;
}

/** Der Abschnitt zum Antrag; leer, solange es keine lesbare automatische Entscheidung gibt. */
export function erklaerungHtml(antragsnummer: string, speicher: Speicher): string {
  try {
    const eintraege = leseVerlauf(speicher).filter((e) => e?.antragsnummer === antragsnummer);
    const p = eintraege.findLast((e): e is AutomatischeEntscheidung => e.art === 'AUTOMATISCHE_ENTSCHEIDUNG');
    if (!p) return '';
    const regelwerk = regelwerkZurVersion(speicher, p.regelwerkVersion);
    if (!regelwerk) return '';
    const ergebnis = ANTRAG_STATUS.find((s) => s.code === p.entscheidung)?.titel ?? '–';
    const regeln = p.ausgeloesteRegeln
      .filter((id) => Object.hasOwn(regelwerk.regeln, id))
      .map((id) => `<li>${esc(regelwerk.regeln[id].grundtext)}</li>`)
      .join('');
    const spaeter = eintraege.some((e) => e.art === 'MANUELLE_ENTSCHEIDUNG')
      ? '<p>Danach hat eine Person entschieden. Deren Entscheidung ist maßgeblich.</p>'
      : '';
    return `
      <details class="erklaerung demo-hinweis" data-erklaerung>
        <summary>Demo: So kam die automatische Entscheidung zustande</summary>
        <p>Regelwerk: Version ${p.regelwerkVersion}</p>
        ${koHtml(p, regelwerk)}
        ${rechnungHtml(p, regelwerk)}
        <h3>Ergebnis: ${esc(ergebnis)}</h3>
        <p>Diese Regeln haben gegriffen:</p>
        <ul class="gruende">${regeln}</ul>
        ${spaeter}
      </details>`;
  } catch {
    // Beschädigte gespeicherte Daten: Dann fehlt nur dieser Zusatz.
    return '';
  }
}
