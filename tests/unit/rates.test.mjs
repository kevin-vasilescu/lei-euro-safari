import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
globalThis.LeiEuroCore = require('../../extension/core.js');
const rates = require('../../extension/rates.js');

function memory(init = {}) {
  const store = { ...init };
  return {
    store,
    get: async (k) => Object.fromEntries([].concat(k).filter((x) => x in store).map((x) => [x, store[x]])),
    set: async (o) => Object.assign(store, o)
  };
}
const xml = '<Cube><Cube time="2025-03-10"><Cube currency="RON" rate="4.9765"/></Cube></Cube>';

test('refresh stores a parsed rate', async () => {
  const st = memory();
  const res = await rates.refreshRate({ rateSource: 'ecb' }, async () => ({ ok: true, text: async () => xml }), new Date(1e12), st, true);
  assert.equal(res.ok, true);
  assert.equal(st.store.rate.rate, '4.9765');
  assert.equal(st.store.rate.date, '2025-03-10');
});

test('failure keeps the previous rate and records a short error', async () => {
  const prev = { source: 'ecb', rate: '5.0000', date: '2025-03-01', fetchedAt: 1 };
  const st = memory({ rate: prev });
  const res = await rates.refreshRate({ rateSource: 'ecb' }, async () => { throw new Error('offline'); }, new Date(1e12), st, true);
  assert.equal(res.ok, false);
  assert.deepEqual(st.store.rate, prev);
  assert.equal(st.store.lastError, 'offline');
});

test('automatic refresh is spaced by five minutes', async () => {
  const now = new Date(1e12);
  const st = memory({ rate: { source: 'ecb', rate: '5.0000', date: '2025-03-01', fetchedAt: now.getTime() - 60000 } });
  let calls = 0;
  await rates.refreshRate({ rateSource: 'ecb' }, async () => { calls++; return { ok: true, text: async () => xml }; }, now, st, false);
  assert.equal(calls, 0);
});

test('custom source uses the custom rate and falls back to snapshot when nothing is stored', async () => {
  const st = memory();
  await rates.refreshRate({ rateSource: 'custom', customRate: '4.8' }, async () => { throw new Error('no'); }, new Date('2026-12-21T10:00:00Z'), st, true);
  assert.deepEqual([st.store.rate.rate, st.store.rate.date], ['4.8', '2026-12-21']);
  const eff = await rates.getEffectiveRate(memory(), async () => ({ rate: '5.3497', date: '2026-12-18' }));
  assert.equal(eff.source, 'bundled snapshot');
});
