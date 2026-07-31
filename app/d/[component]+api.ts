import { REGISTRY } from '@/registry/registry';
import { renderComponentMarkdown } from '@/registry/markdown';

export async function GET(req: Request, { component }: { component: string }) {
  const slug = component.replace(/\.md$/, '');
  const url = new URL(req.url);
  const base = `${url.protocol}//${url.host}`;
  const md = await renderComponentMarkdown(slug, base);
  if (!md) {
    return new Response(
      `# Not found\n\nComponent \`${slug}\` does not exist.\n\nAvailable: ${Object.keys(REGISTRY)
        .sort()
        .join(', ')}\n`,
      { status: 404, headers: { 'content-type': 'text/markdown; charset=utf-8' } }
    );
  }
  return new Response(md, {
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });
}
