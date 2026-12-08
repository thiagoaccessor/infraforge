import { readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { injectBuildMarker, resolveBuildId } from './scripts/build-marker.ts';

interface VercelHeaderRule {
  source: string;
  headers: { key: string; value: string }[];
}

/**
 * Applies the production security headers from vercel.json to `vite preview`,
 * so E2E tests run under the same Content-Security-Policy that Vercel serves.
 */
function productionHeaders(): Record<string, string> {
  const config = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as {
    headers?: VercelHeaderRule[];
  };
  const global = config.headers?.find((rule) => rule.source === '/(.*)');
  const headers: Record<string, string> = {};
  for (const { key, value } of global?.headers ?? []) {
    // HSTS and upgrade-insecure-requests are meaningless on plain-HTTP localhost.
    if (key === 'Strict-Transport-Security') continue;
    headers[key] = value.replace(/;\s*upgrade-insecure-requests/, '');
  }
  return headers;
}

/**
 * Writes <meta name="infraforge-build"> into index.html (HTML only, never the JS bundle), so the
 * deployment smoke test can tell this build apart from an older one with the same bundle hash.
 */
function buildMarker(): Plugin {
  const buildId = resolveBuildId(process.env);
  return {
    name: 'infraforge-build-marker',
    transformIndexHtml: (html) => injectBuildMarker(html, buildId),
  };
}

// Static SPA: no server code, no environment variables exposed to the bundle.
export default defineConfig({
  plugins: [react(), tailwindcss(), buildMarker()],
  build: {
    sourcemap: false,
    // Emit every asset (fonts included) as a same-origin file instead of a data: URI,
    // so the CSP can keep font-src 'self' without allowing data:.
    assetsInlineLimit: 0,
  },
  preview: {
    headers: productionHeaders(),
  },
});
