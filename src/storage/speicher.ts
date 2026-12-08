// Speicher-Schnittstelle (E01-REQ-13). Einziger Code in MyCredit, der localStorage kennt.
//
// Ablage: Unter `mycredit.schemaVersion` steht die Schema-Version, jede Sammlung unter
// `mycredit.<name>` (z. B. `mycredit.antraege`). Fehlt die Version oder weicht sie ab,
// werden beim Erzeugen alle `mycredit.*`-Schlüssel gelöscht und die aktuelle Version gesetzt.
import { SCHEMA_VERSION } from '../schema/version';

export const PRAEFIX = 'mycredit.';
export const VERSION_SCHLUESSEL = `${PRAEFIX}schemaVersion`;

export interface Speicher {
  /** Liest die Sammlung `name`. Fehlt sie oder ist sie kein gültiges JSON, ist das Ergebnis `undefined`. */
  lesen<T>(name: string): T | undefined;
  /** Schreibt die Sammlung `name` als JSON. */
  schreiben<T>(name: string, wert: T): void;
  /** Löscht alle MyCredit-Daten und setzt die aktuelle Schema-Version neu. */
  loeschenAlles(): void;
  /** Schema-Version, mit der dieser Speicher arbeitet. */
  readonly schemaVersion: number;
}

function pruefeName(name: string): void {
  if (name.length === 0 || name === 'schemaVersion') {
    throw new Error(`Ungültiger Sammlungsname: "${name}"`);
  }
}

function mycreditSchluessel(backend: Storage): string[] {
  const schluessel: string[] = [];
  for (let i = 0; i < backend.length; i++) {
    const s = backend.key(i);
    if (s !== null && s.startsWith(PRAEFIX)) schluessel.push(s);
  }
  return schluessel;
}

/**
 * Erzeugt die Speicher-Schnittstelle über einem beliebigen `Storage`
 * (im Browser localStorage, in Tests ein In-Memory-Storage).
 */
export function createSpeicher(backend: Storage, schemaVersion: number = SCHEMA_VERSION): Speicher {
  const loeschenAlles = (): void => {
    for (const s of mycreditSchluessel(backend)) backend.removeItem(s);
    backend.setItem(VERSION_SCHLUESSEL, String(schemaVersion));
  };

  if (backend.getItem(VERSION_SCHLUESSEL) !== String(schemaVersion)) {
    loeschenAlles();
  }

  return {
    schemaVersion,
    lesen<T>(name: string): T | undefined {
      pruefeName(name);
      const roh = backend.getItem(PRAEFIX + name);
      if (roh === null) return undefined;
      try {
        return JSON.parse(roh) as T;
      } catch {
        backend.removeItem(PRAEFIX + name);
        return undefined;
      }
    },
    schreiben<T>(name: string, wert: T): void {
      pruefeName(name);
      backend.setItem(PRAEFIX + name, JSON.stringify(wert));
    },
    loeschenAlles,
  };
}

/** Flüchtiger Storage im Arbeitsspeicher, z. B. für Tests oder wenn localStorage gesperrt ist. */
export class MemoryStorage implements Storage {
  private readonly daten = new Map<string, string>();

  get length(): number {
    return this.daten.size;
  }

  clear(): void {
    this.daten.clear();
  }

  getItem(key: string): string | null {
    return this.daten.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.daten.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.daten.delete(key);
  }

  setItem(key: string, value: string): void {
    this.daten.set(key, String(value));
  }

  [name: string]: unknown;
}

/**
 * Speicher für die App im Browser. Ist localStorage nicht verfügbar (z. B. gesperrt),
 * arbeitet die App mit einem flüchtigen Speicher weiter.
 */
export function createBrowserSpeicher(): Speicher {
  let backend: Storage;
  try {
    backend = globalThis.localStorage;
    const probe = `${PRAEFIX}__probe`;
    backend.setItem(probe, '1');
    backend.removeItem(probe);
  } catch {
    backend = new MemoryStorage();
  }
  return createSpeicher(backend);
}
