/**
 * Runs after `expo export`. Every prerendered page inlines the same ~750 KB Tamagui
 * design-system CSS (see components/tamagui-provider.tsx). Write it once to a hashed,
 * cacheable file and link it from each page instead, which keeps the deployed worker
 * under the hosting size limit and lets browsers cache the CSS across pages.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Run from the project root, as `bun run build` does.
const DIST = join(process.cwd(), 'dist');
const BLOCK =
  /<style data-precedence="tamagui-design-system" data-href="tamagui-design-system">([\s\S]*?)<\/style>/;

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

const pages = htmlFiles(join(DIST, 'server'));
let css: string | undefined;
let href = '';
let changed = 0;
let saved = 0;

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const match = html.match(BLOCK);
  if (!match) continue;
  if (css === undefined) {
    css = match[1];
    const hash = createHash('sha256').update(css).digest('hex').slice(0, 12);
    href = `/tamagui-${hash}.css`;
    writeFileSync(join(DIST, 'client', href.slice(1)), css);
  } else if (match[1] !== css) {
    throw new Error(`${page}: design-system CSS differs from the other pages`);
  }
  const link = `<link rel="stylesheet" href="${href}" data-precedence="tamagui-design-system" data-href="tamagui-design-system">`;
  writeFileSync(page, html.replace(BLOCK, link));
  saved += match[0].length - link.length;
  changed++;
}

if (!changed) throw new Error('No page had the tamagui-design-system style block');
console.log(
  `Moved design-system CSS to ${href} (${Math.round(css!.length / 1024)} KB), ` +
    `linked from ${changed} pages, saved ${(saved / 1024 / 1024).toFixed(1)} MB`
);
