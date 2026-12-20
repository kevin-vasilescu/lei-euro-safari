import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const vec = (n) => JSON.parse(readFileSync('tests/vectors/' + n, 'utf8'));
const esc = (s) => String(s).replace(/\|/g, '\\|').replace(/\u00A0/g, '[NBSP]').replace(/\u202F/g, '[NNBSP]').replace(/\u2009/g, '[THIN]');
mkdirSync('docs', { recursive: true });

let p = '# Parsing rules\n\nGenerated from `tests/vectors/parse.json` by `tools/gen_vector_docs.mjs`. Do not edit by hand.\n\n';
p += 'Amounts are minor units (cents or bani). A range lists both amounts.\n\n| Input | Direction | Matches |\n|---|---|---|\n';
for (const c of vec('parse.json')) {
  const m = c.expect.length
    ? c.expect.map((e) => esc(e.original) + ' = ' + e.currency + ' ' + (e.ranges ? '[' + e.ranges.join(', ') + ']' : e.minor) + (e.negative ? ' (negative)' : '')).join('; ')
    : 'no match';
  p += '| `' + esc(c.text) + '` | ' + (c.direction || 'both') + ' | ' + m + ' |\n';
}
writeFileSync('docs/parsing-rules.md', p);

const f = vec('format.json');
let q = '# Formatting\n\nGenerated from `tests/vectors/format.json` by `tools/gen_vector_docs.mjs`. Do not edit by hand.\n\n## Money\n\n| Style | Currency | Minor units | Output |\n|---|---|---|---|\n';
for (const m of f.money) q += '| ' + m.style + ' | ' + m.currency + ' | ' + m.minor + ' | `' + esc(m.expect) + '` |\n';
q += '\n## Converted text (fixture rate ' + f.rate + ')\n\n| Page text | Settings | Result |\n|---|---|---|\n';
for (const c of f.converted) q += '| `' + esc(c.text) + '` | `' + JSON.stringify(c.settings) + '` | `' + esc(c.expect) + '` |\n';
writeFileSync('docs/formatting.md', q);
