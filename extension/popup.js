(function () {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;
  const core = globalThis.LeiEuroCore;
  const i18n = globalThis.LeiEuroI18n;
  const $ = (id) => document.getElementById(id);
  let settings = core.DEFAULT_SETTINGS;
  let host = '';
  let from = 'RON';
  let rate = null;

  function today() { return new Date().toISOString().slice(0, 10); }

  function renderResult() {
    const raw = $('amount').value.trim();
    const m = core.findPrices(raw + ' ' + (from === 'EUR' ? 'EUR' : 'RON'))[0];
    $('from').textContent = from;
    if (!m || !rate) { $('result').textContent = ''; return; }
    const to = from === 'EUR' ? 'RON' : 'EUR';
    const out = core.convert(m.minor, from, core.parseRate(rate.rate, { min: 0.01, max: 100 }));
    $('result').textContent = core.formatMoney(out, to, settings.numberStyle);
  }

  function renderRate() {
    if (!rate) { $('rate').textContent = ''; return; }
    const src = rate.source === 'bundled snapshot' ? i18n.t('bundled') : rate.source.toUpperCase();
    let line = i18n.t('rateLine', [rate.rate, src, rate.date]);
    if (core.isStale(rate.date, today())) line += ' [' + i18n.t('stale') + ']';
    $('rate').textContent = line;
  }

  function render() {
    $('enabled').checked = settings.enabled;
    $('site').checked = !core.hostDisabled(host, settings.disabledHosts);
    $('direction').value = settings.direction;
    $('mode').value = settings.mode;
    renderRate();
    renderResult();
  }

  async function save(patch) {
    settings = core.normalizeSettings(Object.assign({}, settings, patch));
    await api.storage.local.set({ settings });
    render();
  }

  async function init() {
    i18n.apply(document);
    const data = await api.storage.local.get(['settings', 'rate']);
    settings = core.normalizeSettings(data.settings || {});
    rate = data.rate || null;
    try {
      const tabs = await api.tabs.query({ active: true, currentWindow: true });
      host = tabs[0] && tabs[0].url ? new URL(tabs[0].url).hostname : '';
    } catch (e) { host = ''; }
    if (!host && globalThis.__LEI_EURO_HOST__) host = globalThis.__LEI_EURO_HOST__;
    $('enabled').addEventListener('change', (e) => save({ enabled: e.target.checked }));
    $('site').addEventListener('change', (e) => {
      const list = settings.disabledHosts.filter((h) => h !== host);
      if (!e.target.checked && host) list.push(host);
      save({ disabledHosts: list });
    });
    $('direction').addEventListener('change', (e) => save({ direction: e.target.value }));
    $('mode').addEventListener('change', (e) => save({ mode: e.target.value }));
    $('amount').addEventListener('input', renderResult);
    $('swap').addEventListener('click', () => { from = from === 'RON' ? 'EUR' : 'RON'; renderResult(); });
    $('refresh').addEventListener('click', async () => {
      await api.runtime.sendMessage({ type: 'refresh' });
      rate = (await api.storage.local.get(['rate'])).rate || rate;
      renderRate();
      renderResult();
    });
    render();
  }
  init();
})();
