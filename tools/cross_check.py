#!/usr/bin/env python3
import subprocess, sys
from fractions import Fraction
from math import floor

def half_up(x):
    return floor(x + Fraction(1, 2))

def group(n, sep):
    s = str(n)
    parts = []
    while len(s) > 3:
        parts.insert(0, s[-3:])
        s = s[:-3]
    parts.insert(0, s)
    return sep.join(parts)

out = subprocess.run(["node", "tools/dump_conversions.mjs"], capture_output=True, text=True, check=True).stdout
bad = checked = 0
for line in out.splitlines():
    if line.startswith("C "):
        _, cur, rate, minor, got = line.split()
        r = Fraction(rate)
        want = half_up(int(minor) * (r if cur == "EUR" else 1 / r))
        ok = want == int(got)
    else:
        _, style, cur, minor, got = line.split("|")
        whole, frac = divmod(int(minor), 100)
        if style == "ro":
            want = f"{group(whole, '.')},{frac:02d} " + ("€" if cur == "EUR" else "lei")
        else:
            want = ("€" if cur == "EUR" else "RON ") + f"{group(whole, ',')}.{frac:02d}"
        ok = want == got
    checked += 1
    if not ok:
        bad += 1
        print("MISMATCH", line)
print(f"checked {checked} lines, mismatches {bad}")
sys.exit(1 if bad else 0)
