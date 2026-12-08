// Antragsformular in der Sicht Antragsteller (E01-REQ-01 … -12).
// Eine Seite mit vier Abschnitten und dem Knopf „Antrag einreichen“. Die Prüfung steckt in
// pruefe-eingaben.ts; hier wird nur dargestellt, gespeichert und bestätigt.
// Kein Zugriff auf globale DOM-Objekte außer über `ziel.ownerDocument`, damit die Gherkin-Schritte
// das Formular in happy-dom bedienen können.
import { esc, zeigeAnfang } from '../html';
import { erklaerungHtml } from '../demo/erklaerung';
import { mitteilungHtml } from '../mitteilung/ansicht';
import { erstelleMitteilung } from '../mitteilung/mitteilung';
import { leseVerlauf } from '../pruefung/verlauf';
import {
  BESCHAEFTIGUNGSARTEN,
  LAENDER,
  VERWENDUNGSZWECKE,
  type Antrag,
  type Auswahl,
  validateAntrag,
} from '../schema/antrag';
import type { Speicher } from '../storage/speicher';
import { naechsteAntragsnummer, zeitstempel } from './antragsnummer';
import { DEMO_KASTEN_TEXT } from '../mitteilung/ansicht';
import { beispielHtml } from './beispiel';
import {
  FELD_TITEL,
  HINWEIS_AUSKUNFTEI,
  type AntragDaten,
  type Feld,
  type Formularwerte,
  type Textfeld,
  leereWerte,
  pruefeEingaben,
} from './pruefe-eingaben';
import { verdrahteZahlenfeld } from './zahleneingabe';

/** Name der Sammlung im Speicher. */
export const SAMMLUNG_ANTRAEGE = 'antraege';
/** Schnellwahl unter dem Laufzeitfeld (Autor-Entscheidung 2026-12-07). */
export const LAUFZEIT_SCHNELLWAHL = [12, 24, 36, 48, 60, 72, 84] as const;
/** Betragsfelder: nur ganze Euro, mit Tausenderpunkt (Autor-Entscheidung 2026-12-07). */
export const BETRAGSFELDER = ['kreditbetrag', 'nettoeinkommen', 'wohnkosten', 'sonstigeAusgaben', 'kreditraten'] as const;
/** Zahlenfelder ohne Tausenderpunkt. */
export const ANZAHLFELDER = ['laufzeitMonate', 'personenImHaushalt'] as const;

export interface FormularOptionen {
  /** Uhr für den Antragstag; in Tests austauschbar. */
  jetzt?: () => Date;
  /**
   * Läuft direkt nach dem Speichern, vor der Bestätigung; die App startet hier die Prüfung
   * (E02-REQ-01). Ein Rückruf, damit das Formular die Prüfung nicht importiert. Wirft er, bleibt
   * der Antrag gespeichert (A-45).
   */
  nachEinreichen?: (antragsnummer: string) => void;
}

/** Liest die gespeicherten Anträge; alles andere als eine Liste gilt als leer. */
export function leseAntraege(speicher: Speicher): Antrag[] {
  const antraege = speicher.lesen<unknown>(SAMMLUNG_ANTRAEGE);
  return Array.isArray(antraege) ? (antraege as Antrag[]) : [];
}

/**
 * Vergibt Antragsnummer und Antragstag, prüft gegen das Antrag-Schema v1 und speichert
 * den Antrag mit Status ERFASST. Besteht er die Schema-Prüfung nicht, wird nichts gespeichert.
 */
export function einreichen(
  daten: AntragDaten,
  speicher: Speicher,
  jetzt: Date,
): { gespeichert: true; antrag: Antrag } | { gespeichert: false; grund: string } {
  const antraege = leseAntraege(speicher);
  const kandidat = {
    antragsnummer: naechsteAntragsnummer(antraege.length, jetzt.getFullYear()),
    eingereichtAm: zeitstempel(jetzt),
    status: 'ERFASST',
    ...daten,
  };
  const pruefung = validateAntrag(kandidat);
  if (!pruefung.gueltig) {
    const grund = pruefung.fehler.map((f) => `${f.instancePath || '/'} ${f.message ?? ''}`).join('; ');
    return { gespeichert: false, grund };
  }
  speicher.schreiben(SAMMLUNG_ANTRAEGE, [...antraege, pruefung.antrag]);
  return { gespeichert: true, antrag: pruefung.antrag };
}

// ---------------------------------------------------------------------------------------------
// Darstellung

const optionen = (liste: readonly Auswahl[]): string =>
  liste.map((e) => `<option value="${esc(e.code)}">${esc(e.titel)}</option>`).join('');

