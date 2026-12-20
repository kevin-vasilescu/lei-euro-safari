import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const core = createRequire(import.meta.url)('../../extension/core.js');
const feed = (n) => readFileSync(new URL('../fixtures/feeds/' + n, import.meta.url), 'utf8');

test('sample feed files parse or fail as expected', () => {
  assert.deepEqual(core.parseEcbXml(feed('ecb-sample.xml')), { rate: '4.9765', date: '2025-03-10' });
  assert.deepEqual(core.parseBnrXml(feed('bnr-sample.xml')), { rate: '4.9765', date: '2025-03-10' });
  assert.throws(() => core.parseEcbXml(feed('ecb-no-ron.xml')), core.RateFeedError);
  assert.throws(() => core.parseBnrXml(feed('bnr-multiplier.xml')), core.RateFeedError);
  assert.throws(() => core.parseEcbXml(feed('malformed.xml')), core.RateFeedError);
});
