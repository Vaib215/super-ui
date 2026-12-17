import { renderComponentMarkdown } from '@/registry/markdown';
import { notFoundMessage, resolveRegistry } from '@/registry/versions';

export async function GET(
  req: Request,
  { component, version }: { component: string; version?: string }
) {
  const ctx = resolveRegistry(req, version);
  if (!ctx) return new Response('Unknown version\n', { status: 404 });

  const slug = component.replace(/\.md$/, '');
  const md = await renderComponentMarkdown(slug, ctx);
  return new Response(md ?? `# Not found\n\n${notFoundMessage(ctx, slug)}\n`, {
    status: md ? 200 : 404,
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });
}
