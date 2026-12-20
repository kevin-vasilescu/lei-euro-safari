(function (root) {
  'use strict';

  const SPACES = '\u00A0\u202F\u2009 ';
  const SEP_CLASS = '[.,\\u00A0\\u202F\\u2009 ]';
  const NUM_RE = new RegExp(
    '(?:\\d{1,3}(?:' + SEP_CLASS + '\\d{3})*(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)(?!\\d)', 'y');
  const RANGE_RE = /[ ]?[-\u2013\u2014][ ]?/y;
  const DASHES = '-\u2013\u2014';
  const CURRENCIES = ['EUR', 'RON'];
  const SUFFIX_TOKENS = [
    ['euros', 'EUR'], ['euro', 'EUR'], ['eur', 'EUR'], ['ron', 'RON'], ['lei', 'RON'], ['leu', 'RON']
  ];
  const LETTER = /\p{L}/u;
  const DIGIT = /[0-9]/;

  class RateFeedError extends Error {}

  const isDigit = (ch) => ch !== undefined && DIGIT.test(ch);
  const isLetter = (ch) => ch !== undefined && LETTER.test(ch);
  const isSpace = (ch) => ch !== undefined && SPACES.includes(ch);

  /**
   * Parses a decimal rate string (RON per 1 EUR).
   * @param {string} text e.g. "4.9765"
   * @param {{min?: number, max?: number}} [opts] sanity bounds, default 1..20
   * @returns {{num: bigint, den: bigint} | {error: string}}
   */
  function parseRate(text, opts) {
    const min = opts && opts.min !== undefined ? opts.min : 1;
    const max = opts && opts.max !== undefined ? opts.max : 20;
    if (typeof text !== 'string' || !/^\d+(\.\d{1,6})?$/.test(text.trim())) {
      return { error: 'Rate must be a number with 1 to 6 decimals, using a dot.' };
    }
    const t = text.trim();
    const dot = t.indexOf('.');
    const decimals = dot < 0 ? 0 : t.length - dot - 1;
    const num = BigInt(t.replace('.', ''));
    const den = 10n ** BigInt(decimals);
    if (num * 100n < BigInt(Math.round(min * 100)) * den || num * 100n > BigInt(Math.round(max * 100)) * den) {
      return { error: 'Rate must be between ' + min + ' and ' + max + '.' };
    }
    return { num, den };
  }

  function roundHalfUp(n, d) {
    return (2n * n + d) / (2n * d);
  }

  /**
   * Converts minor units using integer arithmetic only, rounding half up.
   * @param {bigint} minor non-negative amount in cents or bani
   * @param {'EUR'|'RON'} from source currency
   * @param {{num: bigint, den: bigint}} rate
   * @returns {bigint}
   */
  function convert(minor, from, rate) {
    const neg = minor < 0n;
    const abs = neg ? -minor : minor;
    const out = from === 'EUR'
      ? roundHalfUp(abs * rate.num, rate.den)
      : roundHalfUp(abs * rate.den, rate.num);
    return neg ? -out : out;
  }

  /**
   * Interprets the digits and separators of one number candidate.
   * @param {string} s candidate text
   * @returns {bigint | null} minor units, or null if rejected
   */
  function interpretNumber(s) {
    const seps = [];
    for (let i = 0; i < s.length; i++) if (!isDigit(s[i])) seps.push({ ch: s[i], i });
    let decimals = '';
    let intEnd = s.length;
    if (seps.length) {
      const last = seps[seps.length - 1];
      if (s.length - last.i - 1 !== 3) {
        if (last.ch !== '.' && last.ch !== ',') return null;
        decimals = s.slice(last.i + 1);
        intEnd = last.i;
        seps.pop();
      }
    }
    const kinds = new Set(seps.map((x) => x.ch));
    if (kinds.size > 1) return null;
    if (decimals && kinds.has(s[intEnd])) return null;
    if (seps.length && s[0] === '0') return null;
    const intDigits = s.slice(0, intEnd).replace(/\D/g, '');
    if (intDigits.length === 0 || intDigits.length > 12) return null;
    return BigInt(intDigits) * 100n + BigInt(decimals.padEnd(2, '0') || '0');
  }

  function detectPrefix(text, start, lastEnd) {
    let j = start;
    if (isSpace(text[j - 1])) j--;
    if (text[j - 1] === '\u20AC' && j - 1 >= lastEnd) return { currency: 'EUR', start: j - 1 };
    const word = text.slice(j - 3, j).toLowerCase();
    if ((word === 'eur' || word === 'ron') && j - 3 >= lastEnd && !isLetter(text[j - 4])) {
      return { currency: word.toUpperCase(), start: j - 3 };
    }
    return null;
  }

  function detectSuffix(text, pos) {
    let p = pos;
    if (isSpace(text[p])) p++;
    if (text[p] === '\u20AC') return { currency: 'EUR', end: p + 1 };
    for (const [tok, cur] of SUFFIX_TOKENS) {
      if (text.slice(p, p + tok.length).toLowerCase() === tok && !isLetter(text[p + tok.length])) {
        return { currency: cur, end: p + tok.length };
      }
    }
    return null;
  }

  function startAllowed(text, i) {
    const prev = text[i - 1];
    if (prev === undefined) return true;
    if (isDigit(prev)) return false;
    if ((prev === '.' || prev === ',' || DASHES.includes(prev)) && isDigit(text[i - 2])) return false;
    return true;
  }

  function tryMatch(text, start, end, lastEnd) {
    const first = interpretNumber(text.slice(start, end));
    if (first === null) return null;
    const pre = detectPrefix(text, start, lastEnd);
    let amounts = [first];
    let numEnd = end;
    let suf = null;

    RANGE_RE.lastIndex = end;
    const rm = RANGE_RE.exec(text);
    if (rm) {
      NUM_RE.lastIndex = end + rm[0].length;
      const mb = NUM_RE.exec(text);
      if (mb) {
        const bEnd = end + rm[0].length + mb[0].length;
        const second = interpretNumber(mb[0]);
        const chained = DASHES.includes(text[bEnd] || '#') && isDigit(text[bEnd + 1]);
        if (second !== null && !chained) {
          const sufB = detectSuffix(text, bEnd);
          if (pre || sufB) {
            amounts = [first, second];
            numEnd = bEnd;
            suf = sufB;
          }
        }
      }
    }
    if (amounts.length === 1) suf = detectSuffix(text, end);

    let currency;
    let s = start;
    let e = numEnd;
    if (pre && suf) {
      if (pre.currency !== suf.currency) return null;
      currency = pre.currency; s = pre.start; e = suf.end;
    } else if (pre) {
      currency = pre.currency; s = pre.start;
    } else if (suf) {
      currency = suf.currency; e = suf.end;
    } else {
      return null;
    }

    let negative = false;
    const sign = text[s - 1];
    if ((sign === '-' || sign === '\u2212') && (s - 1 === 0 || /[\s(]/.test(text[s - 2]))) {
      negative = true;
      s -= 1;
    }
    const m = { start: s, end: e, original: text.slice(s, e), currency, minor: amounts[0], negative };
    if (amounts.length === 2) m.ranges = amounts;
    return m;
  }

  /**
   * Finds EUR and RON prices in text.
   * @param {string} text
   * @param {{direction?: 'both'|'ron-to-eur'|'eur-to-ron'}} [options]
   * @returns {Array<{start:number,end:number,original:string,currency:string,minor:bigint,ranges?:bigint[],negative:boolean}>}
   */
  function findPrices(text, options) {
    const direction = (options && options.direction) || 'both';
    const out = [];
    let lastEnd = 0;
    let i = 0;
    while (i < text.length) {
      if (!isDigit(text[i]) || !startAllowed(text, i)) { i++; continue; }
      NUM_RE.lastIndex = i;
      const m = NUM_RE.exec(text);
      if (!m) { i++; continue; }
      const candEnd = i + m[0].length;
      const found = tryMatch(text, i, candEnd, lastEnd);
      if (!found) { i = candEnd; continue; }
      const keep = direction === 'both' ||
        (direction === 'eur-to-ron' && found.currency === 'EUR') ||
        (direction === 'ron-to-eur' && found.currency === 'RON');
      if (keep) out.push(found);
      lastEnd = found.end;
      i = found.end;
    }
    return out;
  }

  function groupDigits(digits, sep) {
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  }

  function formatNumber(minor, style) {
    const abs = minor < 0n ? -minor : minor;
    const whole = (abs / 100n).toString();
    const frac = (abs % 100n).toString().padStart(2, '0');
    return style === 'en' ? groupDigits(whole, ',') + '.' + frac : groupDigits(whole, '.') + ',' + frac;
  }

  function wrapLabel(body, currency, style) {
    if (style === 'en') return (currency === 'EUR' ? '\u20AC' : 'RON ') + body;
    return body + ' ' + (currency === 'EUR' ? '\u20AC' : 'lei');
  }

  /**
   * Formats minor units, e.g. "1.234,56 €" (ro) or "€1,234.56" (en).
   * @param {bigint} minor
   * @param {'EUR'|'RON'} currency
   * @param {'ro'|'en'} [style]
   * @returns {string}
   */
  function formatMoney(minor, currency, style) {
    const st = style === 'en' ? 'en' : 'ro';
    return (minor < 0n ? '-' : '') + wrapLabel(formatNumber(minor, st), currency, st);
  }

  /**
   * Builds the display text for a match.
   * @param {object} match result of findPrices
   * @param {string|{num:bigint,den:bigint}} rate
   * @param {object} [settings]
   * @returns {string}
   */
  function formatConverted(match, rate, settings) {
    const s = normalizeSettings(settings || {});
    const r = typeof rate === 'string' ? parseRate(rate, { min: 0.01, max: 100 }) : rate;
    if (r.error) throw new Error(r.error);
    const target = match.currency === 'EUR' ? 'RON' : 'EUR';
    const amounts = (match.ranges || [match.minor]).map((a) => convert(a, match.currency, r));
    const body = amounts.map((a) => formatNumber(a, s.numberStyle)).join(' \u2013 ');
    const conv = (match.negative ? '-' : '') + wrapLabel(body, target, s.numberStyle);
    return s.mode === 'replace' ? '\u2248 ' + conv : match.original + ' (\u2248 ' + conv + ')';
  }

  const DEFAULT_SETTINGS = {
    enabled: true, direction: 'both', mode: 'append', numberStyle: 'ro',
    rateSource: 'ecb', customRate: '', disabledHosts: []
  };

  /**
   * Fills defaults and drops unknown or invalid values.
   * @param {object} input
   * @returns {object}
   */
  function normalizeSettings(input) {
    const src = input && typeof input === 'object' ? input : {};
    const pick = (key, allowed) => (allowed.includes(src[key]) ? src[key] : DEFAULT_SETTINGS[key]);
    let customRate = '';
    if (typeof src.customRate === 'string' && !parseRate(src.customRate, { min: 0.01, max: 100 }).error) {
      customRate = src.customRate.trim();
    }
    const hosts = [];
    if (Array.isArray(src.disabledHosts)) {
      for (const h of src.disabledHosts) {
        const host = typeof h === 'string' ? h.trim().toLowerCase() : '';
        if (/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(host) && !hosts.includes(host)) hosts.push(host);
      }
    }
    return {
      enabled: typeof src.enabled === 'boolean' ? src.enabled : true,
      direction: pick('direction', ['both', 'ron-to-eur', 'eur-to-ron']),
      mode: pick('mode', ['append', 'replace']),
      numberStyle: pick('numberStyle', ['ro', 'en']),
      rateSource: pick('rateSource', ['ecb', 'bnr', 'custom']),
      customRate,
      disabledHosts: hosts
    };
  }

  /**
   * @param {string} hostname
   * @param {string[]} list
   * @returns {boolean}
   */
  function hostDisabled(hostname, list) {
    const h = String(hostname).toLowerCase();
    return (list || []).some((e) => h === e || h.endsWith('.' + e));
  }

  function toDayNumber(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return NaN;
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    const d = new Date(t);
    return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t / 86400000 : NaN;
  }

  /**
   * @param {string} rateDate ISO date
   * @param {string} today ISO date
   * @param {number} [maxDays]
   * @returns {boolean}
   */
  function isStale(rateDate, today, maxDays) {
    return toDayNumber(today) - toDayNumber(rateDate) > (maxDays === undefined ? 5 : maxDays);
  }

  function attrs(tag) {
    const out = {};
    const re = /([A-Za-z_:][\w:.-]*)\s*=\s*"([^"]*)"/g;
    let m;
    while ((m = re.exec(tag)) !== null) out[m[1]] = m[2];
    return out;
  }

  function finishFeed(label, rate, date) {
    if (!date) throw new RateFeedError(label + ': no valid date found');
    if (Number.isNaN(toDayNumber(date))) throw new RateFeedError(label + ': bad date "' + date + '"');
    if (rate === null) throw new RateFeedError(label + ': no rate for the currency');
    const parsed = parseRate(rate);
    if (parsed.error) throw new RateFeedError(label + ': unusable rate "' + rate + '"');
    return { rate, date };
  }

  /**
   * @param {string} text ECB daily XML
   * @returns {{rate: string, date: string}}
   */
  function parseEcbXml(text) {
    let date = null;
    let rate = null;
    const re = /<Cube\b([^>]*)>/g;
    let m;
    while ((m = re.exec(String(text))) !== null) {
      const a = attrs(m[1]);
      if (a.time !== undefined) date = a.time;
      if (a.currency === 'RON' && a.rate !== undefined) rate = a.rate;
    }
    return finishFeed('ECB', rate, date);
  }

  /**
   * @param {string} text BNR XML
   * @returns {{rate: string, date: string}}
   */
  function parseBnrXml(text) {
    const src = String(text);
    let date = null;
    let rate = null;
    const cube = /<Cube\b([^>]*)>/.exec(src);
    if (cube) date = attrs(cube[1]).date || null;
    const re = /<Rate\b([^>]*)>([^<]*)<\/Rate>/g;
    let m;
    while ((m = re.exec(src)) !== null) {
      const a = attrs(m[1]);
      if (a.currency !== 'EUR') continue;
      if (a.multiplier !== undefined && a.multiplier !== '1') {
        throw new RateFeedError('BNR: EUR rate has multiplier ' + a.multiplier);
      }
      rate = m[2].trim();
    }
    return finishFeed('BNR', rate, date);
  }

  const api = {
    CURRENCIES, DEFAULT_SETTINGS, RateFeedError, parseRate, convert, findPrices, formatMoney,
    formatConverted, normalizeSettings, hostDisabled, isStale, parseEcbXml, parseBnrXml
  };
  root.LeiEuroCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
