import { test, expect } from '@playwright/test';
import { load, fixture } from './helpers.mjs';

test('a disabled host leaves the page untouched', async ({ page }) => {
  await page.route('https://shop.example.com/**', (route) => route.fulfill({ contentType: 'text/html', body: fixture('hosts.html') }));
  await page.goto('https://shop.example.com/');
  await page.evaluate(() => { document.title = 'x'; });
  await load(page, fixture('hosts.html'), { disabledHosts: ['example.com'] });
  await expect(page.locator('#p')).toHaveText('Preț: 99,99 lei');
});
