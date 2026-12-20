import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const core = createRequire(import.meta.url)('../../extension/core.js');
const vec = (n) => JSON.parse(readFileSync(new URL('../vectors/' + n, import.meta.url), 'utf8'));

test('parse vectors (at least 60)', () => {
  const cases = vec('parse.json');
  assert.ok(cases.length >= 60);
  for (const c of cases) {
    const got = core.findPrices(c.text, c.direction ? { direction: c.direction } : undefined);
    assert.equal(got.length, c.expect.length, JSON.stringify(c.text));
    got.forEach((g, i) => {
      const e = c.expect[i];
      assert.equal(g.original, e.original, JSON.stringify(c.text));
      assert.equal(g.currency, e.currency);
      assert.equal(g.negative, e.negative);
      if (e.ranges) assert.deepEqual(g.ranges, e.ranges.map(BigInt));
      else assert.equal(g.minor, BigInt(e.minor));
      assert.equal(c.text.slice(g.start, g.end), g.original);
    });
  }
});

test('convert vectors', () => {
  for (const v of vec('convert.json')) {
    const rate = core.parseRate(v.rate);
    assert.equal(core.convert(BigInt(v.minor), v.from_, rate), BigInt(v.expect), JSON.stringify(v));
  }
});

test('format vectors', () => {
  const v = vec('format.json');
  for (const m of v.money) assert.equal(core.formatMoney(BigInt(m.minor), m.currency, m.style), m.expect);
  for (const c of v.converted) {
    const [match] = core.findPrices(c.text);
    assert.equal(core.formatConverted(match, v.rate, c.settings), c.expect);
  }
});

test('rate feed vectors', () => {
  const v = vec('rates.json');
  const parse = (k, t) => (k === 'ecb' ? core.parseEcbXml(t) : core.parseBnrXml(t));
  for (const o of v.ok) assert.deepEqual(parse(o.kind, o.text), { rate: o.rate, date: o.date });
  for (const e of v.errors) assert.throws(() => parse(e.kind, e.text), core.RateFeedError, e.text.slice(0, 80));
  for (const r of v.rateParse) {
    const p = core.parseRate(r.text);
    assert.equal(p.num, BigInt(r.num));
    assert.equal(p.den, BigInt(r.den));
  }
  for (const r of v.rateErrors) assert.ok(core.parseRate(r).error, r);
});

test('host and staleness vectors', () => {
  const v = vec('hosts.json');
  for (const [h, want] of v.cases) assert.equal(core.hostDisabled(h, v.list), want, h);
  for (const h of v.emptyList) assert.equal(core.hostDisabled(h, []), false);
  assert.equal(core.isStale('2025-03-07', '2025-03-12'), false);
  assert.equal(core.isStale('2025-03-06', '2025-03-12'), true);
  assert.equal(core.isStale('2025-03-12', '2025-03-12'), false);
});

test('settings normalization', () => {
  assert.deepEqual(core.normalizeSettings({}), core.DEFAULT_SETTINGS);
  const s = core.normalizeSettings({ direction: 'x', mode: 'replace', customRate: '4,5', disabledHosts: ['A.com', 'a.com', 'bad host', 5], junk: 1 });
  assert.equal(s.direction, 'both');
  assert.equal(s.mode, 'replace');
  assert.equal(s.customRate, '');
  assert.deepEqual(s.disabledHosts, ['a.com']);
  assert.equal('junk' in s, false);
});
