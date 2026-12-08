import { readFile } from 'node:fs/promises';
import { expect, test } from './fixtures';

test.describe('Navigation', () => {
  test('dashboard lists the six tools and links to each page', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Infrastructure toolkit' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: /Open tool/ })).toHaveCount(6);
    await page.getByRole('main').getByRole('link', { name: /CIDR Overlap Checker/ }).click();
    await expect(page).toHaveURL(/\/tools\/cidr-overlap$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('CIDR Overlap Checker');
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Infrastructure toolkit');
  });

  test('deep links load directly and unknown paths show 404 content', async ({ page }) => {
    await page.goto('/tools/cron');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unix Cron Generator (UTC)');
    await expect(page).toHaveTitle(/Unix Cron Generator \(UTC\) · InfraForge/);
    await page.goto('/tools/nope');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  });

  test('persists theme and language across reloads (and nothing else)', async ({ page }) => {
    await page.goto('/tools/ipv4-subnet');
    await page.getByRole('button', { name: 'PT-BR' }).click();
    await page.getByRole('button', { name: /mudar para tema (escuro|claro)/i }).click();
    const wasDark = await page.locator('html').evaluate((el) => el.classList.contains('dark'));
    await page.getByLabel('Notação CIDR IPv4').fill('10.1.2.3/8');
    await page.getByRole('button', { name: 'Calcular' }).click();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calculadora de Sub-rede IPv4');
    expect(await page.locator('html').evaluate((el) => el.classList.contains('dark'))).toBe(wasDark);
    const keys = await page.evaluate(() => Object.keys(localStorage).sort());
    expect(keys).toEqual(['infraforge.lang', 'infraforge.theme']);
    await expect(page.getByLabel('Notação CIDR IPv4')).not.toHaveValue('10.1.2.3/8');
  });
});

test.describe('Tools', () => {
  test('NET-01 IPv4 subnet calculator', async ({ page }) => {
    await page.goto('/tools/ipv4-subnet');
    const input = page.getByLabel('IPv4 CIDR Notation');
    await input.fill('192.168.1.10/24');
    await page.getByRole('button', { name: 'Calculate' }).click();
    await expect(page.getByText('192.168.1.255', { exact: true }).first()).toBeVisible();
    await input.fill('10.0.0.0/31');
    await page.getByRole('button', { name: 'Calculate' }).click();
    await expect(page.getByText('N/A (RFC 3021 point-to-point)')).toBeVisible();
    await input.fill('300.0.0.1/24');
    await page.getByRole('button', { name: 'Calculate' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('NET-02 CIDR overlap checker', async ({ page }) => {
    await page.goto('/tools/cidr-overlap');
    await page.getByLabel('Network A (CIDR)').fill('10.0.0.0/16');
    await page.getByLabel('Network B (CIDR)').fill('10.0.1.0/24');
    await page.getByRole('button', { name: 'Compare CIDRs' }).click();
    await expect(page.getByText('Network A Contains Network B')).toBeVisible();
    await page.getByLabel('Network B (CIDR)').fill('10.1.0.0/16');
    await page.getByRole('button', { name: 'Compare CIDRs' }).click();
    await expect(page.getByText('Disjoint (No Overlap)')).toBeVisible();
  });

  test('CLD-01 cloud subnet calculator', async ({ page }) => {
    await page.goto('/tools/cloud-subnet');
    await page.getByRole('group', { name: 'Cloud Provider' }).getByRole('button', { name: /^GCP/ }).click();
    await page.getByLabel('Subnet CIDR').fill('10.128.0.0/24');
    await page.getByRole('button', { name: 'Calculate' }).click();
    const usable = page.locator('dt', { hasText: 'Usable IPs' }).locator('xpath=following-sibling::dd');
    await expect(usable).toHaveText('252');
    await expect(page.getByText(/Rules reviewed against official documentation on 2026-12-07/)).toBeVisible();
    await page.getByLabel('Subnet CIDR').fill('169.254.0.0/24');
    await page.getByRole('button', { name: 'Calculate' }).click();
    await expect(page.getByRole('alert')).toContainText('169.254.0.0/16');
    await page.getByRole('group', { name: 'Cloud Provider' }).getByRole('button', { name: /^AWS/ }).click();
    await page.getByLabel('Subnet CIDR').fill('10.0.0.0/29');
    await page.getByRole('button', { name: 'Calculate' }).click();
    await expect(page.getByRole('alert')).toContainText('/16 to /28');
  });

  test('ENC-01 Base64 UTF-8', async ({ page }) => {
    await page.goto('/tools/base64');
    await expect(page.getByRole('note')).toContainText('not encryption');
    await page.getByLabel('Input').fill('Olá');
    await page.getByRole('button', { name: 'Encode UTF-8' }).click();
    await expect(page.getByTestId('base64-output')).toHaveText('T2zDoQ==');
    await page.getByRole('button', { name: /Decode \(Base64/ }).click();
    await page.getByLabel('Input').fill('T2zDoQ=');
    await page.getByRole('button', { name: 'Decode UTF-8', exact: true }).click();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('CNV-01 JSON/YAML converter: convert, download, reject unsafe input', async ({ page }) => {
    await page.goto('/tools/json-yaml');
    await page.getByLabel('Input').fill('service: api\nreplicas: 3\n');
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByTestId('json-yaml-output')).toContainText('"replicas": 3');

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('infraforge-output.json');
    const content = await readFile(await download.path(), 'utf8');
    expect(JSON.parse(content)).toEqual({ service: 'api', replicas: 3 });

    await page.getByLabel('Input').fill('fn: !!js/function "function() { return 1; }"');
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByRole('alert')).toContainText('unsafe');

    await page.getByRole('button', { name: 'JSON → YAML', exact: true }).click();
    await page.getByLabel('Input').fill('['.repeat(20000) + ']'.repeat(20000));
    await page.getByRole('button', { name: 'Convert' }).click();
    await expect(page.getByRole('alert')).toContainText('100-level');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Secure JSON / YAML Converter');
  });

  test('AUT-01 cron generator', async ({ page }) => {
    await page.goto('/tools/cron');
    await page.getByLabel('5-Field Unix Cron Expression').fill('0 9 * * 1-5');
    await page.getByRole('button', { name: 'Evaluate Cron' }).click();
    await expect(page.getByText(/^At 09:00 UTC, on Monday/)).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(6); // header + 5 executions
    await page.getByLabel('5-Field Unix Cron Expression').fill('5/15 * * * *');
    await page.getByRole('button', { name: 'Evaluate Cron' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
  });
});
