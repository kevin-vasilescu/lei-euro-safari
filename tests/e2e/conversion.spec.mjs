import { test, expect } from '@playwright/test';
import { load, fixture, setSettings } from './helpers.mjs';

test('append mode converts the fixture prices', async ({ page }) => {
  await load(page, fixture('shop-ro.html'));
  await expect(page.locator('#a')).toHaveText('Preț: 99,99 lei (≈ 20,00 €)');
  await expect(page.locator('#b')).toHaveText('Total 1.234,56 EUR (≈ 6.172,80 lei)');
  await expect(page.locator('#c')).toHaveText('10-20 € (≈ 50,00 – 100,00 lei)');
});

test('replace mode', async ({ page }) => {
  await load(page, fixture('shop-ro.html'), { mode: 'replace' });
  await expect(page.locator('#a')).toHaveText('Preț: ≈ 20,00 €');
});

test('direction ron-to-eur leaves EUR prices alone', async ({ page }) => {
  await load(page, fixture('shop-ro.html'), { direction: 'ron-to-eur' });
  await expect(page.locator('#b')).toHaveText('Total 1.234,56 EUR');
  await expect(page.locator('#c')).toHaveText('10-20 €');
});

test('running conversion twice equals once', async ({ page }) => {
  await load(page, fixture('shop-ro.html'));
  const once = await page.evaluate(() => document.body.textContent);
  await setSettings(page, { enabled: true });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.body.textContent)).toBe(once);
});
