// Demo-Bedienfeld „Demo: Regelwerk“ (E02-REQ-02, -29, -31; A-55): aktive Version und aufklappbares
// Formular der änderbaren Werte; jedes Speichern mit Änderung legt eine neue Version an. Steht im
// Seitenfuß. Kein Zugriff auf globale DOM-Objekte; alles läuft über `ziel`.
import { esc } from '../html';
import {
  WERTFELDER,
  aktivesRegelwerk,
  legeVersionAn,
  pruefeWerte,
  werteVon,
  type Regelwerte,
  type Wertfeld,
} from '../regelwerk/versionen';
import type { Speicher } from '../storage/speicher';

/** Ziffern, wahlweise mit Tausenderpunkten, dann wahlweise Dezimalkomma mit höchstens zwei Stellen (A-56). */
const DEUTSCHE_ZAHL = /^(\d+|[1-9]\d{0,2}(\.\d{3})+)(,\d{1,2})?$/;

/** „9,9“ → 9.9, „1.200“ → 1200; alles andere (leer, Text, negativ, „9.9“) ist keine Zahl. */
function liesZahl(text: string): number | undefined {
  const roh = text.trim();
  return DEUTSCHE_ZAHL.test(roh) ? Number(roh.replaceAll('.', '').replace(',', '.')) : undefined;
}

const schreibeZahl = (wert: number): string => String(wert).replace('.', ',');

function feld({ name, titel, nachkommastellen }: Wertfeld): string {
  const id = `regelwerk-${name}`;
  return `
    <div class="feld">
      <label for="${id}">${esc(titel)}</label>
      <input id="${id}" name="${name}" type="text" inputmode="${nachkommastellen ? 'decimal' : 'numeric'}" autocomplete="off" />
      <p class="feld-fehler" id="${id}-fehler" hidden></p>
    </div>`;
}

/** Rendert das Bedienfeld mit dem aktiven Regelwerk in `ziel` und legt beim Speichern Versionen an. */
export function zeigeRegelwerkFeld(ziel: HTMLElement, speicher: Speicher): void {
  ziel.innerHTML = `
    <section class="regelwerk" aria-labelledby="regelwerk-titel">
      <h2 id="regelwerk-titel">Demo: Regelwerk</h2>
      <p>Nur für die Vorführung: Nach diesen Werten entscheidet die nächste Prüfung. Frühere Entscheidungen bleiben, wie sie sind.</p>
      <p>Aktives Regelwerk: <strong data-regelwerk-version></strong></p>
      <details>
        <summary>Werte ändern</summary>
        <form novalidate>
          <div class="regelwerk-felder">${WERTFELDER.map(feld).join('')}</div>
          <button type="submit">Als neue Version speichern</button>
        </form>
      </details>
      <p class="regelwerk-meldung" role="status"></p>
    </section>`;

  const version = ziel.querySelector<HTMLElement>('[data-regelwerk-version]');
  const formular = ziel.querySelector<HTMLFormElement>('form');
  const meldung = ziel.querySelector<HTMLElement>('.regelwerk-meldung');
  if (!version || !formular || !meldung) throw new Error('Bedienfeld des Regelwerks nicht gerendert');

  const felder = WERTFELDER.map(({ name }) => {
    const eingabe = ziel.querySelector<HTMLInputElement>(`#regelwerk-${name}`);
    const fehler = ziel.querySelector<HTMLElement>(`#regelwerk-${name}-fehler`);
    if (!eingabe || !fehler) throw new Error(`Feld ${name} des Regelwerks nicht gerendert`);
    return { name, eingabe, fehler };
  });

  const setzeFehler = ({ eingabe, fehler }: (typeof felder)[number], text: string): void => {
    fehler.textContent = text;
    fehler.hidden = text === '';
    if (text) {
      eingabe.setAttribute('aria-invalid', 'true');
      eingabe.setAttribute('aria-describedby', fehler.id);
    } else {
      eingabe.removeAttribute('aria-invalid');
      eingabe.removeAttribute('aria-describedby');
    }
  };

  /** Zeigt Version und Werte des aktiven Regelwerks. */
  const zeigeAktives = (): void => {
    const regelwerk = aktivesRegelwerk(speicher);
    const werte = werteVon(regelwerk);
    version.textContent = `Version ${regelwerk.version}`;
    for (const f of felder) {
      f.eingabe.value = schreibeZahl(werte[f.name]);
      setzeFehler(f, '');
    }
  };

  formular.addEventListener('submit', (ereignis) => {
    ereignis.preventDefault();
    const eingaben = Object.fromEntries(
      felder.map(({ name, eingabe }) => [name, liesZahl(eingabe.value)]),
    ) as Partial<Regelwerte>;
    const beanstandungen = pruefeWerte(eingaben);
    for (const f of felder) setzeFehler(f, beanstandungen[f.name] ?? '');

    // Bei Fehlern bleiben die Eingaben stehen, und nichts wird gespeichert.
    const erstes = felder.find((f) => beanstandungen[f.name]);
    if (erstes) {
      meldung.textContent = `Nicht gespeichert. Es gilt weiter Version ${aktivesRegelwerk(speicher).version}. Bitte die markierten Felder prüfen.`;
      erstes.eingabe.focus();
      return;
    }

    const neu = legeVersionAn(speicher, eingaben as Regelwerte);
    zeigeAktives();
    meldung.textContent = neu
      ? `Version ${neu.version} gespeichert. Sie gilt ab der nächsten Prüfung.`
      : `Keine Änderung. Es gilt weiter Version ${aktivesRegelwerk(speicher).version}.`;
  });

  zeigeAktives();
}
