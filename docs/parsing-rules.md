# Parsing rules

Generated from `tests/vectors/parse.json` by `tools/gen_vector_docs.mjs`. Do not edit by hand.

Amounts are minor units (cents or bani). A range lists both amounts.

| Input | Direction | Matches |
|---|---|---|
| `Preț: 99,99 lei` | both | 99,99 lei = RON 9999 |
| `1.299,00 RON` | both | 1.299,00 RON = RON 129900 |
| `€12.50` | both | €12.50 = EUR 1250 |
| `12,50 €` | both | 12,50 € = EUR 1250 |
| `EUR 1,234.56` | both | EUR 1,234.56 = EUR 123456 |
| `1 234,56 lei` | both | 1 234,56 lei = RON 123456 |
| `1[NBSP]234,56 lei` | both | 1[NBSP]234,56 lei = RON 123456 |
| `2.500 lei` | both | 2.500 lei = RON 250000 |
| `1.5 EUR` | both | 1.5 EUR = EUR 150 |
| `1,5 EUR` | both | 1,5 EUR = EUR 150 |
| `12,99€` | both | 12,99€ = EUR 1299 |
| `RON 99` | both | RON 99 = RON 9900 |
| `100 euro` | both | 100 euro = EUR 10000 |
| `99 Lei` | both | 99 Lei = RON 9900 |
| `100 lei/kg` | both | 100 lei = RON 10000 |
| `-12,50 €` | both | -12,50 € = EUR 1250 (negative) |
| `Pret: -5 lei` | both | -5 lei = RON 500 (negative) |
| `10-20 €` | both | 10-20 € = EUR [1000, 2000] |
| `10 - 20 lei` | both | 10 - 20 lei = RON [1000, 2000] |
| `Total: 5 EUR + 3 EUR` | both | 5 EUR = EUR 500; 3 EUR = EUR 300 |
| `2 x 49,99 lei` | both | 49,99 lei = RON 4999 |
| `100 de lei` | both | no match |
| `0,999 lei` | both | no match |
| `1.2345 EUR` | both | no match |
| `2025-03-10 EUR` | both | no match |
| `12,345.678 €` | both | no match |
| `Tel 0722 123 456` | both | no match |
| `electron` | both | no match |
| `baron 5` | both | no match |
| `5 euroschimbare` | both | no match |
| `1.234.5 EUR` | both | no match |
| `12,99 100 EUR` | both | 100 EUR = EUR 10000 |
| `99,99 lei` | eur-to-ron | no match |
| `12,50 €` | ron-to-eur | no match |
| `12,50 €` | eur-to-ron | 12,50 € = EUR 1250 |
| `€ 12 lei` | both | no match |
| `−5 lei` | both | −5 lei = RON 500 (negative) |
| `(-5 lei)` | both | -5 lei = RON 500 (negative) |
| `a-5 lei` | both | 5 lei = RON 500 |
| `EUR 10-20` | both | EUR 10-20 = EUR [1000, 2000] |
| `10–20 lei` | both | 10–20 lei = RON [1000, 2000] |
| `10—20 lei` | both | 10—20 lei = RON [1000, 2000] |
| `1.234,56 €` | both | 1.234,56 € = EUR 123456 |
| `1,234.56 €` | both | 1,234.56 € = EUR 123456 |
| `1 234 567,89 lei` | both | 1 234 567,89 lei = RON 123456789 |
| `1.234.567 lei` | both | 1.234.567 lei = RON 123456700 |
| `1234567,89 EUR` | both | 1234567,89 EUR = EUR 123456789 |
| `0,50 EUR` | both | 0,50 EUR = EUR 50 |
| `0.99 EUR` | both | 0.99 EUR = EUR 99 |
| `5 euros` | both | 5 euros = EUR 500 |
| `5 EURO` | both | 5 EURO = EUR 500 |
| `5 eur` | both | 5 eur = EUR 500 |
| `5 leu` | both | 5 leu = RON 500 |
| `5 ron` | both | 5 ron = RON 500 |
| `ron 5` | both | ron 5 = RON 500 |
| `EUR5` | both | EUR5 = EUR 500 |
| `€ 5` | both | € 5 = EUR 500 |
| `5[NBSP]€` | both | 5[NBSP]€ = EUR 500 |
| `5[NNBSP]€` | both | 5[NNBSP]€ = EUR 500 |
| `5[THIN]lei` | both | 5[THIN]lei = RON 500 |
| `5  lei` | both | no match |
| `5 leii` | both | no match |
| `1234 lei` | both | 1234 lei = RON 123400 |
| `1234,5 lei` | both | 1234,5 lei = RON 123450 |
| `1.234 lei` | both | 1.234 lei = RON 123400 |
| `12.345 lei` | both | 12.345 lei = RON 1234500 |
| `1234567890123 lei` | both | no match |
| `123456789012 lei` | both | 123456789012 lei = RON 12345678901200 |
| `EUR 12 EUR` | both | EUR 12 EUR = EUR 1200 |
| `RON 12 lei` | both | RON 12 lei = RON 1200 |
| `5 EUR 3 lei` | both | 5 EUR = EUR 500; 3 lei = RON 300 |
| `5 EUR 3 lei` | eur-to-ron | 5 EUR = EUR 500 |
| `12,99` | both | no match |
| `100` | both | no match |
| `10-20` | both | no match |
| `(5 lei)` | both | 5 lei = RON 500 |
| `10 -20 lei` | both | 10 -20 lei = RON [1000, 2000] |
| `5-10-15 lei` | both | no match |
| `1.234,567 lei` | both | no match |
| `1.5 lei/buc` | both | 1.5 lei = RON 150 |
| `-€5` | both | -€5 = EUR 500 (negative) |
| `- 5 lei` | both | 5 lei = RON 500 |
| `EURO 5` | both | no match |
