(function () {
  'use strict';
  const core = globalThis.LeiEuroCore;
  const dom = globalThis.LeiEuroDom;
  const snap = globalThis.LEI_EURO_SNAPSHOT;
  const $ = (id) => document.getElementById(id);
  const target = $('content');

  $('rate').value = snap.rate;
  $('rateNote').textContent = 'illustrative: bundled snapshot of ' + snap.source.toUpperCase() + ' ' + snap.date;

  function run() {
    dom.restoreTree(target);
    const parsed = core.parseRate($('rate').value.trim(), { min: 0.01, max: 100 });
    $('rateError').textContent = parsed.error || '';
    if (parsed.error || !$('on').checked) return;
    const settings = core.normalizeSettings({
      direction: $('direction').value, mode: $('mode').value, numberStyle: $('numberStyle').value
    });
    dom.convertTree(target, { rate: $('rate').value.trim(), source: snap.source.toUpperCase(), date: snap.date }, settings);
  }
  for (const id of ['direction', 'mode', 'numberStyle', 'on']) $(id).addEventListener('change', run);
  $('rate').addEventListener('input', run);
  run();
})();
