// Repräsentatives Beispiel über dem Antragsformular (E05-REQ-07; A-91 bis A-93). Gerechnet wird wie im
// Angebot. Der Sollzins ist die mittlere Stufe der Zinsstaffel aus der Regelwerk-Datei, auch wenn zur
// Laufzeit eine andere Version aktiv ist. Rechtlich nicht geprüft.
import { esc } from '../html';
import { konditionenZumZins } from '../konditionen/konditionen';
import { GEBUEHREN_TEXT, konditionenListeHtml } from '../mitteilung/ansicht';
import { DATEI_REGELWERK } from '../regelwerk/regelwerk';

const BEISPIEL_BETRAG = 10_000;
const BEISPIEL_MONATE = 36;

export const BEISPIEL_TEXT = 'Beispiel mit Zwei-Drittel-Zins';

export function beispielHtml(): string {
  const stufen = [...DATEI_REGELWERK.sollzins].sort((a, b) => a.zinsProzent - b.zinsProzent);
  const { zinsProzent } = stufen[Math.floor(stufen.length / 2)]!;
  return `
    <section class="beispiel" data-beispiel aria-labelledby="beispiel-titel">
      <h2 id="beispiel-titel">Repräsentatives Beispiel</h2>
      <p>${esc(BEISPIEL_TEXT)}</p>
      ${konditionenListeHtml(konditionenZumZins(BEISPIEL_BETRAG, BEISPIEL_MONATE, zinsProzent))}
      <p>${esc(GEBUEHREN_TEXT)}</p>
    </section>`;
}
