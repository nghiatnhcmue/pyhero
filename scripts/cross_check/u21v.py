"""Lời giải thứ hai cho các bài VNOI chương 21 (src/data/vnoi/graded.ts)."""
from itertools import permutations, product

from registry import check


def _trip(r):
    n = r.randint(1, 7)
    rows = [[0 if i == j else r.randint(1, 30) for j in range(n)] for i in range(n)]
    return f"{n}\n" + "".join(" ".join(map(str, row)) + "\n" for row in rows)


@check("b21-61", _trip)
def _(stdin):
    data = list(map(int, stdin.split()))
    n = data[0]
    c = [data[1 + i * n: 1 + (i + 1) * n] for i in range(n)]
    return str(min(sum(c[p[i]][p[i + 1]] for i in range(n - 1)) for p in permutations(range(n))))


def _select(r):
    n = r.randint(1, 3)
    return f"{n}\n" + "".join(" ".join(str(r.randint(-6, 9)) for _ in range(n)) + "\n" for _ in range(4))


@check("b21-62", _select)
def _(stdin):
    data = list(map(int, stdin.split()))
    n = data[0]
    cells = [(i, j, data[1 + i * n + j]) for i in range(4) for j in range(n)]
    best = None
    for pick in product((0, 1), repeat=len(cells)):
        chosen = [c for c, p in zip(cells, pick) if p]
        if not chosen:
            continue
        spots = {(i, j) for i, j, _ in chosen}
        if any((i + 1, j) in spots or (i, j + 1) in spots for i, j in spots):
            continue
        total = sum(v for _, _, v in chosen)
        best = total if best is None else max(best, total)
    return str(best)


def _mixup(r):
    n = r.randint(1, 7)
    s = r.sample(range(1, 30), n)
    return f"{n} {r.randint(1, 8)}\n" + "".join(f"{x}\n" for x in s)


@check("b21-63", _mixup)
def _(stdin):
    data = list(map(int, stdin.split()))
    n, k = data[0], data[1]
    s = data[2:2 + n]
    return str(sum(all(abs(p[i] - p[i + 1]) > k for i in range(n - 1)) for p in permutations(s)))


def _digits(r):
    return f"{r.randint(1, 3000)}\n{r.randint(1, 25)}\n"


@check("b21-64", _digits)
def _(stdin):
    k, d = map(int, stdin.split())
    return str(sum(sum(map(int, str(x))) % d == 0 for x in range(1, k + 1)) % 1000000007)
