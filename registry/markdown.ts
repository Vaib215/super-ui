import type { RegistryEntry } from '@/registry/registry';
import { SOURCES } from '@/registry/sources.generated';
import { findEntry, latestVersionOf, type RegistryContext } from '@/registry/versions';

const fenceLang = (p: string) =>
  p.endsWith('.tsx') ? 'tsx' : p.endsWith('.ts') ? 'ts' : '';

function readEntryFiles(entry: RegistryEntry) {
  return entry.files.map((f) => {
    const content = SOURCES[f.path];
    if (content === undefined) {
      throw new Error(
        `Missing source for "${f.path}". Re-run \`bun scripts/generate-sources.ts\`.`
      );
    }
    return { target: f.target ?? f.path, content };
  });
}

export async function renderComponentMarkdown(
  name: string,
  ctx: RegistryContext,
  { includeSource = true }: { includeSource?: boolean } = {}
): Promise<string | null> {
  const { base } = ctx;
  const entry = findEntry(ctx.registry, name);
  if (!entry) return null;

  const lines: string[] = [];
  lines.push(`# ${name}`);
  lines.push('');
  lines.push(`Version: ${ctx.version ?? latestVersionOf(name)}`);
  lines.push('');
  if (entry.description) {
    lines.push(entry.description);
    lines.push('');
  }

  lines.push('## Installation');
  lines.push('');
  lines.push('```sh');
  lines.push(`curl -fsSL ${base}/add | sh -s ${name}`);
  lines.push('```');
  lines.push('');

  if (entry.dependencies?.length) {
    lines.push('## Dependencies');
    lines.push('');
    for (const dep of entry.dependencies) lines.push(`- \`${dep}\``);
    lines.push('');
    lines.push('Install with:');
    lines.push('');
    lines.push('```sh');
    lines.push(`bunx expo install ${entry.dependencies.join(' ')}`);
    lines.push('```');
    lines.push('');
  }

  lines.push('## Files');
  lines.push('');
  for (const f of entry.files) {
    lines.push(`- \`${f.target ?? f.path}\``);
  }
  lines.push('');

  if (entry.example) {
    lines.push('## Usage');
    lines.push('');
    lines.push('```tsx');
    lines.push(entry.example);
    lines.push('```');
    lines.push('');
  }

  if (includeSource) {
    const files = readEntryFiles(entry);
    lines.push('## Source');
    lines.push('');
    for (const f of files) {
      lines.push(`### \`${f.target}\``);
      lines.push('');
      lines.push('```' + fenceLang(f.target));
      lines.push(f.content);
      lines.push('```');
      lines.push('');
    }
  } else {
    lines.push(`Full source: ${base}/d/${name}.md`);
    lines.push('');
  }

  return lines.join('\n');
}

export async function renderLibraryMarkdown(ctx: RegistryContext): Promise<string> {
  const { base, origin } = ctx;
  const names = Object.keys(ctx.registry).sort();
  const lines: string[] = [];
  lines.push('# Super UI');
  lines.push('');
  lines.push(
    'Copy-paste component library for React Native + Expo, built on Tamagui v3. ' +
      'Each component is a single file you install into your project — no runtime package.'
  );
  lines.push('');

  lines.push('## Installation');
  lines.push('');
  lines.push('Pick components interactively:');
  lines.push('');
  lines.push('```sh');
  lines.push(`curl -fsSL ${base}/add | sh`);
  lines.push('```');
  lines.push('');
  lines.push('Or install one or more by name:');
  lines.push('');
  lines.push('```sh');
  lines.push(`curl -fsSL ${base}/add | sh -s button input stepper`);
  lines.push('```');
  lines.push('');
  lines.push('Install everything:');
  lines.push('');
  lines.push('```sh');
  lines.push(`curl -fsSL ${base}/add | sh -s all`);
  lines.push('```');
  lines.push('');

  lines.push('## Conventions');
  lines.push('');
  lines.push('- v1 components are installed into `components/ui/<name>.tsx`, v2 into `components/v2/<name>.tsx`, so both can be used side by side.');
  lines.push('- All components are Tamagui v3: tokens have no `$` prefix (`px="4"`, `bg="color12"`), state styles are flat clauses (`bg="color3 hover:color4 press:color5"`, not `hoverStyle`), and animation uses `transition`, not `animation`.');
  lines.push(`- Unversioned URLs serve the newest version of each component. Pin one with ${origin}/v1/add or ${origin}/v2/add.`);
  lines.push('- Targets iOS, Android, and web from a single source.');
  lines.push('- Use `bunx expo install <pkg>` for any listed dependencies.');
  lines.push('');

  lines.push('## Components');
  lines.push('');
  for (const name of names) {
    const md = await renderComponentMarkdown(name, ctx, { includeSource: false });
    if (md) {
      lines.push(md);
      lines.push('---');
      lines.push('');
    }
  }

  return lines.join('\n');
}
