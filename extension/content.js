(function () {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;
  const core = globalThis.LeiEuroCore;
  const dom = globalThis.LeiEuroDom;
  let observer = null;

  function run(settingsRaw, rate) {
    const settings = core.normalizeSettings(settingsRaw);
    if (observer) { observer.stop(); observer = null; }
    dom.restoreTree(document.body);
    if (!settings.enabled || core.hostDisabled(location.hostname, settings.disabledHosts) || !rate) return;
    const cfg = { info: rate, settings };
    dom.convertTree(document.body, cfg.info, cfg.settings);
    observer = dom.observe(document, () => cfg);
  }

  function load() {
    api.storage.local.get(['settings', 'rate']).then((data) => {
      const rate = data.rate || null;
      run(data.settings || {}, rate);
    });
  }

  load();
  api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.settings || changes.rate)) load();
  });
})();
