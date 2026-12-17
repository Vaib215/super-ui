import { renderLibraryMarkdown } from '@/registry/markdown';
import { resolveRegistry } from '@/registry/versions';

export async function GET(req: Request, { version }: { version?: string } = {}) {
  const ctx = resolveRegistry(req, version);
  if (!ctx) return new Response('Unknown version\n', { status: 404 });
  const md = await renderLibraryMarkdown(ctx);
  return new Response(md, {
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });
}
