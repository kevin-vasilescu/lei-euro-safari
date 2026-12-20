import { execFileSync } from 'node:child_process';
import { statSync, readFileSync } from 'node:fs';

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);
const required = ['README.md', 'LICENSE', 'extension/manifest.json', 'extension/core.js', 'extension/dom.js', 'extension/content.js',
  'extension/rates.js', 'extension/background.js', 'extension/popup.html', 'extension/options.html', 'extension/data/rates.snapshot.json'];
let bad = 0;
const fail = (m) => { console.error(m); bad++; };
for (const r of required) if (!files.includes(r)) fail('missing or untracked: ' + r);
const lower = new Map();
const perDir = {};
for (const f of files) {
  const s = statSync(f);
  if (s.size === 0) fail('empty file: ' + f);
  if (s.size > 2 * 1024 * 1024) fail('over 2 MB: ' + f);
  if (f.length > 120) fail('path too long: ' + f);
  if (lower.has(f.toLowerCase())) fail('case clash: ' + f);
  lower.set(f.toLowerCase(), f);
  const top = f.includes('/') ? f.split('/')[0] : '(root)';
  perDir[top] = (perDir[top] || 0) + 1;
}
const m = JSON.parse(readFileSync('extension/manifest.json', 'utf8'));
if (m.version !== JSON.parse(readFileSync('package.json', 'utf8')).version) fail('version mismatch');
process.stdout.write('tracked files: ' + files.length + '\n' + Object.entries(perDir).map(([k, v]) => k + ': ' + v).join('\n') + '\n');
process.exit(bad ? 1 : 0);
