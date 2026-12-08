// Demo-Bedienfeld „Demo: Simulierte Auskunftei“ (E02-REQ-05). Steht in der Sicht „Fach-Admin“, außerhalb
// des Antragsformulars. Kein Zugriff auf globale DOM-Objekte; alles läuft über `ziel`.
import { esc } from '../html';
import {
  DEMO_PROFILE,
  SCORE_RAHMEN,
  istGueltigerScore,
  leseWahl,
  profilZu,
  speichereWahl,
} from '../auskunftei/auskunftei';
import type { Speicher } from '../storage/speicher';

/** Rendert das Bedienfeld mit der gespeicherten Wahl in `ziel` ; wirksam wird eine Änderung erst mit „Speichern“. */
export function zeigeAuskunfteiFeld(ziel: HTMLElement, speicher: Speicher): void {
  const rahmen = `${SCORE_RAHMEN.min} bis ${SCORE_RAHMEN.max}`;
  ziel.innerHTML = `
    <section class="auskunftei" aria-labelledby="auskunftei-titel">
      <h2 id="auskunftei-titel">Demo: Simulierte Auskunftei</h2>
      <p>Nur für die Vorführung: Diese Werte meldet die erfundene Auskunftei bei der nächsten Prüfung. Sie gehören nicht zum Antrag.</p>
      <form novalidate>
      <div class="auskunftei-felder">
        <div class="feld">
          <label for="demo-profil">Demo-Profil</label>
          <select id="demo-profil" name="demo-profil">
            ${DEMO_PROFILE.map((p) => `<option value="${esc(p.id)}">${esc(p.titel)}</option>`).join('')}
          </select>
        </div>
        <div class="feld">
          <label for="demo-score">Score (${rahmen})</label>
          <input id="demo-score" name="demo-score" type="text" inputmode="numeric" autocomplete="off" />
          <p class="feld-fehler" id="demo-score-fehler" role="alert" hidden></p>
        </div>
      </div>
      <p>Negativmerkmale: <strong data-merkmale></strong></p>
      <button type="submit">Speichern</button>
      </form>
      <p class="auskunftei-meldung" role="status"></p>
    </section>`;

  const profil = ziel.querySelector<HTMLSelectElement>('#demo-profil');
  const score = ziel.querySelector<HTMLInputElement>('#demo-score');
  const fehler = ziel.querySelector<HTMLElement>('#demo-score-fehler');
  const merkmale = ziel.querySelector<HTMLElement>('[data-merkmale]');
  const formular = ziel.querySelector<HTMLFormElement>('.auskunftei form');
  const meldung = ziel.querySelector<HTMLElement>('.auskunftei-meldung');
  if (!profil || !score || !fehler || !merkmale || !formular || !meldung) throw new Error('Bedienfeld der Auskunftei nicht gerendert');

  const setzeFehler = (text: string): void => {
    fehler.textContent = text;
    fehler.hidden = text === '';
    if (text) {
      score.setAttribute('aria-invalid', 'true');
      score.setAttribute('aria-describedby', fehler.id);
    } else {
      score.removeAttribute('aria-invalid');
      score.removeAttribute('aria-describedby');
    }
  };

  const zeigeMerkmale = (id: string): void => {
    merkmale.textContent = profilZu(id).merkmale.join(', ') || 'Keine';
  };

  const zeigeWahl = (): void => {
    const wahl = leseWahl(speicher);
    profil.value = wahl.profil;
    score.value = String(wahl.score);
    zeigeMerkmale(wahl.profil);
    setzeFehler('');
  };

  const nichtGespeichert = (): void => {
    meldung.textContent = 'Noch nicht gespeichert.';
  };

  // Ein Profilwechsel trägt Score und Merkmale des Profils ein, gespeichert wird noch nichts.
  profil.addEventListener('change', () => {
    score.value = String(profilZu(profil.value).score);
    zeigeMerkmale(profil.value);
    setzeFehler('');
    nichtGespeichert();
  });
  score.addEventListener('input', nichtGespeichert);

  formular.addEventListener('submit', (ereignis) => {
    ereignis.preventDefault();
    const text = score.value.trim();
    const wert = /^\d+$/.test(text) ? Number(text) : undefined;
    if (!istGueltigerScore(wert)) {
      meldung.textContent = '';
      setzeFehler(`Bitte eine ganze Zahl von ${rahmen} eingeben. Es gilt weiter ${leseWahl(speicher).score}.`);
      return;
    }
    speichereWahl(speicher, { profil: profilZu(profil.value).id, score: wert });
    zeigeWahl();
    meldung.textContent = 'Gespeichert.';
  });

  zeigeWahl();
}
