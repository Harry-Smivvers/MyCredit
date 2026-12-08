// OKR-1 / E01-REQ-18, E02-REQ-28, E03-REQ-11: Zeit vom Absenden bis zur Anzeige der Antragsnummer,
// bis zur Anzeige der Mitteilung und bis zur gespeicherten Entscheidung. 20 Absendungen im echten
// Browser (Chromium) gegen den gebauten Stand; ausgegeben werden die drei P95-Zeiten in
// Millisekunden. Der Test wird rot, wenn eine über 3000 ms liegt.
// Gemessen wird jeweils ab dem Klick auf „Antrag einreichen“: bis die Antragsnummer sichtbar ist, bis
// die Überschrift der Mitteilung sichtbar ist und bis Status und Protokoll im localStorage stehen
// (A-48; inklusive Playwright-Overhead, also eher zu hoch als zu niedrig).
import { expect, test } from '@playwright/test';

const ABSENDUNGEN = 20;
const GRENZE_MS = 3000;

/** P-Quantil nach dem Nearest-Rank-Verfahren. */
function perzentil(werte: number[], p: number): number {
  const sortiert = [...werte].sort((a, b) => a - b);
  const rang = Math.ceil((p / 100) * sortiert.length);
  return sortiert[Math.max(0, rang - 1)] ?? Number.NaN;
}

/**
 * Läuft im Browser: Ist der `anzahl`-te Antrag entschieden und steht sein Protokoll im Verlauf?
 */
function istEntschieden(anzahl: number): boolean {
  const lies = (name: string): { antragsnummer: string; status?: string }[] =>
    JSON.parse(localStorage.getItem(`mycredit.${name}`) ?? '[]');
  const antrag = lies('antraege')[anzahl - 1];
  if (!antrag || antrag.status === 'ERFASST') return false;
  return lies('verlauf').some((e) => e.antragsnummer === antrag.antragsnummer);
}

test('OKR-1: P95 vom Absenden bis Antragsnummer, Mitteilung und Entscheidung höchstens 3000 ms', async ({ page }) => {
  const zeiten: number[] = [];
  const zeitenEntscheidung: number[] = [];
  const zeitenMitteilung: number[] = [];

  for (let i = 1; i <= ABSENDUNGEN; i++) {
    await page.goto('./');
    await page.getByLabel('Kreditbetrag', { exact: true }).fill('10000');
    await page.getByRole('button', { name: '36', exact: true }).click();
    await page.getByLabel('Verwendungszweck', { exact: true }).selectOption('MODERNISIERUNG');
    await page.getByLabel('Vorname', { exact: true }).fill('Erika');
    await page.getByLabel('Nachname', { exact: true }).fill('Beispiel');
    await page.getByLabel('Geburtsdatum', { exact: true }).fill('1985-04-12');
    await page.getByLabel('Beschäftigungsart', { exact: true }).selectOption('ANGESTELLT_UNBEFRISTET');
    await page.getByLabel('Nettoeinkommen', { exact: true }).fill('3200');
    await page.getByLabel('Wohnkosten', { exact: true }).fill('950');
    await page.getByLabel('Sonstige feste Ausgaben', { exact: true }).fill('250');
    await page.getByLabel('Bestehende Kreditraten', { exact: true }).fill('0');
    await page.getByLabel('Personen im Haushalt', { exact: true }).fill('2');
    await page.locator('input[name="datenverarbeitung"]').check();
    await page.locator('input[name="auskunftei"]').check();

    const nummer = page.locator('[data-antragsnummer]');
    // Standardprofil und diese Angaben führen immer zur vorläufigen Zusage.
    const ueberschrift = page.getByRole('heading', { level: 1, name: 'Ihr Kredit wurde vorläufig zugesagt' });
    const start = performance.now();
    await page.getByRole('button', { name: 'Antrag einreichen' }).click();
    // Die Messungen laufen nebeneinander, damit keine die andere verlängert.
    const [bisNummer, bisEntscheidung, bisMitteilung] = await Promise.all([
      expect(nummer)
        .toBeVisible({ timeout: 30_000 })
        .then(() => performance.now() - start),
      page.waitForFunction(istEntschieden, i, { timeout: 30_000 }).then(() => performance.now() - start),
      expect(ueberschrift)
        .toBeVisible({ timeout: 30_000 })
        .then(() => performance.now() - start),
    ]);
    zeiten.push(bisNummer);
    zeitenEntscheidung.push(bisEntscheidung);
    zeitenMitteilung.push(bisMitteilung);

    await expect(nummer).toHaveText(/^MC-\d{4}-\d{6}$/);
    expect((await nummer.textContent())?.endsWith(`-${String(i).padStart(6, '0')}`)).toBe(true);
  }

  const p95 = Math.round(perzentil(zeiten, 95));
  console.log(`OKR-1 P95: ${p95} ms (${ABSENDUNGEN} Absendungen, Median ${Math.round(perzentil(zeiten, 50))} ms)`);
  test.info().annotations.push({ type: 'OKR-1 P95', description: `${p95} ms` });
  const p95Entscheidung = Math.round(perzentil(zeitenEntscheidung, 95));
  console.log(
    `OKR-1 P95 (gespeicherte Entscheidung): ${p95Entscheidung} ms (${ABSENDUNGEN} Absendungen, Median ${Math.round(perzentil(zeitenEntscheidung, 50))} ms)`,
  );
  test.info().annotations.push({ type: 'OKR-1 P95 (gespeicherte Entscheidung)', description: `${p95Entscheidung} ms` });
  const p95Mitteilung = Math.round(perzentil(zeitenMitteilung, 95));
  console.log(
    `OKR-1 P95 (Anzeige der Mitteilung): ${p95Mitteilung} ms (${ABSENDUNGEN} Absendungen, Median ${Math.round(perzentil(zeitenMitteilung, 50))} ms)`,
  );
  test.info().annotations.push({ type: 'OKR-1 P95 (Anzeige der Mitteilung)', description: `${p95Mitteilung} ms` });
  expect(p95Mitteilung, `P95 ${p95Mitteilung} ms liegt über ${GRENZE_MS} ms`).toBeLessThanOrEqual(GRENZE_MS);
  expect(p95, `P95 ${p95} ms liegt über ${GRENZE_MS} ms`).toBeLessThanOrEqual(GRENZE_MS);
  expect(p95Entscheidung, `P95 ${p95Entscheidung} ms liegt über ${GRENZE_MS} ms`).toBeLessThanOrEqual(GRENZE_MS);
});
