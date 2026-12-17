from itertools import groupby
from math import factorial

from registry import check, ints


@check("b4-24", lambda r: str(r.randint(1, 9)))
def _(text):
    n = int(text)
    rows = []
    for i in range(1, n + 1):
        up = "".join(map(str, range(1, i + 1)))
        rows.append(" " * (n - i) + up + up[-2::-1])
    return "\n".join(rows)


@check("b4-25", lambda r: " ".join(map(str, ints(r, 3, 1, 12))))
def _(text):
    a, b, c = map(int, text.split())
    count = 0
    for packs in range(0, 100 // c + 1):
        for x in range(0, 101 - packs * c):
            y = 100 - packs * c - x
            count += packs + a * x + b * y == 100
    return count


@check("b4-26", lambda r: str(r.randint(1, 20)))
def _(text):
    return sum(factorial(i) for i in range(1, int(text) + 1))


def _rain(r):
    days = [r.choice((0, 0, 1, 5, 9)) for _ in range(r.randint(1, 25))]
    return "\n".join(map(str, [len(days), *days]))


@check("b4-27", _rain)
def _(text):
    days = list(map(int, text.split()))[1:]
    return max([len(list(g)) for wet, g in groupby(days, lambda x: x > 0) if wet], default=0)


@check("b4-28", lambda r: str(r.randint(1, 60)))
def _(text):
    n = int(text)
    on = [False] * (n + 1)
    for k in range(1, n + 1):
        for i in range(k, n + 1, k):
            on[i] = not on[i]
    return sum(on)


@check("b4-29", lambda r: str(r.randint(1, 26)))
def _(text):
    n = int(text)
    return sum(a * a + b * b == c * c for c in range(1, n + 1) for b in range(1, c) for a in range(1, b))


@check("b4-30", lambda r: str(r.randint(1, 400)))
def _(text):
    digits = str(factorial(int(text)))
    kept = digits.rstrip("0")
    return f"{len(digits) - len(kept)} {kept[-1]}"
