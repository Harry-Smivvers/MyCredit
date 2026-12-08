// @vitest-environment happy-dom
// Zahlenfelder des Antragsformulars (E01-REQ-08, -09): Matrix aus
// docs/initiative-mycredit-v1/plan-e01-s2-nachbesserung-formular.md, auf Funktionsebene und im Formular.
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryStorage, createSpeicher } from '../src/storage/speicher';
import { ANZAHLFELDER, BETRAGSFELDER, zeigeAntragsformular } from '../src/antrag/formular';
import { leseZahl } from '../src/antrag/pruefe-eingaben';
import { bereinigeZiffern, formatiereBetrag, formatiereFeld } from '../src/antrag/zahleneingabe';

describe('formatiereBetrag', () => {
  it.each([
    ['', ''],
    ['3', '3'],
    ['320', '320'],
    ['3200', '3.200'],
    ['50001', '50.001'],
    ['1234567', '1.234.567'],
    ['3.200,50', '3.200'],
    ['3200.50', '3.200'],
    ['1,250.00', '1.250'],
    ['1.250', '1.250'],
    ['1 250 €', '1.250'],
    ['12,5', '12'],
    ['3.200,50 €', '3.200'],
    ['0001000', '1.000'],
    ['0', '0'],
    ['-1', '1'],
    ['abc', ''],
  ])('„%s“ → „%s“', (roh, erwartet) => {
    expect(formatiereBetrag(roh)).toBe(erwartet);
  });

  it('bereinigeZiffern: Cent-Teil am Ende fällt weg, andere Punkte und Kommas sind Tausendertrenner', () => {
    expect(bereinigeZiffern('3.200,50')).toBe('3200');
    expect(bereinigeZiffern('3200.50')).toBe('3200');
    expect(bereinigeZiffern('1,250.00')).toBe('1250');
    expect(bereinigeZiffern('1,250')).toBe('1250');
    expect(bereinigeZiffern('12,5')).toBe('12');
    expect(bereinigeZiffern(',5')).toBe('');
    expect(bereinigeZiffern('abc')).toBe('');
  });

  it('das Ergebnis liest pruefeEingaben als ganze Zahl', () => {
    expect(leseZahl(formatiereBetrag('3200'))).toBe(3200);
    expect(leseZahl(formatiereBetrag('1234567'))).toBe(1234567);
  });
});

describe('formatiereFeld (Cursor)', () => {
  const betrag = { tausender: true };

  it('Cursor bleibt hinter derselben Ziffer', () => {
    // „3200|“ → „3.200|“
    expect(formatiereFeld('3200', 4, betrag)).toEqual({ wert: '3.200', cursor: 5 });
    // „32|00“ → „3.2|00“
    expect(formatiereFeld('3200', 2, betrag)).toEqual({ wert: '3.200', cursor: 3 });
    // Rücktaste am Ende von „3.200“: „3.20|“ → „320|“
    expect(formatiereFeld('3.20', 4, betrag)).toEqual({ wert: '320', cursor: 3 });
    // Cursor am Anfang bleibt am Anfang
    expect(formatiereFeld('3200', 0, betrag)).toEqual({ wert: '3.200', cursor: 0 });
  });

  it('behält ein führendes Minus (Sicherung für per Skript gesetzte Werte)', () => {
    expect(formatiereFeld('-1', 2, betrag)).toEqual({ wert: '-1', cursor: 2 });
    expect(formatiereFeld('-3200', 5, betrag)).toEqual({ wert: '-3.200', cursor: 6 });
  });

  it('schneidet nicht am Komma ab (Tastaturen ohne abbrechbares beforeinput)', () => {
    // „3|200“ + „,“ → „3,|200“ → „3|.200“ (hinter derselben Ziffer)
    expect(formatiereFeld('3,200', 2, betrag)).toEqual({ wert: '3.200', cursor: 1 });
  });

  it('entfernt führende Nullen, eine einzelne 0 bleibt', () => {
    // „0|“ + „1000“ → „01000|“ → „1.000|“
    expect(formatiereFeld('01000', 5, betrag)).toEqual({ wert: '1.000', cursor: 5 });
    expect(formatiereFeld('0.001.000', 9, betrag)).toEqual({ wert: '1.000', cursor: 5 });
    // Cursor zwischen führenden Nullen landet vor der ersten verbleibenden Ziffer
    expect(formatiereFeld('005', 1, betrag)).toEqual({ wert: '5', cursor: 0 });
    expect(formatiereFeld('000', 3, betrag)).toEqual({ wert: '0', cursor: 1 });
    expect(formatiereFeld('0', 1, betrag)).toEqual({ wert: '0', cursor: 1 });
  });

  it('ohne Tausenderpunkt: nur Ziffern', () => {
    expect(formatiereFeld('1234', 4, { tausender: false })).toEqual({ wert: '1234', cursor: 4 });
    expect(formatiereFeld('8a5', 3, { tausender: false })).toEqual({ wert: '85', cursor: 2 });
  });
});

