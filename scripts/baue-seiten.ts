// Nach `vite build`: Aus dist/*-dev.html die veröffentlichten Seiten im Hauptverzeichnis erzeugen
// (index.html, anleitung.html, entstehung.html). Jede Seite ist eine einzelne Datei mit
// eingebettetem CSS, Skript und Schrift: GitHub Pages liefert sie direkt aus dem Branch aus, und
// sie läuft auch per Doppelklick. Bricht ab, wenn ein lokaler Verweis ins Leere zeigt.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const SEITEN = ['index', 'anleitung', 'entstehung'];
/** Dokumente, deren Verweise mitgeprüft werden. */
const DOKUMENTE = [
  'README.md',
  ...['brief-mycredit/brief-mycredit', 'prd-mycredit/prd-mycredit'].flatMap((d) => [`${d}.html`, `${d}.md`]).map(
    (d) => `docs/initiative-mycredit-v1/${d}`,
  ),
];

const asset = (name: string): Buffer => readFileSync(join('dist/assets', name));

/** Nur die lateinischen Schriften (woff2) einbetten; andere Zeichen nimmt der Browser aus Systemschriften. */
function schrift(block: string): string {
  const datei = /url\((?:\.\/)?([^)]*-latin(?:-ext)?-\d+-normal[^)]*\.woff2)\)/.exec(block)?.[1];
  if (!datei) return '';
  const daten = asset(datei).toString('base64');
  return block.replace(/src:[^;}]+/, () => `src:url(data:font/woff2;base64,${daten})format('woff2')`);
}

for (const seite of SEITEN) {
  const skripte: string[] = [];
  let html = readFileSync(`dist/${seite}-dev.html`, 'utf8')
    .replace(/<link rel="stylesheet" crossorigin href="\.\/assets\/([^"]+)">/g, (_, name: string) => {
      const css = asset(name).toString('utf8').replace(/@font-face\{[^}]*\}/g, schrift);
      if (css.includes('url(./')) throw new Error(`${seite}: Das CSS verweist noch auf eine Datei`);
      return `<style>${css}</style>`;
    })
    .replace(/<script type="module" crossorigin src="\.\/assets\/([^"]+)"><\/script>/g, (_, name: string) => {
      const js = asset(name).toString('utf8');
      if (/(from|import)\s*["']\.\//.test(js)) throw new Error(`${seite}: Das Skript lädt eine weitere Datei`);
      skripte.push(js.replaceAll('</script', '<\\/script'));
      return '';
    });
  if (html.includes('./assets/')) throw new Error(`${seite}: Es verweist noch etwas auf eine Datei`);
  for (const js of skripte) html = html.replace('</body>', () => `<script type="module">${js}</script>\n  </body>`);
  writeFileSync(`${seite}.html`, html.replace(/\r\n/g, '\n'));
  console.log(`${seite}.html: ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
}

const fehlend: string[] = [];
for (const datei of [...SEITEN.map((s) => `${s}.html`), ...DOKUMENTE]) {
  const text = readFileSync(datei, 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
  for (const [, href, md] of text.matchAll(/href="([^"]+)"|\]\(([^)\s]+)\)/g)) {
    const ziel = (href ?? md ?? '').split('#')[0]!;
    if (ziel && !ziel.includes(':') && !existsSync(join(dirname(datei), ziel))) fehlend.push(`${datei} → ${ziel}`);
  }
}
if (fehlend.length > 0) throw new Error(`Verweise ins Leere:\n${fehlend.join('\n')}`);
