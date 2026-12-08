// Darstellung der Mitteilung; dieselbe für die Bestätigung nach dem Absenden und das Wiederöffnen.
// Ohne `id`-Attribute, weil beide gleichzeitig im DOM stehen können.
import { esc } from '../html';
import type { Konditionen, PlanRate } from '../konditionen/konditionen';
import { STANDPUNKT_MAX, TEXT_MAX } from '../pruefung/verlauf';
import type { Mitteilung } from './mitteilung';

/** Demo-Hinweis unter der Überschrift, bei Antragsformular und Mitteilung (A-95, A-97, A-99). */
export const DEMO_KASTEN_TEXT =
  'Demo ohne echte Kreditvergabe. Alle Angaben bleiben in diesem Browser. Die Zinsen dieser Demo sind erfunden.';
export const RECHTE_HINWEIS =
  'Diese Entscheidung wurde automatisch getroffen. Sie haben das Recht, die Prüfung durch eine Person zu verlangen.';
export const ZUSAGE_TEXT = 'Das ist eine vorläufige Zusage.';
export const GEBUEHREN_TEXT = 'Es fallen keine Gebühren an.';
/** Nur ein Hinweis, keine vollständige Widerrufsbelehrung (A-89). */
export const WIDERRUF_TEXT =
  'Widerrufsrecht: Sie können einen Kreditvertrag innerhalb von 14 Tagen ohne Angabe von Gründen widerrufen.';
export const WIDERRUF_DEMO_TEXT = 'In dieser Demo kommt kein Vertrag zustande.';
/** Schritte nach der Zusage, nur zur Anzeige und nicht gespeichert (A-90). */
export const SCHRITTE_NACH_ZUSAGE = ['Vertrag', 'Legitimation', 'Auszahlung'] as const;
export const AUSKUNFT_TEXT =
  'Bei der Entscheidung haben wir Daten einer Auskunftei berücksichtigt: Ihren Score und Einträge über frühere Zahlungsprobleme.';
/** Hinweis zur Demo: eigener Absatz in Dunkelgrau, nicht Teil der Mitteilung der Bank. */
export const AUSKUNFT_DEMO_TEXT = 'In dieser Demo ist die Auskunftei erfunden.';
/** Allgemein, ohne bestimmte Stelle (A-11). */
export const SCHULDNERBERATUNG_TEXT =
  'Wenn das Geld knapp ist, kann eine Schuldnerberatung helfen. Dort bekommen Sie Rat zu Einnahmen, Ausgaben und Schulden.';

export const STANDPUNKT_HINWEIS =
  'Bitte schreiben Sie nichts über Gesundheit, Religion, Politik oder andere sehr private Dinge.';
export const BEANTRAGT_TEXT = 'Sie haben die Überprüfung beantragt. Eine Person prüft Ihren Antrag.';
export const ANTWORT_ERHALTEN_TEXT = 'Danke. Wir haben Ihre Antwort bekommen. Eine Person prüft jetzt weiter.';

const zweiStellen = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const zinssatz = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const euro = (betrag: number): string => `${zweiStellen.format(betrag)} €`;

/** Hinweis, wenn die letzte Rate von der gleichbleibenden abweicht (A-17), sonst leer. */
function letzteRateText({ monatsrate, ratenplan }: Konditionen): string {
  const letzte = ratenplan.at(-1);
  if (!letzte || letzte.rate === monatsrate) return '';
  const summe = ratenplan.reduce((cent, r) => cent + Math.round(r.rate * 100), 0) / 100;
  return `Die letzte Rate ist ${euro(letzte.rate)} statt ${euro(monatsrate)}. So ist der Kredit ganz zurückgezahlt. Mit ihr zahlen Sie insgesamt ${euro(summe)}.`;
}

function planZeile(r: PlanRate): string {
  const betraege = [r.rate, r.zinsanteil, r.tilgungsanteil, r.restschuld];
  return `<tr><th scope="row">${r.nr}</th>${betraege.map((b) => `<td class="zahl">${euro(b)}</td>`).join('')}</tr>`;
}

/** Die sechs Werte der Konditionen; auch für das repräsentative Beispiel (E05-REQ-07). */
export function konditionenListeHtml(k: Konditionen): string {
  const werte: [name: string, titel: string, wert: string][] = [
    ['kreditbetrag', 'Kreditbetrag', euro(k.kreditbetrag)],
    ['laufzeit', 'Laufzeit', `${k.laufzeitMonate} Monate`],
    ['sollzins', 'Sollzins', `${zinssatz.format(k.sollzinsProzent)} % p. a.`],
    ['effektivzins', 'Effektiver Jahreszins (ohne Gebühren)', `${zweiStellen.format(k.effektiverJahreszinsProzent)} %`],
    ['monatsrate', 'Monatsrate', euro(k.monatsrate)],
    ['gesamtbetrag', 'Gesamtbetrag', euro(k.gesamtbetrag)],
  ];
  return `<dl class="konditionen">
        ${werte.map(([name, titel, wert]) => `<div><dt>${titel}</dt><dd data-wert="${name}">${esc(wert)}</dd></div>`).join('')}
      </dl>`;
}

/**
 * Das Angebot: Konditionen und aufklappbarer Ratenplan (E03-REQ-14 bis -19), Gebühren, Widerruf und
 * die Schritte nach der Zusage ohne Bedienelemente (E05-REQ-01 bis -05).
 */
