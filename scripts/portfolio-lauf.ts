// Ausgabe des Portfolio-Laufs mit OKR-3 und OKR-4 (E02-REQ-26, -27). Exit-Code ≠ 0, wenn ein
// Zielwert verfehlt wird oder eine Regel nie ausgelöst wurde (A-47). Aufruf: npm run portfolio
import daten from '../specs/referenzportfolio/referenzportfolio-v1.json' with { type: 'json' };
import {
  ZIEL_OKR3_PROZENT,
  ZIEL_OKR4_PROZENT,
  laufePortfolio,
  prozent,
  type Referenzportfolio,
} from './portfolio';

const portfolio = daten as Referenzportfolio;
const bericht = laufePortfolio(portfolio);
const anzahl = bericht.faelle.length;
const ergebnis = (entscheidung: string | null, regeln: string[]): string =>
  `${entscheidung ?? 'keine Entscheidung'} [${regeln.join(', ')}]`;

console.log(`Referenzportfolio v${portfolio.version}: ${anzahl} Fälle, Stichtag ${portfolio.stichtag}\n`);
for (const { fall, entscheidung, regeln, abweichungen } of bericht.faelle) {
  console.log(
    `${fall.id} ${abweichungen.length === 0 ? 'ok  ' : 'FALSCH'} erwartet ${ergebnis(fall.erwartet.entscheidung, fall.erwartet.regeln)}` +
      `, erhalten ${ergebnis(entscheidung, regeln)} – ${fall.beschreibung}`,
  );
  for (const abweichung of abweichungen) console.log(`      ${abweichung}`);
}

const verteilung = (zaehler: Record<string, number>): string =>
  Object.entries(zaehler)
    .map(([name, n]) => `${name} ${n}`)
    .join(', ');
console.log(`\nNach Entscheidung: ${verteilung(bericht.nachEntscheidung)}`);
console.log(`Nach Regel: ${verteilung(bericht.nachRegel)}`);
console.log(
  `\nOKR-3 ohne Sachbearbeiter entschieden: ${prozent(bericht.okr3Prozent)} (${bericht.automatisch} von ${anzahl}), Ziel ≥ ${ZIEL_OKR3_PROZENT} %`,
);
console.log(
  `OKR-4 erwartete Entscheidungen: ${prozent(bericht.okr4Prozent)} (${bericht.getroffen} von ${anzahl}), Ziel ${ZIEL_OKR4_PROZENT} %`,
);

if (bericht.fehler.length > 0) {
  console.error(`Portfolio-Lauf rot:\n- ${bericht.fehler.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log('Portfolio-Lauf grün.');
}
