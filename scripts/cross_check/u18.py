from itertools import islice, permutations, product
from math import factorial

from registry import check, ints

M = 1000000007


def _rank(r):
    n = r.randint(1, 7)
    return n, r.randint(1, factorial(n))


@check("b18-24", _rank)
def _(n, k):
    return list(next(islice(permutations(range(1, n + 1)), k - 1, None)))


@check("b18-25", lambda r: (r.randint(1, 400), ints(r, r.randint(0, 5), 1, 20)))
def _(n, ds):
    return sum(all(x % d for d in ds) for x in range(1, n + 1))


@check("b18-26", lambda r: (r.randint(0, 9), ints(r, r.randint(0, 5), 0, 4)))
def _(n, limits):
    return sum(sum(t) == n for t in product(*(range(g + 1) for g in limits)))


@check("b18-27", lambda r: (r.randint(1, 7),))
def _(n):
    return sum(all(x != i for i, x in enumerate(p)) for p in permutations(range(n)))


def _grid(r):
    n, m = ints(r, 2, 1, 12)
    cells = [(i, j) for i in range(1, n + 1) for j in range(1, m + 1) if (i, j) not in ((1, 1), (n, m))]
    return n, m, r.sample(cells, min(len(cells), r.randint(0, 8)))


@check("b18-28", _grid)
def _(n, m, blocked):
    f = {}
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            f[i, j] = 1 if i == j == 1 else 0 if (i, j) in blocked else f.get((i - 1, j), 0) + f.get((i, j - 1), 0)
    return f[n, m] % M


@check("b18-29", lambda r: (r.choice((r.randint(1, 200), r.randint(1, 12000))),))
def _(n):
    return sum(all(x != y for x, y in zip(str(i), str(i)[1:])) for i in range(1, n + 1))


@check("b18-30", lambda r: (ints(r, r.randint(1, 4), 1, 6), r.randint(0, 12), r.randint(0, 24)))
def _(faces, a, b):
    return sum(a <= sum(t) <= b for t in product(*(range(1, m + 1) for m in faces)))
