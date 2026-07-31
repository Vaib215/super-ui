import { renderLibraryMarkdown } from '@/registry/markdown';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const base = `${url.protocol}//${url.host}`;
  const md = await renderLibraryMarkdown(base);
  return new Response(md, {
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });
}
