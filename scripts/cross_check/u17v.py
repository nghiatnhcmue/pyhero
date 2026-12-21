"""Lời giải thứ hai cho các bài VNOI chương 17 (src/data/vnoi/graded.ts)."""
from functools import lru_cache

from registry import check, ints


def _seq(r):
    a = ints(r, r.randint(1, 40), 1, 15)
    return f"{len(a)}\n{' '.join(map(str, a))}\n"


@check("b17-61", _seq)
def _(stdin):
    a = list(map(int, stdin.split()[1:]))
    f = [1] * len(a)
    for i in range(len(a)):
        for j in range(i):
            if a[j] < a[i]:
                f[i] = max(f[i], f[j] + 1)
    return str(max(f))


def _steps(r):
    n = r.randint(1, 18)
    broken = sorted(r.sample(range(2, n), r.randint(0, max(0, n - 1) // 2))) if n > 1 else []
    return f"{n} {len(broken)}\n{' '.join(map(str, broken))}\n"


@check("b17-62", _steps)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, k = data[0], data[1]
    broken = set(data[2:2 + k])

    def ways(i):
        if i == n:
            return 1
        if i > n or i in broken:
            return 0
        return ways(i + 1) + ways(i + 2)

    return str(ways(1) % 14062008)


def _tickets(r):
    n = r.randint(1, 12)
    t = ints(r, n, 1, 30)
    rr = ints(r, n - 1, 1, 50)
    return f"{n}\n{' '.join(map(str, t))}\n{' '.join(map(str, rr))}\n"


@check("b17-63", _tickets)
def _(stdin):
    lines = stdin.split("\n")
    n = int(lines[0])
    t = list(map(int, lines[1].split()))
    rr = list(map(int, lines[2].split()))
    best = None

    def go(i, cost):
        nonlocal best
        if i >= n:
            best = cost if best is None else min(best, cost)
            return
        go(i + 1, cost + t[i])
        if i + 1 < n:
            go(i + 2, cost + rr[i])

    go(0, 0)
    return str(best)


def _two(r):
    return "".join(r.choice("abc") for _ in range(r.randint(1, 12))) + "\n" + "".join(
        r.choice("abc") for _ in range(r.randint(1, 12))
    ) + "\n"


@check("b17-64", _two)
def _(stdin):
    a, b = stdin.split("\n")[:2]

    @lru_cache(maxsize=None)
    def f(i, j):
        if i == len(a) or j == len(b):
            return 0
        if a[i] == b[j]:
            return 1 + f(i + 1, j + 1)
        return max(f(i + 1, j), f(i, j + 1))

    return str(f(0, 0))
