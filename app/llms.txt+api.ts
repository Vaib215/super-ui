import { REGISTRY } from '@/registry/registry';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const base = `${url.protocol}//${url.host}`;
  const names = Object.keys(REGISTRY).sort();

  const lines: string[] = [];
  lines.push('# Super UI');
  lines.push('');
  lines.push(
    '> Copy-paste component library for React Native + Expo, built on Tamagui v3. ' +
      'Each component is a single file you install into your project — no runtime package, ' +
      'no version coupling. Targets iOS, Android, and web.'
  );
  lines.push('');
  lines.push('## Install one component');
  lines.push('');
  lines.push('```sh');
  lines.push(`curl -fsSL ${base}/add | sh -s <component>`);
  lines.push('```');
  lines.push('');
  lines.push('## Docs');
  lines.push('');
  lines.push(`- [Full library docs (markdown)](${base}/d)`);
  lines.push('');
  lines.push('## Components');
  lines.push('');
  for (const name of names) {
    const entry = REGISTRY[name];
    const desc = entry.description ?? '';
    lines.push(`- [${name}](${base}/d/${name}.md): ${desc}`);
  }
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
