// Sicht Antragsteller: Antragsformular, Liste „Ihre Anträge“ und die wieder geöffnete Mitteilung
// (E03-REQ-02; A-10), samt Antrag auf Überprüfung (E03-REQ-22 bis -24) und Antwort auf eine Rückfrage
// (E04-REQ-28, -29). Beim Öffnen wird das Formular nur verborgen, damit Eingaben erhalten bleiben.
import { leseAntraege } from '../antrag/formular';
import { esc, zeigeAnfang } from '../html';
import { mitteilungHtml } from '../mitteilung/ansicht';
import { erstelleMitteilung } from '../mitteilung/mitteilung';
import { HINWEIS_ANTWORT, beantworteRueckfrage } from '../pruefung/bearbeitung';
import { beantrageUeberpruefung } from '../pruefung/ueberpruefung';
import { leseVerlauf } from '../pruefung/verlauf';
import { ANTRAG_STATUS, type Antrag } from '../schema/antrag';
import type { Speicher } from '../storage/speicher';
import { ampelHtml } from './ampel';
import { eingang } from './arbeitsplatz';
import { erklaerungHtml } from './erklaerung';

const euro = new Intl.NumberFormat('de-DE');
const UEBERPRUEFUNG_FEHLER = 'Die Überprüfung wurde nicht beantragt. Bitte versuchen Sie es noch einmal.';
const ANTWORT_FEHLER = 'Ihre Antwort wurde nicht gespeichert. Bitte versuchen Sie es noch einmal.';

export interface MeineAntraege {
  /** Platz für Antragsformular und Bestätigung. */
  readonly antragPlatz: HTMLElement;
  /** Liest die Liste neu aus dem Speicher. */
  aktualisiere(): void;
  /** Schließt eine geöffnete Mitteilung. */
  schliesse(): void;
}

/** Gespeicherte Anträge, neueste zuerst; kaputte Einträge ohne Antragsnummer fehlen. */
function eigeneAntraege(speicher: Speicher): Antrag[] {
  return leseAntraege(speicher)
    .filter((a) => typeof a?.antragsnummer === 'string')
    .reverse();
}

function eintrag(antrag: Antrag): string {
  const betrag = antrag.kreditwunsch?.kreditbetrag;
  const status = ANTRAG_STATUS.find((s) => s.code === antrag.status)?.titel;
  const nummer = esc(antrag.antragsnummer);
  return `
    <li>
      <div>
        <p class="antragsliste-nummer">${nummer}</p>
        <p>Eingang: ${esc(eingang(String(antrag.eingereichtAm ?? '')))}</p>
        <p>Kreditbetrag: ${typeof betrag === 'number' ? `${esc(euro.format(betrag))} €` : '–'}</p>
        <p class="antragsliste-status">${ampelHtml(antrag.status)}${esc(status ?? '–')}</p>
      </div>
      <button type="button" class="knopf-zweit" data-oeffnen="${nummer}"
              aria-label="Mitteilung öffnen: Antrag ${nummer}">Mitteilung öffnen</button>
    </li>`;
}

