import { test as base, expect } from '@playwright/test';

/**
 * Privacy / security guard used by every E2E test:
 *  - any request leaving the local origin is aborted and fails the test;
 *  - Content-Security-Policy violations and console errors fail the test.
 */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ page, baseURL }, use) => {
      const origin = new URL(baseURL ?? 'http://127.0.0.1:4173').origin;
      const externalRequests: string[] = [];
      const consoleErrors: string[] = [];

      await page.route('**/*', async (route) => {
        const url = route.request().url();
        if (url.startsWith(origin) || url.startsWith('blob:') || url.startsWith('data:')) {
          await route.continue();
        } else {
          externalRequests.push(url);
          await route.abort();
        }
      });
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => consoleErrors.push(err.message));
      await page.addInitScript(() => {
        (window as unknown as { __cspViolations: string[] }).__cspViolations = [];
        document.addEventListener('securitypolicyviolation', (e) => {
          (window as unknown as { __cspViolations: string[] }).__cspViolations.push(
            `${e.violatedDirective} ${e.blockedURI}`
          );
        });
      });

      await use();

      const cspViolations = await page
        .evaluate(() => (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? [])
        .catch(() => []);
      expect(externalRequests, 'requests to external origins').toEqual([]);
      expect(cspViolations, 'CSP violations').toEqual([]);
      expect(consoleErrors, 'console errors').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
