import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { STUB, scripts } from './helpers.mjs';

const ext = (f) => readFileSync(new URL('../../extension/' + f, import.meta.url), 'utf8');
const msgs = (l) => Object.fromEntries(Object.entries(JSON.parse(ext('_locales/' + l + '/messages.json'))).map(([k, v]) => [k, v.message]));

async function openOptions(page, locale = 'en') {
  await page.setContent(ext('options.html').replace(/<script[^>]*><\/script>/g, '').replace('<link rel="stylesheet" href="options.css">', ''));
  await page.evaluate(STUB);
  await page.evaluate((m) => { globalThis.__LEI_EURO_MESSAGES__ = m; }, msgs(locale));
  for (const s of [scripts.core, ext('i18n.js'), ext('options.js')]) await page.addScriptTag({ content: s });
  await page.waitForTimeout(200);
}

test('invalid custom rate shows a visible message', async ({ page }) => {
  await openOptions(page);
  await page.fill('#customRate', '4,5');
  await page.locator('#customRate').dispatchEvent('change');
  await expect(page.locator('#rateError')).toContainText('Enter a rate');
});

test('hosts can be added and removed', async ({ page }) => {
  await openOptions(page);
  await page.fill('#hostInput', 'Example.com');
  await page.click('#addHost');
  await expect(page.locator('#hostList li')).toHaveCount(1);
  await page.click('#hostList button');
  await expect(page.locator('#hostList li')).toHaveCount(0);
});

test('Romanian strings load', async ({ page }) => {
  await openOptions(page, 'ro');
  await expect(page.locator('h1')).toHaveText('Opțiuni Lei Euro');
});