// ---------------------------------------------------------------------------------------------
// Im Formular: Nutzereingaben wie im Browser nachgestellt (beforeinput → Standardaktion → input).

let ziel: HTMLElement;
let speicher: ReturnType<typeof createSpeicher>;

beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  ziel = document.querySelector<HTMLElement>('#app')!;
  speicher = createSpeicher(new MemoryStorage());
  zeigeAntragsformular(ziel, speicher);
});

const feld = (name: string): HTMLInputElement => ziel.querySelector<HTMLInputElement>(`[name="${name}"]`)!;

/** Ersetzt [start, ende) durch `text` und setzt den Cursor (happy-dom setzt ihn bei setRangeText ans Ende). */
function ersetze(el: HTMLInputElement, text: string, start: number, ende: number, cursor = start + text.length): void {
  el.setRangeText(text, start, ende);
  el.setSelectionRange(cursor, cursor);
}

/** Löst `beforeinput` aus; ohne preventDefault führt `standard` die Browser-Aktion aus, dann `input`. */
function eingabe(el: HTMLInputElement, inputType: string, data: string | null, standard: () => void): void {
  const vorher = new InputEvent('beforeinput', { inputType, data, bubbles: true, cancelable: true });
  if (!el.dispatchEvent(vorher)) return;
  standard();
  el.dispatchEvent(new InputEvent('input', { inputType, data, bubbles: true }));
}

function tippe(el: HTMLInputElement, text: string): void {
  el.focus();
  for (const zeichen of text) {
    eingabe(el, 'insertText', zeichen, () => {
      ersetze(el, zeichen, el.selectionStart ?? 0, el.selectionEnd ?? 0);
    });
  }
}

function fuegeEin(el: HTMLInputElement, text: string): void {
  el.focus();
  eingabe(el, 'insertFromPaste', text, () => {
    ersetze(el, text, el.selectionStart ?? 0, el.selectionEnd ?? 0);
  });
}

function ruecktaste(el: HTMLInputElement): void {
  eingabe(el, 'deleteContentBackward', null, () => {
    const s = el.selectionStart ?? 0;
    const e = el.selectionEnd ?? s;
    if (s === e && s > 0) ersetze(el, '', s - 1, s);
    else if (s !== e) ersetze(el, '', s, e);
  });
}

function entf(el: HTMLInputElement): void {
  eingabe(el, 'deleteContentForward', null, () => {
    const s = el.selectionStart ?? 0;
    ersetze(el, '', s, s + 1);
  });
}

