# Rounding

Amounts are integer minor units held as BigInt. A rate is a decimal string turned into an integer fraction `num/den`. EUR to RON computes `minor * num / den`; RON to EUR computes `minor * den / num`. Both use `floor((2n + d) / (2d))`, which rounds half up, with no floating point.

Round-trip drift is expected. At rate 4.9765, 100.00 RON converts to 20.09 EUR (10000 * 10000 / 49765 = 2009.44) and 20.09 EUR converts back to 99.98 RON (2009 * 49765 / 10000 = 9997.79). The unit tests assert this and bound the drift: EUR to RON to EUR differs by at most 1 cent because the rate is at least 1; RON to EUR to RON differs by at most `rate / 2 + 0.5` bani.
