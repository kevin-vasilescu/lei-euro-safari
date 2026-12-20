import { readdirSync, readFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const banned = /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|console\.log|TODO/;
function walk(d) {
  return readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
let bad = 0;
for (const f of walk('extension').filter((x) => x.endsWith('.js'))) {
  const t = readFileSync(f, 'utf8');
  if (banned.test(t)) { console.error('forbidden API in ' + f); bad++; }
  try { execFileSync('node', ['--check', f]); } catch (e) { console.error('syntax error in ' + f); bad++; }
}
process.exit(bad ? 1 : 0);