describe('Zahlenfelder im Formular', () => {
  it('alle Zahlenfelder öffnen die Zifferntastatur', () => {
    for (const name of [...BETRAGSFELDER, ...ANZAHLFELDER]) {
      expect(feld(name).getAttribute('inputmode'), name).toBe('numeric');
    }
  });

  it.each(BETRAGSFELDER)('Tippen „3200“ in %s zeigt „3.200“, Cursor am Ende', (name) => {
    const el = feld(name);
    tippe(el, '3200');
    expect(el.value).toBe('3.200');
    expect(el.selectionStart).toBe(5);
  });

  it('Nettoeinkommen „3.200“ wird als 3200 gespeichert', () => {
    const werte: Record<string, string> = {
      kreditbetrag: '10000',
      laufzeitMonate: '36',
      vorname: 'Erika',
      nachname: 'Beispiel',
      geburtsdatum: '1985-04-12',
      nettoeinkommen: '3200',
      wohnkosten: '950',
      sonstigeAusgaben: '250',
      kreditraten: '0',
      personenImHaushalt: '2',
    };
    for (const [name, text] of Object.entries(werte)) {
      if (feld(name).type === 'date') feld(name).value = text;
      else tippe(feld(name), text);
    }
    expect(feld('nettoeinkommen').value).toBe('3.200');
    expect(feld('kreditbetrag').value).toBe('10.000');
    ziel.querySelector<HTMLSelectElement>('[name="verwendungszweck"]')!.value = 'MODERNISIERUNG';
    ziel.querySelector<HTMLSelectElement>('[name="beschaeftigungsart"]')!.value = 'ANGESTELLT_UNBEFRISTET';
    feld('datenverarbeitung').click();
    ziel.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    const antraege = speicher.lesen<{ haushalt: { nettoeinkommen: number }; kreditwunsch: { kreditbetrag: number } }[]>(
      'antraege',
    );
    expect(antraege?.[0]?.haushalt.nettoeinkommen).toBe(3200);
    expect(antraege?.[0]?.kreditwunsch.kreditbetrag).toBe(10000);
  });

  it.each(['-', ',', 'a', ' ', 'e', '+'])('unzulässige Taste „%s“ erscheint nicht', (zeichen) => {
    const el = feld('nettoeinkommen');
    tippe(el, `12${zeichen}3`);
    expect(el.value).toBe('123');
  });

  it.each([
    ['3.200,50', '3.200'],
    ['3200.50', '3.200'],
    ['1,250.00', '1.250'],
    ['1.250', '1.250'],
    ['1 250 €', '1.250'],
    ['12,5', '12'],
    ['-500', '500'],
  ])('Einfügen „%s“ ergibt „%s“', (text, erwartet) => {
    const el = feld('wohnkosten');
    fuegeEin(el, text);
    expect(el.value).toBe(erwartet);
  });

  it('Einfügen ohne Ziffern ändert nichts, auch keine markierte Auswahl', () => {
    const el = feld('wohnkosten');
    tippe(el, '950');
    el.setSelectionRange(0, 3);
    fuegeEin(el, 'abc');
    expect(el.value).toBe('950');
    expect(el.selectionStart).toBe(0);
    expect(el.selectionEnd).toBe(3);
  });

  it('Einfügen ersetzt eine markierte Auswahl', () => {
    const el = feld('wohnkosten');
    tippe(el, '950');
    el.setSelectionRange(0, 3);
    fuegeEin(el, '1.200,00 €');
    expect(el.value).toBe('1.200');
  });

  it('Rücktaste am Ende von „3.200“ ergibt „320“, Cursor am Ende', () => {
    const el = feld('nettoeinkommen');
    tippe(el, '3200');
    ruecktaste(el);
    expect(el.value).toBe('320');
    expect(el.selectionStart).toBe(3);
  });

  it('Rücktaste direkt hinter dem Punkt löscht die Ziffer davor', () => {
    const el = feld('nettoeinkommen');
    tippe(el, '3200');
    el.setSelectionRange(2, 2); // „3.|200“
    ruecktaste(el);
    expect(el.value).toBe('200');
    expect(el.selectionStart).toBe(0);
  });

  it('Entf direkt vor dem Punkt löscht die Ziffer dahinter', () => {
    const el = feld('nettoeinkommen');
    tippe(el, '3200');
    el.setSelectionRange(1, 1); // „3|.200“
    entf(el);
    expect(el.value).toBe('300');
    expect(el.selectionStart).toBe(1);
  });

  it('Tippen in der Mitte hält den Cursor hinter der getippten Ziffer', () => {
    const el = feld('kreditbetrag');
    tippe(el, '1000');
    el.setSelectionRange(1, 1); // „1|.000“
    tippe(el, '2');
    expect(el.value).toBe('12.000');
    expect(el.selectionStart).toBe(2);
  });

  it('Laufzeit: „85“ ohne Tausenderpunkt, „a“ erscheint nicht, Hinweis Rahmen beim Einreichen', () => {
    const el = feld('laufzeitMonate');
    tippe(el, 'a');
    expect(el.value).toBe('');
    tippe(el, '85');
    expect(el.value).toBe('85');
    ziel.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    expect(ziel.querySelector('#fehler-laufzeitMonate')!.textContent).toMatch(/zwischen 12 und 84/);
  });

  it('Personen im Haushalt: nur Ziffern, kein Tausenderpunkt', () => {
    const el = feld('personenImHaushalt');
    tippe(el, '1.0x00');
    expect(el.value).toBe('1000');
  });

  it('Sicherung: per Skript gesetztes „-1“ bleibt und führt zum Hinweis', () => {
    const el = feld('kreditraten');
    el.value = '-1';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.value).toBe('-1');
    ziel.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    expect(ziel.querySelector('#fehler-kreditraten')!.textContent).toBe('Der Betrag darf nicht negativ sein');
  });

  it('Ende einer IME-Komposition formatiert und meldet genau ein input mit dem formatierten Wert', () => {
    const el = feld('nettoeinkommen');
    el.focus();
    el.value = '3200';
    el.setSelectionRange(4, 4);
    const gesehen: string[] = [];
    ziel.querySelector('form')!.addEventListener('input', () => gesehen.push(el.value));
    el.dispatchEvent(new CompositionEvent('compositionend', { data: '3200', bubbles: true }));
    expect(el.value).toBe('3.200');
    expect(el.selectionStart).toBe(5);
    expect(gesehen).toEqual(['3.200']);
  });

  it('Ende einer Komposition ohne Änderung meldet kein zusätzliches input', () => {
    const el = feld('laufzeitMonate');
    el.value = '60';
    let anzahl = 0;
    ziel.querySelector('form')!.addEventListener('input', () => anzahl++);
    el.dispatchEvent(new CompositionEvent('compositionend', { data: '60', bubbles: true }));
    expect(anzahl).toBe(0);
  });

  it('Schnellwahl füllt die Laufzeit weiterhin', () => {
    ziel.querySelector<HTMLButtonElement>('.schnellwahl-knopf[data-monate="60"]')!.click();
    expect(feld('laufzeitMonate').value).toBe('60');
  });
});
