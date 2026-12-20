import { test, expect } from '@playwright/test';
import { load, fixture } from './helpers.mjs';

test('script, style, textarea, contenteditable and code are untouched', async ({ page }) => {
  await load(page, fixture('shop-ro.html'));
  await expect(page.locator('#t')).toHaveValue('12 EUR');
  await expect(page.locator('#e')).toHaveText('7 EUR');
  await expect(page.locator('#k')).toHaveText('9 EUR');
  expect(await page.evaluate(() => document.querySelector('body > script').textContent)).toBe('var p = "5 EUR";');
});
