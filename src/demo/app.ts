// App-Hülle der Demo: Rollen-Umschalter (E01-REQ-15), „Demo zurücksetzen“ (E01-REQ-16), die
// Bedienfelder der simulierten Auskunftei (E02-REQ-05) und des Regelwerks (E02-REQ-29) und die
// Prüfung direkt nach dem Absenden (E02-REQ-01) mit der Antragsliste des Kunden (E03-REQ-02).
// Kein Zugriff auf globale DOM-Objekte; alles läuft über das übergebene `dokument`.
import { type FormularOptionen, zeigeAntragsformular } from '../antrag/formular';
import { createAuskunftei } from '../auskunftei/auskunftei';
import { fuehreUnderwritingDurch } from '../pruefung/underwriting';
import type { Speicher } from '../storage/speicher';
import { zeigeArbeitsplatz } from './arbeitsplatz';
import { zeigeAuskunfteiFeld } from './auskunftei-feld';
import { richteMeineAntraegeEin } from './meine-antraege';
import { zeigeRegelwerkFeld } from './regelwerk-feld';

/** Name der Sammlung im Speicher, in der die gewählte Rolle steht. */
export const SAMMLUNG_ROLLE = 'rolle';

export const ROLLEN = [
  { code: 'antragsteller', titel: 'Antragsteller' },
  { code: 'sachbearbeiter', titel: 'Sachbearbeiter' },
  { code: 'fachadmin', titel: 'Fach-Admin' },
] as const;

export type Rolle = (typeof ROLLEN)[number]['code'];

/** Gespeicherte Rolle; fehlt sie oder ist sie unbekannt, gilt Antragsteller. */
export function leseRolle(speicher: Speicher): Rolle {
  const wert = speicher.lesen<unknown>(SAMMLUNG_ROLLE);
  return ROLLEN.find((r) => r.code === wert)?.code ?? 'antragsteller';
}

function element<T extends HTMLElement>(wurzel: ParentNode, auswahl: string): T {
  const el = wurzel.querySelector<T>(auswahl);
  if (!el) throw new Error(`Element ${auswahl} fehlt`);
  return el;
}

