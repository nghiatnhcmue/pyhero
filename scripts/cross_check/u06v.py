"""Lời giải thứ hai cho các bài VNOI chương 6 (src/data/vnoi/graded.ts)."""
from itertools import combinations

from registry import check


def _cards(r):
    n = r.randint(3, 10)
    a = r.sample(range(1, 60), n)
    m = sum(r.sample(a, 3)) + r.randint(0, 10)
    return f"{n} {m}\n" + "".join(f"{x}\n" for x in a)


@check("b6-61", _cards)
def _(stdin):
    data = list(map(int, stdin.split()))
    m = data[1]
    return str(max(s for s in map(sum, combinations(data[2:], 3)) if s <= m))
