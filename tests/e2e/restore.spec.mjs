import { test, expect } from '@playwright/test';
import { load, fixture, setSettings } from './helpers.mjs';

test('turning off restores the page text exactly', async ({ page }) => {
  await page.setContent(fixture('shop-ro.html'));
  const before = await page.evaluate(() => document.body.textContent);
  await load(page, fixture('shop-ro.html'));
  await setSettings(page, { enabled: false });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.body.textContent)).toBe(before);
  expect(await page.locator('[data-lei-euro]').count()).toBe(0);
});
