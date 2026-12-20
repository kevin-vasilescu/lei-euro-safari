import { test, expect } from '@playwright/test';
import { load, fixture } from './helpers.mjs';

test('prices added later are converted within one second', async ({ page }) => {
  await load(page, fixture('dynamic.html'));
  await expect(page.locator('#late')).toHaveText('15 EUR (≈ 75,00 lei)', { timeout: 1500 });
});
