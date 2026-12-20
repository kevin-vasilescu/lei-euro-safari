import { test, expect } from '@playwright/test';
import { load, fixture } from './helpers.mjs';

test('6000 prices stop at the cap', async ({ page }) => {
  await load(page, fixture('long.html'));
  expect(await page.locator('[data-lei-euro]').count()).toBe(5000);
  await expect(page.locator('html')).toHaveAttribute('data-lei-euro-capped', '1');
});
