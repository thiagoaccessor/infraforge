import { expect, test } from './fixtures';

test.use({ viewport: { width: 360, height: 780 }, hasTouch: true });

const PAGES = ['/', '/tools/ipv4-subnet', '/tools/cloud-subnet', '/tools/json-yaml', '/tools/cron'];

test.describe('Mobile 360 px', () => {
  for (const path of PAGES) {
    test(`${path} has no horizontal overflow`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('navigation drawer opens, navigates and closes with Escape', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    const drawer = page.getByRole('dialog', { name: 'Navigation' });
    await expect(drawer).toBeVisible();
    await drawer.getByRole('link', { name: 'Base64 UTF-8' }).click();
    await expect(drawer).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Base64 UTF-8 Encoder / Decoder');
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Navigation' })).toBeHidden();
  });
});
