import { SOURCES } from '@/registry/sources.generated';
import { findEntry, latestVersionOf, notFoundMessage, resolveRegistry } from '@/registry/versions';

const errorScript = (msg: string) =>
  new Response(`#!/bin/sh\necho "${msg.replace(/"/g, '\\"')}" >&2\nexit 1\n`, {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });

export async function GET(
  req: Request,
  { component, version }: { component: string; version?: string }
) {
  const ctx = resolveRegistry(req, version);
  if (!ctx) return errorScript('Unknown version');
  const entry = findEntry(ctx.registry, component);
  if (!entry) {
    return errorScript(notFoundMessage(ctx, component));
  }

  const heredoc = `SUPERUI_EOF_${Math.random().toString(36).slice(2, 10)}`;
  let script = '#!/bin/sh\nset -e\n\n';

  for (const f of entry.files) {
    const target = f.target ?? f.path;
    const content = SOURCES[f.path];
    if (content === undefined) {
      return errorScript(
        `Missing source for "${f.path}". Re-run \`bun scripts/generate-sources.ts\`.`
      );
    }
    script += `mkdir -p "$(dirname "${target}")"\n`;
    script += `cat > "${target}" <<'${heredoc}'\n${content}\n${heredoc}\n`;
    script += `echo "  write ${target}"\n\n`;
  }

  script += `echo ""\necho "✓ Installed ${component} (${ctx.version ?? latestVersionOf(component)})"\n`;
  if (entry.dependencies?.length) {
    script += `echo ""\necho "Make sure these dependencies are installed:"\n`;
    for (const dep of entry.dependencies) script += `echo "  - ${dep}"\n`;
  }

  return new Response(script, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
