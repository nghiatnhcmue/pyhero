"""Lời giải thứ hai cho các bài VNOI chương 5 (src/data/vnoi/graded.ts)."""
from registry import check


def _friendly(r):
    lo = r.randint(10, 30000)
    return f"{lo} {min(30000, lo + r.randint(0, 80))}\n"


@check("b5-61", _friendly)
def _(stdin):
    lo, hi = map(int, stdin.split())
    count = 0
    for x in range(lo, hi + 1):
        y = int(str(x)[::-1])
        a, b = x, y
        while b:
            a, b = b, a % b
        count += a == 1
    return str(count)
