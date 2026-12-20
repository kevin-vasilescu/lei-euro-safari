import { readFileSync } from 'node:fs';

const ext = (f) => readFileSync(new URL('../../extension/' + f, import.meta.url), 'utf8');
export const scripts = { core: ext('core.js'), dom: ext('dom.js'), content: ext('content.js') };
export const fixture = (n) => readFileSync(new URL('../fixtures/pages/' + n, import.meta.url), 'utf8');

export const STUB = `(() => {
  const store = {}; const listeners = [];
  globalThis.browser = { storage: { local: {
    get: async (k) => { const o = {}; for (const x of [].concat(k)) if (x in store) o[x] = store[x]; return o; },
    set: async (o) => { const ch = {}; for (const k in o) { ch[k] = { newValue: o[k] }; store[k] = o[k]; } listeners.forEach((f) => f(ch, 'local')); } },
    onChanged: { addListener: (f) => listeners.push(f) } } };
  globalThis.__store = store;
})();`;

export async function load(page, html, settings = {}, rate = '5.0000') {
  await page.setContent(html);
  await page.evaluate(STUB);
  await page.evaluate(([s, r]) => { __store.settings = s; __store.rate = { source: 'ecb', rate: r, date: '2025-03-10', fetchedAt: 1 }; }, [settings, rate]);
  for (const s of [scripts.core, scripts.dom, scripts.content]) await page.addScriptTag({ content: s });
  await page.waitForTimeout(300);
}
export const setSettings = (page, s) => page.evaluate((v) => browser.storage.local.set({ settings: v }), s);
