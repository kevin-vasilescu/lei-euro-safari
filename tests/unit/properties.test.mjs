import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const core = createRequire(import.meta.url)('../../extension/core.js');

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const RATES = ['1.0000', '2.5000', '4.0000', '4.9765', '5.0000', '19.999999', '7'];

test('zero, monotonicity and drift bounds', () => {
  const r = rng(1);
  for (const rs of RATES) {
    const rate = core.parseRate(rs);
    for (const cur of ['EUR', 'RON']) assert.equal(core.convert(0n, cur, rate), 0n);
    let prev = -1n;
    for (let i = 0n; i < 400n; i++) {
      const v = core.convert(i * 37n, 'EUR', rate);
      assert.ok(v >= prev);
      prev = v;
    }
    for (let k = 0; k < 300; k++) {
      const x = BigInt(Math.floor(r() * 1e8));
      // EUR -> RON -> EUR: error <= 0.5 / rate + 0.5 <= 1 cent because rate >= 1
      const back = core.convert(core.convert(x, 'EUR', rate), 'RON', rate);
      assert.ok((back > x ? back - x : x - back) <= 1n);
      // RON -> EUR -> RON: drift <= rate / 2 + 0.5 bani, checked exactly as 2 * drift * den <= num + den
      const rb = core.convert(core.convert(x, 'RON', rate), 'EUR', rate);
      const d = rb > x ? rb - x : x - rb;
      assert.ok(2n * d * rate.den <= rate.num + rate.den);
    }
  }
});

test('format shape and parse round trip', () => {
  const r = rng(2);
  for (let k = 0; k < 500; k++) {
    const minor = BigInt(Math.floor(r() * 1e11));
    for (const cur of ['EUR', 'RON']) {
      assert.match(core.formatMoney(minor, cur, 'ro'), /^-?\d{1,3}(\.\d{3})*,\d{2} (€|lei)$/);
      assert.match(core.formatMoney(minor, cur, 'en'), /^-?(€|RON )\d{1,3}(,\d{3})*\.\d{2}$/);
      for (const st of ['ro', 'en']) {
        const text = core.formatMoney(minor, cur, st);
        const [m] = core.findPrices(text);
        assert.equal(m.minor, minor, text);
        assert.equal(m.currency, cur);
      }
    }
  }
});

test('findPrices structural properties', () => {
  const r = rng(3);
  const frags = ['12,99 lei', '€5', '1.234,56 EUR', 'abc ', ' - ', '10-20 €', 'RON 7', '2025-03-10', '0,999 lei', ' ', '99 de lei', '3 euro', '-4 lei'];
  for (let k = 0; k < 400; k++) {
    let text = '';
    for (let j = 0; j < 1 + Math.floor(r() * 6); j++) text += frags[Math.floor(r() * frags.length)] + ' ';
    const all = core.findPrices(text);
    let end = 0;
    for (const m of all) {
      assert.ok(m.start >= end);
      assert.equal(text.slice(m.start, m.end), m.original);
      end = m.end;
    }
    const wrapped = core.findPrices('Total: ' + text + ' !');
    assert.deepEqual(wrapped.map((m) => [m.currency, m.minor, m.ranges]), all.map((m) => [m.currency, m.minor, m.ranges]));
    for (const dir of ['eur-to-ron', 'ron-to-eur']) {
      const sub = core.findPrices(text, { direction: dir });
      for (const m of sub) assert.ok(all.some((a) => a.start === m.start && a.end === m.end));
    }
  }
});

test('hostDisabled monotone, parseRate round trip, parsers never throw other errors', () => {
  const r = rng(4);
  const names = ['a.com', 'b.ro', 'shop.a.com', 'x.y.z'];
  for (let k = 0; k < 200; k++) {
    const host = names[Math.floor(r() * 4)];
    const list = names.filter(() => r() < 0.4);
    const extra = names[Math.floor(r() * 4)];
    if (core.hostDisabled(host, list)) assert.ok(core.hostDisabled(host, [...list, extra]));
  }
  for (let k = 0; k < 300; k++) {
    const dec = Math.floor(r() * 7);
    const s = String(1 + Math.floor(r() * 19)) + (dec ? '.' + String(Math.floor(r() * 10 ** dec)).padStart(dec, '0') : '');
    const p = core.parseRate(s);
    assert.equal(p.num, BigInt(s.replace('.', '')));
    assert.equal(p.den, 10n ** BigInt(dec));
  }
  const alphabet = ['<Cube ', 'time="2025-03-10" ', 'currency="RON" ', 'rate="4.9" ', '>', '</Cube>', '<Rate currency="EUR">', '</Rate>', 'x', ' ', '"', 'date="2025-01-01" '];
  for (let k = 0; k < 500; k++) {
    let s = '';
    for (let j = 0; j < Math.floor(r() * 12); j++) s += alphabet[Math.floor(r() * alphabet.length)];
    for (const f of [core.parseEcbXml, core.parseBnrXml]) {
      try { f(s); } catch (e) { assert.ok(e instanceof core.RateFeedError); }
    }
  }
});
