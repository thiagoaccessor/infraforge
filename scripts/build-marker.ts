/**
 * Build marker: a per-build identifier written into index.html as
 * <meta name="infraforge-build" content="...">.
 *
 * The production smoke test uses it to prove that the public domain serves the deployment that the
 * pipeline just published. The JS bundle hash cannot do this: a change that touches only
 * vercel.json or tests produces the same bundle, so an older deployment looks identical
 * (root cause of the production smoke-test failure on 2026-12-07).
 *
 * The value carries no user data: the pipeline sets it to "<commit sha>-<run id>-<run attempt>".
 */

export const BUILD_MARKER_NAME = 'infraforge-build';
export const DEFAULT_BUILD_ID = 'dev';

const BUILD_ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

/** Returns the build id from INFRAFORGE_BUILD_ID, or "dev" when unset. Rejects unsafe values. */
export function resolveBuildId(env: Record<string, string | undefined>): string {
  const raw = env.INFRAFORGE_BUILD_ID?.trim();
  if (!raw) return DEFAULT_BUILD_ID;
  if (!BUILD_ID_PATTERN.test(raw)) {
    throw new Error(
      `INFRAFORGE_BUILD_ID must match ${BUILD_ID_PATTERN.source} (got ${JSON.stringify(raw)}).`,
    );
  }
  return raw;
}

/** Inserts the marker right after <head>. Fails if the document has no <head> or already has one. */
export function injectBuildMarker(html: string, buildId: string): string {
  if (!BUILD_ID_PATTERN.test(buildId)) throw new Error(`Invalid build id: ${JSON.stringify(buildId)}`);
  if (html.includes(`name="${BUILD_MARKER_NAME}"`)) {
    throw new Error('index.html already contains a build marker.');
  }
  const head = /<head(\s[^>]*)?>/i.exec(html);
  if (!head) throw new Error('index.html has no <head> element.');
  const at = head.index + head[0].length;
  const tag = `\n    <meta name="${BUILD_MARKER_NAME}" content="${buildId}" />`;
  return html.slice(0, at) + tag + html.slice(at);
}

/** Reads the marker back from served HTML; null when absent. */
export function readBuildMarker(html: string): string | null {
  const match = new RegExp(`<meta name="${BUILD_MARKER_NAME}" content="([^"]*)"`).exec(html);
  return match ? match[1] : null;
}
