(function () {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;
  const core = globalThis.LeiEuroCore;
  const rates = globalThis.LeiEuroRates;

  async function refresh(manual) {
    const data = await api.storage.local.get(['settings', 'rate']);
    const settings = core.normalizeSettings(data.settings || {});
    const now = new Date();
    if (!manual && !rates.needsRefresh(data.rate, now) && settings.rateSource !== 'custom') return { ok: true, skipped: true };
    return rates.refreshRate(settings, (u) => fetch(u), now, api.storage.local, manual);
  }

  api.runtime.onInstalled.addListener(() => {
    refresh(true);
    if (api.alarms) api.alarms.create('refresh-rate', { periodInMinutes: 60 });
  });
  api.runtime.onStartup.addListener(() => {
    refresh(false);
    if (api.alarms) api.alarms.create('refresh-rate', { periodInMinutes: 60 });
  });
  if (api.alarms) api.alarms.onAlarm.addListener((a) => { if (a.name === 'refresh-rate') refresh(false); });
  api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg && msg.type === 'refresh') {
      refresh(true).then(sendResponse);
      return true;
    }
    return false;
  });
})();
