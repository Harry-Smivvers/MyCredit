import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import beispiel from '../specs/beispiele/antrag-beispiel.json' with { type: 'json' };
import { SCHEMA_VERSION, type Antrag } from '../src/schema/antrag';
import { MemoryStorage, PRAEFIX, VERSION_SCHLUESSEL, createSpeicher } from '../src/storage/speicher';

const beispielAntrag = beispiel as Antrag;

describe('Speicher-Schnittstelle (E01-REQ-13)', () => {
  it('speichert und lädt einen Antrag über eine neu erzeugte Schnittstelle; Schema-Version ist gespeichert', () => {
    const backend = new MemoryStorage();
    createSpeicher(backend).schreiben('antraege', [beispielAntrag]);

    const neu = createSpeicher(backend);

    expect(neu.lesen<Antrag[]>('antraege')).toEqual([beispielAntrag]);
    expect(backend.getItem(VERSION_SCHLUESSEL)).toBe(String(SCHEMA_VERSION));
    expect(neu.schemaVersion).toBe(SCHEMA_VERSION);
  });

  it('setzt die Schema-Version bei leerem Speicher', () => {
    const backend = new MemoryStorage();
    createSpeicher(backend);
    expect(backend.getItem(VERSION_SCHLUESSEL)).toBe(String(SCHEMA_VERSION));
  });

  it('verwirft alle MyCredit-Daten, wenn die gespeicherte Version abweicht, und setzt die neue Version', () => {
    const backend = new MemoryStorage();
    createSpeicher(backend, 1).schreiben('antraege', [beispielAntrag]);
    backend.setItem('anderes.programm', 'bleibt');

    const neu = createSpeicher(backend, 2);

    expect(neu.lesen('antraege')).toBeUndefined();
    expect(backend.getItem(`${PRAEFIX}antraege`)).toBeNull();
    expect(backend.getItem(VERSION_SCHLUESSEL)).toBe('2');
    expect(backend.getItem('anderes.programm')).toBe('bleibt');
  });

  it('verwirft MyCredit-Daten ohne gespeicherte Version', () => {
    const backend = new MemoryStorage();
    backend.setItem(`${PRAEFIX}antraege`, JSON.stringify([beispielAntrag]));

    const speicher = createSpeicher(backend);

    expect(speicher.lesen('antraege')).toBeUndefined();
    expect(backend.getItem(VERSION_SCHLUESSEL)).toBe(String(SCHEMA_VERSION));
  });

  it('verwirft eine unlesbare Version ohne Absturz', () => {
    const backend = new MemoryStorage();
    backend.setItem(VERSION_SCHLUESSEL, '{kaputt');
    backend.setItem(`${PRAEFIX}antraege`, '[]');

    expect(() => createSpeicher(backend)).not.toThrow();
    expect(backend.getItem(`${PRAEFIX}antraege`)).toBeNull();
  });

  it('verwirft eine Sammlung, die kein gültiges JSON ist, ohne Absturz', () => {
    const backend = new MemoryStorage();
    const speicher = createSpeicher(backend);
    backend.setItem(`${PRAEFIX}antraege`, '{"kein": gültiges JSON');

    expect(() => speicher.lesen('antraege')).not.toThrow();
    expect(speicher.lesen('antraege')).toBeUndefined();
    expect(backend.getItem(`${PRAEFIX}antraege`)).toBeNull();
  });

  it('loeschenAlles entfernt alle MyCredit-Daten und lässt die Version gesetzt', () => {
    const backend = new MemoryStorage();
    const speicher = createSpeicher(backend);
    speicher.schreiben('antraege', [beispielAntrag]);
    speicher.schreiben('mitteilungen', []);
    backend.setItem('fremd', 'x');

    speicher.loeschenAlles();

    expect(speicher.lesen('antraege')).toBeUndefined();
    expect(speicher.lesen('mitteilungen')).toBeUndefined();
    expect(backend.getItem(VERSION_SCHLUESSEL)).toBe(String(SCHEMA_VERSION));
    expect(backend.getItem('fremd')).toBe('x');
  });

  it('lässt die Schema-Version nicht als Sammlung überschreiben', () => {
    const speicher = createSpeicher(new MemoryStorage());
    expect(() => speicher.schreiben('schemaVersion', 99)).toThrow();
  });
});

describe('Nur die Speicher-Schnittstelle kennt localStorage (E01-REQ-13)', () => {
  function dateienUnter(verzeichnis: string): string[] {
    return readdirSync(verzeichnis).flatMap((name) => {
      const pfad = join(verzeichnis, name);
      return statSync(pfad).isDirectory() ? dateienUnter(pfad) : [pfad];
    });
  }

  it('kein anderer Quelltext unter src/ und index-dev.html erwähnt localStorage', () => {
    const wurzel = join(import.meta.dirname, '..');
    const dateien = [...dateienUnter(join(wurzel, 'src')), join(wurzel, 'index-dev.html')];
    const verstoesse = dateien
      .filter((datei) => readFileSync(datei, 'utf8').includes('localStorage'))
      .map((datei) => relative(wurzel, datei).replaceAll('\\', '/'))
      .filter((datei) => datei !== 'src/storage/speicher.ts');

    expect(verstoesse).toEqual([]);
  });
});
