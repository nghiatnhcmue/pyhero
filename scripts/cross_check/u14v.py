"""Lời giải thứ hai cho các bài VNOI chương 14 (src/data/vnoi/graded.ts)."""
from registry import check


def _road(r):
    n = r.randint(2, 12)
    a = r.randint(1, 3)
    b = r.randint(1, 3)
    pos = r.sample(range(1, 60), n)
    return f"{n} {a} {b}\n" + "".join(f"{d} {r.randint(1, 2)}\n" for d in pos)


@check("b14-61", _road)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, a, b = data[:3]
    trees = [(data[3 + 2 * i], data[4 + 2 * i]) for i in range(n)]
    best = -1
    for lo, _ in trees:
        for hi, _ in trees:
            if hi < lo:
                continue
            inside = [k for d, k in trees if lo <= d <= hi]
            if inside.count(1) >= a and inside.count(2) >= b and (best < 0 or hi - lo < best):
                best = hi - lo
    return str(best)


def _twosum(r):
    n = r.randint(2, 12)
    return f"{n}\n" + "".join(f"{r.randint(0, 5)}\n" for _ in range(n))


@check("b14-62", _twosum)
def _(stdin):
    a = list(map(int, stdin.split()))[1:]
    n = len(a)
    best = 0
    for i in range(n):
        for j in range(i + 2, n + 1):
            part = a[i:j]
            if any(sum(part[:k]) == sum(part[k:]) for k in range(1, len(part))):
                best = max(best, j - i)
    return str(best)


def _circle(r):
    n = r.randint(1, 10)
    return f"{n}\n{' '.join(str(r.randint(-5, 6)) for _ in range(n))}\n"


@check("b14-63", _circle)
def _(stdin):
    a = list(map(int, stdin.split()))[1:]
    n = len(a)
    good = 0
    for j in range(n):
        s, ok = 0, True
        for t in range(n):
            s += a[(j + t) % n]
            if s <= 0:
                ok = False
                break
        good += ok
    return str(good)
