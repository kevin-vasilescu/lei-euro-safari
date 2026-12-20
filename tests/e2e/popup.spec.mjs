import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { STUB, scripts } from './helpers.mjs';

const ext = (f) => readFileSync(new URL('../../extension/' + f, import.meta.url), 'utf8');
const en = JSON.parse(ext('_locales/en/messages.json'));

async function openPopup(page) {
  await page.setContent(ext('popup.html').replace(/<script[^>]*><\/script>/g, '').replace('<link rel="stylesheet" href="popup.css">', ''));
  await page.evaluate(STUB);
  await page.evaluate((m) => {
    globalThis.__LEI_EURO_MESSAGES__ = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.message]));
    __store.rate = { source: 'ecb', rate: '5.0000', date: '2026-12-18', fetchedAt: 1 };
    browser.tabs = { query: async () => [] };
    browser.runtime = { sendMessage: async () => ({}) };
    globalThis.__LEI_EURO_HOST__ = 'example.com';
  }, en);
  for (const s of [scripts.core, ext('i18n.js'), ext('popup.js')]) await page.addScriptTag({ content: s });
  await page.waitForTimeout(200);
}

test('popup converter shows 20,00 € for 100 RON and swaps', async ({ page }) => {
  await openPopup(page);
  await expect(page.locator('#result')).toHaveText('20,00 €');
  await page.click('#swap');
  await expect(page.locator('#result')).toHaveText('500,00 lei');
});

test('popup switches write settings', async ({ page }) => {
  await openPopup(page);
  await page.uncheck('#enabled');
  expect(await page.evaluate(() => __store.settings.enabled)).toBe(false);
  await page.selectOption('#mode', 'replace');
  expect(await page.evaluate(() => __store.settings.mode)).toBe('replace');
});
