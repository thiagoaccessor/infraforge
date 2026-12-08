// @vitest-environment node
/**
 * Integration tests for scripts/smoke-test.sh and scripts/read-build-output.sh: the real scripts
 * run under bash + curl against a local HTTP server that replays deployment scenarios, including
 * the production incident of 2026-12-07 (domain still serving the previous deployment, with the
 * same JS bundle and SPA routes answering 404).
 *
 * Needs bash and curl on PATH (always true on the Linux CI runner). Set SMOKE_TEST_BASH to point at
 * another bash. If bash is missing, the suite is skipped with a visible message, never passed.
 */
import { execFile, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

const BASH = process.env.SMOKE_TEST_BASH ?? 'bash';
const probe = spawnSync(BASH, ['-c', 'command -v curl >/dev/null && echo ok'], { encoding: 'utf8' });
const hasShell = probe.status === 0 && probe.stdout.trim() === 'ok';
if (!hasShell) console.warn(`[smoke-test.test] SKIPPED: '${BASH}' with curl is not available.`);

const NEW_BUILD = 'newsha-200-1';
const OLD_BUILD = 'oldsha-100-1';
const ASSET = '/assets/index-BCAnxc0x.js';
const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'";
const SECURITY_HEADERS: Record<string, string> = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=()',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains',
};

const indexHtml = (build: string) =>
  `<!doctype html><html><head><meta name="infraforge-build" content="${build}" />` +
  `<script type="module" crossorigin src="${ASSET}"></script></head>` +
  `<body><div id="root"></div></body></html>`;

interface Reply {
  status: number;
  headers?: Record<string, string>;
  body?: string;
}
type Handler = (path: string, hits: Map<string, number>, req: IncomingMessage) => Reply;

const page = (build: string, extra: Record<string, string> = {}): Reply => ({
  status: 200,
  headers: { ...SECURITY_HEADERS, 'Content-Type': 'text/html; charset=utf-8', ...extra },
  body: indexHtml(build),
});
const asset = (): Reply => ({
  status: 200,
  headers: {
    ...SECURITY_HEADERS,
    'Content-Type': 'application/javascript; charset=utf-8',
    'Cache-Control': 'public, max-age=31536000, immutable',
  },
  body: 'console.log(1)',
});
const notFound = (): Reply => ({
  status: 404,
  headers: { 'Content-Type': 'text/plain', 'X-Vercel-Error': 'NOT_FOUND', 'X-Vercel-Id': 'gru1::test' },
  body: 'The page could not be found',
});
/** A healthy deployment of `build`. */
const deployment =
  (build: string): Handler =>
  (path) =>
    path.startsWith('/assets/') ? asset() : page(build);
/** The previous deployment of the incident: same bundle, rewrite to /index.html broken (404). */
const brokenOldDeployment: Handler = (path) =>
  path === '/' ? page(OLD_BUILD) : path.startsWith('/assets/') ? asset() : notFound();

let server: Server;
let baseUrl: string;
let handler: Handler = deployment(NEW_BUILD);
let hits = new Map<string, number>();

beforeAll(async () => {
  server = createServer((req: IncomingMessage, res: ServerResponse) => {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;
    hits.set(path, (hits.get(path) ?? 0) + 1);
    const reply = handler(path, hits, req);
    res.writeHead(reply.status, reply.headers ?? {});
    res.end(reply.body ?? '');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));
afterEach(() => {
  handler = deployment(NEW_BUILD);
  hits = new Map();
});

interface Run {
  code: number;
  output: string;
  elapsedMs: number;
}

/** Runs a script asynchronously so the in-process HTTP server keeps answering. */
function runScript(script: string, args: string[], env: Record<string, string> = {}): Promise<Run> {
  const started = Date.now();
  return new Promise((resolve) => {
    execFile(
      BASH,
      [script, ...args],
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
          EXPECTED_BUILD_ID: '',
          EXPECTED_ASSET: '',
          VERCEL_AUTOMATION_BYPASS_SECRET: '',
          SMOKE_TIMEOUT: '30', // deadline tests set their own; others must not depend on it
          SMOKE_BACKOFF_INITIAL_MS: '100',
          SMOKE_BACKOFF_MAX_MS: '400',
          SMOKE_RETRIES: '3',
          ...env,
        },
        timeout: 60_000,
      },
      (error, stdout, stderr) => {
        const code = error ? (typeof error.code === 'number' ? error.code : -1) : 0;
        resolve({ code, output: `${stdout}${stderr}`, elapsedMs: Date.now() - started });
      },
    );
  });
}
const smoke = (env: Record<string, string> = {}) =>
  runScript('scripts/smoke-test.sh', [baseUrl], { EXPECTED_BUILD_ID: NEW_BUILD, EXPECTED_ASSET: ASSET, ...env });

