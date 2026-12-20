import { createRequire } from 'node:module';
const core = createRequire(import.meta.url)('../extension/core.js');
const rates = ['1.0000', '2.5000', '4.0000', '4.9765', '5.0000', '19.999999'];
const lines = [];
for (let k = 0; k < 2000; k++) {
  const minor = BigInt((k * 7919 + k * k * 13) % 10000000);
  for (const rs of rates) {
    const rate = core.parseRate(rs);
    for (const from of ['EUR', 'RON']) {
      lines.push(['C', from, rs, minor, core.convert(minor, from, rate)].join(' '));
    }
  }
  lines.push(['F', 'ro', 'EUR', minor, core.formatMoney(minor, 'EUR', 'ro')].join('|'));
  lines.push(['F', 'en', 'RON', minor, core.formatMoney(minor, 'RON', 'en')].join('|'));
}
process.stdout.write(lines.join('\n') + '\n');