function feld(name: Feld, eingabe: string, hilfe?: string, extra = ''): string {
  return `
    <div class="feld" data-feld="${name}">
      <label for="feld-${name}">${esc(FELD_TITEL[name])}</label>
      ${hilfe ? `<p class="feld-hilfe" id="hilfe-${name}">${esc(hilfe)}</p>` : ''}
      ${eingabe}
      <p class="feld-fehler" id="fehler-${name}" hidden></p>
      ${extra}
    </div>`;
}

const describedby = (name: Feld, hilfe: boolean): string => (hilfe ? ` aria-describedby="hilfe-${name}"` : '');

// Nur ganze Zahlen (Ziffern); daher inputmode="numeric" für alle Zahlenfelder.
function zahlfeld(name: Textfeld, einheit: string, hilfe: string, extra = '', klasse = ''): string {
  return feld(
    name,
    `<div class="mit-einheit ${klasse}">
       <input id="feld-${name}" name="${name}" type="text" inputmode="numeric" autocomplete="off"
              class="eingabe-zahl" required${describedby(name, true)} />
       <span class="einheit" aria-hidden="true">${esc(einheit)}</span>
     </div>`,
    hilfe,
    extra,
  );
}

function textfeld(name: 'vorname' | 'nachname', autocomplete: string): string {
  return feld(
    name,
    `<input id="feld-${name}" name="${name}" type="text" autocomplete="${autocomplete}" maxlength="100" required />`,
  );
}

function auswahlfeld(name: 'beschaeftigungsart' | 'verwendungszweck', liste: readonly Auswahl[]): string {
  return feld(
    name,
    `<select id="feld-${name}" name="${name}" required>
       <option value="" selected>Bitte wählen</option>
       ${optionen(liste)}
     </select>`,
  );
}

function laenderfeld(): string {
  const deutschland = LAENDER.find((l) => l.code === 'DE');
  return feld(
    'wohnsitzland',
    `<select id="feld-wohnsitzland" name="wohnsitzland" autocomplete="country" required>
       <optgroup label="Häufig gewählt">
         <option value="DE" selected>${esc(deutschland?.titel ?? 'Deutschland')}</option>
       </optgroup>
       <optgroup label="Alle Länder">${optionen(LAENDER)}</optgroup>
     </select>`,
  );
}

function schnellwahl(): string {
  const knoepfe = LAUFZEIT_SCHNELLWAHL.map(
    (m) => `<button type="button" class="schnellwahl-knopf" data-monate="${m}" aria-pressed="false">${m}</button>`,
  ).join('');
  return `
    <div class="schnellwahl" role="group" aria-labelledby="schnellwahl-titel">
      <span class="schnellwahl-titel" id="schnellwahl-titel">Schnellwahl in Monaten</span>
      <div class="schnellwahl-knoepfe">${knoepfe}</div>
    </div>`;
}

function formularHtml(): string {
  return `
    <h1>Ihr Kreditantrag</h1>
    <p class="demo-hinweis demo-kasten">${DEMO_KASTEN_TEXT}</p>
    <p class="einleitung">Alle Angaben sind Pflicht, nur die Auskunftei-Einwilligung ist freiwillig. Beträge bitte als Monatsbeträge in Euro.</p>
    ${beispielHtml()}
    <form class="antrag" novalidate>
      <section class="abschnitt abschnitt--wunsch" aria-labelledby="abschnitt-wunsch">
        <h2 id="abschnitt-wunsch">Ihr Kreditwunsch</h2>
        ${zahlfeld('kreditbetrag', '€', '1.000 bis 50.000 €', '', 'mit-einheit--gross')}
        <div class="felder">
          ${zahlfeld('laufzeitMonate', 'Monate', '12 bis 84 Monate', schnellwahl())}
          ${auswahlfeld('verwendungszweck', VERWENDUNGSZWECKE)}
        </div>
      </section>

      <section class="abschnitt" aria-labelledby="abschnitt-person">
        <h2 id="abschnitt-person">Zu Ihrer Person</h2>
        <div class="felder">
          ${textfeld('vorname', 'given-name')}
          ${textfeld('nachname', 'family-name')}
          ${feld('geburtsdatum', '<input id="feld-geburtsdatum" name="geburtsdatum" type="date" autocomplete="bday" required />')}
          ${laenderfeld()}
          ${auswahlfeld('beschaeftigungsart', BESCHAEFTIGUNGSARTEN)}
        </div>
      </section>

      <section class="abschnitt" aria-labelledby="abschnitt-haushalt">
        <h2 id="abschnitt-haushalt">Ihr Haushalt</h2>
        <div class="felder">
          ${zahlfeld('nettoeinkommen', '€', 'Monatlich, nach Steuern und Abgaben')}
          ${zahlfeld('wohnkosten', '€', 'Miete oder Rate inklusive Nebenkosten, monatlich')}
          ${zahlfeld('sonstigeAusgaben', '€', 'Zum Beispiel Versicherungen oder Unterhalt, monatlich')}
          ${zahlfeld('kreditraten', '€', 'Summe der Raten bestehender Kredite, monatlich; 0, wenn keine')}
          ${zahlfeld('personenImHaushalt', 'Personen', 'Einschließlich Ihnen, 1 bis 20')}
        </div>
      </section>

      <section class="abschnitt" aria-labelledby="abschnitt-einwilligungen">
        <h2 id="abschnitt-einwilligungen">Einwilligungen</h2>
        <div class="feld feld--einwilligung" data-feld="datenverarbeitung">
          <label>
            <input id="feld-datenverarbeitung" name="datenverarbeitung" type="checkbox" required />
            <span>Ich stimme zu, dass die Bank meine Angaben zur Bearbeitung dieses Kreditantrags verarbeitet. (Pflicht)</span>
          </label>
          <p class="feld-fehler" id="fehler-datenverarbeitung" hidden></p>
        </div>
        <div class="feld feld--einwilligung" data-feld="auskunftei">
          <label>
            <input id="feld-auskunftei" name="auskunftei" type="checkbox" />
            <span>Ich willige ein, dass die Bank eine Auskunft bei einer Auskunftei einholt. (freiwillig)</span>
          </label>
          <div aria-live="polite">
            <p class="hinweis" id="hinweis-auskunftei">${esc(HINWEIS_AUSKUNFTEI)}</p>
          </div>
        </div>
      </section>

      <p class="formular-fehler" role="alert" hidden></p>
      <div class="absenden">
        <button type="submit">Antrag einreichen</button>
      </div>
    </form>`;
}

