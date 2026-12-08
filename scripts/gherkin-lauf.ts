// Gherkin-Lauf über alle Feature-Dateien (E01-REQ-14).
//
// cucumber-js wertet "undefined"-Schritte immer als Fehlschlag, auch mit strict: false
// (strict betrifft nur "pending"). Szenarien späterer Stories sollen den Lauf aber nicht
// rot machen. Dieses Skript startet cucumber-js mit cucumber.mjs und entscheidet selbst.
// Rot wird der Lauf, wenn
// - ein Schritt FAILED oder AMBIGUOUS ist,
// - ein BeforeAll-/AfterAll-Hook fehlschlägt,
// - kein einziger Testfall ausgeführt wurde (z. B. Parse-Fehler in einer .feature-Datei),
// - eine Schritt-Definition in keinem Testfall verwendet wird (Schritttext gedriftet).
// Bei grünem Lauf erscheint nur die Zusammenfassung, bei rotem Lauf die ganze cucumber-Ausgabe.
// Aufruf: npm run test:gherkin
import { PassThrough } from 'node:stream';
import { loadConfiguration, runCucumber } from '@cucumber/cucumber/api';

const ROT = new Set(['FAILED', 'AMBIGUOUS']);
const zaehler = new Map<string, number>();
const definitionen = new Map<string, string>();
const verwendet = new Set<string>();
let testfaelle = 0;
let roteHooks = 0;
let abbruch: unknown;

// Ausgabe von cucumber-js zurückhalten, bis das Ergebnis feststeht.
const stuecke: Buffer[] = [];
const puffer = new PassThrough();
puffer.on('data', (stueck: Buffer) => stuecke.push(stueck));

const { runConfiguration } = await loadConfiguration();
// Ein fehlschlagender BeforeAll-/AfterAll-Hook kann runCucumber auch abbrechen lassen.
await runCucumber(runConfiguration, { stdout: puffer, stderr: puffer }, (envelope) => {
  if (envelope.stepDefinition) {
    const { id, pattern, sourceReference } = envelope.stepDefinition;
    const ort = sourceReference.uri ? ` (${sourceReference.uri}:${sourceReference.location?.line ?? '?'})` : '';
    definitionen.set(id, `"${pattern.source}"${ort}`);
  }
  if (envelope.testCase) {
    for (const schritt of envelope.testCase.testSteps) {
      for (const id of schritt.stepDefinitionIds ?? []) verwendet.add(id);
    }
  }
  if (envelope.testCaseStarted) testfaelle++;
  if (envelope.testRunHookFinished && ROT.has(envelope.testRunHookFinished.result.status)) roteHooks++;
  const status = envelope.testStepFinished?.testStepResult.status;
  if (status) zaehler.set(status, (zaehler.get(status) ?? 0) + 1);
}).catch((fehler: unknown) => {
  abbruch = fehler;
});

const fehler: string[] = [];
if (abbruch !== undefined) {
  fehler.push(`cucumber-js abgebrochen: ${abbruch instanceof Error ? abbruch.message : String(abbruch)}`);
}
const roteSchritte = [...ROT].reduce((summe, s) => summe + (zaehler.get(s) ?? 0), 0);
if (roteSchritte > 0) fehler.push(`${roteSchritte} Schritt(e) failed oder ambiguous.`);
if (roteHooks > 0) fehler.push(`${roteHooks} BeforeAll-/AfterAll-Hook(s) fehlgeschlagen.`);
if (testfaelle === 0) fehler.push('Kein Testfall ausgeführt (Parse-Fehler in einer .feature-Datei?).');
const unbenutzt = [...definitionen].filter(([id]) => !verwendet.has(id)).map(([, text]) => text);
if (unbenutzt.length > 0) {
  fehler.push(`Schritt-Definition(en) in keinem Szenario verwendet:\n  ${unbenutzt.join('\n  ')}`);
}

if (fehler.length > 0) process.stdout.write(Buffer.concat(stuecke));
const uebersicht =[...zaehler].map(([s, n]) => `${n} ${s.toLowerCase()}`).join(', ');
console.log(`\nGherkin-Lauf: ${testfaelle} Testfälle; ${uebersicht || 'keine Schritte'}`);
if (fehler.length > 0) {
  console.error(`Gherkin-Lauf rot:\n- ${fehler.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log('Gherkin-Lauf grün: keine roten Schritte (undefined zählt nicht als Fehler).');
}