/** Baut Umschalter, Sichten, die Demo-Bedienfelder und Zurücksetzen in die Hülle aus index-dev.html ein. */
export function starteApp(dokument: Document, speicher: Speicher, opt: FormularOptionen = {}): void {
  const app = element(dokument, '#app');
  const rollenPlatz = element(dokument, '#rollen');
  // Sicht „Fach-Admin“: Demo-Hinweis, Bedienfelder und Zurücksetzen; in den anderen Sichten verborgen.
  const fachadminSicht = element(dokument, '.fuss');
  const demoPlatz = element(dokument, '#demo');
  const auskunfteiPlatz = element(dokument, '#demo-auskunftei');
  const regelwerkPlatz = element(dokument, '#demo-regelwerk');

  rollenPlatz.innerHTML = `
    <div class="rollen" role="group" aria-label="Rolle wählen">
      ${ROLLEN.map((r) => `<button type="button" data-rolle="${r.code}" aria-pressed="false">${r.titel}</button>`).join('')}
    </div>`;
  // Das Formular bleibt beim Rollenwechsel im DOM und wird nur verborgen.
  app.innerHTML = '<div data-sicht="antragsteller"></div><div data-sicht="sachbearbeiter" hidden></div>';
  demoPlatz.innerHTML = `
    <button type="button" class="knopf-zweit" data-zuruecksetzen>Demo zurücksetzen</button>
    <div class="rueckfrage" role="group" aria-labelledby="rueckfrage-text" hidden>
      <p id="rueckfrage-text">Alle gespeicherten Daten dieser Demo löschen?</p>
      <div class="rueckfrage-knoepfe">
        <button type="button" data-bestaetigen>Ja, zurücksetzen</button>
        <button type="button" class="knopf-zweit" data-abbrechen>Abbrechen</button>
      </div>
    </div>
    <p class="demo-meldung" role="status"></p>`;

  const antragstellerSicht = element(app, '[data-sicht="antragsteller"]');
  const arbeitsplatzSicht = element(app, '[data-sicht="sachbearbeiter"]');
  const zuruecksetzen = element<HTMLButtonElement>(demoPlatz, '[data-zuruecksetzen]');
  const rueckfrage = element(demoPlatz, '.rueckfrage');
  const abbrechen = element<HTMLButtonElement>(demoPlatz, '[data-abbrechen]');
  const meldung = element(demoPlatz, '.demo-meldung');

  let rolle = leseRolle(speicher);
  const meineAntraege = richteMeineAntraegeEin(antragstellerSicht, speicher, opt.jetzt);
  const formularPlatz = meineAntraege.antragPlatz;

  // Jeder abgesendete Antrag wird sofort geprüft, mit der aktuellen Wahl im Auskunftei-Feld.
  const auskunftei = createAuskunftei(speicher);
  const formularOptionen: FormularOptionen = {
    ...opt,
    nachEinreichen: (antragsnummer) => {
      try {
        fuehreUnderwritingDurch(antragsnummer, { speicher, auskunftei, jetzt: opt.jetzt });
      } finally {
        // Auch nach einer gescheiterten Prüfung steht der Antrag in der Liste (A-45).
        meineAntraege.aktualisiere();
      }
    },
  };

  const zeigeRolle = (): void => {
    for (const knopf of rollenPlatz.querySelectorAll<HTMLButtonElement>('[data-rolle]')) {
      knopf.setAttribute('aria-pressed', String(knopf.dataset.rolle === rolle));
    }
    // Die Tabelle wird bei jedem Wechsel neu aus dem Speicher gelesen.
    if (rolle === 'sachbearbeiter') zeigeArbeitsplatz(arbeitsplatzSicht, speicher, opt.jetzt);
    else if (rolle === 'antragsteller') meineAntraege.aktualisiere();
    app.hidden = rolle === 'fachadmin';
    fachadminSicht.hidden = rolle !== 'fachadmin';
    antragstellerSicht.hidden = rolle !== 'antragsteller';
    arbeitsplatzSicht.hidden = rolle !== 'sachbearbeiter';
  };

  const zeigeRueckfrage = (offen: boolean): void => {
    rueckfrage.hidden = !offen;
    zuruecksetzen.hidden = offen;
  };

  for (const knopf of rollenPlatz.querySelectorAll<HTMLButtonElement>('[data-rolle]')) {
    knopf.addEventListener('click', () => {
      rolle = knopf.dataset.rolle as Rolle;
      speicher.schreiben(SAMMLUNG_ROLLE, rolle);
      meldung.textContent = '';
      zeigeRolle();
    });
  }

  zuruecksetzen.addEventListener('click', () => {
    meldung.textContent = '';
    zeigeRueckfrage(true);
    // Fokus auf die ungefährliche Antwort.
    abbrechen.focus();
  });

  abbrechen.addEventListener('click', () => {
    zeigeRueckfrage(false);
    zuruecksetzen.focus();
  });

  element(demoPlatz, '[data-bestaetigen]').addEventListener('click', () => {
    speicher.loeschenAlles();
    // Die aktuelle Rolle bleibt, auch nach dem Neuladen.
    speicher.schreiben(SAMMLUNG_ROLLE, rolle);
    meineAntraege.schliesse();
    zeigeAntragsformular(formularPlatz, speicher, formularOptionen);
    zeigeAuskunfteiFeld(auskunfteiPlatz, speicher);
    // `loeschenAlles` hat auch die Versionen gelöscht: Es gilt wieder die Datei (E02-REQ-32).
    zeigeRegelwerkFeld(regelwerkPlatz, speicher);
    zeigeRolle();
    zeigeRueckfrage(false);
    zuruecksetzen.focus();
    meldung.textContent = 'Demo zurückgesetzt.';
  });

  zeigeAntragsformular(formularPlatz, speicher, formularOptionen);
  zeigeAuskunfteiFeld(auskunfteiPlatz, speicher);
  zeigeRegelwerkFeld(regelwerkPlatz, speicher);
  zeigeRolle();
}
