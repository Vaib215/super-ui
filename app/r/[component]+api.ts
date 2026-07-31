import { REGISTRY } from '@/registry/registry';
import { SOURCES } from '@/registry/sources.generated';

export async function GET(_req: Request, { component }: { component: string }) {
  const slug = component.replace(/\.json$/, '');
  const entry = REGISTRY[slug];
  if (!entry) {
    return Response.json(
      { error: `Component "${slug}" not found`, available: Object.keys(REGISTRY) },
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
    dependencies: entry.dependencies ?? [],
    files,
  });
}
