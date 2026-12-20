# Formatting

Generated from `tests/vectors/format.json` by `tools/gen_vector_docs.mjs`. Do not edit by hand.

## Money

| Style | Currency | Minor units | Output |
|---|---|---|---|
| ro | EUR | 2009 | `20,09 €` |
| ro | RON | 9948 | `99,48 lei` |
| ro | EUR | 123456 | `1.234,56 €` |
| ro | RON | 617280 | `6.172,80 lei` |
| ro | EUR | 0 | `0,00 €` |
| ro | EUR | 100000 | `1.000,00 €` |
| ro | EUR | 123456789 | `1.234.567,89 €` |
| ro | EUR | 5 | `0,05 €` |
| en | EUR | 2009 | `€20.09` |
| en | RON | 9948 | `RON 99.48` |
| en | EUR | 123456 | `€1,234.56` |
| en | RON | 617280 | `RON 6,172.80` |
| en | EUR | 0 | `€0.00` |
| ro | EUR | -1250 | `-12,50 €` |

## Converted text (fixture rate 5.0000)

| Page text | Settings | Result |
|---|---|---|
| `99,99 lei` | `{}` | `99,99 lei (≈ 20,00 €)` |
| `1.234,56 EUR` | `{}` | `1.234,56 EUR (≈ 6.172,80 lei)` |
| `99,99 lei` | `{"mode":"replace"}` | `≈ 20,00 €` |
| `€12.50` | `{"numberStyle":"en"}` | `€12.50 (≈ RON 62.50)` |
| `10-20 €` | `{}` | `10-20 € (≈ 50,00 – 100,00 lei)` |
| `10-20 €` | `{"numberStyle":"en"}` | `10-20 € (≈ RON 50.00 – 100.00)` |
| `-12,50 €` | `{}` | `-12,50 € (≈ -62,50 lei)` |
| `99,99 lei` | `{"mode":"replace","numberStyle":"en"}` | `≈ €20.00` |
