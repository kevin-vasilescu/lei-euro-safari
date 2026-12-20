import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const ext = (p) => new URL('../../extension/' + p, import.meta.url);
const json = (p) => JSON.parse(readFileSync(ext(p), 'utf8'));

test('manifest references existing files and matches package version', () => {
  const m = json('manifest.json');
  const files = [...Object.values(m.icons), ...m.background.scripts, ...m.content_scripts[0].js, ...m.content_scripts[0].css,
    m.action.default_popup, m.options_ui.page, ...Object.values(m.action.default_icon)];
  for (const f of files) assert.ok(existsSync(ext(f)), f);
  assert.equal(m.version, JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')).version);
});

test('icons have the right PNG dimensions', () => {
  const m = json('manifest.json');
  for (const [size, f] of Object.entries(m.icons)) {
    const b = readFileSync(ext(f));
    assert.equal(b.readUInt32BE(16), Number(size));
    assert.equal(b.readUInt32BE(20), Number(size));
  }
});

test('locales have identical keys, no empty values, and all keys used exist', () => {
  const en = json('_locales/en/messages.json');
  const ro = json('_locales/ro/messages.json');
  assert.deepEqual(Object.keys(en).sort(), Object.keys(ro).sort());
  for (const l of [en, ro]) for (const v of Object.values(l)) assert.ok(v.message.length > 0);
  const used = new Set();
  for (const f of ['manifest.json', 'popup.html', 'options.html']) {
    const t = readFileSync(ext(f), 'utf8');
    for (const m of t.matchAll(/__MSG_(\w+)__/g)) used.add(m[1]);
    for (const m of t.matchAll(/data-i18n(?:-label|-placeholder)?="(\w+)"/g)) used.add(m[1]);
  }
  for (const k of used) assert.ok(k in en, k);
});
