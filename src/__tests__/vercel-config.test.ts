import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

interface VercelConfig {
  cleanUrls?: boolean;
  rewrites?: { source: string; destination: string }[];
  headers?: { source: string; headers: { key: string; value: string }[] }[];
}

const config = JSON.parse(
  readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8'),
) as VercelConfig;

// Vercel path-to-regexp source "/(.*)" equals this anchored pattern.
const sourceToRegExp = (source: string) => new RegExp(`^${source}$`);

describe('vercel.json', () => {
  const spaRewrite = config.rewrites?.find((rewrite) => rewrite.source === '/(.*)');

  it('has a catch-all SPA rewrite that covers every internal route', () => {
    expect(spaRewrite).toBeDefined();
    const pattern = sourceToRegExp(spaRewrite!.source);
    for (const path of ['/', '/tools/cron', '/tools/ipv4-subnet', '/tools/rota-inexistente']) {
      expect(pattern.test(path)).toBe(true);
    }
  });

  it('does not rewrite to an .html path while cleanUrls is enabled', () => {
    // With cleanUrls, Vercel answers /index.html with a 308 to "/" and does not resolve it as a
    // rewrite destination, so deep links returned 404 in production (2026-12-07). The page is
    // served at "/".
    expect(config.cleanUrls).toBe(true);
    expect(spaRewrite!.destination).toBe('/');
    expect(spaRewrite!.destination.endsWith('.html')).toBe(false);
  });

  it('keeps every security header on all routes', () => {
    const global = config.headers?.find((entry) => entry.source === '/(.*)');
    const keys = global?.headers.map((header) => header.key.toLowerCase()) ?? [];
    expect(keys).toEqual(
      expect.arrayContaining([
        'content-security-policy',
        'x-content-type-options',
        'referrer-policy',
        'x-frame-options',
        'cross-origin-opener-policy',
        'cross-origin-resource-policy',
        'permissions-policy',
        'strict-transport-security',
      ]),
    );
    const csp = global!.headers.find((header) => header.key === 'Content-Security-Policy')!.value;
    for (const directive of [
      "default-src 'none'",
      "script-src 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'none'",
    ]) {
      expect(csp).toContain(directive);
    }
  });
});
