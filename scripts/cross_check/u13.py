from itertools import combinations, permutations
from math import ceil

from registry import check, ints


def _chapters(r):
    a = ints(r, r.randint(1, 6), 1, 25)
    return a, len(a) + r.randint(0, 20)


@check("b13-24", _chapters)
def _(a, h):
    return next(k for k in range(1, 26) if sum(ceil(x / k) for x in a) <= h)


@check("b13-25", lambda r: (ints(r, r.randint(0, 6), 1, 9),))
def _(t):
    return min(sum(sum(p[:i]) for i in range(len(p))) for p in permutations(t))


@check("b13-26", lambda r: (ints(r, r.randint(3, 8), -10, 10), r.randint(-20, 20)))
def _(a, s):
    return min((sum(t) for t in combinations(a, 3)), key=lambda t: (abs(t - s), t))


@check("b13-27", lambda r: (ints(r, r.randint(0, 20), -9, 9),))
def _(a):
    return sorted(a)


def _stations(r):
    a = r.sample(range(40), r.randint(2, 8))
    return a, r.randint(2, len(a))


@check("b13-28", _stations)
def _(a, k):
    return max(min(abs(x - y) for x, y in combinations(chosen, 2)) for chosen in combinations(a, k))


@check("b13-29", lambda r: (ints(r, r.randint(0, 20), 0, 9),))
def _(a):
    return sum(x > y for x, y in combinations(a, 2))


@check("b13-30", lambda r: ([r.choice((r.randint(0, 9), r.randint(0, 120))) for _ in range(r.randint(1, 5))],))
def _(a):
    return str(max(int("".join(p)) for p in permutations(map(str, a))))