/** Baut die Sicht Antragsteller in `sicht` auf. `jetzt` ist die Uhr für den Antrag auf Überprüfung. */
export function richteMeineAntraegeEin(sicht: HTMLElement, speicher: Speicher, jetzt?: () => Date): MeineAntraege {
  sicht.innerHTML = '<div data-antrag></div><section class="meine-antraege" hidden></section><div data-geoeffnet hidden></div>';
  const antragPlatz = sicht.querySelector<HTMLElement>('[data-antrag]')!;
  const liste = sicht.querySelector<HTMLElement>('.meine-antraege')!;
  const geoeffnet = sicht.querySelector<HTMLElement>('[data-geoeffnet]')!;

  /**
   * Stellt jede Mitteilung dieses Antrags neu dar: Bestätigung und wieder geöffnete. Unveränderte
   * bleiben stehen, damit eingegebener Text nicht verloren geht.
   */
  const stelleNeuDar = (antragsnummer: string): void => {
    const antrag = eigeneAntraege(speicher).find((a) => a.antragsnummer === antragsnummer);
    if (!antrag) return;
    const rahmen = sicht.ownerDocument.createElement('template');
    rahmen.innerHTML = mitteilungHtml(erstelleMitteilung(antrag, leseVerlauf(speicher))).trim();
    const neu = rahmen.content.firstElementChild!;
    // Ein aufgeklappter Ratenplan und ein Fehlerhinweis am Formular sind keine Änderung.
    const inhalt = (el: Element): string => {
      const kopie = el.cloneNode(true) as Element;
      for (const meldung of kopie.querySelectorAll('[role="alert"]')) meldung.textContent = '';
      for (const feld of kopie.querySelectorAll('[aria-invalid]')) feld.removeAttribute('aria-invalid');
      return kopie.outerHTML.replaceAll(' open=""', '');
    };
    for (const alt of sicht.querySelectorAll('.mitteilung')) {
      if (alt.querySelector('[data-antragsnummer]')?.textContent !== antragsnummer) continue;
      if (inhalt(alt) === inhalt(neu)) continue;
      // Der Demo-Abschnitt darunter gehört zum selben Stand.
      const zusatz = alt.nextElementSibling;
      if (zusatz?.matches('[data-erklaerung]')) zusatz.outerHTML = erklaerungHtml(antragsnummer, speicher);
      alt.replaceWith(neu.cloneNode(true));
    }
  };

  const aktualisiere = (): void => {
    const antraege = eigeneAntraege(speicher);
    // Ohne Anträge gibt es keine Liste.
    liste.innerHTML =
      antraege.length > 0 ? `<h2>Ihre Anträge</h2><ul class="antragsliste">${antraege.map(eintrag).join('')}</ul>` : '';
    liste.hidden = antraege.length === 0 || !geoeffnet.hidden;
    // Der Sachbearbeiter kann den Stand geändert haben: sichtbare Mitteilungen nachziehen.
    for (const nummer of sicht.querySelectorAll('.mitteilung [data-antragsnummer]')) {
      stelleNeuDar(nummer.textContent ?? '');
    }
  };

  const schliesse = (): void => {
    geoeffnet.hidden = true;
    geoeffnet.innerHTML = '';
    antragPlatz.hidden = false;
    aktualisiere();
  };

  const oeffne = (antragsnummer: string): void => {
    // Immer neu gelesen: gezeigt wird die aktuelle Mitteilung.
    const antrag = eigeneAntraege(speicher).find((a) => a.antragsnummer === antragsnummer);
    if (!antrag) return aktualisiere();
    geoeffnet.innerHTML = `
      <button type="button" class="knopf-zweit mitteilung-zurueck" data-zurueck>Zurück</button>
      ${mitteilungHtml(erstelleMitteilung(antrag, leseVerlauf(speicher)))}
      ${erklaerungHtml(antragsnummer, speicher)}`;
    geoeffnet.hidden = false;
    antragPlatz.hidden = true;
    liste.hidden = true;
    geoeffnet.querySelector('[data-zurueck]')?.addEventListener('click', () => {
      schliesse();
      // Zurück auf den Knopf, von dem aus geöffnet wurde.
      [...liste.querySelectorAll<HTMLButtonElement>('[data-oeffnen]')]
        .find((k) => k.dataset.oeffnen === antragsnummer)
        ?.focus();
    });
    zeigeAnfang(geoeffnet.querySelector<HTMLElement>('h1'));
  };

  // Ein Handler an der Sicht: Das Formular steht in der Bestätigung und in der geöffneten Mitteilung.
  sicht.addEventListener('submit', (ereignis) => {
    const formular = (ereignis.target as HTMLElement | null)?.closest<HTMLFormElement>(
      '[data-ueberpruefung], [data-antwort]',
    );
    if (!formular) return;
    ereignis.preventDefault();
    const istAntwort = formular.dataset.antwort !== undefined;
    const antragsnummer = (formular.dataset.antwort ?? formular.dataset.ueberpruefung)!;
    const platz = geoeffnet.contains(formular) ? geoeffnet : antragPlatz;
    const feld = formular.querySelector('textarea')!;
    const meldung = formular.querySelector('[role="alert"]')!;
    // Seit der Anzeige kam etwas in den Verlauf (z. B. zweiter Tab): nichts schreiben, Stand zeigen.
    if (istAntwort && Number(formular.dataset.stand) !== leseVerlauf(speicher, antragsnummer).length) {
      aktualisiere();
      zeigeAnfang(platz.querySelector<HTMLElement>('.mitteilung h1'));
      return;
    }
    try {
      if (istAntwort) beantworteRueckfrage(antragsnummer, feld.value, { speicher, jetzt });
      else beantrageUeberpruefung(antragsnummer, feld.value, { speicher, jetzt });
    } catch (fehler) {
      const antrag = eigeneAntraege(speicher).find((a) => a.antragsnummer === antragsnummer);
      const stand = antrag && erstelleMitteilung(antrag, leseVerlauf(speicher));
      if (!stand || (istAntwort ? stand.rueckfrage !== null : stand.ueberpruefungMoeglich)) {
        // Kein Erfolg wird behauptet, der eingegebene Text bleibt stehen.
        if (istAntwort && feld.value.trim() === '') {
          meldung.textContent = HINWEIS_ANTWORT;
          feld.setAttribute('aria-invalid', 'true');
          feld.focus();
        } else {
          console.error(fehler);
          meldung.textContent = istAntwort ? ANTWORT_FEHLER : UEBERPRUEFUNG_FEHLER;
        }
        return;
      }
      // Veraltetes Formular (z. B. zweiter Tab): Unten erscheint der gespeicherte Stand.
      console.error(fehler);
    }
    aktualisiere();
    zeigeAnfang(platz.querySelector<HTMLElement>('.mitteilung h1'));
  });

  liste.addEventListener('click', (ereignis) => {
    const knopf = (ereignis.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-oeffnen]');
    if (knopf?.dataset.oeffnen) oeffne(knopf.dataset.oeffnen);
  });

  aktualisiere();
  return { antragPlatz, aktualisiere, schliesse };
}
