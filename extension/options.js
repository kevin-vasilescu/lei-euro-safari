(function () {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;
  const core = globalThis.LeiEuroCore;
  const i18n = globalThis.LeiEuroI18n;
  const $ = (id) => document.getElementById(id);
  let settings = core.DEFAULT_SETTINGS;

  async function save(patch) {
    settings = core.normalizeSettings(Object.assign({}, settings, patch));
    await api.storage.local.set({ settings });
    render();
  }

  function renderHosts() {
    const ul = $('hostList');
    ul.textContent = '';
    for (const h of settings.disabledHosts) {
      const li = document.createElement('li');
      li.appendChild(document.createTextNode(h + ' '));
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = i18n.t('remove');
      b.setAttribute('aria-label', i18n.t('remove') + ' ' + h);
      b.addEventListener('click', () => save({ disabledHosts: settings.disabledHosts.filter((x) => x !== h) }));
      li.appendChild(b);
      ul.appendChild(li);
    }
  }

  function render() {
    $('enabled').checked = settings.enabled;
    for (const k of ['direction', 'mode', 'numberStyle', 'rateSource']) $(k).value = settings[k];
    $('customRate').value = settings.customRate;
    renderHosts();
  }

  async function init() {
    i18n.apply(document);
    settings = core.normalizeSettings((await api.storage.local.get(['settings'])).settings || {});
    $('enabled').addEventListener('change', (e) => save({ enabled: e.target.checked }));
    for (const k of ['direction', 'mode', 'numberStyle', 'rateSource']) $(k).addEventListener('change', (e) => save({ [k]: e.target.value }));
    $('customRate').addEventListener('change', (e) => {
      const v = e.target.value.trim();
      if (v === '' || !core.parseRate(v, { min: 0.01, max: 100 }).error) {
        $('rateError').textContent = '';
        save({ customRate: v });
      } else {
        $('rateError').textContent = i18n.t('invalidRate');
      }
    });
    $('addHost').addEventListener('click', () => {
      const v = $('hostInput').value.trim().toLowerCase();
      if (!/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(v)) { $('hostError').textContent = i18n.t('invalidHost'); return; }
      $('hostError').textContent = '';
      $('hostInput').value = '';
      save({ disabledHosts: settings.disabledHosts.concat([v]) });
    });
    $('reset').addEventListener('click', () => save(core.DEFAULT_SETTINGS));
    render();
  }
  init();
})();
