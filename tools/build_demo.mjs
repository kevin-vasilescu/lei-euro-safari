import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const snap = JSON.parse(readFileSync('extension/data/rates.snapshot.json', 'utf8'));
mkdirSync('docs/demo/assets', { recursive: true });
for (const f of ['core.js', 'dom.js']) copyFileSync('extension/' + f, 'docs/demo/assets/' + f);
writeFileSync('docs/demo/assets/demo-data.js', 'globalThis.LEI_EURO_SNAPSHOT = ' + JSON.stringify(snap) + ';\n');
