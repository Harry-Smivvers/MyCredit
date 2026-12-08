// Zahlenfelder des Antragsformulars (E01-REQ-08, -09): nur ganze Zahlen als Ziffern,
// Beträge mit Tausenderpunkt (Autor-Entscheidung 2026-12-07).
// Gefiltert wird bei der Eingabe des Nutzers (`beforeinput`), nicht beim Lesen: Ein per Skript
// gesetztes „-1“ behält sein Minus, damit die Sicherung „Der Betrag darf nicht negativ sein“
// in pruefeEingaben erreichbar bleibt.

export interface Zahlenfeld {
  /** Tausenderpunkte setzen (Beträge); ohne nur Ziffern (Laufzeit, Personen). */
  tausender: boolean;
}

/** Punkt oder Komma mit 1–2 Ziffern am Ende (ggf. gefolgt von „ €“ o. Ä.) gilt als Cent-Teil. */
const CENT_TEIL = /[.,]\d{1,2}[^\d.,]*$/;

/**
 * Bereinigt eingefügten Text zu einer Ziffernfolge (Autor-Entscheidung, korrigiert 2026-12-07):
 * Ein Cent-Teil am Ende fällt weg; alle anderen Punkte und Kommas gelten als Tausendertrenner,
 * Nicht-Ziffern fallen weg. „3.200,50“, „3200.50“ → „3200“; „1,250.00“, „1 250 €“ → „1250“; „12,5“ → „12“.
 */
export function bereinigeZiffern(roh: string): string {
  return roh.replace(CENT_TEIL, '').replace(/\D/g, '');
}

/** Entfernt führende Nullen; eine einzelne 0 bleibt: „0010“ → „10“, „000“ → „0“. */
export function ohneFuehrendeNullen(ziffern: string): string {
  return ziffern.replace(/^0+(?=\d)/, '');
}

/** Setzt Tausenderpunkte in eine Ziffernfolge: „3200“ → „3.200“. */
export function setzeTausenderpunkte(ziffern: string): string {
  return ziffern.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Bereinigt eingefügten Text zu einem ganzen Betrag mit Tausenderpunkten: „3.200,50“ → „3.200“. */
export function formatiereBetrag(roh: string): string {
  return setzeTausenderpunkte(ohneFuehrendeNullen(bereinigeZiffern(roh)));
}

/**
 * Formatiert den Feldinhalt und berechnet die neue Cursorposition.
 * Entfernt Nicht-Ziffern und führende Nullen und setzt ggf. Tausenderpunkte; schneidet nicht am
 * Komma ab (Tastaturen ohne abbrechbares `beforeinput` verlieren so keine Ziffern). Ein führendes
 * Minus bleibt erhalten (Sicherung, siehe oben). Der Cursor steht danach hinter derselben Anzahl
 * Ziffern wie vorher.
 */
export function formatiereFeld(
  wert: string,
  cursor: number,
  opt: Zahlenfeld,
): { wert: string; cursor: number } {
  const minus = /^\s*[-−]/.test(wert) ? '-' : '';
  const alleZiffern = wert.replace(/\D/g, '');
  const ziffern = ohneFuehrendeNullen(alleZiffern);
  const entfernteNullen = alleZiffern.length - ziffern.length;
  const formatiert = minus + (opt.tausender ? setzeTausenderpunkte(ziffern) : ziffern);

  const zifferVorCursor = Math.max(
    0,
    wert.slice(0, Math.min(cursor, wert.length)).replace(/\D/g, '').length - entfernteNullen,
  );
  let neu = minus.length;
  for (let gezaehlt = 0; gezaehlt < zifferVorCursor && neu < formatiert.length; neu++) {
    if (/\d/.test(formatiert[neu] ?? '')) gezaehlt++;
  }
  return { wert: formatiert, cursor: neu };
}

const NUR_ZIFFERN = /^\d*$/;

/**
 * Verdrahtet ein Zahlenfeld: `beforeinput` blockiert unzulässige Zeichen und bereinigt Eingefügtes,
 * `input` formatiert und setzt den Cursor. Entf, Rücktaste, Pfeiltasten und Tab bleiben normal;
 * nur ein Tausenderpunkt wird beim Löschen übersprungen, damit die Taste sichtbar wirkt.
 */
export function verdrahteZahlenfeld(el: HTMLInputElement, opt: Zahlenfeld): void {
  const fenster = el.ownerDocument.defaultView;
  const InputEvt = (fenster?.Event ?? Event) as typeof Event;

  /** Formatiert den Feldinhalt; meldet, ob sich der Wert geändert hat. */
  const formatiere = (): boolean => {
    const vorher = el.value;
    const cursor = el.selectionStart ?? vorher.length;
    const { wert, cursor: neu } = formatiereFeld(vorher, cursor, opt);
    if (wert === vorher) return false;
    el.value = wert;
    el.setSelectionRange(neu, neu);
    return true;
  };

  /** Ersetzt die Auswahl durch `text` und meldet die Änderung wie eine echte Eingabe. */
  const ersetzeAuswahl = (text: string, start: number, ende: number, cursor = start + text.length): void => {
    el.setRangeText(text, start, ende);
    el.setSelectionRange(cursor, cursor);
    el.dispatchEvent(new InputEvt('input', { bubbles: true }));
  };

  el.addEventListener('beforeinput', (ereignis: InputEvent) => {
    const art = ereignis.inputType;
    const start = el.selectionStart ?? el.value.length;
    const ende = el.selectionEnd ?? start;

    if (art === 'insertText' || art === 'insertCompositionText') {
      if (ereignis.data !== null && !NUR_ZIFFERN.test(ereignis.data)) ereignis.preventDefault();
      return;
    }

    if (art === 'insertFromPaste' || art === 'insertFromDrop' || art === 'insertReplacementText') {
      const roh = ereignis.dataTransfer?.getData('text/plain') || ereignis.data || '';
      const bereinigt = bereinigeZiffern(roh);
      if (bereinigt === roh) return;
      ereignis.preventDefault();
      // Einfügen ohne Ziffern ändert nichts, auch keine markierte Auswahl.
      if (bereinigt === '') return;
      ersetzeAuswahl(bereinigt, start, ende);
      return;
    }

    // Rücktaste direkt hinter bzw. Entf direkt vor einem Tausenderpunkt: die Ziffer daneben löschen.
    if (opt.tausender && start === ende) {
      if (art === 'deleteContentBackward' && start >= 2 && el.value[start - 1] === '.') {
        ereignis.preventDefault();
        ersetzeAuswahl('', start - 2, start - 1);
      } else if (art === 'deleteContentForward' && el.value[start] === '.' && start + 1 < el.value.length) {
        ereignis.preventDefault();
        ersetzeAuswahl('', start + 1, start + 2, start);
      }
    }
  });

  // Während einer IME-Komposition nicht eingreifen; danach einmal formatieren.
  el.addEventListener('input', (ereignis) => {
    if (!(ereignis as InputEvent).isComposing) formatiere();
  });
  // Nach der Komposition formatieren und, falls sich der Wert geändert hat, `input` melden, damit
  // Feldprüfung und Schnellwahl den formatierten Wert sehen. Keine Schleife: Der input-Handler
  // findet den Wert bereits formatiert vor und ändert nichts mehr.
  el.addEventListener('compositionend', () => {
    if (formatiere()) el.dispatchEvent(new InputEvt('input', { bubbles: true }));
  });
}
