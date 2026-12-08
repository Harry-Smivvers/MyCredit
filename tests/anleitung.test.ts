// Die Anleitung nennt Werte als Text. Hier wird geprüft, dass sie zu Regelwerk v1 und den
// Demo-Profilen passen und dass App und Anleitung aufeinander verweisen.
import { Window } from 'happy-dom';
import { describe, expect, it } from 'vitest';
import anleitung from '../anleitung-dev.html?raw';
import app from '../index-dev.html?raw';
import auskunft from '../specs/auskunftei/demo-profile.json';
import regelwerk from '../specs/regelwerk/regelwerk-v1.json';

const fenster = new Window();
const dokument = new fenster.DOMParser().parseFromString(anleitung, 'text/html');
const zahl = (n: number): string => n.toLocaleString('de-DE');
const zeilen = (auswahl: string): string[][] =>
  [...dokument.querySelectorAll(`${auswahl} tr`)].map((tr) => [...tr.children].map((z) => z.textContent.trim()));

describe('Anleitung', () => {
  it('ist aus der App verlinkt und führt zurück', () => {
    expect(app).toContain('href="./anleitung.html" target="_blank"');
    expect(anleitung).toContain('href="./index.html"');
  });

  it('nennt die Werte des Regelwerks v1', () => {
    const erwartet: Record<string, string> = {
      mindestalter: String(regelwerk.ko.mindestalter),
      harteMerkmale: regelwerk.ko.harteMerkmale.join(', '),
      pauschaleGrundbetrag: zahl(regelwerk.haushalt.pauschaleGrundbetrag),
      pauschaleJeWeiterePerson: zahl(regelwerk.haushalt.pauschaleJeWeiterePerson),
      pruefzinsProzent: zahl(regelwerk.pruefzinsProzent),
      quoteZusageBisProzent: String(regelwerk.entscheidung.quoteZusageBisProzent),
      quotePruefungBisProzent: String(regelwerk.entscheidung.quotePruefungBisProzent),
      scoreZusageAb: String(regelwerk.entscheidung.scoreZusageAb),
      scoreZusageAbMinus1: String(regelwerk.entscheidung.scoreZusageAb - 1),
      scorePruefungAb: String(regelwerk.entscheidung.scorePruefungAb),
    };
    const stellen = [...dokument.querySelectorAll('[data-wert]')];
    expect(new Set(stellen.map((s) => s.getAttribute('data-wert')))).toEqual(new Set(Object.keys(erwartet)));
    for (const stelle of stellen) expect(stelle.textContent).toBe(erwartet[stelle.getAttribute('data-wert')!]);
  });

  it('nennt Zinsstaffel und Demo-Profile wie in den Dateien', () => {
    expect(zeilen('[data-zinsstaffel]')).toEqual(
      regelwerk.sollzins.map((s) => [`Ab ${s.scoreAb}`, `${zahl(s.zinsProzent)} %`]),
    );
    expect(zeilen('[data-profile]').map(([titel, score]) => [titel!.replace(' (Standard)', ''), score])).toEqual(
      auskunft.profile.map((p) => [p.titel, String(p.score)]),
    );
  });
});
