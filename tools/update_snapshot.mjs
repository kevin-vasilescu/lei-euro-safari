import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const core = createRequire(import.meta.url)('../extension/core.js');

const feeds = [
  ['ecb', 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml', core.parseEcbXml],
  ['bnr', 'https://www.bnr.ro/nbrfxrates.xml', core.parseBnrXml]
];
for (const [source, url, parse] of feeds) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const { rate, date } = parse(await res.text());
    const snap = { source, rate, date, generatedAt: new Date().toISOString().slice(0, 10) };
    writeFileSync('extension/data/rates.snapshot.json', JSON.stringify(snap, null, 2) + '\n');
    process.stdout.write('snapshot written: ' + JSON.stringify(snap) + '\n');
    process.exit(0);
  } catch (e) {
    process.stderr.write(source + ' failed: ' + e.message + '\n');
  }
}
process.exit(1);
