import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

const PAGES = [
  '/',
  '/tools/ipv4-subnet',
  '/tools/cidr-overlap',
  '/tools/cloud-subnet',
  '/tools/base64',
  '/tools/json-yaml',
  '/tools/cron',
  '/tools/unknown',
];

for (const theme of ['light', 'dark'] as const) {
  test.describe(`Accessibility (axe, WCAG 2.x A/AA) — ${theme} theme`, () => {
    test.use({ colorScheme: theme });
    for (const path of PAGES) {
      test(`${path} has no axe violations`, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        const summary = results.violations.map(
          (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`
        );
        expect(summary).toEqual([]);
      });
    }
  });
}

test('keyboard: skip link moves focus to main content', async ({ page }) => {
  await page.goto('/tools/base64');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-workspace')).toBeFocused();
});
