// Ausgabe der Lesbarkeitsmessung (E03-REQ-12, -13; OKR-2). Exit-Code ≠ 0, wenn ein Grundtext unter
// dem Zielwert liegt, kein Grundtext gefunden wird oder die Datei nicht lesbar ist.
// Aufruf: npm run lesbarkeit [-- <Pfad einer Regelwerk-Datei>]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ZIEL_FLESCH, alsIndex, pruefeLesbarkeit } from './lesbarkeit';

const pfad = process.argv[2] ?? fileURLToPath(new URL('../specs/regelwerk/regelwerk-v1.json', import.meta.url));

let regelwerk: unknown;
try {
  regelwerk = JSON.parse(readFileSync(pfad, 'utf8'));
} catch (ursache) {
  console.error(`Regelwerk-Datei nicht lesbar: ${ursache instanceof Error ? ursache.message : String(ursache)}`);
  process.exit(1);
}

const { texte, fehler } = pruefeLesbarkeit(regelwerk);
console.log(`Lesbarkeit der Grundtexte (Flesch-Index nach Amstad, Ziel je Text ≥ ${ZIEL_FLESCH}): ${pfad}\n`);
for (const { regel, grundtext, index, erfuellt } of texte) {
  console.log(`${regel} ${alsIndex(index).padStart(6)} ${erfuellt ? 'ok      ' : 'ZU TIEF '} ${grundtext}`);
}

if (fehler.length > 0) {
  console.error(`\nLesbarkeit rot:\n- ${fehler.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log(`\nLesbarkeit grün: ${texte.length} Grundtexte erreichen mindestens ${ZIEL_FLESCH}.`);
}
