import { latestVersionOf, resolveRegistry, VERSION_NAMES } from '@/registry/versions';

export async function GET(req: Request, { version }: { version?: string } = {}) {
  const ctx = resolveRegistry(req, version);
  if (!ctx) return new Response('Unknown version\n', { status: 404 });
  const { base, origin, registry } = ctx;
  const names = Object.keys(registry).sort();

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
  lines.push('## Versions');
  lines.push('');
  lines.push('Unversioned URLs serve the newest version of each component. Pin one with a prefix:');
  lines.push('');
  for (const v of VERSION_NAMES) {
    lines.push(`- ${v}: \`curl -fsSL ${origin}/${v}/add | sh -s <component>\`, index at ${origin}/${v}/llms.txt`);
  }
  lines.push('');
  lines.push('## Docs');
  lines.push('');
  lines.push(`- [Full library docs (markdown)](${base}/d)`);
  lines.push('');
  lines.push('## Components');
  lines.push('');
  for (const name of names) {
    const entry = registry[name];
    const desc = entry.description ?? '';
    lines.push(`- [${name}](${base}/d/${name}.md) (${ctx.version ?? latestVersionOf(name)}): ${desc}`);
  }
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
