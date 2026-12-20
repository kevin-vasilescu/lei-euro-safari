(function (root) {
  'use strict';
  const URLS = {
    ecb: 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml',
    bnr: 'https://www.bnr.ro/nbrfxrates.xml'
  };
  const MAX_AGE_MS = 6 * 3600 * 1000;
  const MIN_GAP_MS = 5 * 60 * 1000;

  /**
   * Fetches and stores the rate for the chosen source.
   * @param {object} settings normalized settings
   * @param {function} fetchImpl fetch-compatible function
   * @param {Date} now
   * @param {object} storage storage.local-like object
   * @param {boolean} [manual] bypass the 5-minute spacing
   */
  async function refreshRate(settings, fetchImpl, now, storage, manual) {
    const core = root.LeiEuroCore;
    const prev = (await storage.get(['rate', 'fetchedAt'])).rate;
    const today = now.toISOString().slice(0, 10);
    if (settings.rateSource === 'custom') {
      if (!settings.customRate) return { ok: false };
      await storage.set({ rate: { source: 'custom', rate: settings.customRate, date: today, fetchedAt: now.getTime() }, lastError: '' });
      return { ok: true };
    }
    const last = prev && prev.fetchedAt && prev.source === settings.rateSource ? prev.fetchedAt : 0;
    if (!manual && now.getTime() - last < MIN_GAP_MS) return { ok: true, skipped: true };
    try {
      const res = await fetchImpl(URLS[settings.rateSource]);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const text = await res.text();
      const parsed = settings.rateSource === 'ecb' ? core.parseEcbXml(text) : core.parseBnrXml(text);
      await storage.set({ rate: { source: settings.rateSource, rate: parsed.rate, date: parsed.date, fetchedAt: now.getTime() }, lastError: '' });
      return { ok: true };
    } catch (e) {
      await storage.set({ lastError: String(e && e.message ? e.message : e).slice(0, 120) });
      return { ok: false };
    }
  }

  function needsRefresh(rate, now) {
    return !rate || now.getTime() - rate.fetchedAt > MAX_AGE_MS;
  }

  /**
   * Returns the stored rate or the bundled snapshot.
   * @param {object} storage storage.local-like object
   * @param {function} loadSnapshot async function returning the snapshot object
   */
  async function getEffectiveRate(storage, loadSnapshot) {
    const stored = (await storage.get(['rate'])).rate;
    if (stored) return stored;
    const snap = await loadSnapshot();
    return { source: 'bundled snapshot', rate: snap.rate, date: snap.date, fetchedAt: 0 };
  }

  const api = { URLS, refreshRate, needsRefresh, getEffectiveRate };
  root.LeiEuroRates = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
