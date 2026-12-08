// Erzeugt specs/schema/laender.json einmalig aus i18n-iso-countries (nur devDependency).
// Die erzeugte Datei wird eingecheckt; zur Laufzeit gibt es keine Abhängigkeit.
// Aufruf: npm run laender:erzeugen
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import countries from 'i18n-iso-countries';
import de from 'i18n-iso-countries/langs/de.json' with { type: 'json' };

countries.registerLocale(de);

// XK (Kosovo) ist ein benutzerdefinierter Code und nicht Teil von ISO 3166-1.
const NICHT_ISO = new Set(['XK']);

// Korrekturen, wo i18n-iso-countries keinen oder keinen vollständigen deutschen Namen liefert.
const DEUTSCHE_NAMEN: Record<string, string> = {
  UM: 'Amerikanische Überseeinseln',
  BQ: 'Bonaire, Sint Eustatius und Saba',
};

const namen = countries.getNames('de', { select: 'official' });
const laender = Object.entries(namen)
  .filter(([code]) => !NICHT_ISO.has(code))
  .map(([code, name]) => ({ const: code, title: DEUTSCHE_NAMEN[code] ?? name }))
  .sort((a, b) => a.title.localeCompare(b.title, 'de'));

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://mycredit.invalid/specs/schema/laender.json',
  title: 'Wohnsitzland',
  description:
    'Alle Länder nach ISO 3166-1 alpha-2 mit deutschem Namen, alphabetisch nach Namen sortiert. Erzeugt mit scripts/erzeuge-laender.ts aus i18n-iso-countries.',
  type: 'string',
  oneOf: laender,
};

const ziel = fileURLToPath(new URL('../specs/schema/laender.json', import.meta.url));
writeFileSync(ziel, JSON.stringify(schema, null, 2) + '\n', 'utf8');
console.log(`${laender.length} Länder nach ${ziel} geschrieben`);
