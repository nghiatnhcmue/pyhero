"""Lời giải thứ hai cho các bài VNOI chương 4 (src/data/vnoi/graded.ts)."""
from registry import check


def _beautiful(r):
    kind = r.randint(0, 2)
    if kind == 0:
        return f"{r.randint(0, 100)}\n"
    if kind == 1:
        return f"{r.randint(0, 10 ** 9)}\n"
    return f"{r.choice([9, 19, 99, 999999999, 1000000000, 0])}\n"


@check("b4-61", _beautiful)
def _(stdin):
    n = int(stdin)
    t = 0
    while n > 0:
        t += n % 10
        n //= 10
    return "1" if t % 10 == 9 else "0"


def _abundant(r):
    lo = r.randint(1, 1000)
    return f"{lo} {lo + r.randint(0, 120)}\n"


@check("b4-62", _abundant)
def _(stdin):
    lo, hi = map(int, stdin.split())
    return str(sum(1 for x in range(lo, hi + 1) if sum(d for d in range(1, x) if x % d == 0) > x))
