import { SOURCES } from '@/registry/sources.generated';
import { findEntry, latestVersionOf, notFoundMessage, resolveRegistry } from '@/registry/versions';

export async function GET(
  req: Request,
  { component, version }: { component: string; version?: string }
) {
  const slug = component.replace(/\.json$/, '');
  const ctx = resolveRegistry(req, version);
  if (!ctx) return Response.json({ error: 'Unknown version' }, { status: 404 });
  const entry = findEntry(ctx.registry, slug);
  if (!entry) {
    return Response.json(
      { error: notFoundMessage(ctx, slug), available: Object.keys(ctx.registry) },
      { status: 404 }
    );
  }

  const files = entry.files.map((f) => {
    const content = SOURCES[f.path];
    if (content === undefined) {
      throw new Error(
        `Missing source for "${f.path}". Re-run \`bun scripts/generate-sources.ts\`.`
      );
    }
    return {
      path: f.target ?? f.path,
      target: f.target ?? f.path,
      content,
    };
  });

  return Response.json({
    name: slug,
    version: ctx.version ?? latestVersionOf(slug),
    dependencies: entry.dependencies ?? [],
    files,
  });
}
