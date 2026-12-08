// Nach `vite build`: Specs, Brief, PRD, Recherche und Lizenzen nach dist/ legen, damit die Seiten
// und Dokumente auch auf GitHub Pages aufeinander verweisen können. Bricht ab, wenn ein lokaler
// Verweis in dist/ ins Leere zeigt.
import { cpSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';

const DOCS = 'docs/initiative-mycredit-v1';
const DATEIEN = [
  ...['brief-mycredit/brief-mycredit', 'prd-mycredit/prd-mycredit'].flatMap((d) => [`${d}.html`, `${d}.md`]),
  'research-konsumentenkredite-deutschland/research-konsumentenkredite-deutschland.md',
].map((d) => `${DOCS}/${d}`);

for (const datei of [...DATEIEN, 'LICENSE', 'LIZENZEN.txt']) cpSync(datei, join('dist', datei));
cpSync('specs', 'dist/specs', { recursive: true, filter: (pfad) => !pfad.split(sep).includes('steps') });

const fehlend: string[] = [];
const seiten = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(html|md)$/.test(f));
for (const seite of seiten) {
  const text = readFileSync(join('dist', seite), 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
  for (const [, href, md] of text.matchAll(/href="([^"]+)"|\]\(([^)\s]+)\)/g)) {
    const ziel = (href ?? md ?? '').split('#')[0]!;
    if (ziel && !ziel.includes(':') && !existsSync(join('dist', dirname(seite), ziel))) {
      fehlend.push(`${seite} → ${ziel}`);
    }
  }
}
if (fehlend.length > 0) throw new Error(`Verweise ins Leere:\n${fehlend.join('\n')}`);
console.log(`Dokumente kopiert, Verweise in ${seiten.length} Seiten geprüft.`);
