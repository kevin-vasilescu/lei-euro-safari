import { test, expect } from '@playwright/test';
import { load, fixture } from './helpers.mjs';

test('prices split across spans are not converted (documented limitation)', async ({ page }) => {
  await load(page, fixture('split-spans.html'));
  expect(await page.locator('[data-lei-euro]').count()).toBe(0);
});
