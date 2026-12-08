// Sicht Sachbearbeiter (E04): Arbeitsliste, darunter die Tabelle aller Anträge (E04-REQ-01 bis -04,
// -22). Aus beiden öffnet die Antragsnummer die Detailansicht. Gespeicherte Daten gelten als
// ungeprüft.
import { leseAntraege } from '../antrag/formular';
import { esc } from '../html';
import { leseVerlauf, type Verlaufseintrag } from '../pruefung/verlauf';
import { ANTRAG_STATUS, type Antrag } from '../schema/antrag';
import type { Speicher } from '../storage/speicher';
import { ampelHtml } from './ampel';
import { KENNZEICHNUNG, eingang, istUeberpruefung, zeigeAntragDetail } from './antrag-detail';

export { eingang };

const SPALTEN = ['Antragsnummer', 'Eingang', 'Name', 'Kreditbetrag', 'Laufzeit', 'Status', 'Regelwerk'] as const;
const SPALTEN_ARBEITSLISTE = ['Antragsnummer', 'Eingang', 'Name', 'Kreditbetrag', 'Hinweis'] as const;
/** Zahlenspalten: Überschrift rechtsbündig wie die Werte. */
const ZAHLENSPALTEN: readonly string[] = ['Kreditbetrag', 'Laufzeit'];
const euro = new Intl.NumberFormat('de-DE');

function nummerZelle(antrag: Antrag): string {
  const nummer = esc(antrag.antragsnummer);
  return `<th scope="row"><button type="button" class="knopf-zweit" data-antrag-oeffnen="${nummer}">${nummer}</button></th>`;
}

function gemeinsameZellen(antrag: Antrag): string {
  const betrag = antrag.kreditwunsch?.kreditbetrag;
  const name = [antrag.antragsteller?.vorname, antrag.antragsteller?.nachname].filter(Boolean).join(' ');
  return `
      <td>${esc(eingang(String(antrag.eingereichtAm ?? '')))}</td>
      <td class="name">${esc(name || '–')}</td>
      <td class="zahl">${typeof betrag === 'number' ? `${esc(euro.format(betrag))} €` : '–'}</td>`;
}

/** `version`: Regelwerk-Version der Entscheidung laut Protokoll; ohne Entscheidung keine (A-54). */
function zeile(antrag: Antrag, version: number | undefined): string {
  const status = ANTRAG_STATUS.find((s) => s.code === antrag.status)?.titel ?? antrag.status;
  const monate = antrag.kreditwunsch?.laufzeitMonate;
  return `
    <tr>
      ${nummerZelle(antrag)}${gemeinsameZellen(antrag)}
      <td class="zahl">${monate === undefined ? '–' : `${esc(String(monate))} Monate`}</td>
      <td><span class="status-mit-ampel">${ampelHtml(antrag.status)}${esc(String(status ?? '–'))}</span></td>
      <td>${esc(version === undefined ? '–' : `v${version}`)}</td>
    </tr>`;
}

function tabelle(titelId: string, spalten: readonly string[], zeilen: string[]): string {
  return `
    <div class="tabelle-rahmen" role="region" aria-labelledby="${titelId}" tabindex="0">
      <table class="tabelle">
        <thead>
          <tr>${spalten.map((s) => `<th scope="col"${ZAHLENSPALTEN.includes(s) ? ' class="zahl"' : ''}>${s}</th>`).join('')}</tr>
        </thead>
        <tbody>${zeilen.join('')}</tbody>
      </table>
    </div>`;
}

/** Anträge in manueller Prüfung, nach Antragstag, ältester zuerst (E04-REQ-01 bis -04). */
function arbeitsliste(antraege: Antrag[], verlauf: Verlaufseintrag[]): string {
  const tag = (a: Antrag): string => String(a.eingereichtAm ?? '');
  const offen = antraege
    .filter((a) => a.status === 'MANUELLE_PRUEFUNG')
    .sort((a, b) => tag(a).localeCompare(tag(b)));
  if (offen.length === 0) return '<p class="leer">Zurzeit ist kein Antrag zu prüfen</p>';
  const zeilen = offen.map(
    (a) => `
    <tr>
      ${nummerZelle(a)}${gemeinsameZellen(a)}
      <td>${istUeberpruefung(a.antragsnummer, verlauf) ? esc(KENNZEICHNUNG) : ''}</td>
    </tr>`,
  );
  return tabelle('arbeitsliste-titel', SPALTEN_ARBEITSLISTE, zeilen);
}

/**
 * Rendert die Sicht in `ziel`; bei jedem Aufruf neu gelesen. `jetzt` ist die Uhr für Entscheidung
 * und Rückfrage.
 */
export function zeigeArbeitsplatz(ziel: HTMLElement, speicher: Speicher, jetzt?: () => Date): void {
  const antraege = leseAntraege(speicher).filter((a) => typeof a?.antragsnummer === 'string');
  const verlauf = leseVerlauf(speicher);
  // Nur Entscheidungen der Prüfung nennen die Version; andere Einträge dürfen sie nicht überschreiben.
  const versionen = new Map(
    verlauf.flatMap((e) =>
      e?.art === 'AUTOMATISCHE_ENTSCHEIDUNG' ? [[e.antragsnummer, e.regelwerkVersion] as const] : [],
    ),
  );
  const inhalt =
    antraege.length === 0
      ? '<p class="leer">Noch keine Anträge</p>'
      : `
      <section data-arbeitsliste>
        <h2 id="arbeitsliste-titel">Arbeitsliste</h2>
        ${arbeitsliste(antraege, verlauf)}
      </section>
      <section data-alle-antraege>
        <h2 id="alle-antraege-titel">Alle Anträge</h2>
        ${tabelle('alle-antraege-titel', SPALTEN, antraege.map((a) => zeile(a, versionen.get(a.antragsnummer))))}
      </section>`;
  // Ein frisches Element je Aufruf, damit sich keine Ereignis-Handler sammeln.
  const uebersicht = ziel.ownerDocument.createElement('div');
  uebersicht.innerHTML = `<h1 tabindex="-1">Arbeitsplatz</h1>${inhalt}`;
  ziel.replaceChildren(uebersicht);

  uebersicht.addEventListener('click', (ereignis) => {
    const knopf = (ereignis.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-antrag-oeffnen]');
    const antragsnummer = knopf?.dataset.antragOeffnen;
    if (!antragsnummer) return;
    zeigeAntragDetail(ziel, speicher, antragsnummer, {
      jetzt,
      zurueck: () => {
        zeigeArbeitsplatz(ziel, speicher, jetzt);
        // Zurück auf den Antrag, von dem aus geöffnet wurde.
        const wieder = [...ziel.querySelectorAll<HTMLButtonElement>('[data-antrag-oeffnen]')].find(
          (k) => k.dataset.antragOeffnen === antragsnummer,
        );
        (wieder ?? ziel.querySelector<HTMLElement>('h1'))?.focus();
      },
    });
  });
}