function angebotHtml(k: Konditionen): string {
  const hinweis = letzteRateText(k);
  const spalten = ['Rate', 'Zinsanteil', 'Tilgungsanteil', 'Restschuld'];
  // Die Tabelle scrollt auf schmalen Geräten in ihrem Rahmen; er ist dafür per Tastatur erreichbar.
  return `
    <div data-konditionen>
      <h2>Ihr Angebot</h2>
      ${konditionenListeHtml(k)}
      <p>${esc(GEBUEHREN_TEXT)}</p>
      ${hinweis ? `<p data-letzte-rate>${esc(hinweis)}</p>` : ''}
      <details class="ratenplan">
        <summary>Ratenplan mit ${k.ratenplan.length} Raten</summary>
        <div class="tabelle-rahmen" role="region" aria-label="Ratenplan" tabindex="0">
          <table class="tabelle">
            <thead><tr><th scope="col">Nr.</th>${spalten.map((s) => `<th scope="col" class="zahl">${s}</th>`).join('')}</tr></thead>
            <tbody>${k.ratenplan.map(planZeile).join('')}</tbody>
          </table>
        </div>
      </details>
      <p>${esc(WIDERRUF_TEXT)}</p>
      <p class="demo-hinweis">${esc(WIDERRUF_DEMO_TEXT)}</p>
      <ul class="angebot-status" data-angebot-status>
        ${SCHRITTE_NACH_ZUSAGE.map((s) => `<li>${s}: <strong>Noch offen</strong></li>`).join('')}
      </ul>
    </div>`;
}

/** Freiwilliger Standpunkt und Schaltfläche (E03-REQ-20, -21, -25). Den Absendevorgang behandelt die Sicht. */
function ueberpruefungHtml(antragsnummer: string): string {
  return `
    <form class="ueberpruefung textformular" data-ueberpruefung="${esc(antragsnummer)}">
      <label>
        Ihr Standpunkt (freiwillig)
        <span class="feld-hilfe">${esc(STANDPUNKT_HINWEIS)} Höchstens 1.000 Zeichen.</span>
        <textarea name="standpunkt" rows="5" maxlength="${STANDPUNKT_MAX}"></textarea>
      </label>
      <p class="formular-fehler" role="alert"></p>
      <button type="submit">Überprüfung beantragen</button>
    </form>`;
}

/** Rückfrage mit Antwortfeld (E04-REQ-27, -33). Den Absendevorgang behandelt die Sicht. */
function rueckfrageHtml(antragsnummer: string, frage: string, stand: number): string {
  return `
    <div class="hinweis" data-rueckfrage><h2>Unsere Frage</h2><p class="freitext">${esc(frage)}</p></div>
    <form class="textformular" data-antwort="${esc(antragsnummer)}" data-stand="${stand}" novalidate>
      <label>
        Ihre Antwort
        <span class="feld-hilfe">${esc(STANDPUNKT_HINWEIS)} Höchstens 1.000 Zeichen.</span>
        <textarea name="antwort" rows="5" maxlength="${TEXT_MAX}"></textarea>
      </label>
      <p class="formular-fehler" role="alert"></p>
      <button type="submit">Antwort absenden</button>
    </form>`;
}

export function mitteilungHtml(m: Mitteilung): string {
  const statuszeile = m.status
    ? `<p>Status: <strong data-status="${esc(m.status.code)}">${esc(m.status.titel)}</strong></p>`
    : '';
  const zusage =
    m.art === 'VORLAEUFIGE_ZUSAGE' ? `<div class="hinweis hinweis--zusage"><p>${esc(ZUSAGE_TEXT)}</p></div>` : '';
  const angebot = m.konditionen ? angebotHtml(m.konditionen) : '';
  const gruende =
    m.gruende.length > 0
      ? `<h2>Gründe</h2><ul class="gruende">${m.gruende.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>`
      : '';
  const auskunft = m.auskunftGenannt ? `<div data-auskunft><p>${esc(AUSKUNFT_TEXT)}</p><p class="demo-hinweis">${esc(AUSKUNFT_DEMO_TEXT)}</p></div>` : '';
  const rechte = m.rechteHinweis
    ? `<div class="hinweis" data-rechte-hinweis><h2>Ihr Recht</h2><p>${esc(RECHTE_HINWEIS)}</p></div>`
    : '';
  const ueberpruefung = m.ueberpruefungMoeglich ? ueberpruefungHtml(m.antragsnummer) : '';
  const beantragt = m.ueberpruefungBeantragt
    ? `<div class="hinweis" data-ueberpruefung-beantragt><p>${esc(BEANTRAGT_TEXT)}</p></div>`
    : '';
  const beratung = m.schuldnerberatung
    ? `<div data-schuldnerberatung><h2>Schuldnerberatung</h2><p>${esc(SCHULDNERBERATUNG_TEXT)}</p></div>`
    : '';
  const rueckfrage = m.rueckfrage === null ? '' : rueckfrageHtml(m.antragsnummer, m.rueckfrage, m.verlaufStand);
  const antwortErhalten = m.antwortErhalten
    ? `<div class="hinweis" data-antwort-erhalten><p>${esc(ANTWORT_ERHALTEN_TEXT)}</p></div>`
    : '';
  return `
    <div class="mitteilung" data-mitteilung="${m.art}">
      <h1 tabindex="-1">${esc(m.titel)}</h1>
      <p class="demo-hinweis demo-kasten">${esc(DEMO_KASTEN_TEXT)}</p>
      <div class="flaeche">
        <p class="bestaetigung-titel">Ihre Antragsnummer</p>
        <p class="betrag antragsnummer" data-antragsnummer>${esc(m.antragsnummer)}</p>
        ${statuszeile}
      </div>
      ${antwortErhalten}${rueckfrage}${beantragt}${zusage}${angebot}${gruende}${auskunft}${rechte}${ueberpruefung}${beratung}
    </div>`;
}