describe.skipIf(!hasShell)('smoke-test.sh readiness (retry with backoff)', { timeout: 60_000 }, () => {
  it('passes at once when the domain already serves the expected build', async () => {
    const run = await smoke();
    expect(run.output).toContain('Smoke test passed.');
    expect(run.output).toMatch(/ready {2}\/ -> 200 build newsha-200-1 after 1 attempt\(s\)/);
    expect(run.code).toBe(0);
  });

  it('waits while the previous deployment is served, then validates the new one (incident replay)', async () => {
    handler = (path, h, req) =>
      (h.get('/') ?? 0) <= 3 ? brokenOldDeployment(path, h, req) : deployment(NEW_BUILD)(path, h, req);
    const run = await smoke();
    expect(run.output.match(/not ready \(attempt \d/g)).toHaveLength(3);
    expect(run.output).toContain(`serving build '${OLD_BUILD}', expected '${NEW_BUILD}'`);
    expect(run.output).toMatch(/after 4 attempt\(s\)/);
    expect(run.output).toContain('ok  /tools/cron -> 200');
    expect(run.output).toContain('Smoke test passed.');
    expect(run.code).toBe(0);
  });

  it('uses exponential backoff capped by SMOKE_BACKOFF_MAX_MS', async () => {
    handler = (path, h, req) =>
      (h.get('/') ?? 0) <= 4 ? page(OLD_BUILD) : deployment(NEW_BUILD)(path, h, req);
    const run = await smoke({ SMOKE_BACKOFF_INITIAL_MS: '100', SMOKE_BACKOFF_MAX_MS: '300' });
    const delays = [...run.output.matchAll(/retrying in ([\d.]+)s/g)].map((m) => Number(m[1]));
    expect(delays).toEqual([0.1, 0.2, 0.3, 0.3]);
    expect(run.code).toBe(0);
  });

  it('retries transient 503 and network-level failures during readiness', async () => {
    handler = (path, h, req) =>
      path === '/' && (h.get('/') ?? 0) <= 2 ? { status: 503 } : deployment(NEW_BUILD)(path, h, req);
    const run = await smoke();
    expect(run.output).toContain('HTTP 503; retrying');
    expect(run.code).toBe(0);
  });

  it('fails when the old deployment is still served at the deadline (bundle hash alone would pass)', async () => {
    handler = brokenOldDeployment;
    const run = await smoke({ SMOKE_TIMEOUT: '2' });
    expect(run.output).toContain('/ not ready within 2s');
    expect(run.output).toContain('Smoke test FAILED');
    expect(run.output).not.toContain('Smoke test passed.');
    expect(run.elapsedMs).toBeGreaterThanOrEqual(1900);
    expect(run.elapsedMs).toBeLessThan(15_000);
    expect(run.code).toBe(1);
  });

  it('treats a persistent 404 on "/" as failure after the deadline, never as success', async () => {
    handler = notFound;
    const run = await smoke({ SMOKE_TIMEOUT: '1' });
    expect(run.output).toContain('/ not ready within 1s');
    expect(run.output).toContain('HTTP 404');
    expect(run.output).toContain('x-vercel-error=NOT_FOUND');
    expect(run.code).toBe(1);
  });

  it('fails at once on 401 (Deployment Protection), without waiting for the deadline', async () => {
    handler = () => ({ status: 401 });
    const run = await smoke({ SMOKE_TIMEOUT: '30' });
    expect(run.output).toContain('HTTP 401: Vercel Authentication');
    expect(run.elapsedMs).toBeLessThan(10_000);
    expect(run.code).toBe(1);
  });

  it('fails at once on a redirect to Vercel SSO', async () => {
    handler = () => ({ status: 302, headers: { Location: 'https://vercel.com/sso-api?url=x' } });
    const run = await smoke({ SMOKE_TIMEOUT: '30' });
    expect(run.output).toContain('to Vercel SSO');
    expect(run.elapsedMs).toBeLessThan(10_000);
    expect(run.code).toBe(1);
  });

  it('caps SMOKE_TIMEOUT at 120 seconds and rejects invalid values', async () => {
    const capped = await smoke({ SMOKE_TIMEOUT: '999' });
    expect(capped.output).toContain('waiting up to 120s');
    expect(capped.code).toBe(0);
    const invalid = await smoke({ SMOKE_TIMEOUT: 'abc' });
    expect(invalid.output).toContain('SMOKE_TIMEOUT must be a non-negative integer');
    expect(invalid.code).toBe(2);
  });

  it('defaults to a 120 s readiness deadline', async () => {
    const run = await smoke({ SMOKE_TIMEOUT: '' });
    expect(run.output).toContain('waiting up to 120s');
  });
});

describe.skipIf(!hasShell)('smoke-test.sh validation after readiness', { timeout: 60_000 }, () => {
  it('fails when SPA routes answer 404 even though "/" is ready (404 is never success)', async () => {
    handler = (path, h, req) =>
      path === '/tools/cron' ? notFound() : deployment(NEW_BUILD)(path, h, req);
    const run = await smoke();
    expect(run.output).toContain('/tools/cron -> HTTP 404: SPA rewrite');
    expect(hits.get('/tools/cron')).toBe(1);
    expect(run.code).toBe(1);
  });

  it('retries a transient 502 on a route and then passes', async () => {
    handler = (path, h, req) =>
      path === '/tools/base64' && (h.get(path) ?? 0) === 1 ? { status: 502 } : deployment(NEW_BUILD)(path, h, req);
    const run = await smoke();
    expect(run.output).toContain('/tools/base64 -> HTTP 502 (attempt 1/3)');
    expect(run.code).toBe(0);
  });

  it('fails when a route keeps answering 5xx', async () => {
    handler = (path, h, req) => (path === '/tools/json-yaml' ? { status: 500 } : deployment(NEW_BUILD)(path, h, req));
    const run = await smoke();
    expect(hits.get('/tools/json-yaml')).toBe(3);
    expect(run.output).toContain('/tools/json-yaml -> HTTP 500');
    expect(run.code).toBe(1);
  });

  it('detects mixed deployments (a route served by another build)', async () => {
    handler = (path, h, req) => (path === '/tools/cron' ? page(OLD_BUILD) : deployment(NEW_BUILD)(path, h, req));
    const run = await smoke();
    expect(run.output).toContain(`/tools/cron -> serves build '${OLD_BUILD}', expected '${NEW_BUILD}' (mixed deployments)`);
    expect(run.code).toBe(1);
  });

  it('fails when a security header or a CSP directive is missing', async () => {
    handler = (path, h, req) =>
      path === '/tools/ipv4-subnet'
        ? page(NEW_BUILD, { 'Strict-Transport-Security': '', 'Content-Security-Policy': "default-src 'none'" })
        : deployment(NEW_BUILD)(path, h, req);
    const run = await smoke();
    expect(run.output).toContain('/tools/ipv4-subnet -> missing security header: strict-transport-security');
    expect(run.output).toContain(`/tools/ipv4-subnet -> CSP lacks "script-src 'self'"`);
    expect(run.code).toBe(1);
  });

  it('fails when the JS bundle is missing, not JavaScript, mutable or without nosniff', async () => {
    handler = (path, h, req) =>
      path === ASSET
        ? { status: 200, headers: { 'Content-Type': 'text/html', 'Cache-Control': 'no-cache' }, body: 'x' }
        : deployment(NEW_BUILD)(path, h, req);
    let run = await smoke();
    expect(run.output).toContain("expected JavaScript");
    expect(run.output).toContain('Cache-Control is not immutable');
    expect(run.output).toContain('X-Content-Type-Options is not nosniff');
    expect(run.code).toBe(1);

    handler = (path, h, req) => (path === ASSET ? notFound() : deployment(NEW_BUILD)(path, h, req));
    run = await smoke();
    expect(run.output).toContain(`${ASSET} -> HTTP 404`);
    expect(run.code).toBe(1);
  });

  it('sends the protection bypass header only when the secret is set', async () => {
    const seen: (string | undefined)[] = [];
    handler = (path, h, req) => {
      seen.push(req.headers['x-vercel-protection-bypass'] as string | undefined);
      return deployment(NEW_BUILD)(path, h, req);
    };
    expect((await smoke({ VERCEL_AUTOMATION_BYPASS_SECRET: 'test-secret' })).code).toBe(0);
    expect(seen.every((value) => value === 'test-secret')).toBe(true);
    seen.length = 0;
    expect((await smoke()).code).toBe(0);
    expect(seen.every((value) => value === undefined)).toBe(true);
  });

  it('still works without EXPECTED_BUILD_ID / EXPECTED_ASSET (bundle taken from "/")', async () => {
    const run = await smoke({ EXPECTED_BUILD_ID: '', EXPECTED_ASSET: '' });
    expect(run.output).toContain(`ok  ${ASSET} -> 200`);
    expect(run.code).toBe(0);
  });
});

describe.skipIf(!hasShell)('read-build-output.sh', { timeout: 60_000 }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'infraforge-build-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const write = (name: string, html: string) => {
    const file = join(dir, name);
    writeFileSync(file, html);
    return file.replaceAll('\\', '/');
  };
  const read = (file: string, env: Record<string, string> = {}) =>
    runScript('scripts/read-build-output.sh', [file], { INFRAFORGE_BUILD_ID: '', ...env });

  it('prints EXPECTED_BUILD_ID and EXPECTED_ASSET for $GITHUB_ENV', async () => {
    const run = await read(write('ok.html', indexHtml(NEW_BUILD)), { INFRAFORGE_BUILD_ID: NEW_BUILD });
    expect(run.output).toBe(`EXPECTED_BUILD_ID=${NEW_BUILD}\nEXPECTED_ASSET=${ASSET}\n`);
    expect(run.code).toBe(0);
  });

  it('fails when the marker is missing or differs from INFRAFORGE_BUILD_ID', async () => {
    const missing = await read(write('missing.html', `<script src="${ASSET}"></script>`));
    expect(missing.output).toContain('no <meta name="infraforge-build"> marker');
    expect(missing.code).toBe(1);
    const mismatch = await read(write('old.html', indexHtml('dev')), { INFRAFORGE_BUILD_ID: NEW_BUILD });
    expect(mismatch.output).toContain(`Build marker 'dev' differs from INFRAFORGE_BUILD_ID '${NEW_BUILD}'`);
    expect(mismatch.code).toBe(1);
  });

  it('fails when the bundle is missing or the file does not exist', async () => {
    const noAsset = await read(write('noasset.html', indexHtml(NEW_BUILD).replace(ASSET, '/x.css')));
    expect(noAsset.output).toContain('references no /assets/*.js bundle');
    expect(noAsset.code).toBe(1);
    const absent = await read(`${dir.replaceAll('\\', '/')}/absent.html`);
    expect(absent.code).toBe(1);
  });
});
