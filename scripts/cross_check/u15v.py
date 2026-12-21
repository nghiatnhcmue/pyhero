"""Lời giải thứ hai cho các bài VNOI chương 15 (src/data/vnoi/graded.ts)."""
from registry import check, ints


def _cows(r):
    n = r.randint(1, 10)
    return f"{r.randint(100, 600)} {n}\n" + "".join(f"{w}\n" for w in ints(r, n, 20, 250))


@check("b15-61", _cows)
def _(stdin):
    data = list(map(int, stdin.split()))
    c, n = data[0], data[1]
    w = data[2:2 + n]
    best = 0
    for mask in range(1 << n):
        s = sum(w[i] for i in range(n) if mask >> i & 1)
        if s <= c:
            best = max(best, s)
    return str(best)


def _power(r):
    t = r.randint(1, 3)
    rows = []
    for _ in range(t):
        lo = r.randint(2, 200000)
        rows.append(f"{lo} {lo + r.randint(0, 3000)}")
    return f"{t}\n" + "\n".join(rows) + "\n"


@check("b15-62", _power)
def _(stdin):
    data = list(map(int, stdin.split()))
    out = []
    for i in range(data[0]):
        lo, hi = data[1 + 2 * i], data[2 + 2 * i]
        best = 1
        x = 2
        while x * x <= hi:
            v, k = x * x, 2
            while v <= hi:
                if v >= lo:
                    best = max(best, k)
                v *= x
                k += 1
            x += 1
        out.append(f"Case #{i + 1}: {best}")
    return "\n".join(out)


def _gold(r):
    n = r.randint(1, 11)
    items = [(r.randint(1, 30), r.randint(1, 50)) for _ in range(n)]
    return f"{n} {r.randint(1, 120)}\n" + "".join(f"{w} {v}\n" for w, v in items)


@check("b15-63", _gold)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, cap = data[0], data[1]
    items = [(data[2 + 2 * i], data[3 + 2 * i]) for i in range(n)]
    best = 0
    for mask in range(1 << n):
        w = sum(items[i][0] for i in range(n) if mask >> i & 1)
        if w <= cap:
            best = max(best, sum(items[i][1] for i in range(n) if mask >> i & 1))
    return str(best)
