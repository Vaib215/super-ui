const PUBLIC_ORIGIN = 'https://superui.expo.app';

/**
 * Origin for generated links. EAS Hosting passes production requests through with
 * the deployment's own host (superui--<id>.expo.app), so map those to the public URL.
 * Local servers keep their own origin.
 */
export function publicOrigin(req: Request): string {
  const { origin, hostname } = new URL(req.url);
  return /^superui(--[\w-]+)?\.expo\.app$/.test(hostname) ? PUBLIC_ORIGIN : origin;
}