/** Die Mitteilung zum gerade eingereichten Antrag (E03-REQ-01); die Antragsnummer steht darin. */
function bestaetigungHtml(antrag: Antrag, speicher: Speicher): string {
  return `
    <div class="bestaetigung">
      ${mitteilungHtml(erstelleMitteilung(antrag, leseVerlauf(speicher)))}
      ${erklaerungHtml(antrag.antragsnummer, speicher)}
      <p>Bitte notieren Sie Ihre Antragsnummer.</p>
      <button type="button" class="knopf-zweit" data-neuer-antrag>Weiteren Antrag stellen</button>
    </div>`;
}

// ---------------------------------------------------------------------------------------------
// Verhalten

type Eingabe = HTMLInputElement | HTMLSelectElement;

/** Rendert das Antragsformular in `ziel` und verdrahtet Prüfung, Speichern und Bestätigung. */
export function zeigeAntragsformular(ziel: HTMLElement, speicher: Speicher, opt: FormularOptionen = {}): void {
  const jetzt = opt.jetzt ?? (() => new Date());
  ziel.innerHTML = formularHtml();

  const form = ziel.querySelector<HTMLFormElement>('form.antrag');
  if (!form) throw new Error('Antragsformular nicht gerendert');
  const eingabe = (name: Feld): Eingabe => {
    const el = form.querySelector<Eingabe>(`[name="${name}"]`);
    if (!el) throw new Error(`Feld ${name} fehlt`);
    return el;
  };
  const laufzeit = eingabe('laufzeitMonate') as HTMLInputElement;
  const auskunftei = eingabe('auskunftei') as HTMLInputElement;
  const auskunfteiHinweis = form.querySelector<HTMLElement>('#hinweis-auskunftei');
  const formularFehler = form.querySelector<HTMLElement>('.formular-fehler');

  // Zahlenfelder filtern und formatieren die Eingabe; registriert vor den Formular-Listenern,
  // damit die Prüfung den formatierten Wert sieht.
  for (const name of BETRAGSFELDER) verdrahteZahlenfeld(eingabe(name) as HTMLInputElement, { tausender: true });
  for (const name of ANZAHLFELDER) verdrahteZahlenfeld(eingabe(name) as HTMLInputElement, { tausender: false });

  const leseWerte = (): Formularwerte => {
    const werte = leereWerte();
    for (const name of Object.keys(werte) as Feld[]) {
      const el = eingabe(name);
      if (name === 'datenverarbeitung' || name === 'auskunftei') werte[name] = (el as HTMLInputElement).checked;
      else werte[name] = el.value;
    }
    return werte;
  };

  const setzeFehler = (name: Feld, text: string | undefined): void => {
    const el = eingabe(name);
    const fehler = form.querySelector<HTMLElement>(`#fehler-${name}`);
    if (!fehler) return;
    const ids = (el.getAttribute('aria-describedby') ?? '').split(' ').filter((id) => id && id !== fehler.id);
    if (text) {
      fehler.textContent = text;
      fehler.hidden = false;
      el.setAttribute('aria-invalid', 'true');
      ids.push(fehler.id);
    } else {
      fehler.textContent = '';
      fehler.hidden = true;
      el.removeAttribute('aria-invalid');
    }
    if (ids.length > 0) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const aktualisiereAuskunftei = (): void => {
    if (auskunfteiHinweis) auskunfteiHinweis.hidden = auskunftei.checked;
    // Der Verweis gilt auch für versteckte Elemente; nur ohne Haken auf den Hinweis zeigen.
    if (auskunftei.checked) auskunftei.removeAttribute('aria-describedby');
    else auskunftei.setAttribute('aria-describedby', 'hinweis-auskunftei');
  };

  const aktualisiereSchnellwahl = (): void => {
    for (const knopf of form.querySelectorAll<HTMLButtonElement>('.schnellwahl-knopf')) {
      knopf.setAttribute('aria-pressed', String(knopf.dataset.monate === laufzeit.value.trim()));
    }
  };

  // Nach einem Fehlversuch prüft jedes markierte Feld bei jeder Änderung neu.
  const pruefeMarkiertesFeld = (ereignis: Event): void => {
    const el = ereignis.target as Eingabe | null;
    const name = el?.getAttribute('name') as Feld | null;
    if (!el || !name || el.getAttribute('aria-invalid') !== 'true') return;
    const ergebnis = pruefeEingaben(leseWerte());
    setzeFehler(name, 'fehler' in ergebnis ? ergebnis.fehler[name] : undefined);
  };

  form.addEventListener('input', pruefeMarkiertesFeld);
  form.addEventListener('change', (ereignis) => {
    pruefeMarkiertesFeld(ereignis);
    if (ereignis.target === auskunftei) aktualisiereAuskunftei();
  });
  laufzeit.addEventListener('input', aktualisiereSchnellwahl);

  form.querySelector('.schnellwahl')?.addEventListener('click', (ereignis) => {
    const knopf = (ereignis.target as HTMLElement | null)?.closest<HTMLButtonElement>('.schnellwahl-knopf');
    if (!knopf?.dataset.monate) return;
    laufzeit.value = knopf.dataset.monate;
    laufzeit.dispatchEvent(new (ziel.ownerDocument.defaultView?.Event ?? Event)('input', { bubbles: true }));
  });

  form.addEventListener('submit', (ereignis) => {
    ereignis.preventDefault();
    if (formularFehler) formularFehler.hidden = true;
    const ergebnis = pruefeEingaben(leseWerte());
    const fehler: Partial<Record<Feld, string>> = 'fehler' in ergebnis ? ergebnis.fehler : {};
    for (const name of Object.keys(FELD_TITEL) as Feld[]) {
      if (name !== 'auskunftei') setzeFehler(name, fehler[name]);
    }
    if ('fehler' in ergebnis) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const gespeichert = einreichen(ergebnis.daten, speicher, jetzt());
    if (!gespeichert.gespeichert) {
      console.error('Antrag verletzt das Antrag-Schema v1:', gespeichert.grund);
      if (formularFehler) {
        formularFehler.textContent = 'Der Antrag konnte nicht gespeichert werden. Bitte prüfen Sie Ihre Angaben.';
        formularFehler.hidden = false;
      }
      return;
    }
    const { antragsnummer } = gespeichert.antrag;
    try {
      opt.nachEinreichen?.(antragsnummer);
    } catch (ursache) {
      console.error(`Prüfung des Antrags ${antragsnummer} fehlgeschlagen:`, ursache);
    }
    // Neu gelesen: Der Rückruf kann den Status geändert haben.
    const aktuell = leseAntraege(speicher).find((a) => a?.antragsnummer === antragsnummer);
    zeigeBestaetigung(ziel, speicher, opt, aktuell ?? gespeichert.antrag);
  });

  aktualisiereAuskunftei();
  aktualisiereSchnellwahl();
}

function zeigeBestaetigung(ziel: HTMLElement, speicher: Speicher, opt: FormularOptionen, antrag: Antrag): void {
  ziel.innerHTML = bestaetigungHtml(antrag, speicher);
  zeigeAnfang(ziel.querySelector<HTMLElement>('h1'));
  ziel.querySelector('[data-neuer-antrag]')?.addEventListener('click', () => {
    zeigeAntragsformular(ziel, speicher, opt);
    ziel.querySelector<HTMLElement>('h1')?.setAttribute('tabindex', '-1');
    ziel.querySelector<HTMLElement>('h1')?.focus();
  });
}
