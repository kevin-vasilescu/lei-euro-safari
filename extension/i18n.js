(function (root) {
  'use strict';
  const api = root.browser ?? root.chrome;
  const stubbed = root.__LEI_EURO_MESSAGES__;
  function t(key, subs) {
    if (stubbed && stubbed[key] !== undefined) {
      return (subs || []).reduce((s, v, i) => s.replace('$' + ['RATE', 'SOURCE', 'DATE'][i] + '$', v), stubbed[key]);
    }
    return api.i18n.getMessage(key, subs) || key;
  }
  function apply(doc) {
    for (const el of doc.querySelectorAll('[data-i18n]')) el.textContent = t(el.getAttribute('data-i18n'));
    for (const el of doc.querySelectorAll('[data-i18n-label]')) el.setAttribute('aria-label', t(el.getAttribute('data-i18n-label')));
    for (const el of doc.querySelectorAll('[data-i18n-placeholder]')) el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
  }
  root.LeiEuroI18n = { t, apply };
})(globalThis);
